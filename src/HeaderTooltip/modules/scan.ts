import {SELECTORS, STICKY_BUTTON_SELECTOR, STICKY_CONTAINER_IDS} from './constant';
import type {ReferenceElement} from 'tippy.js';
import {attach} from './attach';

/** 全量扫一遍当前文档里的框架层按钮 */
const scan = (): void => {
	for (const selector of SELECTORS) {
		for (const element of document.querySelectorAll<HTMLElement>(selector)) {
			attach(element);
		}
	}
};

/**
 * 公民浮动标题栏里的按钮是 cloneNode 出来的副本，Tippy 实例不会跟过去
 *
 * 盯住两个镜像容器：克隆体插入时补挂，移除时销毁旧实例，
 * 免得实例一直挂在已经离树的节点上。
 */
const watchStickyHeader = (): void => {
	for (const id of STICKY_CONTAINER_IDS) {
		const container = document.querySelector<HTMLElement>(`#${id}`);

		if (!container) {
			continue;
		}

		for (const element of container.querySelectorAll<HTMLElement>(STICKY_BUTTON_SELECTOR)) {
			attach(element);
		}

		const observer = new MutationObserver((records: MutationRecord[]): void => {
			for (const record of records) {
				for (const node of record.addedNodes) {
					if (!(node instanceof HTMLElement)) {
						continue;
					}

					if (node.matches(STICKY_BUTTON_SELECTOR)) {
						attach(node);
					}

					for (const element of node.querySelectorAll<HTMLElement>(STICKY_BUTTON_SELECTOR)) {
						attach(element);
					}
				}

				for (const node of record.removedNodes) {
					if (node instanceof HTMLElement) {
						(node as ReferenceElement)._tippy?.destroy();
					}
				}
			}
		});

		observer.observe(container, {childList: true});
	}
};

export {scan, watchStickyHeader};
