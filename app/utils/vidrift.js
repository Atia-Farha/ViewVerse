const VIDRIFT_BASE = 'https://embed.vidrift.net';

export const VIDRIFT_ORIGINS = ['https://embed.vidrift.net', 'https://embed.vidrift.in'];

function buildVidriftQuery(options = {}) {
	const params = new URLSearchParams();

	if (options.title) params.set('title', String(options.title));
	if (options.brand) params.set('brand', String(options.brand));
	if (options.brandLogo) params.set('brandLogo', String(options.brandLogo));
	if (options.brandColor) params.set('brandColor', String(options.brandColor));
	if (options.poster) params.set('poster', String(options.poster));
	if (options.watermark !== undefined && options.watermark !== false) {
		params.set('watermark', options.watermark === true ? '1' : String(options.watermark));
	}
	if (options.showTitle === true || options.showTitle === 1 || options.showTitle === '1') {
		params.set('showTitle', '1');
	}
	if (options.exit === true || options.exit === 1 || options.exit === '1') {
		params.set('exit', '1');
	}
	if (options.download === true || options.download === 1 || options.download === '1') {
		params.set('download', '1');
	}
	if (options.uiScale !== undefined) params.set('uiScale', String(options.uiScale));
	if (options.caps === false || options.caps === 0 || options.caps === '0') {
		params.set('caps', '0');
	}
	if (options.controlBg) params.set('controlBg', String(options.controlBg));
	if (options.font) params.set('font', String(options.font));
	if (options.muted === true || options.muted === 1 || options.muted === '1') {
		params.set('muted', '1');
	}
	const sub = options.sub === undefined ? 'en' : options.sub;
	if (sub) params.set('sub', String(sub));

	const autoplayEnabled = options.autoplay === true || options.autoplay === 1 || options.autoplay === '1';
	params.set('autoplay', autoplayEnabled ? '1' : '0');
	if (options.autonext === false || options.autonext === 0 || options.autonext === '0') {
		params.set('autonext', '0');
	}
	if (options.dub === true || options.dub === 1 || options.dub === '1') {
		params.set('dub', '1');
	}

	return params.toString();
}

export function buildVidriftMovieUrl(tmdbId, options = {}) {
	const qs = buildVidriftQuery(options);
	return qs ? `${VIDRIFT_BASE}/embed/movie/${tmdbId}?${qs}` : `${VIDRIFT_BASE}/embed/movie/${tmdbId}`;
}

export function buildVidriftTvUrl(tmdbId, season, episode, options = {}) {
	const qs = buildVidriftQuery(options);
	return qs ? `${VIDRIFT_BASE}/embed/tv/${tmdbId}/${season}/${episode}?${qs}` : `${VIDRIFT_BASE}/embed/tv/${tmdbId}/${season}/${episode}`;
}
