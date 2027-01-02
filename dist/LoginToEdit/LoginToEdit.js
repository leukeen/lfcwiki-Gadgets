/**
 * SPDX-License-Identifier: CC-BY-SA-4.0
 * _addText: '{{Gadget Header|license=CC-BY-SA-4.0}}'
 *
 * @upstream {@link https://git.qiuwen.net.cn/InterfaceAdmin/QiuwenGadgets/src/branch/master/src/LoginToEdit}
 * @source {@link https://github.com/leukeen/lfcwiki-Gadgets/tree/master/src/LoginToEdit}
 * @license CC-BY-SA-4.0 {@link https://wiki.leukeen.com/H:CC-BY-SA-4.0}
 */

/**
 * 本小工具改编自求闻百科 QiuwenGadgets 的 LoginToEdit（CC-BY-SA-4.0），
 * 弹窗部分改用阅读列表扩展（ReadingLists）的 CtaDialog 样式实现。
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

// dist/LoginToEdit/LoginToEdit.js
//! src/LoginToEdit/LoginToEdit.ts
var import_ext_gadget2 = require("ext.gadget.Util");
//! src/LoginToEdit/modules/ctaDialog.module.less
var actions = "ctaDialog-module__actions_wtJz3q__4100";
var illustration = "ctaDialog-module__illustration_wtJz3q__4100";
//! src/LoginToEdit/modules/i18n.ts
var import_ext_gadget = require("ext.gadget.i18n");
var getI18nMessages = () => {
  return {
    DialogTitle: (0, import_ext_gadget.localize)({
      en: "Welcome to $1!",
      "zh-hans": "欢迎来到$1！",
      "zh-hant": "歡迎來到$1！"
    }),
    DialogSubtitle: (0, import_ext_gadget.localize)({
      en: "You can help the community improve $1 by editing and creating entries.",
      "zh-hans": "您可以通过编辑与创建条目，来帮助社区完善$1。",
      "zh-hant": "您可以透過編輯與建立條目，來幫助社群完善$1。"
    }),
    DialogSubtitleEdit: (0, import_ext_gadget.localize)({
      en: "Anyone can edit and create entries. Thank you for helping the community improve $1.",
      "zh-hans": "人人可编辑与创建条目，感谢您帮助社区完善$1。",
      "zh-hant": "人人皆可編輯與建立條目，感謝您協助完善$1。"
    }),
    DialogMessage: (0, import_ext_gadget.localize)({
      en: "Please log in or create an account to start contributing.",
      "zh-hans": "请登录或创建账号以开始贡献。",
      "zh-hant": "請登入或建立帳號以開始貢獻。"
    }),
    DialogMessageEdit: (0, import_ext_gadget.localize)({
      en: "Log in or create an account to start contributing right away.",
      "zh-hans": "登录或创建账号即刻参与贡献。",
      "zh-hant": "登入或建立帳號即可參與貢獻。"
    }),
    Register: (0, import_ext_gadget.localize)({
      en: "Create account",
      "zh-hans": "创建账号",
      "zh-hant": "建立帳號"
    }),
    Login: (0, import_ext_gadget.localize)({
      en: "Log in",
      "zh-hans": "登录",
      "zh-hant": "登入"
    }),
    Edit: (0, import_ext_gadget.localize)({
      en: "Edit",
      "zh-hans": "编辑",
      "zh-hant": "編輯"
    }),
    EditTooltip: (0, import_ext_gadget.localize)({
      en: "Edit this page",
      "zh-hans": "编辑该页面",
      "zh-hant": "編輯此頁面"
    })
  };
};
var i18nMessages = getI18nMessages();
var getMessage = (key) => {
  return i18nMessages[key] || key;
};
var getMessageWithParams = (key, ...params) => {
  return params.reduce((message, param, index) => {
    return message.replace(new RegExp(`\\$${index + 1}`, "g"), param);
  }, getMessage(key));
};
//! src/LoginToEdit/modules/ctaDialog.ts
var FAKE_BUTTON = "cdx-button cdx-button--fake-button cdx-button--fake-button--enabled";
var PRIMARY_BUTTON = `${FAKE_BUTTON} cdx-button--weight-primary cdx-button--action-progressive`;
var ILLUSTRATION_WIKITEXT = "/images/b/b8/Betafeatures-icon-WikitextEditor-ltr.svg";
var ILLUSTRATION_VE = "/w/extensions/VisualEditor/modules/ve-mw/ui/styles/dialogs/images/welcomeSplash-ltr.png";
var activeClose = null;
var dialogToken = 0;
var closeCtaDialog = () => {
  dialogToken += 1;
  activeClose === null || activeClose === void 0 || activeClose();
};
var getUrls = () => {
  const returnTo = mw.config.get("wgPageName");
  return {
    createAccountUrl: mw.util.getUrl("Special:CreateAccount", {
      returnto: returnTo,
      returntoquery: "readingListsAccountCreationCta=1",
      type: "signup",
      campaign: "account-creation-reading-list-cta"
    }),
    loginUrl: mw.util.getUrl("Special:UserLogin", {
      returnto: returnTo
    })
  };
};
var loadRuntime = async () => {
  try {
    const loader = await mw.loader.using(["@wikimedia/codex", "vue"]);
    return {
      vue: loader("vue"),
      CdxDialog: loader("@wikimedia/codex")["CdxDialog"]
    };
  } catch (error) {
    mw.log.warn("[LoginToEdit] 加载 Codex 弹窗运行时失败：", error);
    return null;
  }
};
var fallbackToConfirm = (loginUrl) => {
  const accepted = window.confirm(`${getMessage("DialogTitle")}

${getMessage("DialogMessage")}`);
  if (accepted) {
    window.location.href = loginUrl;
  }
};
var showCtaDialog = async (onClose, variant = "viewsource") => {
  const token = dialogToken;
  const {
    createAccountUrl,
    loginUrl
  } = getUrls();
  const runtime = await loadRuntime();
  if (!runtime) {
    fallbackToConfirm(loginUrl);
    return;
  }
  if (token !== dialogToken) {
    return;
  }
  const {
    vue,
    CdxDialog
  } = runtime;
  const container = document.createElement("div");
  document.body.append(container);
  const siteName = mw.config.get("wgSiteName");
  const isEdit = variant === "edit";
  const illustrationPath = isEdit ? ILLUSTRATION_VE : ILLUSTRATION_WIKITEXT;
  const subtitleKey = isEdit ? "DialogSubtitleEdit" : "DialogSubtitle";
  const messageKey = isEdit ? "DialogMessageEdit" : "DialogMessage";
  const instance = {};
  const close = () => {
    var _instance$unmount;
    (_instance$unmount = instance.unmount) === null || _instance$unmount === void 0 || _instance$unmount.call(instance);
    container.remove();
    activeClose = null;
    onClose === null || onClose === void 0 || onClose();
  };
  activeClose = close;
  const app = vue.createApp({
    setup() {
      const isOpen = vue.ref(true);
      return () => {
        return vue.h(CdxDialog, {
          open: isOpen.value,
          title: getMessageWithParams("DialogTitle", siteName),
          subtitle: getMessageWithParams(subtitleKey, siteName),
          useCloseButton: true,
          renderInPlace: true,
          "onUpdate:open": (value) => {
            if (!value) {
              isOpen.value = false;
              close();
            }
          }
        }, {
          default: () => {
            return vue.h("div", null, [vue.h("p", null, getMessage(messageKey)), vue.h("div", {
              class: illustration,
              style: {
                backgroundImage: `url( ${illustrationPath} )`
              }
            })]);
          },
          footer: () => {
            return vue.h("div", {
              class: actions
            }, [vue.h("a", {
              class: PRIMARY_BUTTON,
              href: createAccountUrl
            }, getMessage("Register")), vue.h("a", {
              class: FAKE_BUTTON,
              href: loginUrl
            }, getMessage("Login"))]);
          }
        });
      };
    }
  });
  instance.unmount = () => {
    app.unmount();
  };
  app.mount(container);
};
//! src/LoginToEdit/modules/initDialog.ts
var {
  wgAction
} = mw.config.get();
var MOBILE_QUERY = "( max-width: 1119.98px )";
var getVeEditHref = () => {
  const encoded = encodeURIComponent(mw.config.get("wgPageName")).replace(/%2F/g, "/").replace(/%3A/g, ":");
  const path = mw.config.get("wgArticlePath").replace("$1", encoded);
  return `${path}?veaction=edit`;
};
var createEditPortlet = () => {
  const list = document.querySelector("#p-views .citizen-menu__content-list");
  const template = document.querySelector("#ca-view");
  if (!list || !template || document.querySelector("#ca-edit")) {
    return;
  }
  const item = template.cloneNode(true);
  item.id = "ca-edit";
  item.classList.remove("selected");
  const anchor = item.querySelector("a");
  if (!anchor) {
    return;
  }
  const editLabel = getMessage("Edit");
  const editTooltip = getMessage("EditTooltip");
  for (const attribute of ["title", "data-lfc-tooltip"]) {
    anchor.removeAttribute(attribute);
  }
  anchor.setAttribute("href", getVeEditHref());
  anchor.setAttribute("accesskey", "v");
  anchor.setAttribute("title", `${editTooltip}​[alt-v]`);
  anchor.setAttribute("aria-label", editTooltip);
  const icon = anchor.querySelector(".citizen-ui-icon");
  if (icon) {
    icon.className = "citizen-ui-icon mw-ui-icon-wikimedia-edit";
  }
  const label = anchor.lastElementChild;
  if (label && label !== icon) {
    label.textContent = editLabel;
  }
  list.prepend(item);
};
var BUTTON_CHROME = /* @__PURE__ */ new WeakMap();
var undress = (item) => {
  for (const anchor of item.querySelectorAll("a")) {
    if (!BUTTON_CHROME.has(anchor)) {
      BUTTON_CHROME.set(anchor, anchor.className);
    }
    anchor.className = anchor.className.split(/\s+/).filter((className) => {
      return Boolean(className) && !className.startsWith("cdx-button") && !className.startsWith("citizen-cdx-button");
    }).join(" ");
  }
};
var redressed = (item) => {
  for (const anchor of item.querySelectorAll("a")) {
    const chrome = BUTTON_CHROME.get(anchor);
    if (chrome !== void 0) {
      anchor.className = chrome;
    }
  }
};
var trackedViewSource = null;
var rescueDetached = () => {
  const item = trackedViewSource;
  if (!item || document.contains(item)) {
    return;
  }
  const list = document.querySelector("#p-views .citizen-menu__content-list");
  if (!list) {
    return;
  }
  redressed(item);
  list.append(item);
};
var placeViewSource = () => {
  rescueDetached();
  const viewSource = document.querySelector("#ca-viewsource");
  const card = document.querySelector("#citizen-page-actions-more__card");
  const isNarrow = window.matchMedia(MOBILE_QUERY).matches;
  if (!viewSource) {
    return false;
  }
  trackedViewSource = viewSource;
  if (isNarrow) {
    var _card$querySelector;
    const viewsList = (_card$querySelector = card === null || card === void 0 ? void 0 : card.querySelector(".mw-portlet-views .citizen-menu__content-list")) !== null && _card$querySelector !== void 0 ? _card$querySelector : document.querySelector("#p-views .citizen-menu__content-list");
    if (!viewsList || viewsList.contains(viewSource)) {
      return Boolean(viewsList);
    }
    undress(viewSource);
    viewsList.insertBefore(viewSource, viewsList.querySelector("#ca-history"));
    return true;
  }
  if (!card || card.contains(viewSource)) {
    return Boolean(card);
  }
  const actionsList = card.querySelector("#p-cactions .citizen-menu__content-list");
  if (!actionsList) {
    return false;
  }
  undress(viewSource);
  actionsList.append(viewSource);
  return true;
};
var viewportQuery = null;
var followViewport = () => {
  viewportQuery !== null && viewportQuery !== void 0 ? viewportQuery : viewportQuery = window.matchMedia(MOBILE_QUERY);
  viewportQuery.addEventListener("change", () => {
    rescueDetached();
    window.requestAnimationFrame(() => {
      placeViewSource();
    });
  });
};
var whenViewsReady = (callback) => {
  if (document.querySelector("#ca-view")) {
    callback();
    return;
  }
  const observer = new MutationObserver(() => {
    if (document.querySelector("#ca-view")) {
      observer.disconnect();
      callback();
    }
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
  window.addEventListener("load", () => {
    observer.disconnect();
    callback();
  }, {
    once: true
  });
};
var dialogShown = false;
var armTimer = null;
var disarmDialog = () => {
  if (armTimer !== null) {
    window.clearTimeout(armTimer);
    armTimer = null;
  }
};
var showDialogOnce = (variant = "viewsource") => {
  disarmDialog();
  if (dialogShown) {
    return;
  }
  dialogShown = true;
  void showCtaDialog(() => {
    dialogShown = false;
  }, variant);
};
var stripRedundantVariant = () => {
  window.setTimeout(() => {
    const url = new URL(location.href);
    const variant = url.searchParams.get("variant");
    if (variant !== null && variant === mw.config.get("wgUserVariant")) {
      url.searchParams.delete("variant");
      history.replaceState(history.state, "", url.toString());
    }
  }, 0);
};
var onVeExit = () => {
  closeCtaDialog();
  stripRedundantVariant();
};
var openVe = (linkUrl) => {
  const fallback = () => {
    location.href = linkUrl.href;
  };
  mw.loader.using(["jquery.textSelection", "ext.visualEditor.desktopArticleTarget.init"]).then(() => {
    const {
      ve
    } = mw.libs;
    if (typeof (ve === null || ve === void 0 ? void 0 : ve.activateVe) === "function") {
      var _ve$disableWelcomeDia;
      (_ve$disableWelcomeDia = ve.disableWelcomeDialog) === null || _ve$disableWelcomeDia === void 0 || _ve$disableWelcomeDia.call(ve);
      ve.activateVe("visual", linkUrl);
    } else {
      fallback();
    }
  }, fallback);
};
var isVeActive = () => {
  return Boolean(document.querySelector(".ve-ce-surface"));
};
var suppressWelcomeDialog = () => {
  mw.loader.using("ext.visualEditor.desktopArticleTarget.init").then(() => {
    var _ve$disableWelcomeDia2;
    const {
      ve
    } = mw.libs;
    ve === null || ve === void 0 || (_ve$disableWelcomeDia2 = ve.disableWelcomeDialog) === null || _ve$disableWelcomeDia2 === void 0 || _ve$disableWelcomeDia2.call(ve);
  }, () => {
  });
};
var armed = false;
var armDialog = (variant = "viewsource") => {
  if (!armed) {
    armed = true;
    mw.hook("ve.activationComplete").add(() => {
      showDialogOnce(variant);
    });
  }
  disarmDialog();
  armTimer = window.setTimeout(() => {
    showDialogOnce(variant);
  }, 4e3);
};
var handleEditClick = (event) => {
  var _event$target, _event$target$closest;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) {
    return;
  }
  const anchor = (_event$target = event.target) === null || _event$target === void 0 || (_event$target$closest = _event$target.closest) === null || _event$target$closest === void 0 ? void 0 : _event$target$closest.call(_event$target, "#ca-edit a");
  if (!anchor || isVeActive()) {
    return;
  }
  event.preventDefault();
  showDialogOnce("edit");
  openVe(new URL(anchor.href));
};
var initDialog = () => {
  if (!mw.user.isAnon()) {
    return;
  }
  if (new URL(location.href).searchParams.has("veaction")) {
    suppressWelcomeDialog();
    armDialog("edit");
  } else if (["edit", "submit"].includes(wgAction)) {
    showDialogOnce("viewsource");
  }
  document.addEventListener("click", handleEditClick);
  mw.hook("ve.deactivationComplete").add(onVeExit);
  whenViewsReady(() => {
    createEditPortlet();
    placeViewSource();
    followViewport();
  });
};
//! src/LoginToEdit/LoginToEdit.ts
var started = false;
var boot = () => {
  if (started) {
    return;
  }
  started = true;
  const {
    wgUserName
  } = mw.config.get();
  if (wgUserName) {
    return;
  }
  document.documentElement.classList.add("logintoedit-anon");
  initDialog();
};
void (0, import_ext_gadget2.getBody)().then(boot);
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, {
    once: true
  });
} else {
  boot();
}

})();

/* </nowiki> */

