import {actions, illustration} from './ctaDialog.module.less';
import {getMessage, getMessageWithParams} from './i18n';

interface AppInstance {
	mount: (element: Element) => void;
	unmount: () => void;
}

interface VueRuntime {
	createApp: (rootComponent: unknown) => AppInstance;
	h: (component: unknown, props?: Record<string, unknown> | null, children?: unknown) => unknown;
	ref: (value: boolean) => {value: boolean};
}

interface LoadedRuntime {
	vue: VueRuntime;
	CdxDialog: unknown;
}

/* 与阅读列表 CtaDialog 的 getFakeButtonClasses 保持一致 */
const FAKE_BUTTON: string = 'cdx-button cdx-button--fake-button cdx-button--fake-button--enabled';
const PRIMARY_BUTTON: string = `${FAKE_BUTTON} cdx-button--weight-primary cdx-button--action-progressive`;

/* 两种落地场景各配一张图：可视化编辑器用 VE 自带的欢迎插画，查看源代码沿用 wikitext 编辑器图标 */
const ILLUSTRATION_WIKITEXT: string = '/images/b/b8/Betafeatures-icon-WikitextEditor-ltr.svg';
const ILLUSTRATION_VE: string =
	'/w/extensions/VisualEditor/modules/ve-mw/ui/styles/dialogs/images/welcomeSplash-ltr.png';

type DialogVariant = 'edit' | 'viewsource';

/* 当前打开着的那个弹窗的关闭函数，供外部（例如退出编辑器时）主动收掉 */
let activeClose: (() => void) | null = null;

/*
 * Codex/Vue 要现加载，弹窗是异步建出来的。加载途中用户已经退出编辑器时，
 * 回调返回后不能再补一个弹窗上去——递增这个令牌即视为作废。
 */
let dialogToken: number = 0;

/**
 * 关掉当前展示的引导弹窗，并作废正在加载中的那一次；没打开时什么也不做
 */
const closeCtaDialog = (): void => {
	dialogToken += 1;
	activeClose?.();
};

/**
 * 生成「创建账号」与「登录」的跳转链接，参数与阅读列表的账号创建引导保持一致
 *
 * @return {{createAccountUrl: string, loginUrl: string}} 两个跳转地址
 */
const getUrls = (): {createAccountUrl: string; loginUrl: string} => {
	const returnTo: string = mw.config.get('wgPageName');

	return {
		createAccountUrl: mw.util.getUrl('Special:CreateAccount', {
			returnto: returnTo,
			returntoquery: 'readingListsAccountCreationCta=1',
			type: 'signup',
			campaign: 'account-creation-reading-list-cta',
		}),
		loginUrl: mw.util.getUrl('Special:UserLogin', {
			returnto: returnTo,
		}),
	};
};

/**
 * 按需加载 Vue 与 Codex，避免匿名用户首屏为弹窗付出体积
 *
 * @return {Promise<LoadedRuntime | null>} 运行时对象，加载失败时为 null
 */
const loadRuntime = async (): Promise<LoadedRuntime | null> => {
	try {
		const loader = (await mw.loader.using(['@wikimedia/codex', 'vue'])) as unknown as (
			moduleName: string
		) => Record<string, unknown>;

		return {
			vue: loader('vue') as unknown as VueRuntime,
			CdxDialog: loader('@wikimedia/codex')['CdxDialog'],
		};
	} catch (error) {
		mw.log.warn('[LoginToEdit] 加载 Codex 弹窗运行时失败：', error);

		return null;
	}
};

/**
 * 运行时加载失败时退回浏览器原生确认框
 *
 * @param {string} loginUrl 登录页地址
 */
const fallbackToConfirm = (loginUrl: string): void => {
	const accepted: boolean = window.confirm(`${getMessage('DialogTitle')}\n\n${getMessage('DialogMessage')}`);

	if (accepted) {
		window.location.href = loginUrl;
	}
};

/**
 * 弹出与阅读列表「保存页面」同款的登录引导弹窗
 *
 * @param {Function} onClose 弹窗被关闭后回调，供调用方重置「已弹过」标记
 * @param {DialogVariant} variant 落地场景：edit 进可视化编辑器，viewsource 看源码
 */
const showCtaDialog = async (onClose?: () => void, variant: DialogVariant = 'viewsource'): Promise<void> => {
	const token: number = dialogToken;
	const {createAccountUrl, loginUrl} = getUrls();
	const runtime: LoadedRuntime | null = await loadRuntime();

	if (!runtime) {
		fallbackToConfirm(loginUrl);

		return;
	}

	/* 等加载的这几百毫秒里已经被要求关闭了，就别再把弹窗摆上去 */
	if (token !== dialogToken) {
		return;
	}

	const {vue, CdxDialog} = runtime;
	const container: HTMLDivElement = document.createElement('div');
	document.body.append(container);

	const siteName: string = mw.config.get('wgSiteName');
	const isEdit: boolean = variant === 'edit';
	const illustrationPath: string = isEdit ? ILLUSTRATION_VE : ILLUSTRATION_WIKITEXT;
	const subtitleKey = isEdit ? 'DialogSubtitleEdit' : 'DialogSubtitle';
	const messageKey = isEdit ? 'DialogMessageEdit' : 'DialogMessage';

	const instance: {unmount?: () => void} = {};

	const close = (): void => {
		instance.unmount?.();
		container.remove();
		activeClose = null;
		onClose?.();
	};

	activeClose = close;

	const app: AppInstance = vue.createApp({
		setup() {
			const isOpen = vue.ref(true);

			return () => {
				return vue.h(
					CdxDialog,
					{
						open: isOpen.value,
						title: getMessageWithParams('DialogTitle', siteName),
						subtitle: getMessageWithParams(subtitleKey, siteName),
						useCloseButton: true,
						renderInPlace: true,
						'onUpdate:open': (value: boolean): void => {
							if (!value) {
								isOpen.value = false;
								close();
							}
						},
					},
					{
						default: () => {
							return vue.h('div', null, [
								vue.h('p', null, getMessage(messageKey)),
								vue.h('div', {
									class: illustration,
									style: {backgroundImage: `url( ${illustrationPath} )`},
								}),
							]);
						},
						footer: () => {
							return vue.h('div', {class: actions}, [
								vue.h('a', {class: PRIMARY_BUTTON, href: createAccountUrl}, getMessage('Register')),
								vue.h('a', {class: FAKE_BUTTON, href: loginUrl}, getMessage('Login')),
							]);
						},
					}
				);
			};
		},
	});

	instance.unmount = (): void => {
		app.unmount();
	};

	app.mount(container);
};

export type {DialogVariant};
export {showCtaDialog, closeCtaDialog};
