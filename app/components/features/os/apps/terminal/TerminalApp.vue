<template>
  <div
    ref="terminalContainer"
    class="app-container terminal-app"
    @click="handleContainerClick"
    @contextmenu.prevent.stop="openContextMenu">
    <div class="output">
      <div v-for="(line, i) in history" :key="i" class="line">
        <span v-if="line.prompt" class="prompt">{{ line.prompt }}</span>
        <span class="content">
          <template v-if="line.isHtml">
            <span v-html="line.content"></span>
          </template>
          <template v-else>
            <template v-for="(part, j) in line.content.split('\n')" :key="j">
              {{ part }}
              <br v-if="j < line.content.split('\n').length - 1" />
            </template>
          </template>
        </span>
      </div>
    </div>
    <div class="input-line">
      <span class="prompt">{{ promptText }}</span>
      <input
        ref="cmdInput"
        v-model="command"
        :type="isMaskedMode ? 'password' : 'text'"
        spellcheck="false"
        autocomplete="off"
        @keyup.enter="handleEnter"
        @keydown.up.prevent="navigateHistory(1)"
        @keydown.down.prevent="navigateHistory(-1)" />
    </div>

    <div
      v-if="contextMenu.visible"
      class="terminal-context-menu"
      :style="{ top: contextMenu.y + 'px', left: contextMenu.x + 'px' }"
      @click.stop
      @contextmenu.prevent.stop>
      <button type="button" class="ctx-btn" :disabled="!hasSelection" @click="copySelection">
        <Icon name="ph:copy-bold" />
        <span>Copy</span>
      </button>
      <button type="button" class="ctx-btn" @click="pasteFromClipboard">
        <Icon name="ph:clipboard-text-bold" />
        <span>Paste</span>
      </button>
    </div>
    <div
      v-if="contextMenu.visible"
      class="terminal-ctx-backdrop"
      @click="closeContextMenu"
      @contextmenu.prevent="closeContextMenu" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { TerminalLine, TerminalContext } from '@/utils/terminal/types';
import { getCommand } from '@/utils/terminal/registry';
import { useAuthStore } from '@/composables/features/auth/useAuthStore';

const { t } = useI18n({ useScope: 'global' });
const authStore = useAuthStore();

const history = ref<TerminalLine[]>([]);
const command = ref('');
const cmdInput = ref<HTMLInputElement | null>(null);
const terminalContainer = ref<HTMLElement | null>(null);

const cmdHistory = ref<string[]>([]);
const historyIndex = ref(-1);
const tempCommand = ref('');

const isMaskedMode = ref(false);
const passwordCallback = ref<Parameters<TerminalContext['setPromptMode']>[1] | null>(null);

const isRoot = computed(() => authStore.user?.role === 'admin');

const promptText = computed(() => {
  if (isMaskedMode.value) return t('os.apps.terminal.commands.passwordPrompt');
  return isRoot.value ? 'ranzak@ranzakOS:~#' : 'guest@ranzakOS:~$';
});

onMounted(async () => {
  await authStore.checkRootSession();
  print(t('os.apps.terminal.welcome'));
  print(t('os.apps.terminal.hint'));
  focusInput();
});

const focusInput = () => {
  cmdInput.value?.focus();
};

const contextMenu = ref({
  visible: false,
  x: 0,
  y: 0
});
const selectedTextSnapshot = ref('');
const hasSelection = computed(() => selectedTextSnapshot.value.length > 0);

const getCurrentSelection = (): string => {
  const input = cmdInput.value;
  if (
    input &&
    document.activeElement === input &&
    input.selectionStart !== null &&
    input.selectionEnd !== null &&
    input.selectionStart !== input.selectionEnd
  ) {
    return input.value.slice(input.selectionStart, input.selectionEnd);
  }
  return window.getSelection()?.toString() || '';
};

const handleContainerClick = () => {
  if (contextMenu.value.visible) {
    closeContextMenu();
  }
  if (window.getSelection()?.toString()) return;
  focusInput();
};

const openContextMenu = (e: MouseEvent) => {
  selectedTextSnapshot.value = getCurrentSelection();
  const x = Math.min(e.clientX, window.innerWidth - 160);
  const y = Math.min(e.clientY, window.innerHeight - 100);
  contextMenu.value = {
    visible: true,
    x: Math.max(8, x),
    y: Math.max(8, y)
  };
};

const closeContextMenu = () => {
  contextMenu.value.visible = false;
};

const copySelection = async () => {
  const text = selectedTextSnapshot.value || getCurrentSelection();
  closeContextMenu();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Clipboard access denied
  }
};

const pasteFromClipboard = async () => {
  closeContextMenu();
  try {
    const text = await navigator.clipboard.readText();
    if (!text) return;
    const input = cmdInput.value;
    if (input && input.selectionStart !== null && input.selectionEnd !== null) {
      const start = input.selectionStart;
      const end = input.selectionEnd;
      command.value = command.value.slice(0, start) + text + command.value.slice(end);
      await nextTick();
      input.setSelectionRange(start + text.length, start + text.length);
    } else {
      command.value += text;
    }
    focusInput();
  } catch {
    focusInput();
  }
};

const scrollToBottom = async () => {
  await nextTick();
  if (terminalContainer.value) {
    terminalContainer.value.scrollTop = terminalContainer.value.scrollHeight;
  }
};

const navigateHistory = (direction: number) => {
  if (cmdHistory.value.length === 0) return;

  if (historyIndex.value === -1) {
    tempCommand.value = command.value;
  }

  const newIndex = historyIndex.value + direction;

  if (newIndex >= -1 && newIndex < cmdHistory.value.length) {
    historyIndex.value = newIndex;
    if (newIndex === -1) {
      command.value = tempCommand.value;
    } else {
      // History is stored in chronological order, but we want last first
      command.value = cmdHistory.value[cmdHistory.value.length - 1 - newIndex] || '';
    }
  }
};

const print = (text: string, inlinePrefix?: boolean, isHtml?: boolean) => {
  if (inlinePrefix) {
    history.value.push({
      prompt: text,
      content: '',
      isHtml
    });
  } else {
    history.value.push({ content: text, isHtml });
  }
};

const context: TerminalContext = {
  print,
  clear: () => {
    history.value = [];
  },
  setPromptMode: (mode, callback) => {
    if (mode === 'password') {
      isMaskedMode.value = true;
      passwordCallback.value = callback;
    } else {
      isMaskedMode.value = false;
      passwordCallback.value = null;
    }
  },
  t: (key: string, params?: Record<string, unknown>) => (params ? t(key, params) : t(key)),
  isRoot: () => isRoot.value
};

const handleEnter = async () => {
  const cmd = command.value;
  const promptStr = promptText.value;

  if (isMaskedMode.value) {
    if (cmd) {
      history.value.push({ prompt: promptStr, content: '**********' });
    } else {
      history.value.push({ prompt: promptStr, content: '' });
    }

    const cb = passwordCallback.value;
    isMaskedMode.value = false;
    passwordCallback.value = null;
    command.value = '';

    if (cb) {
      await cb(cmd);
    }

    scrollToBottom();
    return;
  }

  if (!cmd.trim()) {
    history.value.push({ prompt: promptStr, content: '' });
    command.value = '';
    scrollToBottom();
    return;
  }

  history.value.push({ prompt: promptStr, content: cmd });
  cmdHistory.value.push(cmd);
  historyIndex.value = -1;
  command.value = '';

  const args = cmd.trim().split(/\s+/);
  const mainCmd = args[0]?.toLowerCase() || '';

  const registeredCmd = getCommand(mainCmd);

  if (registeredCmd) {
    if (registeredCmd.requiresRoot) {
      if (!isRoot.value) {
        print(`${mainCmd}: ${t('os.apps.terminal.commands.permissionDeniedRoot')}`);
        scrollToBottom();
        return;
      }
      print(t('os.apps.terminal.commands.verifyingSession'), true);
      const isSessionValid = await authStore.checkRootSession();
      if (!isSessionValid) {
        history.value.pop();
        print(`${mainCmd}: ${t('os.apps.terminal.commands.permissionDeniedSession')}`);
        scrollToBottom();
        return;
      }
      history.value.pop();
    }

    try {
      await registeredCmd.execute(args.slice(1), context);
    } catch (e) {
      print(t('os.apps.terminal.commands.executionError', { cmd: mainCmd, error: String(e) }));
    }
  } else {
    print(t('os.apps.terminal.commands.notFound', { cmd: mainCmd }));
  }

  scrollToBottom();
};
</script>

<style scoped lang="scss">
.terminal-app {
  height: 100%;
  background: #0d1117;
  color: #c9d1d9;
  font-family: 'Cascadia Code', 'Fira Code', 'JetBrains Mono', 'Consolas', monospace;
  padding: 16px 18px;
  box-sizing: border-box;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  user-select: text;
  -webkit-user-select: text;
}

.output {
  flex: 1;
}

.line {
  line-height: 1.6;
  font-size: 13px;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 1px;
}

.input-line {
  display: flex;
  align-items: center;
  line-height: 1.6;
  font-size: 13px;
  margin-top: 2px;
}

.prompt {
  margin-right: 8px;
  color: #58a6ff;
  white-space: pre;
  font-weight: 600;
  flex-shrink: 0;
}

.content {
  white-space: pre-wrap;
  word-break: break-all;
  color: #c9d1d9;
}

input {
  background: transparent;
  border: none;
  color: #e6edf3;
  font-family: inherit;
  font-size: 13px;
  flex: 1;
  outline: none;
  caret-color: #58a6ff;
}

.terminal-context-menu {
  position: fixed;
  z-index: 9999;
  min-width: 145px;
  padding: 5px;
  border-radius: 10px;
  background: rgba(22, 27, 34, 0.96);
  backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ctx-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 7px;
  border: none;
  background: transparent;
  color: #e6edf3;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: background 0.12s ease;

  &:hover:not(:disabled) {
    background: rgba(88, 166, 255, 0.18);
  }

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
}

.terminal-ctx-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9998;
}
</style>
