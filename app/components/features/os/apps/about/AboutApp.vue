<template>
  <div class="about-app">
    <div class="about-header">
      <div class="os-logo">
        <Icon name="ph:desktop-fill" size="48" />
      </div>
      <div class="os-info">
        <h1>ranzakOS</h1>
        <div class="version-row">
          <p class="version">{{ $t('os.apps.about.version') }}: 3.8.0 (Build 2026.11)</p>
          <button class="changelog-btn" @click="openChangelog">
            <Icon name="ph:list-dashes-bold" size="14" />
            {{ $t('os.apps.about.viewChangelog') }}
          </button>
        </div>
        <p class="copyright">{{ $t('os.apps.about.copyright') }}</p>
      </div>
    </div>

    <div class="about-content">
      <div class="welcome-banner">
        <div class="welcome-icon">
          <Icon name="ph:sparkle-fill" size="24" />
        </div>
        <div class="welcome-body">
          <h3>{{ $t('os.apps.about.welcomeTitle') }}</h3>
          <p>{{ $t('os.apps.about.welcomeNotice') }}</p>
          <button class="welcome-feedback-btn" @click="openContact">
            <Icon name="ph:chat-circle-text-fill" size="16" />
            <span>{{ $t('os.apps.about.sendFeedback') }}</span>
          </button>
        </div>
      </div>

      <div class="info-section">
        <h2>{{ $t('os.apps.about.systemInfo') }}</h2>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">{{ $t('os.apps.about.osType') }}:</span>
            <span class="value">Web-based Desktop Environment</span>
          </div>
          <div class="info-item">
            <span class="label">{{ $t('os.apps.about.kernel') }}:</span>
            <span class="value">Vue 3 / Browser</span>
          </div>
          <div class="info-item">
            <span class="label">{{ $t('os.apps.about.processor') }}:</span>
            <span class="value">Nuxt 4/5 Engine</span>
          </div>
          <div v-if="deviceInfo.userAgent" class="info-item">
            <span class="label">{{ $t('os.apps.about.browser') }}:</span>
            <span class="value">{{ browserName }}</span>
          </div>
        </div>
      </div>

      <div class="info-section legacy-section">
        <h2>{{ $t('os.apps.about.legacy.title') }}</h2>
        <p class="legacy-desc">{{ $t('os.apps.about.legacy.desc') }}</p>

        <div class="legacy-buttons">
          <button class="legacy-btn v1" @click="bootLegacy('https://v1.ranzak.dev')">
            <Icon name="ph:monitor-fill" size="20" />
            <span>ranzakOS v1</span>
          </button>

          <button class="legacy-btn v2" @click="bootLegacy('https://v2.ranzak.dev')">
            <Icon name="ph:monitor-fill" size="20" />
            <span>ranzakOS v2</span>
          </button>
        </div>
      </div>

      <div class="info-section">
        <h2>{{ $t('os.apps.about.credits') }}</h2>
        <p class="credits-text">{{ $t('os.apps.about.creditsText') }}</p>
        <div class="author-credits">
          <Icon name="ph:laptop-fill" size="20" />
          <i18n-t keypath="os.apps.about.developedByLine" tag="span">
            <template #author>
              <strong>ranzak</strong>
            </template>
          </i18n-t>
        </div>
        <div class="links">
          <button class="os-button contact-me-btn" @click="openContact">
            <Icon name="ph:envelope-simple-fill" size="20" />
            {{ $t('os.apps.about.contactMe') }}
          </button>
          <a href="https://github.com/rol2005hun" target="_blank" rel="noopener noreferrer">
            <Icon name="ph:github-logo-fill" size="20" />
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/roland-adalbert-rany%C3%A1k-9a2726373/"
            target="_blank"
            rel="noopener noreferrer">
            <Icon name="ph:linkedin-logo-fill" size="20" />
            LinkedIn
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useDevice } from '@/composables/features/os/useDevice';
import { useSystemStore } from '@/stores/features/os/useSystemStore';
import { useWindowStore } from '@/stores/features/os/useWindowStore';
import { useAppRegistry } from '@/stores/features/os/useAppRegistry';

const deviceInfo = useDevice();
const systemStore = useSystemStore();
const windowStore = useWindowStore();
const registryStore = useAppRegistry();

const browserName = computed(() => {
  const ua = deviceInfo.userAgent.value;
  if (!ua) return 'Unknown';

  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('SamsungBrowser')) return 'Samsung Browser';
  if (ua.includes('Opera') || ua.includes('OPR')) return 'Opera';
  if (ua.includes('Trident') || ua.includes('MSIE')) return 'Internet Explorer';
  if (ua.includes('Edge')) return 'Edge';
  if (ua.includes('Chrome')) return 'Chrome';
  if (ua.includes('Safari')) return 'Safari';

  return 'Unknown Browser';
});

const bootLegacy = (url: string) => {
  systemStore.bootLegacyOS(url);
};

const openChangelog = () => {
  const appConfig = registryStore.getAppById('changelog');
  if (appConfig) {
    windowStore.openWindow({
      id: `changelog-${Date.now()}`,
      appId: appConfig.id,
      titleKey: appConfig.nameKey,
      width: appConfig.defaultWidth || 650,
      height: appConfig.defaultHeight || 550
    });
  }
};

const openContact = () => {
  const appConfig = registryStore.getAppById('contact');
  if (appConfig) {
    windowStore.openWindow({
      id: `contact-${Date.now()}`,
      appId: appConfig.id,
      titleKey: appConfig.nameKey,
      width: appConfig.defaultWidth || 500,
      height: appConfig.defaultHeight || 650
    });
  }
};
</script>

<style scoped lang="scss">
.about-app {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: var(--os-window-bg);
  color: var(--os-text);
  overflow-y: auto;
}

.welcome-banner {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 18px 20px;
  border-radius: 16px;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--os-primary-color, #3b82f6) 18%, transparent),
    rgba(255, 255, 255, 0.03)
  );
  border: 1px solid color-mix(in srgb, var(--os-primary-color, #3b82f6) 32%, transparent);
  margin-bottom: 24px;

  @media (max-width: 520px) {
    flex-direction: column;
    gap: 12px;
  }

  .welcome-icon {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--os-primary-color, #3b82f6) 22%, transparent);
    color: var(--os-primary-color, #60a5fa);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .welcome-body {
    flex: 1;

    h3 {
      margin: 0 0 6px 0;
      font-size: 16px;
      font-weight: 700;
    }

    p {
      margin: 0 0 12px 0;
      font-size: 13.5px;
      line-height: 1.55;
      color: color-mix(in srgb, var(--os-text) 80%, transparent);
    }
  }

  .welcome-feedback-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 14px;
    border-radius: 10px;
    border: none;
    background: var(--os-primary-color, #3b82f6);
    color: var(--os-primary-text, #fff);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.16s ease;

    &:hover {
      filter: brightness(1.1);
      transform: translateY(-1px);
    }
  }
}

.about-header {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 32px 32px 28px;
  background: linear-gradient(to bottom, rgba(255,255,255,0.04), transparent);
  border-bottom: 1px solid var(--os-border-color);

  @media (max-width: 600px) {
    flex-direction: column;
    text-align: center;
    padding: 20px;
    gap: 15px;
  }

  .os-logo {
    width: 80px;
    height: 80px;
    border-radius: 20px;
    background: linear-gradient(135deg, #4f46e5, #3b82f6);
    display: flex;
    justify-content: center;
    align-items: center;
    color: white;
    box-shadow: 0 12px 30px rgba(79, 70, 229, 0.4), 0 0 0 1px rgba(255,255,255,0.1);
    flex-shrink: 0;
  }

  .os-info {
    h1 {
      margin: 0 0 6px 0;
      font-size: 26px;
      font-weight: 700;
      letter-spacing: -0.5px;
    }

    .version-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 4px;

      @media (max-width: 600px) {
        justify-content: center;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 8px;
      }

      .version {
        font-size: 14px;
        font-weight: 500;
        margin: 0;
        opacity: 0.75;
      }

      .changelog-btn {
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 3px 10px;
        font-size: 12px;
        font-weight: 600;
        background: rgba(255,255,255,0.07);
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 20px;
        color: var(--os-text);
        cursor: pointer;
        transition: all 0.18s ease;
        font-family: inherit;

        &:hover {
          background: rgba(255,255,255,0.12);
          transform: translateY(-1px);
        }

        &:active {
          transform: scale(0.96);
        }
      }
    }

    p {
      margin: 0;
      opacity: 0.6;

      &.copyright {
        font-size: 12px;
      }
    }
  }
}

.about-content {
  padding: 28px 32px;
  display: flex;
  flex-direction: column;
  gap: 28px;

  @media (max-width: 600px) {
    padding: 20px;
    gap: 20px;
  }
}

.info-section {
  h2 {
    margin: 0 0 14px 0;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    opacity: 0.4;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--os-border-color);
  }
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;

  .info-item {
    display: flex;
    justify-content: space-between;
    padding: 10px 14px;
    background: rgba(255, 255, 255, 0.04);
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.07);

    .label {
      opacity: 0.55;
      font-size: 13px;
    }

    .value {
      font-weight: 500;
      font-size: 13px;
    }
  }
}

.legacy-section {
  .legacy-desc {
    color: color-mix(in srgb, var(--os-text) 70%, transparent);
    font-size: 14px;
    line-height: 1.5;
    margin-bottom: 16px;
  }

  .legacy-buttons {
    display: flex;
    gap: 12px;

    @media (max-width: 600px) {
      flex-direction: column;
    }

    .legacy-btn {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      padding: 20px 16px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 14px;
      color: var(--os-text);
      cursor: pointer;
      transition: all 0.2s ease;
      font-family: inherit;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);

        &.v1 {
          border-color: #f59e0b;
          color: #f59e0b;
          background: rgba(245, 158, 11, 0.08);
        }
        &.v2 {
          border-color: #10b981;
          color: #10b981;
          background: rgba(16, 185, 129, 0.08);
        }
      }

      &:active {
        transform: scale(0.97);
      }

      span {
        font-weight: 600;
        font-size: 15px;
      }
    }
  }
}

.credits-text {
  line-height: 1.6;
  color: color-mix(in srgb, var(--os-text) 70%, transparent);
  font-size: 14px;
  margin-bottom: 14px;
}

.author-credits {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: rgba(79, 70, 229, 0.08);
  border-left: 3px solid #4f46e5;
  border-radius: 0 10px 10px 0;
  margin-bottom: 20px;
}

.links {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;

  @media (max-width: 600px) {
    flex-direction: column;
    gap: 8px;

    a,
    .contact-me-btn {
      justify-content: center;
      text-align: center;
    }
  }

  a,
  .contact-me-btn {
    display: flex;
    align-items: center;
    gap: 7px;
    color: var(--os-primary-color, #60a5fa);
    text-decoration: none;
    padding: 8px 16px;
    background: color-mix(in srgb, var(--os-primary-color, #60a5fa) 10%, transparent);
    border-radius: 10px;
    border: 1px solid color-mix(in srgb, var(--os-primary-color, #60a5fa) 20%, transparent);
    font-size: 13px;
    font-weight: 500;
    font-family: inherit;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: color-mix(in srgb, var(--os-primary-color, #60a5fa) 18%, transparent);
      transform: translateY(-1px);
      border-color: color-mix(in srgb, var(--os-primary-color, #60a5fa) 35%, transparent);
    }

    &:active {
      transform: scale(0.96);
    }
  }
}
</style>
