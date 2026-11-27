<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Icon } from '#components';

const { t } = useI18n();

const form = ref({
  name: '',
  email: '',
  subject: '',
  message: ''
});

const isSubmitting = ref(false);
const isSuccess = ref(false);
const errorMsg = ref('');

const submitForm = async () => {
  if (!form.value.email || !form.value.message) return;

  isSubmitting.value = true;
  errorMsg.value = '';

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        access_key: 'ae185f12-8f87-4bcc-b262-7895f32158ad',
        name: form.value.name,
        email: form.value.email,
        subject: form.value.subject,
        message: form.value.message,
        from_name: 'ranzakOS Contact Form'
      })
    });

    const result = await response.json();
    if (result.success) {
      isSuccess.value = true;
    } else {
      errorMsg.value = result.message || 'Failed to send message';
    }
  } catch {
    errorMsg.value = 'Network error. Please try again.';
  } finally {
    isSubmitting.value = false;
  }
};

const resetForm = () => {
  isSuccess.value = false;
  errorMsg.value = '';
  form.value = {
    name: '',
    email: '',
    subject: '',
    message: ''
  };
};
</script>

<template>
  <div class="app-container contact-app">
    <div class="ambient-glow" />

    <div v-if="!isSuccess" class="contact-card glass-panel">
      <div class="contact-header">
        <div class="header-icon-box">
          <Icon name="ph:envelope-open-duotone" class="header-icon" />
        </div>
        <h2>{{ t('os.apps.contact.title') }}</h2>
        <p>{{ t('os.apps.contact.subtitle') }}</p>
      </div>

      <form class="contact-form" @submit.prevent="submitForm">
        <div class="form-row">
          <div class="input-wrap">
            <Icon name="ph:user-bold" class="input-icon" />
            <input
              v-model="form.name"
              type="text"
              :placeholder="t('os.apps.contact.form.name')"
              class="os-input with-icon" />
          </div>
          <div class="input-wrap">
            <Icon name="ph:at-bold" class="input-icon" />
            <input
              v-model="form.email"
              type="email"
              required
              :placeholder="t('os.apps.contact.form.email')"
              class="os-input with-icon" />
          </div>
        </div>

        <div class="input-wrap">
          <Icon name="ph:chat-teardrop-text-bold" class="input-icon" />
          <input
            v-model="form.subject"
            type="text"
            :placeholder="t('os.apps.contact.form.subject')"
            class="os-input with-icon" />
        </div>

        <div class="input-wrap">
          <textarea
            v-model="form.message"
            required
            :placeholder="t('os.apps.contact.form.message')"
            class="os-input textarea"
            rows="5"></textarea>
        </div>

        <p v-if="errorMsg" class="error-banner">
          <Icon name="ph:warning-circle-fill" />
          <span>{{ errorMsg }}</span>
        </p>

        <button type="submit" class="os-button submit-btn" :disabled="isSubmitting">
          <Icon v-if="isSubmitting" name="ph:spinner-gap-bold" class="spinner" />
          <Icon v-else name="ph:paper-plane-right-fill" />
          <span>
            {{
              isSubmitting ? t('os.apps.contact.form.sending') : t('os.apps.contact.form.submit')
            }}
          </span>
        </button>
      </form>
    </div>

    <div v-else class="success-panel glass-panel">
      <div class="success-icon-wrapper">
        <Icon name="ph:check-circle-fill" class="success-icon" />
      </div>
      <h2>{{ t('os.apps.contact.form.successTitle') }}</h2>
      <p>{{ t('os.apps.contact.form.successMessage') }}</p>
      <button class="os-button back-btn" @click="resetForm">
        <Icon name="ph:arrow-left-bold" />
        <span>{{ t('os.apps.contact.form.back') }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.app-container.contact-app {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  height: 100%;
  padding: 28px 20px;
  background: var(--os-window-bg);
  overflow-y: auto;
  box-sizing: border-box;
}

.ambient-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(
    circle at 50% 0%,
    color-mix(in srgb, var(--os-primary-color, #3b82f6) 14%, transparent),
    transparent 65%
  );
  z-index: 0;
}

.glass-panel {
  position: relative;
  z-index: 1;
  margin: auto;
  width: 100%;
  max-width: 520px;
  padding: 28px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.035);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.09);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.28);
  display: flex;
  flex-direction: column;
  gap: 22px;
  box-sizing: border-box;

  @media (max-width: 520px) {
    padding: 20px 16px;
    border-radius: 16px;
  }
}

.contact-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;

  .header-icon-box {
    width: 56px;
    height: 56px;
    border-radius: 16px;
    background: color-mix(in srgb, var(--os-primary-color, #3b82f6) 16%, transparent);
    border: 1px solid color-mix(in srgb, var(--os-primary-color, #3b82f6) 30%, transparent);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 4px;
    box-shadow: 0 8px 24px color-mix(in srgb, var(--os-primary-color, #3b82f6) 18%, transparent);
  }

  .header-icon {
    font-size: 28px;
    color: var(--os-primary-color, #60a5fa);
  }

  h2 {
    margin: 0;
    font-size: 1.55rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--os-text);
  }

  p {
    margin: 0;
    color: color-mix(in srgb, var(--os-text) 65%, transparent);
    font-size: 0.9rem;
    line-height: 1.45;
  }
}

.contact-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;

  .input-icon {
    position: absolute;
    left: 13px;
    font-size: 15px;
    color: color-mix(in srgb, var(--os-text) 45%, transparent);
    pointer-events: none;
    transition: color 0.2s ease;
  }

  &:focus-within .input-icon {
    color: var(--os-primary-color, #60a5fa);
  }
}

.os-input {
  width: 100%;
  box-sizing: border-box;
  padding: 11px 14px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: var(--os-text);
  font-family: inherit;
  font-size: 0.92rem;
  transition: all 0.2s ease;
  outline: none;

  &.with-icon {
    padding-left: 38px;
  }

  &::placeholder {
    color: color-mix(in srgb, var(--os-text) 40%, transparent);
  }

  &:focus {
    background: rgba(0, 0, 0, 0.34);
    border-color: var(--os-primary-color, #3b82f6);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--os-primary-color, #3b82f6) 16%, transparent);
  }

  &.textarea {
    resize: vertical;
    min-height: 116px;
    line-height: 1.5;
  }
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(239, 68, 68, 0.14);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #fca5a5;
  font-size: 13px;
}

.os-button.submit-btn {
  margin-top: 4px;
  padding: 13px 18px;
  border-radius: 12px;
  background: var(--os-primary-color, #3b82f6);
  color: var(--os-primary-text, #fff);
  border: none;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  box-shadow: 0 8px 22px color-mix(in srgb, var(--os-primary-color, #3b82f6) 30%, transparent);
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    filter: brightness(1.08);
    transform: translateY(-1px);
  }

  &:active:not(:disabled) {
    transform: scale(0.98);
  }

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }

  .spinner {
    animation: spin 1s linear infinite;
  }
}

.success-panel {
  text-align: center;
  align-items: center;
  justify-content: center;
  animation: scaleIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;

  .success-icon-wrapper {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    background: rgba(46, 213, 115, 0.14);
    border: 1px solid rgba(46, 213, 115, 0.28);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 4px;

    .success-icon {
      font-size: 3rem;
      color: #2ed573;
    }
  }

  h2 {
    margin: 0;
    font-size: 1.55rem;
    color: var(--os-text);
  }

  p {
    margin: 0 0 12px 0;
    color: color-mix(in srgb, var(--os-text) 72%, transparent);
    font-size: 0.92rem;
    line-height: 1.5;
  }

  .back-btn {
    padding: 10px 18px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: var(--os-text);
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    transition: all 0.18s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.12);
    }
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
