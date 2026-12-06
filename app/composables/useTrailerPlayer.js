const YT_ORIGIN = 'https://www.youtube-nocookie.com';

export function useTrailerPlayer() {
    const trailerRef = ref(null);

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
		
        if ((data?.event === 'infoDelivery' && data.info?.playerState === 0) || (data?.event === 'onStateChange' && data.info === 0)) {
            trailerRef.value?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'stopVideo', args: [] }), YT_ORIGIN);
        }
    }

    onMounted(() => window.addEventListener('message', onMessage));
    onBeforeUnmount(() => window.removeEventListener('message', onMessage));

    return { trailerRef, onTrailerLoad };
}
