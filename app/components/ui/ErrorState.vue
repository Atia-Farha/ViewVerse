<script setup>
import { AlertCircle } from 'lucide-vue-next';

const props = defineProps({
    title: { type: String, default: 'Something went wrong' },
    message: { type: String, default: 'Unable to load content. Please check your connection and try again.' },
    showRetry: { type: Boolean, default: true },
});

defineEmits(['retry']);

const displayTitle = computed(() => props.title?.trim() || 'Something went wrong');

const displayMessage = computed(() => {
    const raw = props.message?.trim();
    if (!raw) return 'Unable to load content. Please check your connection and try again.';
    if (raw.toLowerCase() === displayTitle.value.toLowerCase()) {
        return 'Unable to load content. Please check your connection and try again.';
    }
    return raw;
});
</script>

<template>
    <div class="error-state" role="alert">
        <div class="error-state__content">
            <div class="error-state__icon" aria-hidden="true">
                <AlertCircle size="48" stroke-width="1.25" />
            </div>
            <h3 class="error-state__title">
                {{ displayTitle }}
            </h3>
            <p class="error-state__message">
                {{ displayMessage }}
            </p>
            <Button v-if="showRetry" variant="primary" size="md" @click="$emit('retry')">Try again</Button>
        </div>
    </div>
</template>

<style scoped>
.error-state {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 60vh;
    padding: 48px 16px;
    text-align: center;
    color: var(--color-surface-200);
}

.error-state__content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    width: 100%;
    max-width: 36rem;
}

.error-state__icon {
    color: var(--color-warning);
    margin-bottom: 4px;
}

.error-state__title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.35rem;
    font-weight: 500;
    color: var(--color-surface-50);
    letter-spacing: -0.01em;
}

.error-state__message {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.6;
    color: var(--color-surface-400);
}
</style>
