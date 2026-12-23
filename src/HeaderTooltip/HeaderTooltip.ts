import {scan, watchStickyHeader} from './modules/scan';
import {getBody} from 'ext.gadget.Util';

/**
 * 站点框架层的图标按钮：文字被 `clip` 剪掉、视觉上只剩一个图标，
 * 文案却留在 title 里，只有浏览器原生灰框看得见。
 * 这里统一换成 Tippy，并把 title 末尾的快捷键拆成第二行的键帽。
 *
 * 皮肤范围由 definition.json 的 `skins` 限定为 citizen / vector-2022 / minerva；
 * 编辑器工具栏（可视化编辑器、WikiEditor）自带提示机制，不在此处理。
 */
const boot = (): void => {
	scan();
	watchStickyHeader();
};

void getBody().then(boot);
