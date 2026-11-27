<template>
  <div class="notepad-app">
    <div class="toolbar">
      <div class="toolbar-section">
        <button class="action-btn" @click="newFile">
          <Icon name="ph:file-plus-bold" />
          <span class="btn-text">{{ $t('os.apps.notepad.new') }}</span>
        </button>
        <button class="action-btn" @click="openFilePicker">
          <Icon name="ph:folder-open-bold" />
          <span class="btn-text">{{ $t('os.apps.files.openFromFiles') }}</span>
        </button>
      </div>
      <div v-if="currentFileName" class="file-name-display">{{ currentFileName }}</div>
      <div class="toolbar-section">
        <button class="action-btn" @click="saveToFiles">
          <Icon name="ph:floppy-disk-bold" />
          <span class="btn-text">{{ $t('os.apps.files.saveToFiles') }}</span>
        </button>
        <button class="action-btn primary" @click="downloadFile">
          <Icon name="ph:download-simple-bold" />
          <span class="btn-text">{{ $t('os.apps.notepad.save') }}</span>
        </button>
      </div>
    </div>

    <div class="editor-container">
      <textarea
        ref="textareaRef"
        v-model="content"
        class="notepad-textarea"
        :placeholder="$t('os.apps.notepad.placeholder')"
        spellcheck="false"></textarea>
    </div>

    <!-- File picker modal -->
    <div v-if="showFilePicker" class="modal-backdrop" @click.self="showFilePicker = false">
      <div class="modal">
        <div class="modal-header">
          <span>{{ $t('os.apps.files.openFromFiles') }}</span>
          <button class="modal-close" @click="showFilePicker = false"><Icon name="ph:x-bold" /></button>
        </div>
        <div class="modal-body">
          <div v-if="txtFiles.length === 0" class="no-files">{{ $t('os.apps.files.noFiles') }}</div>
          <button
            v-for="f in txtFiles"
            :key="f.id"
            class="file-row"
            @click="loadFromVfs(f.id)">
            <Icon name="ph:file-text-fill" />
            <span>{{ f.name }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useFileSystemStore } from '@/stores/features/os/useFileSystemStore';
import { useI18n } from 'vue-i18n';

const props = defineProps<{ fileId?: string }>();

const { t } = useI18n();
const fsStore = useFileSystemStore();

const content = ref('');
const textareaRef = ref<HTMLTextAreaElement | null>(null);
const currentFileId = ref<string | null>(null);
const currentFileName = ref('');
const showFilePicker = ref(false);

const txtFiles = computed(() =>
  fsStore.allNodes.filter((n) => n.type === 'file' && n.mimeType === 'text/plain')
);

// If opened with a fileId prop, load it
watch(() => props.fileId, (id) => {
  if (id) loadFromVfs(id);
}, { immediate: true });

function newFile() {
  if (content.value.trim() === '' || confirm(t('os.apps.files.confirmDelete').replace('ezt az elemet', 'a nem mentett változtatásokat').replace('this item', 'unsaved changes'))) {
    content.value = '';
    currentFileId.value = null;
    currentFileName.value = '';
  }
}

function downloadFile() {
  const blob = new Blob([content.value], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = currentFileName.value || 'notes.txt';
  link.click();
  URL.revokeObjectURL(url);
}

function saveToFiles() {
  const name = currentFileName.value || prompt(t('os.apps.files.renamePrompt'), `${t('os.apps.files.untitled')}.txt`) || `${t('os.apps.files.untitled')}.txt`;
  if (currentFileId.value) {
    fsStore.updateFile(currentFileId.value, content.value);
    currentFileName.value = name;
  } else {
    const node = fsStore.createFile('documents', name.endsWith('.txt') ? name : name + '.txt', content.value, 'text/plain');
    currentFileId.value = node.id;
    currentFileName.value = node.name;
  }
}

function openFilePicker() {
  showFilePicker.value = true;
}

function loadFromVfs(id: string) {
  const node = fsStore.getNode(id);
  if (!node || node.type !== 'file') return;
  content.value = node.content ?? '';
  currentFileId.value = id;
  currentFileName.value = node.name;
  showFilePicker.value = false;
}

onMounted(() => {
  const pending = fsStore.consumePendingFile('text/plain');
  if (pending) loadFromVfs(pending);
  if (textareaRef.value) textareaRef.value.focus();
});
</script>

<style scoped lang="scss">
.notepad-app {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background: var(--os-window-bg);
  color: var(--os-text, #fff);
  overflow: hidden;
  position: relative;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 14px;
  background: rgba(0, 0, 0, 0.1);
  border-bottom: 1px solid var(--os-border-color, rgba(255, 255, 255, 0.1));
  gap: 10px;
  backdrop-filter: blur(10px);
}

.toolbar-section {
  display: flex;
  align-items: center;
  gap: 6px;
}

.file-name-display {
  font-size: 13px;
  font-weight: 600;
  color: color-mix(in srgb, var(--os-text) 70%, transparent);
  flex: 1;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  color: var(--os-text);
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.18s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.15);
    transform: translateY(-1px);
  }

  &:active { transform: scale(0.96); }

  &.primary {
    background: var(--os-primary-color, #38bdf8);
    color: var(--os-primary-text, #000);
    border-color: transparent;
    box-shadow: 0 4px 14px color-mix(in srgb, var(--os-primary-color, #38bdf8) 35%, transparent);
    &:hover { filter: brightness(1.1); border-color: transparent; }
  }

  .btn-text {
    display: none;
    @media (min-width: 400px) { display: inline; }
  }
}

.editor-container {
  flex: 1;
  width: 100%;
  height: 100%;
  padding: 4px 8px;
  box-sizing: border-box;
}

.notepad-textarea {
  width: 100%;
  height: 100%;
  background: transparent;
  border: none;
  color: var(--os-text);
  font-family: 'Cascadia Code', 'Fira Code', 'Consolas', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.65;
  resize: none;
  outline: none;
  padding: 12px 14px;
  box-sizing: border-box;

  &::placeholder {
    color: color-mix(in srgb, var(--os-text) 30%, transparent);
    font-style: italic;
  }
}

/* Modal */
.modal-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: rgba(20, 20, 30, 0.95);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 16px;
  min-width: 320px;
  max-width: 480px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.6);
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  font-size: 14px;
  font-weight: 700;
  border-bottom: 1px solid rgba(255,255,255,0.08);
}

.modal-close {
  display: flex;
  align-items: center;
  padding: 4px;
  border-radius: 8px;
  background: transparent;
  border: none;
  color: var(--os-text);
  cursor: pointer;
  &:hover { background: rgba(255,255,255,0.1); }
}

.modal-body {
  padding: 10px;
  max-height: 300px;
  overflow-y: auto;
}

.no-files {
  padding: 20px;
  text-align: center;
  color: color-mix(in srgb, var(--os-text) 40%, transparent);
  font-size: 13px;
}

.file-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background: transparent;
  border: none;
  color: var(--os-text);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  width: 100%;
  text-align: left;
  transition: background 0.15s;
  &:hover { background: rgba(255,255,255,0.08); }
}
</style>
