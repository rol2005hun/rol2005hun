import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export interface VFSNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  parentId: string | null;
  content?: string;
  mimeType?: string;
  createdAt: number;
  updatedAt: number;
}

const STORAGE_KEY = 'os-vfs';

function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function defaultNodes(): Record<string, VFSNode> {
  const now = Date.now();
  return {
    root: { id: 'root', name: 'root', type: 'folder', parentId: null, createdAt: now, updatedAt: now },
    documents: { id: 'documents', name: 'Documents', type: 'folder', parentId: 'root', createdAt: now, updatedAt: now },
    pictures: { id: 'pictures', name: 'Pictures', type: 'folder', parentId: 'root', createdAt: now, updatedAt: now },
    downloads: { id: 'downloads', name: 'Downloads', type: 'folder', parentId: 'root', createdAt: now, updatedAt: now }
  };
}

function loadFromStorage(): Record<string, VFSNode> {
  if (!import.meta.client) return defaultNodes();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, VFSNode>;
      // Ensure default folders always exist
      const defaults = defaultNodes();
      for (const [key, node] of Object.entries(defaults)) {
        if (!parsed[key]) parsed[key] = node;
      }
      return parsed;
    }
  } catch {
    // Fallback to default nodes if stored JSON is invalid
  }
  return defaultNodes();
}

export const useFileSystemStore = defineStore('os-vfs', () => {
  const nodes = ref<Record<string, VFSNode>>(loadFromStorage());

  function persist() {
    if (import.meta.client) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nodes.value));
    }
  }

  function getNode(id: string): VFSNode | undefined {
    return nodes.value[id];
  }

  function getChildren(parentId: string): VFSNode[] {
    return Object.values(nodes.value)
      .filter((n) => n.parentId === parentId)
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
  }

  function createFile(
    parentId: string,
    name: string,
    content: string,
    mimeType: string
  ): VFSNode {
    const id = generateId();
    const now = Date.now();
    const node: VFSNode = { id, name, type: 'file', parentId, content, mimeType, createdAt: now, updatedAt: now };
    nodes.value = { ...nodes.value, [id]: node };
    persist();
    return node;
  }

  function createFolder(parentId: string, name: string): VFSNode {
    const id = generateId();
    const now = Date.now();
    const node: VFSNode = { id, name, type: 'folder', parentId, createdAt: now, updatedAt: now };
    nodes.value = { ...nodes.value, [id]: node };
    persist();
    return node;
  }

  function updateFile(id: string, content: string): void {
    const node = nodes.value[id];
    if (!node || node.type !== 'file') return;
    nodes.value = { ...nodes.value, [id]: { ...node, content, updatedAt: Date.now() } };
    persist();
  }

  function renameNode(id: string, newName: string): void {
    const node = nodes.value[id];
    if (!node) return;
    nodes.value = { ...nodes.value, [id]: { ...node, name: newName, updatedAt: Date.now() } };
    persist();
  }

  function deleteNode(id: string): void {
    // Recursively collect all ids to delete
    const toDelete = new Set<string>();
    function collect(nodeId: string) {
      toDelete.add(nodeId);
      const kids = getChildren(nodeId);
      for (const k of kids) collect(k.id);
    }
    collect(id);
    nodes.value = Object.fromEntries(
      Object.entries(nodes.value).filter(([nid]) => !toDelete.has(nid))
    );
    persist();
  }

  function moveNode(id: string, newParentId: string): void {
    const node = nodes.value[id];
    if (!node) return;
    nodes.value = { ...nodes.value, [id]: { ...node, parentId: newParentId, updatedAt: Date.now() } };
    persist();
  }

  function getPath(id: string): string {
    const parts: string[] = [];
    let current: VFSNode | undefined = nodes.value[id];
    while (current && current.id !== 'root') {
      parts.unshift(current.name);
      current = current.parentId ? nodes.value[current.parentId] : undefined;
    }
    return '/' + parts.join('/');
  }

  function findByPath(path: string): VFSNode | undefined {
    const parts = path.replace(/^\//, '').split('/').filter(Boolean);
    let current: VFSNode | undefined = nodes.value['root'];
    for (const part of parts) {
      if (!current) return undefined;
      current = getChildren(current.id).find((n) => n.name === part);
    }
    return current;
  }

  const allNodes = computed(() => Object.values(nodes.value));
  const pendingFileId = ref<string | null>(null);

  function setPendingFile(id: string | null) {
    pendingFileId.value = id;
  }

  function consumePendingFile(expectedMime?: string): string | null {
    const id = pendingFileId.value;
    if (!id) return null;
    const node = nodes.value[id];
    if (expectedMime && node?.mimeType !== expectedMime) return null;
    pendingFileId.value = null;
    return id;
  }

  return {
    nodes,
    allNodes,
    getNode,
    getChildren,
    createFile,
    createFolder,
    updateFile,
    renameNode,
    deleteNode,
    moveNode,
    getPath,
    findByPath,
    setPendingFile,
    consumePendingFile
  };
});
