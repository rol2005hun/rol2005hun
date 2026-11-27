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
          src="/ranzaKonnect.webp"
          alt="ranzaKonnect"
          class="brand-logo"
          @error="logoError = true" />
        <Icon v-else name="ph:shield-check-duotone" size="32px" class="brand-icon" />
      </div>
      <div>
        <h3>{{ $t('os.apps.projects.ranzaKonnect.title') }}</h3>
        <p class="subtitle">{{ $t('os.apps.projects.ranzaKonnect.description') }}</p>
      </div>
    </div>

    <div class="content-body">
      <div class="info-card">
        <Icon name="ph:info-duotone" size="24px" class="card-icon" />
        <p>{{ $t('os.apps.projects.ranzaKonnect.details.description') }}</p>
      </div>

      <div class="info-card">
        <Icon name="ph:key-duotone" size="24px" class="card-icon" />
        <p>{{ $t('os.apps.projects.ranzaKonnect.details.protocols') }}</p>
      </div>

      <div class="info-card">
        <Icon name="ph:star-duotone" size="24px" class="card-icon" />
        <p>{{ $t('os.apps.projects.ranzaKonnect.details.features') }}</p>
      </div>

      <div class="endpoints-box">
        <div class="endpoints-title">
          <Icon name="ph:plugs-connected-duotone" size="18px" />
          <span>OpenID Connect Discovery</span>
        </div>
        <div class="endpoint-list">
          <div class="endpoint-row">
            <span class="ep-label">Issuer</span>
            <code>https://konnect.ranzak.dev</code>
          </div>
          <div class="endpoint-row">
            <span class="ep-label">Authorize</span>
            <code>/oauth/authorize</code>
          </div>
          <div class="endpoint-row">
            <span class="ep-label">Token / Userinfo</span>
            <code>/api/oauth/token · /api/oauth/userinfo</code>
          </div>
          <div class="endpoint-row">
            <span class="ep-label">JWKS / Revoke</span>
            <code>/api/oauth/jwks · /api/oauth/revoke</code>
          </div>
        </div>
      </div>

      <div class="links-grid">
        <a href="https://konnect.ranzak.dev" target="_blank" class="action-btn highlight">
          <Icon name="ph:globe-fill" size="20px" />
          <span>konnect.ranzak.dev</span>
        </a>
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
    background: rgba(34, 197, 94, 0.15);
    padding: 8px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(34, 197, 94, 0.25);
    overflow: hidden;
    flex-shrink: 0;

    .brand-logo {
      width: 100%;
      height: 100%;
      object-fit: contain;
      border-radius: 8px;
    }

    .brand-icon {
      color: #22c55e;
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
    color: #22c55e;
  }

  p {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.4;
  }
}

.endpoints-box {
  background: rgba(0, 0, 0, 0.22);
  border: 1px solid var(--os-border-color);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.endpoints-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #4ade80;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.endpoint-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.endpoint-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.85rem;
  flex-wrap: wrap;

  .ep-label {
    opacity: 0.65;
    font-weight: 500;
  }

  code {
    font-family: 'Cascadia Code', 'Fira Code', monospace;
    font-size: 0.8rem;
    background: rgba(255, 255, 255, 0.06);
    padding: 3px 8px;
    border-radius: 6px;
    color: #86efac;
  }
}

.links-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 4px;

  .action-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    border-radius: 8px;
    background: var(--os-hover);
    color: var(--os-text);
    text-decoration: none;
    font-weight: 500;
    transition: all 0.2s ease;
    border: 1px solid var(--os-border-color);

    &:hover {
      background: rgba(255, 255, 255, 0.15);
      transform: translateY(-2px);
    }

    &.highlight {
      background: rgba(34, 197, 94, 0.2);
      border-color: rgba(34, 197, 94, 0.3);
      color: #86efac;

      &:hover {
        background: rgba(34, 197, 94, 0.3);
      }
    }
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
