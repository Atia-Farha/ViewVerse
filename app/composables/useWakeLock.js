export function useWakeLock(active) {
    let sentinel = null;

    async function acquire() {
        if (typeof window === 'undefined' || document.visibilityState !== 'visible' || !toValue(active)) return;
        window.AndroidKeepAwake?.setKeepScreenOn(true);
        window.webkit?.messageHandlers?.iosKeepAwake?.postMessage(true);
        if (!navigator.wakeLock || sentinel) return;
        try {
            const s = await navigator.wakeLock.request('screen');
            if (!toValue(active) || document.visibilityState !== 'visible') {
                s.release().catch(() => {});
                return;
            }
            sentinel = s;
            s.addEventListener('release', () => {
                if (sentinel === s) sentinel = null;
            });
        } catch {}
    }

    function release() {
        if (typeof window === 'undefined') return;
        window.AndroidKeepAwake?.setKeepScreenOn(false);
        window.webkit?.messageHandlers?.iosKeepAwake?.postMessage(false);
        if (sentinel) {
            const s = sentinel;
            sentinel = null;
            s.release().catch(() => {});
        }
    }

    function onVisibilityChange() {
        if (document.visibilityState === 'visible' && toValue(active)) {
            acquire();
        } else if (document.visibilityState !== 'visible') {
            release();
        }
    }

    onMounted(() => {
        document.addEventListener('visibilitychange', onVisibilityChange);
        watch(
            () => Boolean(toValue(active)),
            (on) => (on ? acquire() : release()),
            { immediate: true }
        );
    });

    onBeforeUnmount(() => {
        document.removeEventListener('visibilitychange', onVisibilityChange);
        release();
    });
}
