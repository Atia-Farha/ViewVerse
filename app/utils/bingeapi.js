const BINGEAPI_BASE = 'https://bingeapi.st';

export const BINGEAPI_ORIGIN = 'https://bingeapi.st';

function buildBingeapiQuery(options = {}, isTv = false) {
	const params = new URLSearchParams();

	const autoplayEnabled = options.autoplay === true || options.autoplay === 1 || options.autoplay === '1';
	params.set('autoplay', autoplayEnabled ? '1' : '0');

	const subLang = options.sub_lang === undefined ? 'eng' : options.sub_lang;
	if (subLang) {
		params.set('sub_lang', String(subLang));
		if (options.sub_os !== false && options.sub_os !== 0 && options.sub_os !== '0') {
			params.set('sub_os', '1');
		}
	}

	if (options.welcome === true || options.welcome === 1 || options.welcome === '1') {
		params.set('welcome', '1');
	}
	if (options.color) params.set('color', String(options.color));
	if (options.bg) params.set('bg', String(options.bg));
	if (options.theme) params.set('theme', String(options.theme));
	if (options.sub_url) params.set('sub_url', String(options.sub_url));
	if (options.sub_label) params.set('sub_label', String(options.sub_label));
	if (options.servers) params.set('servers', String(options.servers));
	if (options.skip === 1 || options.skip === true || options.skip === '1') params.set('skip', '1');

	if (isTv && (options.autonext === false || options.autonext === 0 || options.autonext === '0')) {
		params.set('autonext', '0');
	}

	return params.toString();
}

export function buildBingeapiMovieUrl(tmdbId, options = {}) {
	const qs = buildBingeapiQuery(options, false);
	return qs ? `${BINGEAPI_BASE}/embed/movie/${tmdbId}?${qs}` : `${BINGEAPI_BASE}/embed/movie/${tmdbId}`;
}

export function buildBingeapiTvUrl(tmdbId, season, episode, options = {}) {
	const qs = buildBingeapiQuery(options, true);
	return qs ? `${BINGEAPI_BASE}/embed/tv/${tmdbId}/${season}/${episode}?${qs}` : `${BINGEAPI_BASE}/embed/tv/${tmdbId}/${season}/${episode}`;
}
