const EMBEDWAVE_BASE = 'https://embedwave.cc';

export const EMBEDWAVE_ORIGIN = 'https://embedwave.cc';

function buildEmbedwaveQuery(options = {}) {
	const params = new URLSearchParams();

	if (options.server) {
		params.set('server', String(options.server));
	}

	const autoplayEnabled = options.autoplay === true || options.autoplay === 1 || options.autoplay === '1';
	params.set('autoplay', autoplayEnabled ? '1' : '0');

	const nobrandDisabled = options.nobrand === false || options.nobrand === 0 || options.nobrand === '0';
	if (!nobrandDisabled) {
		params.set('nobrand', '1');
	}

	const sub = options.sub === undefined ? 'en' : options.sub;
	if (sub) {
		params.set('sub', String(sub));
	}

	return params.toString();
}

export function buildEmbedwaveMovieUrl(tmdbId, options = {}) {
	const qs = buildEmbedwaveQuery(options);
	return qs ? `${EMBEDWAVE_BASE}/embed/movie/${tmdbId}?${qs}` : `${EMBEDWAVE_BASE}/embed/movie/${tmdbId}`;
}

export function buildEmbedwaveTvUrl(tmdbId, season, episode, options = {}) {
	const qs = buildEmbedwaveQuery(options);
	return qs ? `${EMBEDWAVE_BASE}/embed/tv/${tmdbId}/${season}/${episode}?${qs}` : `${EMBEDWAVE_BASE}/embed/tv/${tmdbId}/${season}/${episode}`;
}
