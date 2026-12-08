<script setup>
import { Capacitor, CapacitorHttp } from '@capacitor/core';

const router = useRouter();
const { info: toastInfo, success: toastSuccess, warning: toastWarning } = useToast();

async function checkOtaUpdate(CapApp, CapacitorUpdater) {
    const current = await CapacitorUpdater.current();
    const activeOta = current?.bundle?.version;
    if (activeOta && activeOta !== 'builtin' && localStorage.getItem('viewverse:ota:notified') !== activeOta) {
        localStorage.setItem('viewverse:ota:notified', activeOta);
        toastSuccess(`Updated to ViewVerse ${activeOta}.`);
    }

    const res = await CapacitorHttp.get({ url: 'https://github.com/Atia-Farha/ViewVerse/releases/latest' });
    if (typeof res.url !== 'string' || !res.url.startsWith('https://github.com/Atia-Farha/ViewVerse/releases/tag/')) return;
    const tag = res.url.split('/tag/')[1]?.split(/[?#]/)[0];
    if (!tag || !/^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(tag)) return;

    const { version: nativeVersion } = await CapApp.getInfo();
    if (String(res.data || '').includes('[native]') && nativeVersion !== tag.replace(/^v/, '')) {
        const assetName = Capacitor.getPlatform() === 'ios' ? 'ViewVerse-iOS.ipa' : 'ViewVerse-Android.apk';
        toastWarning(`ViewVerse ${tag} requires reinstalling the app.`, {
            duration: 0,
            actionLabel: 'Download',
            actionUrl: `https://github.com/Atia-Farha/ViewVerse/releases/latest/download/${assetName}`,
        });
        return;
    }

    const installedVersion = localStorage.getItem('viewverse:ota:version') || activeOta;
    if (installedVersion === tag || nativeVersion === tag.replace(/^v/, '')) return;

    const sumRes = await CapacitorHttp.get({ url: 'https://github.com/Atia-Farha/ViewVerse/releases/latest/download/dist.zip.sha256' });
    const checksum = String(sumRes.data || '').trim();
    if (!/^[a-f0-9]{64}$/i.test(checksum)) return;

    const bundle = await CapacitorUpdater.download({
        url: 'https://github.com/Atia-Farha/ViewVerse/releases/latest/download/dist.zip',
        version: tag,
        checksum,
    });
    await CapacitorUpdater.next({ id: bundle.id });
    localStorage.setItem('viewverse:ota:version', tag);
    toastInfo(`Updated to ViewVerse ${tag}. Restart app to apply changes.`);
}

onMounted(async () => {
    const { hydrate } = useWhitelist();
    hydrate();

    if (!Capacitor.isNativePlatform()) return;

    const [{ App: CapApp }, { StatusBar, Style }, { ScreenOrientation }, { CapacitorUpdater }] = await Promise.all([import('@capacitor/app'), import('@capacitor/status-bar'), import('@capacitor/screen-orientation'), import('@capgo/capacitor-updater')]);

    CapacitorUpdater.notifyAppReady().catch(() => {});
    checkOtaUpdate(CapApp, CapacitorUpdater).catch((err) => console.warn('[OTA]', err));

    StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#07070a' }).catch(() => {});
    StatusBar.setStyle({ style: Style.Dark }).catch(() => {});

    CapApp.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack) router.back();
        else CapApp.exitApp();
    });

    if (Capacitor.getPlatform() === 'ios') {
        document.addEventListener('fullscreenchange', () => {
            if (document.fullscreenElement) {
                ScreenOrientation.lock({ orientation: 'landscape' }).catch(() => {});
            } else {
                ScreenOrientation.unlock().catch(() => {});
            }
        });
    }
});
</script>

<template>
    <div>
        <NuxtLoadingIndicator color="#f0b429" :height="3" />
        <NuxtRouteAnnouncer />
        <NuxtLayout>
            <NuxtPage />
        </NuxtLayout>
    </div>
</template>
