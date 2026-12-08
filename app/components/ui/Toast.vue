<script setup>
import { Capacitor } from '@capacitor/core';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-vue-next';

const { toasts, remove } = useToast();
const isNative = ref(false);

onMounted(() => {
    isNative.value = Capacitor.isNativePlatform();
});

const ICONS = {
    success: CircleCheck,
    error: CircleAlert,
    warning: TriangleAlert,
    info: Info,
};

function getToastIcon(type) {
    return ICONS[type] || Info;
}

function isSafeActionUrl(raw) {
    if (typeof raw !== 'string' || !raw) return false;
    if (raw.startsWith('/') && !raw.startsWith('//')) return true;
    try {
        const url = new URL(raw);
        return url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
        return false;
    }
}
</script>

<template>
    <Teleport to="body">
        <div class="toast-region" :class="{ 'toast-region--top': isNative }" aria-live="polite" aria-label="Notifications" role="region">
            <TransitionGroup name="toast" tag="div" class="toast-list">
                <div v-for="toast in toasts" :key="toast.id" class="toast" :class="`toast--${toast.type}`" role="status" aria-atomic="true">
                    <component :is="getToastIcon(toast.type)" class="toast__icon" :size="18" :stroke-width="1.75" aria-hidden="true" />
                    <span class="toast__message">{{ toast.message }}</span>
                    <a v-if="isSafeActionUrl(toast.actionUrl)" :href="toast.actionUrl" target="_blank" rel="noopener noreferrer" class="toast__action">
                        {{ toast.actionLabel || 'Open' }}
                    </a>
                    <button type="button" class="toast__close" aria-label="Dismiss" @click="remove(toast.id)">
                        <X :size="14" :stroke-width="1.75" aria-hidden="true" />
                    </button>
                </div>
            </TransitionGroup>
        </div>
    </Teleport>
</template>

<style scoped>
.toast-region {
    position: fixed;
    bottom: calc(24px + var(--bottom-nav-height, 0px));
    right: 24px;
    z-index: 9999;
    pointer-events: none;
}

.toast-region--top {
    top: calc(var(--topbar-height, 56px) + 16px + env(safe-area-inset-top, 0px));
    bottom: auto;
    right: 24px;
}

.toast-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: flex-end;
}

.toast {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    min-width: 280px;
    max-width: min(420px, calc(100vw - 48px));
    padding: 14px 16px;
    background-color: var(--color-bg-elevated);
    border: 1px solid var(--color-line);
    border-left-width: 3px;
    color: var(--color-surface-50);
    font-family: var(--font-sans);
    font-size: 0.88rem;
    line-height: 1.45;
    pointer-events: all;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
}

.toast--success {
    border-left-color: var(--color-success);
}
.toast--error {
    border-left-color: var(--color-danger);
}
.toast--warning {
    border-left-color: var(--color-warning);
}
.toast--info {
    border-left-color: var(--color-brand);
}

.toast__icon {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    margin-top: 1px;
}

.toast--success .toast__icon {
    color: var(--color-success);
}
.toast--error .toast__icon {
    color: var(--color-danger);
}
.toast--warning .toast__icon {
    color: var(--color-warning);
}
.toast--info .toast__icon {
    color: var(--color-brand);
}

.toast__message {
    flex: 1;
    min-width: 0;
    color: var(--color-surface-200);
}

.toast__action {
    flex-shrink: 0;
    color: var(--color-brand);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 3px;
    transition: color 500ms ease-in-out;
}

.toast__action:hover {
    color: var(--color-brand-hover);
}

.toast__close {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    background: transparent;
    border: 0;
    color: var(--color-surface-500);
    cursor: pointer;
    padding: 0;
    transition: color 500ms ease-in-out;
}

.toast__close:hover {
    color: var(--color-surface-200);
}

.toast__close svg {
    width: 14px;
    height: 14px;
}

.toast-enter-active {
    transition:
        opacity 250ms ease,
        transform 250ms ease;
}
.toast-leave-active {
    transition:
        opacity 500ms ease-in-out,
        transform 500ms ease-in-out;
}
.toast-enter-from {
    opacity: 0;
    transform: translateX(24px);
}
.toast-leave-to {
    opacity: 0;
    transform: translateX(24px);
}
</style>
