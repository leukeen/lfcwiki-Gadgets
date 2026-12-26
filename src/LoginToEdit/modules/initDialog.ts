import {type DialogVariant, closeCtaDialog, showCtaDialog} from './ctaDialog';
import {getMessage} from './i18n';

const {wgAction} = mw.config.get();

/* 与 Citizen 的 pageTools.js 保持一致 */
const MOBILE_QUERY = '( max-width: 1119.98px )';

/**
 * 拼美化形式的 VE 入口地址。
 *
 * mw.util.getUrl 只要一带 query 就退回 /w/index.php?title=…，而 VE 会把这个地址记成
 * viewUrl，退出编辑器后地址栏就停在 index.php 上；直接套 wgArticlePath 才能保持 /首?veaction=edit。
 *
 * @return {string} 形如 /首?veaction=edit 的地址
 */
const getVeEditHref = (): string => {
	const encoded: string = encodeURIComponent(mw.config.get('wgPageName')).replace(/%2F/g, '/').replace(/%3A/g, ':');
	const path: string = mw.config.get('wgArticlePath').replace('$1', encoded);

	return `${path}?veaction=edit`;
};

/**
 * 新建 #ca-edit：拿同栏的「阅读」当模板克隆，按钮类、li 结构、图标容器都继承下来，
 * 再清掉模板自带的提示残留，改 id、跳转地址、图标和文字，因此不需要硬编码 Citizen 的按钮类名。
 */
const createEditPortlet = (): void => {
	const list: HTMLElement | null = document.querySelector('#p-views .citizen-menu__content-list');
	const template: HTMLElement | null = document.querySelector<HTMLElement>('#ca-view');

	if (!list || !template || document.querySelector('#ca-edit')) {
		return;
	}

	const item: HTMLElement = template.cloneNode(true) as HTMLElement;
	item.id = 'ca-edit';
	item.classList.remove('selected');

	const anchor: HTMLAnchorElement | null = item.querySelector<HTMLAnchorElement>('a');

	if (!anchor) {
		return;
	}

	const editLabel: string = getMessage('Edit');
	const editTooltip: string = getMessage('EditTooltip');

	/*
	 * 克隆只继承按钮骨架与类名，模板「阅读」自带的提示与读屏标签一律剥离。
	 * 留着残留的 title / data-lfc-tooltip，HeaderTooltip 会把它当成编辑按钮的提示，
	 * 悬浮框与读屏标签就会错成「查看此页面」。
	 */
	for (const attribute of ['title', 'data-lfc-tooltip']) {
		anchor.removeAttribute(attribute);
	}

	anchor.setAttribute('href', getVeEditHref());
	/* accesskey 走浏览器原生快捷键，Alt+V 激活链接；title 后缀供 HeaderTooltip 拆成键帽 */
	anchor.setAttribute('accesskey', 'v');
	anchor.setAttribute('title', `${editTooltip}\u200B[alt-v]`);
	anchor.setAttribute('aria-label', editTooltip);

	/*
	 * 图标类照求闻 LoginToEdit/modules/initDialog.ts：Citizen 的图标集
	 * （skin.json 里的 skins.citizen.icons，选择器 .mw-ui-icon-wikimedia-{name}:before）
	 * 把 edit 那支铅笔挂在 .mw-ui-icon-wikimedia-edit 上，前面的 citizen-ui-icon 是它的定位基类。
	 */
	const icon: HTMLElement | null = anchor.querySelector<HTMLElement>('.citizen-ui-icon');

	if (icon) {
		icon.className = 'citizen-ui-icon mw-ui-icon-wikimedia-edit';
	}

	const label: HTMLElement | null = anchor.lastElementChild as HTMLElement | null;

	if (label && label !== icon) {
		label.textContent = editLabel;
	}

	list.prepend(item);
};

/* 卡片里是普通列表行，搬进去要摘按钮样式、搬回来要穿回去；原样存档，避免反复进出掉类 */
const BUTTON_CHROME: WeakMap<HTMLAnchorElement, string> = new WeakMap();

const undress = (item: HTMLElement): void => {
	for (const anchor of item.querySelectorAll<HTMLAnchorElement>('a')) {
		if (!BUTTON_CHROME.has(anchor)) {
			BUTTON_CHROME.set(anchor, anchor.className);
		}

		anchor.className = anchor.className
			.split(/\s+/)
			.filter((className: string): boolean => {
				return (
					Boolean(className) &&
					!className.startsWith('cdx-button') &&
					!className.startsWith('citizen-cdx-button')
				);
			})
			.join(' ');
	}
};

const redressed = (item: HTMLElement): void => {
	for (const anchor of item.querySelectorAll<HTMLAnchorElement>('a')) {
		const chrome: string | undefined = BUTTON_CHROME.get(anchor);

		if (chrome !== undefined) {
			anchor.className = chrome;
		}
	}
};

let trackedViewSource: HTMLElement | null = null;

/**
 * 皮肤 restore() 会 shell.remove()，窄屏塞进那个容器的入口会一起消失。
 *
 * 谁先收到媒体查询变化并不固定——皮肤先跑时节点已经脱离，我们后跑时它还在文档里、
 * 下一帧才被删。所以这段必须由 placeViewSource 每次先调一遍，不能只挂在事件回调上：
 * 后者在「我们先收到通知」的时序里会漏救，表现就是拖回来后入口偶尔不见了。
 */
const rescueDetached = (): void => {
	const item: HTMLElement | null = trackedViewSource;

	if (!item || document.contains(item)) {
		return;
	}

	const list: HTMLElement | null = document.querySelector<HTMLElement>('#p-views .citizen-menu__content-list');

	if (!list) {
		return;
	}

	redressed(item);
	list.append(item);
};

/**
 * 「查看源代码」按视口归位：窄屏留在「查看」分组，宽屏收进「更多」。
 *
 * 窄屏那张卡片里会出现皮肤现造的 views 容器（无 id，restore 时 shell.remove() 连同其中的项一起删），
 * 所以这里先救回落单的节点，再按视口摆放。
 *
 * @return {boolean} 是否已经在目标位置；结构还没建好时返回 false
 */
const placeViewSource = (): boolean => {
	rescueDetached();

	const viewSource: HTMLElement | null = document.querySelector<HTMLElement>('#ca-viewsource');
	const card: HTMLElement | null = document.querySelector<HTMLElement>('#citizen-page-actions-more__card');
	const isNarrow: boolean = window.matchMedia(MOBILE_QUERY).matches;

	if (!viewSource) {
		return false;
	}

	trackedViewSource = viewSource;

	if (isNarrow) {
		/* 窄屏的理想位置是卡片里的「查看」分组；皮肤没折叠时就该在一级列表里 */
		const viewsList: HTMLElement | null =
			card?.querySelector<HTMLElement>('.mw-portlet-views .citizen-menu__content-list') ??
			document.querySelector<HTMLElement>('#p-views .citizen-menu__content-list');

		if (!viewsList || viewsList.contains(viewSource)) {
			return Boolean(viewsList);
		}

		undress(viewSource);

		/* 按原顺序插在「查看历史」之前：append 会把从「更多」搬回来的它排到最末 */
		viewsList.insertBefore(viewSource, viewsList.querySelector<HTMLElement>('#ca-history'));

		return true;
	}

	if (!card || card.contains(viewSource)) {
		return Boolean(card);
	}

	const actionsList: HTMLElement | null = card.querySelector<HTMLElement>('#p-cactions .citizen-menu__content-list');

	if (!actionsList) {
		return false;
	}

	undress(viewSource);
	actionsList.append(viewSource);

	return true;
};

/**
 * 拖窗越过断点时皮肤会先 restore()，监听回调里先救节点、延后一帧再归位。
 * 查询对象留引用，临时对象被回收后 change 监听会一并消失。
 */
let viewportQuery: MediaQueryList | null = null;

const followViewport = (): void => {
	viewportQuery ??= window.matchMedia(MOBILE_QUERY);
	viewportQuery.addEventListener('change', (): void => {
		rescueDetached();
		window.requestAnimationFrame((): void => {
			placeViewSource();
		});
	});
};

/**
 * 等「查看」导航渲染出来再接管。
 *
 * 默认加载的小工具有可能在 DOM 解析到 #p-views 之前就执行，那时查询结果是 null，
 * 建一次就放弃会永远没有入口，所以这里等到节点出现再动手。
 *
 * @param {Function} callback 就绪后的处理
 */
const whenViewsReady = (callback: () => void): void => {
	if (document.querySelector('#ca-view')) {
		callback();

		return;
	}

	const observer: MutationObserver = new MutationObserver((): void => {
		if (document.querySelector('#ca-view')) {
			observer.disconnect();
			callback();
		}
	});

	observer.observe(document.documentElement, {childList: true, subtree: true});
	window.addEventListener(
		'load',
		(): void => {
			observer.disconnect();
			callback();
		},
		{once: true}
	);
};

let dialogShown: boolean = false;
let armTimer: number | null = null;

/* 兜底定时器不清掉的话，用户开完编辑器马上退出，4 秒一到会莫名其妙再弹一次 */
const disarmDialog = (): void => {
	if (armTimer !== null) {
		window.clearTimeout(armTimer);
		armTimer = null;
	}
};

/* VE 激活完成与兜底定时器都会走到这里，弹窗只出一次；关掉之后允许再点再弹 */
const showDialogOnce = (variant: DialogVariant = 'viewsource'): void => {
	disarmDialog();

	if (dialogShown) {
		return;
	}

	dialogShown = true;
	void showCtaDialog((): void => {
		dialogShown = false;
	}, variant);
};

/**
 * VE 退出后地址栏会多一个 variant=…。
 *
 * 它的 viewUrl 是 mw.util.getUrl( pageName ) 算的，本站启用了语言变体，
 * 这个函数会把当前变体拼进地址；和当前变体一致时属于纯冗余，删掉。
 * 用户真选了别的变体时两者不等，保持原样。
 */
const stripRedundantVariant = (): void => {
	window.setTimeout((): void => {
		const url: URL = new URL(location.href);
		const variant: string | null = url.searchParams.get('variant');

		if (variant !== null && variant === mw.config.get('wgUserVariant')) {
			url.searchParams.delete('variant');
			history.replaceState(history.state, '', url.toString());
		}
	}, 0);
};

/**
 * VE 退出时的收尾：收掉还开着的弹窗，再擦掉地址栏的冗余 variant。
 *
 * 弹窗挂在编辑器之上，用户点「阅读」退出时它还盖在页面上，看着就像"又弹了一次"；
 * 退出意味着这次编辑已经结束，留着没有意义。
 */
const onVeExit = (): void => {
	closeCtaDialog();
	stripRedundantVariant();
};

/**
 * 点「编辑」就地开 VE，不整页刷新。
 *
 * VE 在初始化末尾执行 $.extend( mw.libs.ve || {}, init )，把整个 init 对象（含 activateVe）
 * 挂到了 mw.libs.ve 上，因此可以从外面调；它内部会自己 pushState 成 ?veaction=edit 再
 * 调 activateTarget，URL 与整页加载后完全一致。
 *
 * 源码注释写明 mw.libs.ve 属私有、随时可能变动，所以拿不到就退回整页导航；
 * jquery.textSelection 必须先到，activateVe 开头就会读 #wpTextbox1 的选中内容。
 *
 * @param {URL} linkUrl 入口自身的地址，只带 veaction
 */
const openVe = (linkUrl: URL): void => {
	const fallback = (): void => {
		location.href = linkUrl.href;
	};

	mw.loader.using(['jquery.textSelection', 'ext.visualEditor.desktopArticleTarget.init']).then((): void => {
		const {ve} = mw.libs as unknown as {
			ve?: {activateVe?: (mode: string, url: URL) => void; disableWelcomeDialog?: () => void};
		};

		if (typeof ve?.activateVe === 'function') {
			ve.disableWelcomeDialog?.();
			ve.activateVe('visual', linkUrl);
		} else {
			fallback();
		}
	}, fallback);
};

/* VE 站起来之后这个入口就该让位，交回 VE 自己的「切换编辑器」 */
const isVeActive = (): boolean => {
	return Boolean(document.querySelector('.ve-ce-surface'));
};

/**
 * 压掉 VE 自带的欢迎框。
 *
 * 早先在入口地址上挂 vehidebetadialog=1，副作用是 VE 把它记进 viewUrl，
 * 退出编辑器后地址栏残留这个参数；改成调它自己的 API，地址栏就干净了。
 * VE 加载失败时静默放弃，欢迎框弹出来也不影响使用。
 */
const suppressWelcomeDialog = (): void => {
	mw.loader.using('ext.visualEditor.desktopArticleTarget.init').then(
		(): void => {
			const {ve} = mw.libs as unknown as {ve?: {disableWelcomeDialog?: () => void}};

			ve?.disableWelcomeDialog?.();
		},
		(): void => {}
	);
};

/**
 * 挂上「编辑器铺开后再弹一次」的引信。
 *
 * 无刷新路径进页面时 URL 还是阅读页，加载时无法预判，所以点击处也要挂一遍；
 * VE 起不来时由定时器兜底，仍要把「为什么点不动」说清楚。showDialogOnce 自身幂等。
 */
let armed: boolean = false;

const armDialog = (variant: DialogVariant = 'viewsource'): void => {
	if (!armed) {
		armed = true;
		mw.hook('ve.activationComplete').add((): void => {
			showDialogOnce(variant);
		});
	}

	disarmDialog();
	armTimer = window.setTimeout((): void => {
		showDialogOnce(variant);
	}, 4000);
};

/**
 * 接管假编辑按钮的点击：只处理左键原样点击，右键与新标签打开的修饰键点击交回浏览器，
 * 否则「在新标签打开」这类行为会被一并吃掉。
 *
 * altKey 是 accesskey（Alt+V）的触发键，不算新标签修饰键，需要放行。
 *
 * @param {MouseEvent} event 点击事件
 */
const handleEditClick = (event: MouseEvent): void => {
	if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) {
		return;
	}

	const anchor = (event.target as HTMLElement | null)?.closest?.('#ca-edit a') as HTMLAnchorElement | null;

	if (!anchor || isVeActive()) {
		return;
	}

	event.preventDefault();
	/* 有兽的做法：按下就弹，不等编辑器铺开，访客立刻知道为什么要登录 */
	showDialogOnce('edit');
	openVe(new URL(anchor.href));
};

/**
 * 登录用户有真的编辑入口，这个假按钮不该存在，任何接管都不该发生。
 *
 * 弹窗挂在 ve.activationComplete 上：让编辑器先铺开、访客先看见自己能编辑，
 * 再弹登录提示；VE 起不来时由定时器兜底，仍要把「为什么点不动」说清楚。
 */
const initDialog = (): void => {
	if (!mw.user.isAnon()) {
		return;
	}

	/*
	 * 两种落地页分开处理：?veaction=edit 要等编辑器铺开再弹（让访客先看见能编辑），
	 * 而 action=edit 是源码编辑器，没有 VE 可等，直接弹——早先统一丢给 armDialog，
	 * 结果整页导航进来要干等 4 秒兜底定时器，看着就像弹窗没了。
	 */
	if (new URL(location.href).searchParams.has('veaction')) {
		suppressWelcomeDialog();
		armDialog('edit');
	} else if (['edit', 'submit'].includes(wgAction)) {
		showDialogOnce('viewsource');
	}

	document.addEventListener('click', handleEditClick);
	mw.hook('ve.deactivationComplete').add(onVeExit);

	whenViewsReady((): void => {
		createEditPortlet();
		placeViewSource();
		followViewport();
	});
};

export {initDialog};
