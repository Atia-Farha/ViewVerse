<script setup>
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

const router = useRouter();
const { info: toastInfo, warning: toastWarning } = useToast();

async function checkOtaUpdate() {
    const res = await CapacitorHttp.get({ url: 'https://github.com/Atia-Farha/ViewVerse/releases/latest' });
    const tag = res.url?.split('/tag/')[1]?.split(/[?#]/)[0];
    if (!tag) return;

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

    const current = await CapacitorUpdater.current();
    const installedVersion = localStorage.getItem('viewverse:ota:version') || current?.bundle?.version;
    if (installedVersion === tag) return;

    const bundle = await CapacitorUpdater.download({
        url: 'https://github.com/Atia-Farha/ViewVerse/releases/latest/download/dist.zip',
        version: tag,
    });
    await CapacitorUpdater.set(bundle);
    localStorage.setItem('viewverse:ota:version', tag);
    toastInfo(`ViewVerse ${tag} downloaded — restart app to apply.`);
}

onMounted(() => {
    const { hydrate } = useWhitelist();
    hydrate();

    if (!Capacitor.isNativePlatform()) return;

    CapacitorUpdater.notifyAppReady().catch(() => {});
    checkOtaUpdate().catch(() => {});

    StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#07070a' }).catch(() => {});
    StatusBar.setStyle({ style: Style.Dark }).catch(() => {});

    CapApp.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack) router.back();
        else CapApp.exitApp();
    });

    document.addEventListener('fullscreenchange', () => {
        if (document.fullscreenElement) {
            ScreenOrientation.lock({ orientation: 'landscape' }).catch(() => {});
        } else {
            ScreenOrientation.unlock().catch(() => {});
        }
    });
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
