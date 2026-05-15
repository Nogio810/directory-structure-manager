import { createContext, useContext, useState, ReactNode } from 'react';

export interface TreeNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  children?: TreeNode[];
  expanded?: boolean;
}

interface DirectoryContextType {
  tree: TreeNode[];
  setTree: (tree: TreeNode[]) => void;
  selectedFormat: 'tree' | 'indent' | 'markdown';
  setSelectedFormat: (format: 'tree' | 'indent' | 'markdown') => void;
  addNode: (parentId: string | null, type: 'file' | 'folder') => void;
  deleteNode: (nodeId: string) => void;
  renameNode: (nodeId: string, newName: string) => void;
}

const DirectoryContext = createContext<DirectoryContextType | undefined>(undefined);

export function DirectoryProvider({ children }: { children: ReactNode }) {
  const [tree, setTree] = useState<TreeNode[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<'tree' | 'indent' | 'markdown'>('tree');

  const addNode = (parentId: string | null, type: 'file' | 'folder') => {
    const newNode: TreeNode = {
      id: `${Date.now()}-${Math.random()}`,
      name: type === 'folder' ? 'New Folder' : 'new-file.txt',
      type,
      children: type === 'folder' ? [] : undefined,
      expanded: true,
    };

    if (parentId === null) {
      setTree([...tree, newNode]);
    } else {
      setTree(addNodeRecursive(tree, parentId, newNode));
    }
  };

  const deleteNode = (nodeId: string) => {
    setTree(deleteNodeRecursive(tree, nodeId));
  };

  const renameNode = (nodeId: string, newName: string) => {
    setTree(renameNodeRecursive(tree, nodeId, newName));
  };

  return (
    <DirectoryContext.Provider value={{ tree, setTree, selectedFormat, setSelectedFormat, addNode, deleteNode, renameNode }}>
      {children}
    </DirectoryContext.Provider>
  );
}

function addNodeRecursive(nodes: TreeNode[], parentId: string, newNode: TreeNode): TreeNode[] {
  return nodes.map(node => {
    if (node.id === parentId && node.children) {
      return { ...node, children: [...node.children, newNode] };
    }
    if (node.children) {
      return { ...node, children: addNodeRecursive(node.children, parentId, newNode) };
    }
    return node;
  });
}

function deleteNodeRecursive(nodes: TreeNode[], nodeId: string): TreeNode[] {
  return nodes.filter(node => {
    if (node.id === nodeId) {
      return false;
    }
    if (node.children) {
      node.children = deleteNodeRecursive(node.children, nodeId);
    }
    return true;
  });
}

function renameNodeRecursive(nodes: TreeNode[], nodeId: string, newName: string): TreeNode[] {
  return nodes.map(node => {
    if (node.id === nodeId) {
      return { ...node, name: newName };
    }
    if (node.children) {
      return { ...node, children: renameNodeRecursive(node.children, nodeId, newName) };
    }
    return node;
  });
}

export function useDirectory() {
  const context = useContext(DirectoryContext);
  if (context === undefined) {
    throw new Error('useDirectory must be used within a DirectoryProvider');
  }
  return context;
}
