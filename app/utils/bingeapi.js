const BINGEAPI_BASE = 'https://bingeapi.st';

export const BINGEAPI_ORIGIN = 'https://bingeapi.st';

function buildBingeapiQuery(options = {}) {
    const params = new URLSearchParams();
    params.set('autoplay', options.autoplay === true || options.autoplay === 1 || options.autoplay === '1' ? '1' : '0');

    const subLang = options.sub_lang === undefined ? 'eng' : options.sub_lang;
    if (subLang) {
        params.set('sub_lang', String(subLang));
        if (options.sub_os !== false && options.sub_os !== 0 && options.sub_os !== '0') {
            params.set('sub_os', '1');
        }
    }

    if (options.skip === 1 || options.skip === true || options.skip === '1') {
        params.set('skip', '1');
    }

    return params.toString();
}

export function buildBingeapiMovieUrl(tmdbId, options = {}) {
    const qs = buildBingeapiQuery(options);
    return qs ? `${BINGEAPI_BASE}/embed/movie/${tmdbId}?${qs}` : `${BINGEAPI_BASE}/embed/movie/${tmdbId}`;
}

export function buildBingeapiTvUrl(tmdbId, season, episode, options = {}) {
    const qs = buildBingeapiQuery(options);
    return qs ? `${BINGEAPI_BASE}/embed/tv/${tmdbId}/${season}/${episode}?${qs}` : `${BINGEAPI_BASE}/embed/tv/${tmdbId}/${season}/${episode}`;
}
