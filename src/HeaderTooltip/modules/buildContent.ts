import {KBD_STYLE} from './constant';
import {parseTitle} from './parseTitle';

/**
 * 这台设备有没有可以按的键盘
 *
 * 沿用公民皮肤插键帽的同一前置：`(hover: hover) and (pointer: fine)`。
 * 触屏上 Tippy 要长按才出，写出来的快捷键也没手指可替，
 * 这种情况只留正文，不摆一行按不到的键。
 *
 * @return {boolean}
 */
const canUseKeyboard = (): boolean => {
	return !window.matchMedia || window.matchMedia('(hover: hover) and (pointer: fine)').matches;
};

/**
 * 构建提示内容：第一行正文，第二行 <kbd> 键帽
 *
 * 键帽用方括号包起来，读的人才分得清那是快捷键而不是正文的一部分。
 *
 * @param {string} raw 原始 title
 * @return {HTMLElement}
 */
const buildContent = (raw: string): HTMLElement => {
	const {text, key} = parseTitle(raw);
	const box = document.createElement('div');
	const line = document.createElement('span');

	line.textContent = text;
	box.append(line);

	if (key && canUseKeyboard()) {
		const kbd = document.createElement('kbd');

		kbd.textContent = `[${key}]`;
		kbd.setAttribute('style', KBD_STYLE);
		box.append(document.createElement('br'), kbd);
	}

	return box;
};

export {buildContent};
