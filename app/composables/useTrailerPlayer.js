const YT_ORIGIN = 'https://www.youtube-nocookie.com';

export function useTrailerPlayer() {
    const trailerRef = ref(null);
    const isPlaying = ref(false);

    useWakeLock(isPlaying);

    function onTrailerLoad() {
        trailerRef.value?.contentWindow?.postMessage(JSON.stringify({ event: 'listening' }), YT_ORIGIN);
    }

    function onMessage(event) {
        if (event.origin !== YT_ORIGIN || event.source !== trailerRef.value?.contentWindow) return;
        let data;
        try {
            data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        } catch {
            return;
        }

        const state = data?.event === 'infoDelivery' ? data.info?.playerState : data?.event === 'onStateChange' ? data.info : undefined;
        if (state === 1) {
            isPlaying.value = true;
        } else if (state === 0 || state === 2 || state === -1) {
            isPlaying.value = false;
        }
        if (state === 0) {
            trailerRef.value?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'stopVideo', args: [] }), YT_ORIGIN);
        }
    }

    onMounted(() => window.addEventListener('message', onMessage));
    onBeforeUnmount(() => window.removeEventListener('message', onMessage));

    return { trailerRef, onTrailerLoad };
}
