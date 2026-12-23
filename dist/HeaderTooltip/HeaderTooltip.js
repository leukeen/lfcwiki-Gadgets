/**
 * SPDX-License-Identifier: CC-BY-SA-4.0
 * _addText: '{{Gadget Header|license=CC-BY-SA-4.0}}'
 *
 * @author 04fromLF <i.s4.pw>
 * @source {@link https://github.com/leukeen/lfcwiki-Gadgets/tree/master/src/HeaderTooltip}
 * @base {@link https://wiki.leukeen.com/MediaWiki:Gadget-HeaderTooltip.js}
 * @license CC-BY-SA-4.0 {@link https://wiki.leukeen.com/H:CC-BY-SA-4.0}
 */
/**
 * +------------------------------------------------------------+
 * |            === WARNING: GLOBAL GADGET FILE ===             |
 * +------------------------------------------------------------+
 * |       All changes should be made in the repository,        |
 * |                otherwise they will be lost.                |
 * +------------------------------------------------------------+
 * |        Changes to this page may affect many users.         |
 * | Please discuss changes by opening an issue before editing. |
 * +------------------------------------------------------------+
 */
/* <nowiki> */

(() => {

"use strict";

// dist/HeaderTooltip/HeaderTooltip.js
//! src/HeaderTooltip/modules/constant.ts
var SELECTORS = [
  ".cdx-button--icon-only",
  ".citizen-header__logo a",
  // 通知徽章只在登录后渲染，没有 icon-only 类，不单列就会继续弹原生灰框
  ".citizen-header .citizen-echo-notification-badge",
  ".citizen-header .citizen-dropdown-summary",
  ".citizen-page-actions .citizen-dropdown-summary",
  ".citizen-page-actions #citizen-share",
  ".citizen-page-actions a.cdx-button",
  // 浮动标题栏左侧的返回顶部块：有 title 却没有 icon-only 类，需单独列出，
  // 否则浮动栏里只有右侧按钮有提示，左侧这一块仍在弹浏览器原生灰框
  ".citizen-sticky-header-backtotop"
];
var ZERO_WIDTH = /[\u200B-\u200F\uFEFF]/g;
var STICKY_CONTAINER_IDS = ["citizen-sticky-header-more", "citizen-sticky-header-languages"];
var STICKY_BUTTON_SELECTOR = ".citizen-dropdown-summary";
var KBD_STYLE = "display:block;text-align:center";
//! src/HeaderTooltip/modules/parseTitle.ts
var KEY_SUFFIX_REGEXP = /^(.*?)\s*\[([A-Za-z0-9+/_-]+)\]\s*$/;
var parseTitle = (raw) => {
  let text = String(raw !== null && raw !== void 0 ? raw : "").replace(ZERO_WIDTH, "").trim();
  let key = "";
  const matched = KEY_SUFFIX_REGEXP.exec(text);
  if (matched) {
    const [, matchedText = "", matchedKey = ""] = matched;
    text = matchedText.trim();
    key = matchedKey.split(/[-+]/).filter(Boolean).map((part) => {
      return part.slice(0, 1).toUpperCase() + part.slice(1).toLowerCase();
    }).join("+");
  }
  return {
    text,
    key
  };
};
//! src/HeaderTooltip/modules/buildContent.ts
var canUseKeyboard = () => {
  return !window.matchMedia || window.matchMedia("(hover: hover) and (pointer: fine)").matches;
};
var buildContent = (raw) => {
  const {
    text,
    key
  } = parseTitle(raw);
  const box = document.createElement("div");
  const line = document.createElement("span");
  line.textContent = text;
  box.append(line);
  if (key && canUseKeyboard()) {
    const kbd = document.createElement("kbd");
    kbd.textContent = `[${key}]`;
    kbd.setAttribute("style", KBD_STYLE);
    box.append(document.createElement("br"), kbd);
  }
  return box;
};
//! src/HeaderTooltip/modules/i18n.ts
var import_ext_gadget = require("ext.gadget.i18n");
var getI18nMessages = () => {
  return {
    ShortcutAriaLabel: (0, import_ext_gadget.localize)({
      en: "$1, shortcut $2",
      "zh-hans": "$1，快捷键 $2",
      "zh-hant": "$1，快速鍵 $2"
    })
  };
};
var i18nMessages = getI18nMessages();
var getMessage = (key) => {
  return i18nMessages[key] || key;
};
//! src/HeaderTooltip/modules/readRaw.ts
var readClickTarget = (element) => {
  var _source$textContent;
  const selector = element.dataset["mwCitizenClickTarget"];
  if (!selector) {
    return "";
  }
  const source = document.querySelector(selector);
  if (!source) {
    return "";
  }
  return source.getAttribute("title") || source.dataset["lfcTooltip"] || ((_source$textContent = source.textContent) !== null && _source$textContent !== void 0 ? _source$textContent : "").trim();
};
var readRaw = (element) => {
  const title = element.getAttribute("title");
  if (title !== null && title !== void 0 && title.trim()) {
    return title;
  }
  const cached = element.dataset["lfcTooltip"];
  if (cached) {
    return cached;
  }
  const label = element.getAttribute("aria-label");
  if (label !== null && label !== void 0 && label.trim()) {
    return label;
  }
  const mirrored = readClickTarget(element);
  if (mirrored) {
    return mirrored;
  }
  if (element.classList.contains("cdx-button--icon-only")) {
    var _element$textContent;
    return ((_element$textContent = element.textContent) !== null && _element$textContent !== void 0 ? _element$textContent : "").trim();
  }
  return "";
};
//! src/HeaderTooltip/modules/attach.ts
var import_ext_gadget2 = require("ext.gadget.Tippy");
var formatAriaLabel = (text, key) => {
  if (!key) {
    return text;
  }
  return getMessage("ShortcutAriaLabel").replace("$1", () => {
    return text;
  }).replace("$2", () => {
    return key;
  });
};
var migrate = (element) => {
  const title = element.getAttribute("title");
  if (!title) {
    return;
  }
  const {
    text,
    key
  } = parseTitle(title);
  element.dataset["lfcTooltip"] = title;
  element.setAttribute("aria-label", formatAriaLabel(text, key));
  element.removeAttribute("title");
};
var attach = (element) => {
  if (element._lfcHeaderTip || !readRaw(element)) {
    return;
  }
  element._lfcHeaderTip = true;
  (0, import_ext_gadget2.tippy)(element, {
    content: () => {
      return buildContent(readRaw(element));
    },
    placement: "bottom",
    arrow: true,
    onCreate: (instance) => {
      migrate(instance.reference);
    },
    onShow: (instance) => {
      instance.setContent(buildContent(readRaw(instance.reference)));
    }
  });
};
//! src/HeaderTooltip/modules/scan.ts
var scan = () => {
  for (const selector of SELECTORS) {
    for (const element of document.querySelectorAll(selector)) {
      attach(element);
    }
  }
};
var watchStickyHeader = () => {
  for (const id of STICKY_CONTAINER_IDS) {
    const container = document.querySelector(`#${id}`);
    if (!container) {
      continue;
    }
    for (const element of container.querySelectorAll(STICKY_BUTTON_SELECTOR)) {
      attach(element);
    }
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement)) {
            continue;
          }
          if (node.matches(STICKY_BUTTON_SELECTOR)) {
            attach(node);
          }
          for (const element of node.querySelectorAll(STICKY_BUTTON_SELECTOR)) {
            attach(element);
          }
        }
        for (const node of record.removedNodes) {
          if (node instanceof HTMLElement) {
            var _node$_tippy;
            (_node$_tippy = node._tippy) === null || _node$_tippy === void 0 || _node$_tippy.destroy();
          }
        }
      }
    });
    observer.observe(container, {
      childList: true
    });
  }
};
//! src/HeaderTooltip/HeaderTooltip.ts
var import_ext_gadget3 = require("ext.gadget.Util");
var boot = () => {
  scan();
  watchStickyHeader();
};
void (0, import_ext_gadget3.getBody)().then(boot);

})();

/* </nowiki> */

