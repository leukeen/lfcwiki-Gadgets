import {localize} from 'ext.gadget.i18n';

const getI18nMessages = () => {
	return {
		DialogTitle: localize({
			en: 'Welcome to $1!',
			'zh-hans': '欢迎来到$1！',
			'zh-hant': '歡迎來到$1！',
		}),
		DialogSubtitle: localize({
			en: 'You can help the community improve $1 by editing and creating entries.',
			'zh-hans': '您可以通过编辑与创建条目，来帮助社区完善$1。',
			'zh-hant': '您可以透過編輯與建立條目，來幫助社群完善$1。',
		}),
		DialogSubtitleEdit: localize({
			en: 'Anyone can edit and create entries. Thank you for helping the community improve $1.',
			'zh-hans': '人人可编辑与创建条目，感谢您帮助社区完善$1。',
			'zh-hant': '人人皆可編輯與建立條目，感謝您協助完善$1。',
		}),
		DialogMessage: localize({
			en: 'Please log in or create an account to start contributing.',
			'zh-hans': '请登录或创建账号以开始贡献。',
			'zh-hant': '請登入或建立帳號以開始貢獻。',
		}),
		DialogMessageEdit: localize({
			en: 'Log in or create an account to start contributing right away.',
			'zh-hans': '登录或创建账号即刻参与贡献。',
			'zh-hant': '登入或建立帳號即可參與貢獻。',
		}),
		Register: localize({
			en: 'Create account',
			'zh-hans': '创建账号',
			'zh-hant': '建立帳號',
		}),
		Login: localize({
			en: 'Log in',
			'zh-hans': '登录',
			'zh-hant': '登入',
		}),
		Edit: localize({
			en: 'Edit',
			'zh-hans': '编辑',
			'zh-hant': '編輯',
		}),
		EditTooltip: localize({
			en: 'Edit this page',
			'zh-hans': '编辑该页面',
			'zh-hant': '編輯此頁面',
		}),
	};
};

const i18nMessages = getI18nMessages();

const getMessage: GetMessages<typeof i18nMessages> = (key) => {
	return i18nMessages[key] || key;
};

const getMessageWithParams = (key: keyof typeof i18nMessages, ...params: string[]): string => {
	return params.reduce<string>((message: string, param: string, index: number): string => {
		return message.replace(new RegExp(`\\$${index + 1}`, 'g'), param);
	}, getMessage(key));
};

export {getMessage, getMessageWithParams};
