const VIDRIFT_BASE = 'https://embed.vidrift.net';

export const VIDRIFT_ORIGINS = ['https://embed.vidrift.net', 'https://embed.vidrift.in'];

function buildVidriftQuery(options = {}) {
    const params = new URLSearchParams();

    if (options.showTitle === true || options.showTitle === 1 || options.showTitle === '1') {
        params.set('showTitle', '1');
    }
    if (options.download === true || options.download === 1 || options.download === '1') {
        params.set('download', '1');
    }

    const sub = options.sub === undefined ? 'en' : options.sub;
    if (sub) params.set('sub', String(sub));

    params.set('autoplay', options.autoplay === true || options.autoplay === 1 || options.autoplay === '1' ? '1' : '0');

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
