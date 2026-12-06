<script setup>
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

const router = useRouter();
const { info: toastInfo, warning: toastWarning } = useToast();

async function checkOtaUpdate() {
    const res = await fetch('https://api.github.com/repos/Atia-Farha/ViewVerse/releases/latest');
    if (!res.ok) return;
    const release = await res.json();
    const tag = release?.tag_name;
    if (!tag) return;

    const { version: nativeVersion } = await CapApp.getInfo();
    const tagVersion = tag.replace(/^v/, '');
    if (release.body?.includes('[native]') && nativeVersion !== tagVersion) {
        const assetName = Capacitor.getPlatform() === 'ios' ? 'ViewVerse-iOS.ipa' : 'ViewVerse-Android.apk';
        const nativeAsset = release?.assets?.find((a) => a.name === assetName);
        toastWarning(`ViewVerse ${tag} requires reinstalling the app.`, {
            duration: 0,
            actionLabel: 'Download',
            actionUrl: nativeAsset?.browser_download_url || release.html_url,
        });
        return;
    }

    const asset = release?.assets?.find((a) => a.name === 'dist.zip');
    if (!asset?.browser_download_url) return;

    const current = await CapacitorUpdater.current();
    const installedVersion = localStorage.getItem('viewverse:ota:version') || current?.bundle?.version;
    if (installedVersion === tag) return;

    const bundle = await CapacitorUpdater.download({ url: asset.browser_download_url, version: tag });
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
