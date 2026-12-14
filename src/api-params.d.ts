/**
 * @summary types-mediawiki 1.10.1 把 api_params 作为模块导出，
 * 而上游小工具源码（含 vendor/ 下的代码）按全局类型直接使用。
 * 这里补成全局声明，避免 vue-tsc 报 TS2304。
 */
import type {
	ApiOptionsParams as ApiOptionsParamsModule,
	ApiParseParams as ApiParseParamsModule,
	ApiQueryRevisionsParams as ApiQueryRevisionsParamsModule,
} from 'types-mediawiki/api_params';
import type {ApiQueryUsersParams as ApiQueryUsersParamsModule} from 'types-mediawiki';

declare global {
	type ApiOptionsParams = ApiOptionsParamsModule;
	type ApiParseParams = ApiParseParamsModule;
	type ApiQueryRevisionsParams = ApiQueryRevisionsParamsModule;
	type ApiQueryUsersParams = ApiQueryUsersParamsModule;
}

export {};
