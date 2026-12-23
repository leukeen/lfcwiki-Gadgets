import {buildContent} from './buildContent';
import {getMessage} from './i18n';
import {parseTitle} from './parseTitle';
import {readRaw} from './readRaw';
import {tippy} from 'ext.gadget.Tippy';

/**
 * 把正文与快捷键拼成读屏用的一句话
 *
 * 两边都是页面内容，替换用函数形式传入，免得 `$&`、`$1` 这类替换模式被当成占位符解析。
 *
 * @param {string} text 按钮正文
 * @param {string} key 规范化后的快捷键
 * @return {string}
 */
const formatAriaLabel = (text: string, key: string): string => {
	if (!key) {
		return text;
	}

	return getMessage('ShortcutAriaLabel')
		.replace('$1', () => {
			return text;
		})
		.replace('$2', () => {
			return key;
		});
};

/**
 * 把 title 迁到 aria-label，原值存进 data 属性后删掉 title
 *
 * 留着 title，浏览器原生灰框会和 Tippy 一起弹；而 aria-label 对读屏仍然有效，
 * 快捷键在 label 里拼成一句完整的话，不靠方括号暗示。
 *
 * @param {HTMLElement} element 要迁移的按钮
 */
const migrate = (element: HTMLElement): void => {
	const title = element.getAttribute('title');

	if (!title) {
		return;
	}

	const {text, key} = parseTitle(title);

	element.dataset['lfcTooltip'] = title;
	element.setAttribute('aria-label', formatAriaLabel(text, key));
	element.removeAttribute('title');
};

/**
 * 给单个元素挂提示，幂等
 *
 * 内容读在回调里而不是挂载时一次性取走：公民浮动栏的按钮是克隆体，
 * 文案可能晚于实例出现，每次显示重算一遍才不会拿到空串。
 *
 * @param {HTMLElement} element 目标按钮
 */
const attach = (element: HTMLElement): void => {
	if (element._lfcHeaderTip || !readRaw(element)) {
		return;
	}

	element._lfcHeaderTip = true;

	tippy(element, {
		content: (): HTMLElement => {
			return buildContent(readRaw(element));
		},
		placement: 'bottom',
		arrow: true,
		onCreate: (instance): void => {
			migrate(instance.reference as HTMLElement);
		},
		onShow: (instance): void => {
			instance.setContent(buildContent(readRaw(instance.reference as HTMLElement)));
		},
	});
};

export {attach};
