<script setup lang="ts">
import { ref } from 'vue';
import { Icon } from '#components';

const logoError = ref(false);
</script>

<template>
  <div class="project-content">
    <div class="project-header">
      <div class="icon-wrap">
        <img
          v-if="!logoError"
          src="/ranzaKord.webp"
          alt="ranzaKord"
          class="brand-logo"
          @error="logoError = true" />
        <Icon v-else name="ph:music-notes-duotone" size="32px" class="brand-icon" />
      </div>
      <div>
        <h3>{{ $t('os.apps.projects.ranzaKord.title') }}</h3>
        <p class="subtitle">{{ $t('os.apps.projects.ranzaKord.description') }}</p>
      </div>
    </div>

    <div class="content-body">
      <div class="info-card">
        <Icon name="ph:info-duotone" size="24px" class="card-icon" />
        <p>{{ $t('os.apps.projects.ranzaKord.details.description') }}</p>
      </div>

      <div class="info-card">
        <Icon name="ph:sliders-horizontal-duotone" size="24px" class="card-icon" />
        <p>{{ $t('os.apps.projects.ranzaKord.details.setup') }}</p>
      </div>

      <div class="info-card">
        <Icon name="ph:star-duotone" size="24px" class="card-icon" />
        <p>{{ $t('os.apps.projects.ranzaKord.details.features') }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.project-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  animation: fade-in 0.4s ease-out forwards;
}

.project-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;

  h3 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
  }

  .subtitle {
    margin: 4px 0 0 0;
    font-size: 0.95rem;
    opacity: 0.8;
  }

  .icon-wrap {
    width: 56px;
    height: 56px;
    background: rgba(236, 72, 153, 0.15);
    padding: 8px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(236, 72, 153, 0.25);
    overflow: hidden;
    flex-shrink: 0;

    .brand-logo {
      width: 100%;
      height: 100%;
      object-fit: contain;
      border-radius: 8px;
    }

    .brand-icon {
      color: #ec4899;
    }
  }
}

.content-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--os-hover);
  padding: 16px;
  border-radius: 12px;
  border: 1px solid var(--os-border-color);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

  .card-icon {
    opacity: 0.7;
    flex-shrink: 0;
    color: #ec4899;
  }

  p {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.4;
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
