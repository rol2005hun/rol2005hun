<template>
  <div class="files-app-shell">
    <div class="files-app">
    <!-- Sidebar -->
    <div class="sidebar">
      <div class="sidebar-header">
        <Icon name="ph:hard-drives-fill" class="sidebar-icon" />
        <span>ranzakOS</span>
      </div>
      <div class="sidebar-nav">
        <button
          v-for="folder in rootFolders"
          :key="folder.id"
          class="nav-item"
          :class="{ active: currentFolderId === folder.id }"
          @click="navigateTo(folder.id)">
          <Icon :name="folderIcon(folder.id)" class="nav-icon" />
          <span>{{ folderLabel(folder) }}</span>
        </button>
      </div>

      <div v-if="userFolders.length > 0" class="sidebar-section">
        <div class="section-title">{{ $t('os.apps.files.newFolder') }}</div>
        <button
          v-for="folder in userFolders"
          :key="folder.id"
          class="nav-item"
          :class="{ active: currentFolderId === folder.id }"
          @click="navigateTo(folder.id)">
          <Icon name="ph:folder-fill" class="nav-icon" />
          <span>{{ folder.name }}</span>
        </button>
      </div>
    </div>

    <!-- Main area -->
    <div class="main-area">
      <!-- Toolbar -->
      <div class="toolbar">
        <div class="breadcrumb">
          <button
            v-if="currentFolderId !== 'root'"
            class="breadcrumb-item back-btn"
            @click="navigateUp">
            <Icon name="ph:arrow-left-bold" />
          </button>
          <button class="breadcrumb-item" @click="navigateTo('root')">
            <Icon name="ph:house-fill" />
          </button>
          <template v-for="(crumb, i) in breadcrumbs" :key="crumb.id">
            <Icon name="ph:caret-right-bold" class="crumb-sep" />
            <button
              class="breadcrumb-item"
              :class="{ current: i === breadcrumbs.length - 1 }"
              @click="navigateTo(crumb.id)">
              {{ folderLabelById(crumb.id, crumb.name) }}
            </button>
          </template>
        </div>
        <div class="toolbar-actions">
          <button class="tool-btn" :class="{ active: viewMode === 'grid' }" title="Grid" @click="viewMode = 'grid'">
            <Icon name="ph:squares-four-fill" />
          </button>
          <button class="tool-btn" :class="{ active: viewMode === 'list' }" title="List" @click="viewMode = 'list'">
            <Icon name="ph:list-bold" />
          </button>
          <div class="separator" />
          <button class="tool-btn accent" :title="$t('os.apps.files.newFolder')" @click="createNewFolder">
            <Icon name="ph:folder-plus-fill" />
            <span class="btn-label">{{ $t('os.apps.files.newFolder') }}</span>
          </button>
        </div>
      </div>

      <!-- File grid/list -->
      <div class="file-area" @click.self="selectedId = null" @contextmenu.prevent.self="() => {}">
        <div v-if="currentChildren.length === 0" class="empty-state">
          <Icon name="ph:folder-open-duotone" class="empty-icon" />
          <p>{{ $t('os.apps.files.emptyFolder') }}</p>
        </div>

        <div v-else :class="viewMode === 'grid' ? 'file-grid' : 'file-list'">
          <div
            v-for="node in currentChildren"
            :key="node.id"
            class="file-item"
            :class="{ selected: selectedId === node.id, 'is-folder': node.type === 'folder' }"
            @click.stop="selectedId = node.id"
            @dblclick="openNode(node)"
            @contextmenu.prevent="openContextMenu($event, node)">
            <!-- Thumbnail for images -->
            <div class="file-icon-wrap">
              <img
                v-if="node.mimeType === 'image/png' && node.content"
                :src="node.content"
                class="img-thumb"
                alt="" />
              <Icon v-else :name="getIcon(node)" class="file-icon" />
            </div>
            <span class="file-name">{{ node.name }}</span>
            <button
              type="button"
              class="item-more-btn"
              :title="$t('os.apps.files.open')"
              @click.stop="openContextMenu($event, node)">
              <Icon name="ph:dots-three-vertical-bold" />
            </button>
          </div>
        </div>
      </div>

      <!-- Status bar -->
      <div class="status-bar">
        <span v-if="selectedId" class="status-pill">
          <Icon :name="selectedNode ? getIcon(selectedNode) : 'ph:file-fill'" />
          <span>{{ selectedNode?.name }}</span>
        </span>
        <span v-else class="status-count">
          {{ $t('os.apps.files.itemsCount', { count: currentChildren.length }) }}
        </span>
      </div>
    </div>

    <!-- Context menu -->
    <div
      v-if="contextMenu.visible"
      class="context-menu"
      :style="{ top: contextMenu.y + 'px', left: contextMenu.x + 'px' }"
      @click.stop>
      <button class="ctx-item" @click="ctxOpen">
        <Icon name="ph:arrow-square-out-bold" /> {{ $t('os.apps.files.open') }}
      </button>
      <div class="ctx-sep" />
      <button class="ctx-item" @click="ctxRename">
        <Icon name="ph:pencil-simple-bold" /> {{ $t('os.apps.files.rename') }}
      </button>
      <button class="ctx-item danger" @click="ctxDelete">
        <Icon name="ph:trash-bold" /> {{ $t('os.apps.files.delete') }}
      </button>
    </div>
    <div v-if="contextMenu.visible" class="ctx-backdrop" @click="closeContextMenu" @contextmenu.prevent="closeContextMenu" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useFileSystemStore, type VFSNode } from '@/stores/features/os/useFileSystemStore';
import { useWindowStore } from '@/stores/features/os/useWindowStore';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const fsStore = useFileSystemStore();
const windowStore = useWindowStore();

const currentFolderId = ref('root');
const selectedId = ref<string | null>(null);
const viewMode = ref<'grid' | 'list'>('grid');

const contextMenu = ref({ visible: false, x: 0, y: 0, node: null as VFSNode | null });

// Root-level folders shown in sidebar
const rootFolders = computed(() =>
  fsStore.getChildren('root').filter((n) => n.type === 'folder')
);

// User-created folders inside current dir (non-default)
const defaultFolderIds = ['documents', 'pictures', 'downloads'];
const userFolders = computed(() =>
  fsStore.getChildren('root').filter((n) => n.type === 'folder' && !defaultFolderIds.includes(n.id))
);

const currentChildren = computed(() => fsStore.getChildren(currentFolderId.value));

const selectedNode = computed(() =>
  selectedId.value ? fsStore.getNode(selectedId.value) : null
);

const breadcrumbs = computed(() => {
  const crumbs: { id: string; name: string }[] = [];
  let current: VFSNode | undefined = fsStore.getNode(currentFolderId.value);
  while (current && current.id !== 'root') {
    crumbs.unshift({ id: current.id, name: current.name });
    current = current.parentId ? fsStore.getNode(current.parentId) : undefined;
  }
  return crumbs;
});

function folderIcon(id: string): string {
  if (id === 'documents') return 'ph:file-text-fill';
  if (id === 'pictures') return 'ph:image-fill';
  if (id === 'downloads') return 'ph:download-simple-fill';
  return 'ph:folder-fill';
}

function folderLabelById(id: string, fallback: string): string {
  if (id === 'documents') return t('os.apps.files.documents');
  if (id === 'pictures') return t('os.apps.files.pictures');
  if (id === 'downloads') return t('os.apps.files.downloads');
  return fallback;
}

function folderLabel(folder: VFSNode): string {
  return folderLabelById(folder.id, folder.name);
}

function getIcon(node: VFSNode): string {
  if (node.type === 'folder') return 'ph:folder-fill';
  if (node.mimeType === 'image/png' || node.mimeType?.startsWith('image/')) return 'ph:image-fill';
  if (node.mimeType === 'text/plain') return 'ph:file-text-fill';
  return 'ph:file-fill';
}

function navigateTo(id: string) {
  currentFolderId.value = id;
  selectedId.value = null;
}

function navigateUp() {
  const current = fsStore.getNode(currentFolderId.value);
  if (current?.parentId) {
    navigateTo(current.parentId);
  } else {
    navigateTo('root');
  }
}

function openNode(node: VFSNode) {
  if (node.type === 'folder') {
    navigateTo(node.id);
    return;
  }
  if (node.mimeType === 'text/plain') {
    fsStore.setPendingFile(node.id);
    windowStore.openWindow({ id: `notepad-${Date.now()}`, appId: 'notepad', titleKey: 'os.apps.notepad.name', width: 700, height: 500 });
  } else if (node.mimeType === 'image/png') {
    fsStore.setPendingFile(node.id);
    windowStore.openWindow({ id: `paint-${Date.now()}`, appId: 'paint', titleKey: 'os.apps.paint.name', width: 800, height: 600 });
  }
}

function openContextMenu(e: MouseEvent, node: VFSNode) {
  selectedId.value = node.id;
  const x = Math.min(e.clientX, window.innerWidth - 185);
  const y = Math.min(e.clientY, window.innerHeight - 150);
  contextMenu.value = { visible: true, x: Math.max(8, x), y: Math.max(8, y), node };
}

function closeContextMenu() {
  contextMenu.value.visible = false;
}

function ctxOpen() {
  if (contextMenu.value.node) openNode(contextMenu.value.node);
  closeContextMenu();
}

function ctxRename() {
  const node = contextMenu.value.node;
  closeContextMenu();
  if (!node) return;
  const newName = prompt(t('os.apps.files.renamePrompt'), node.name);
  if (newName && newName.trim()) fsStore.renameNode(node.id, newName.trim());
}

function ctxDelete() {
  const node = contextMenu.value.node;
  closeContextMenu();
  if (!node) return;
  if (confirm(t('os.apps.files.confirmDelete'))) {
    if (selectedId.value === node.id) selectedId.value = null;
    fsStore.deleteNode(node.id);
  }
}

function createNewFolder() {
  const name = prompt(t('os.apps.files.renamePrompt'), t('os.apps.files.newFolderName'));
  if (name && name.trim()) fsStore.createFolder(currentFolderId.value, name.trim());
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'Delete' && selectedId.value) {
    const node = fsStore.getNode(selectedId.value);
    if (node && confirm(t('os.apps.files.confirmDelete'))) {
      fsStore.deleteNode(selectedId.value);
      selectedId.value = null;
    }
  }
}

onMounted(() => window.addEventListener('keydown', handleKeyDown));
onUnmounted(() => window.removeEventListener('keydown', handleKeyDown));
</script>

<style scoped lang="scss">
.files-app-shell {
  height: 100%;
  width: 100%;
  container-type: inline-size;
  overflow: hidden;
}

.files-app {
  display: flex;
  height: 100%;
  width: 100%;
  background: var(--os-window-bg);
  color: var(--os-text);
  overflow: hidden;
  position: relative;
}

/* ---- Sidebar ---- */
.sidebar {
  width: 200px;
  min-width: 160px;
  background: rgba(0, 0, 0, 0.18);
  border-right: 1px solid rgba(255, 255, 255, 0.07);
  display: flex;
  flex-direction: column;
  padding: 12px 8px;
  gap: 2px;
  overflow-y: auto;
}

.sidebar-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px 12px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--os-text) 50%, transparent);
}

.sidebar-icon {
  font-size: 16px;
  color: var(--os-primary-color);
}

.sidebar-section {
  margin-top: 12px;
}

.section-title {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--os-text) 35%, transparent);
  padding: 4px 10px 6px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  color: color-mix(in srgb, var(--os-text) 75%, transparent);
  background: transparent;
  border: none;
  cursor: pointer;
  width: 100%;
  text-align: left;
  transition: all 0.15s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.07);
    color: var(--os-text);
  }

  &.active {
    background: color-mix(in srgb, var(--os-primary-color) 18%, transparent);
    color: var(--os-primary-color);
    font-weight: 600;
  }
}

.nav-icon {
  font-size: 16px;
  flex-shrink: 0;
}

/* ---- Main area ---- */
.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* ---- Toolbar ---- */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  gap: 10px;
  background: rgba(0, 0, 0, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  flex-shrink: 0;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 1;
  overflow: hidden;
  flex-wrap: nowrap;
  white-space: nowrap;
}

.breadcrumb-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: color-mix(in srgb, var(--os-text) 60%, transparent);
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;

  &:hover { background: rgba(255,255,255,0.08); color: var(--os-text); }
  &.current { color: var(--os-text); font-weight: 600; cursor: default; pointer-events: none; }
}

.crumb-sep { font-size: 10px; color: color-mix(in srgb, var(--os-text) 30%, transparent); }

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.tool-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--os-text);
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover { background: rgba(255,255,255,0.1); }
  &.active { background: color-mix(in srgb, var(--os-primary-color) 20%, transparent); color: var(--os-primary-color); border-color: color-mix(in srgb, var(--os-primary-color) 30%, transparent); }
  &.accent { background: var(--os-primary-color); color: var(--os-primary-text, #000); border-color: transparent; font-weight: 600; &:hover { filter: brightness(1.1); } }
}

.separator {
  width: 1px;
  height: 20px;
  background: rgba(255,255,255,0.1);
}

/* ---- File area ---- */
.file-area {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 12px;
  color: color-mix(in srgb, var(--os-text) 30%, transparent);

  .empty-icon { font-size: 56px; }
  p { font-size: 14px; }
}

/* Grid */
.file-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(108px, 1fr));
  gap: 12px;
}

.file-grid .file-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  padding: 14px 10px 12px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.07);
    border-color: rgba(255, 255, 255, 0.12);
    transform: translateY(-2px);

    .item-more-btn {
      opacity: 1;
    }
  }

  &.selected {
    background: color-mix(in srgb, var(--os-primary-color) 16%, transparent);
    border-color: color-mix(in srgb, var(--os-primary-color) 40%, transparent);
    box-shadow: 0 6px 20px color-mix(in srgb, var(--os-primary-color) 18%, transparent);

    .item-more-btn {
      opacity: 1;
    }
  }
}

.file-grid .item-more-btn {
  position: absolute;
  top: 6px;
  right: 6px;
  opacity: 0;
}

.file-grid .file-name {
  font-size: 12.5px;
  font-weight: 500;
  text-align: center;
  word-break: break-word;
  line-height: 1.3;
  max-width: 100%;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* List */
.file-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.file-list .file-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid rgba(255, 255, 255, 0.05);
  cursor: pointer;
  transition: all 0.16s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(255, 255, 255, 0.11);
  }
  &.selected {
    background: color-mix(in srgb, var(--os-primary-color) 15%, transparent);
    border-color: color-mix(in srgb, var(--os-primary-color) 32%, transparent);
  }
}

.file-list .file-name {
  font-size: 13px;
  font-weight: 500;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-more-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  border: none;
  background: rgba(255, 255, 255, 0.06);
  color: color-mix(in srgb, var(--os-text) 75%, transparent);
  cursor: pointer;
  transition: all 0.15s ease;
  flex-shrink: 0;

  &:hover {
    background: rgba(255, 255, 255, 0.15);
    color: var(--os-text);
  }

  @media (hover: none) {
    opacity: 0.75 !important;
  }
}

/* Icons */
.file-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--os-primary-color) 10%, rgba(255, 255, 255, 0.04));
  border: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
  overflow: hidden;

  .file-list & { width: 34px; height: 34px; border-radius: 9px; }
}

.file-icon {
  font-size: 28px;
  color: var(--os-primary-color);

  .file-list & { font-size: 18px; }
  .is-folder & { color: color-mix(in srgb, var(--os-primary-color) 80%, #f0a500); }
}

.img-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* ---- Status bar ---- */
.status-bar {
  padding: 8px 14px;
  font-size: 11.5px;
  color: color-mix(in srgb, var(--os-text) 55%, transparent);
  background: rgba(0, 0, 0, 0.12);
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 9px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--os-primary-color) 15%, transparent);
  color: var(--os-text);
  font-weight: 500;
}

/* ---- Context menu ---- */
.context-menu {
  position: fixed;
  z-index: 9999;
  background: rgba(20, 20, 30, 0.92);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 12px;
  padding: 6px;
  min-width: 170px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.5);
}

.ctx-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--os-text);
  background: transparent;
  border: none;
  cursor: pointer;
  width: 100%;
  text-align: left;
  transition: background 0.12s;

  &:hover { background: rgba(255,255,255,0.08); }
  &.danger { color: #f87171; &:hover { background: rgba(248,113,113,0.12); } }
}

.ctx-sep {
  height: 1px;
  background: rgba(255,255,255,0.08);
  margin: 4px 0;
}

.ctx-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9998;
}

/* ---- Responsive (Mobile & Narrow Windows) ---- */
@container (max-width: 620px) {
  .files-app {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
    min-width: 0;
    flex-direction: row;
    align-items: center;
    gap: 6px;
    padding: 8px 10px;
    border-right: none;
    border-bottom: 1px solid rgba(255, 255, 255, 0.07);
    overflow-x: auto;
    overflow-y: hidden;
    flex-shrink: 0;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  .sidebar-header,
  .section-title {
    display: none;
  }

  .sidebar-nav,
  .sidebar-section {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 6px;
    margin-top: 0;
  }

  .nav-item {
    width: auto;
    white-space: nowrap;
    flex-shrink: 0;
    padding: 6px 10px;
    font-size: 12.5px;
  }

  .toolbar {
    padding: 8px 10px;
    gap: 8px;
  }

  .breadcrumb {
    overflow-x: auto;
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
  }

  .tool-btn .btn-label {
    display: none;
  }

  .file-area {
    padding: 12px;
  }

  .file-grid {
    grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
    gap: 8px;
  }
}
</style>
