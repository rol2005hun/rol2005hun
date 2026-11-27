<template>
  <div class="os-app-loading">
    <div class="loading-emblem">
      <div class="spinner-ring" />
      <div class="spinner-glow" />
      <div class="icon-badge">
        <AppIcon v-if="appId" :app-id="appId" size="38px" />
        <Icon v-else name="ph:app-window-fill" size="38px" />
      </div>
    </div>

    <div class="loading-meta">
      <p v-if="resolvedTitleKey" class="loading-title">{{ $t(resolvedTitleKey) }}</p>
      <div class="loading-bar">
        <div class="loading-bar-fill" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AppIcon from '@/components/features/os/shared/AppIcon.vue';
import { useAppRegistry } from '@/stores/features/os/useAppRegistry';

const props = defineProps<{
  appId?: string;
  titleKey?: string;
}>();

const registry = useAppRegistry();

const resolvedTitleKey = computed(() => {
  if (props.titleKey) return props.titleKey;
  if (!props.appId) return '';
  return registry.getAppById(props.appId)?.nameKey || '';
});
</script>

<style scoped lang="scss">
.os-app-loading {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  color: var(--os-text, #ffffff);
  user-select: none;
  animation: loadingFadeIn 0.2s ease-out;
}

.loading-emblem {
  position: relative;
  width: 84px;
  height: 84px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2.5px solid rgba(255, 255, 255, 0.08);
  border-top-color: var(--os-primary-color, #38bdf8);
  border-right-color: var(--os-primary-color, #38bdf8);
  animation: spinRing 0.9s cubic-bezier(0.55, 0.25, 0.45, 0.75) infinite;
}

.spinner-glow {
  position: absolute;
  inset: 8px;
  border-radius: 50%;
  background: var(--os-primary-color, #38bdf8);
  opacity: 0.14;
  filter: blur(14px);
  animation: pulseGlow 1.8s ease-in-out infinite;
}

.icon-badge {
  position: relative;
  z-index: 1;
  width: 62px;
  height: 62px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--os-text, #ffffff);
}

.loading-meta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.loading-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.3px;
  opacity: 0.85;
}

.loading-bar {
  width: 140px;
  height: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.loading-bar-fill {
  width: 45%;
  height: 100%;
  border-radius: 999px;
  background: var(--os-primary-color, #38bdf8);
  animation: slideBar 1.2s ease-in-out infinite;
}

@keyframes spinRing {
  to {
    transform: rotate(360deg);
  }
}

@keyframes pulseGlow {
  0%,
  100% {
    opacity: 0.1;
    transform: scale(0.95);
  }
  50% {
    opacity: 0.24;
    transform: scale(1.08);
  }
}

@keyframes slideBar {
  0% {
    transform: translateX(-110%);
  }
  100% {
    transform: translateX(240%);
  }
}

@keyframes loadingFadeIn {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
