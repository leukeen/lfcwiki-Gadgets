declare global {
	interface HTMLElement {
		/** 已挂过 HeaderTooltip 的标记，避免重复初始化 Tippy */
		_lfcHeaderTip?: boolean;
	}
}

export {};
