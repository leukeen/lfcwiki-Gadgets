/**
 * 公民浮动标题栏的图标按钮是服务端渲染的空壳
 *
 * 生成这些按钮时只给了图标和 id，label 传空，所以它们既没有 title 也没有 aria-label，
 * 隐藏文字也是空 span。它们把点击转交给 `data-mw-citizen-click-target` 指向的原生 tab，
 * 文案同样只能从那个 tab 上取。
 *
 * @param {HTMLElement} element 浮动栏里的空壳按钮
 * @return {string}
 */
const readClickTarget = (element: HTMLElement): string => {
	const selector = element.dataset['mwCitizenClickTarget'];

	if (!selector) {
		return '';
	}

	const source = document.querySelector<HTMLElement>(selector);

	if (!source) {
		return '';
	}

	// 桌面端公民把 `p-views` 的标签自身渲染成 `a.cdx-button`，本脚本会先给它们换提示，
	// 顺手把 title 迁进 `data-lfc-tooltip` 并删掉原属性；这里只读 title 的话，
	// 浮动栏那一份就永远拿不到快捷键，只能退到 textContent
	return source.getAttribute('title') || source.dataset['lfcTooltip'] || (source.textContent ?? '').trim();
};

/**
 * 取一个元素的提示文案
 *
 * textContent 只在 icon-only 按钮上作兜底——那里的文字被 `clip` 剪掉，视觉上不存在，
 * 拿出来当提示不会和眼睛看到的重复。
 *
 * @param {HTMLElement} element 目标按钮
 * @return {string}
 */
const readRaw = (element: HTMLElement): string => {
	const title = element.getAttribute('title');

	if (title?.trim()) {
		return title;
	}

	const cached = element.dataset['lfcTooltip'];

	if (cached) {
		return cached;
	}

	const label = element.getAttribute('aria-label');

	if (label?.trim()) {
		return label;
	}

	const mirrored = readClickTarget(element);

	if (mirrored) {
		return mirrored;
	}

	if (element.classList.contains('cdx-button--icon-only')) {
		return (element.textContent ?? '').trim();
	}

	return '';
};

export {readClickTarget, readRaw};
