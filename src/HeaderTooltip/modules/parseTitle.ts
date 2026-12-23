import {ZERO_WIDTH} from './constant';

interface ParsedTitle {
	/** 正文，已去掉零宽字符与末尾的快捷键 */
	text: string;
	/** 规范化后的快捷键，形如 `H`、`Shift+Alt`；没有则为空串 */
	key: string;
}

/** 末尾方括号里的快捷键，如「查看此页面 [h]」 */
const KEY_SUFFIX_REGEXP = /^(.*?)\s*\[([A-Za-z0-9+/_-]+)\]\s*$/;

/**
 * 拆出正文与末尾的快捷键
 *
 * 方括号里的那一截要拿去做键帽，不能留在正文里重复一遍。
 * 键名按 `-` / `+` 拆段后逐段首字母大写、其余小写，
 * `shift-alt` 与 `shift+alt` 都会还原成 `Shift+Alt`。
 *
 * @param {string} raw 原始 title
 * @return {ParsedTitle}
 */
const parseTitle = (raw: string): ParsedTitle => {
	let text = String(raw ?? '')
		.replace(ZERO_WIDTH, '')
		.trim();
	let key = '';

	const matched = KEY_SUFFIX_REGEXP.exec(text);

	if (matched) {
		const [, matchedText = '', matchedKey = ''] = matched;

		text = matchedText.trim();
		key = matchedKey
			.split(/[-+]/)
			.filter(Boolean)
			.map((part: string): string => {
				return part.slice(0, 1).toUpperCase() + part.slice(1).toLowerCase();
			})
			.join('+');
	}

	return {text, key};
};

export {parseTitle};
export type {ParsedTitle};
