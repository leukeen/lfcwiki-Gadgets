import {localize} from 'ext.gadget.i18n';

const getI18nMessages = () => {
	return {
		ShortcutAriaLabel: localize({
			en: '$1, shortcut $2',
			'zh-hans': '$1，快捷键 $2',
			'zh-hant': '$1，快速鍵 $2',
		}),
	};
};

const i18nMessages = getI18nMessages();

const getMessage: GetMessages<typeof i18nMessages> = (key) => {
	return i18nMessages[key] || key;
};

export {getMessage};
