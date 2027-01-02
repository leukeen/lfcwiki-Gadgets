import './LoginToEdit.less';
import {getBody} from 'ext.gadget.Util';
import {initDialog} from './modules/initDialog';

let started: boolean = false;

/**
 * 匿名访客才需要这层提示；已登录用户什么都不做。
 *
 * 幂等：getBody 与 DOMContentLoaded 两条路都可能先到，只认第一次。
 */
const boot = (): void => {
	if (started) {
		return;
	}

	started = true;

	const {wgUserName} = mw.config.get() as {wgUserName: string | null};

	if (wgUserName) {
		return;
	}

	// 标识匿名访客，供样式层把只读 VE 的光标规则限定在访客侧；登录用户不挂这个类，规则不命中
	document.documentElement.classList.add('logintoedit-anon');

	initDialog();
};

void getBody().then(boot);

/* getBody 依赖 ext.gadget.Util 的加载，包一层 DOM 就绪兜底，避免某一侧没触发就永远没有入口 */
if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', boot, {once: true});
} else {
	boot();
}
