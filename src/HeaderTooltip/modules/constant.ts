/**
 * 纳入范围的选择器
 *
 * `.cdx-button--icon-only` 是 Codex 图标按钮的通用类，覆盖 Vector (2022) 与 MinervaNeue 的框架层按钮；
 * 其余几条是公民皮肤页头与页面操作区自行生成的点法。
 *
 * 编辑器工具栏（可视化编辑器 / WikiEditor）自带提示机制，不在此列。
 */
const SELECTORS = [
	'.cdx-button--icon-only',
	'.citizen-header__logo a',
	// 通知徽章只在登录后渲染，没有 icon-only 类，不单列就会继续弹原生灰框
	'.citizen-header .citizen-echo-notification-badge',
	'.citizen-header .citizen-dropdown-summary',
	'.citizen-page-actions .citizen-dropdown-summary',
	'.citizen-page-actions #citizen-share',
	'.citizen-page-actions a.cdx-button',
	// 浮动标题栏左侧的返回顶部块：有 title 却没有 icon-only 类，需单独列出，
	// 否则浮动栏里只有右侧按钮有提示，左侧这一块仍在弹浏览器原生灰框
	'.citizen-sticky-header-backtotop',
];

/** title 里偶尔混进的零宽字符，先洗掉再判断 */
const ZERO_WIDTH = /[\u200B-\u200F\uFEFF]/g;

/** 公民浮动标题栏里被 cloneNode 复制的两个容器：更多操作、语言 */
const STICKY_CONTAINER_IDS = ['citizen-sticky-header-more', 'citizen-sticky-header-languages'] as const;

/** 浮动栏里需要补挂提示的按钮 */
const STICKY_BUTTON_SELECTOR = '.citizen-dropdown-summary';

/**
 * 快捷键键帽的展示样式
 *
 * kbd 默认是行内元素，跟在 <br> 后会贴着左侧起排；
 * 置为块级再居中，快捷键才独占第二行且落在正文中线上。
 */
const KBD_STYLE = 'display:block;text-align:center';

export {KBD_STYLE, SELECTORS, STICKY_BUTTON_SELECTOR, STICKY_CONTAINER_IDS, ZERO_WIDTH};
