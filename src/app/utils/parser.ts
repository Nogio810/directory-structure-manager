import { TreeNode } from '../context/DirectoryContext';

export function parseDirectoryText(text: string): TreeNode[] {
  const lines = text.split('\n').filter(line => line.trim());

  if (lines.length === 0) return [];

  const hasTreeSymbols = lines.some(line => /[├└│─]/.test(line));

  if (hasTreeSymbols) {
    return parseTreeFormat(lines);
  } else {
    return parseIndentFormat(lines);
  }
}

function parseTreeFormat(lines: string[]): TreeNode[] {
  const root: TreeNode[] = [];
  const stack: { node: TreeNode[]; level: number }[] = [{ node: root, level: -1 }];

  lines.forEach((line, index) => {
    const cleanLine = line.replace(/[├└│─\s]+/, '').trim();
    if (!cleanLine) return;

    const level = getTreeLevel(line);
    const name = cleanLine;
    const type = guessType(name);

    const newNode: TreeNode = {
      id: `${index}-${name}`,
      name,
      type,
      children: type === 'folder' ? [] : undefined,
      expanded: true,
    };

    while (stack.length > 0 && stack[stack.length - 1].level >= level) {
      stack.pop();
    }

    const parent = stack[stack.length - 1].node;
    parent.push(newNode);

    if (type === 'folder' && newNode.children) {
      stack.push({ node: newNode.children, level });
    }
  });

  return root;
}

function parseIndentFormat(lines: string[]): TreeNode[] {
  const root: TreeNode[] = [];
  const stack: { node: TreeNode[]; level: number }[] = [{ node: root, level: -1 }];

  lines.forEach((line, index) => {
    const level = getIndentLevel(line);
    const name = line.trim();
    if (!name) return;

    const type = guessType(name);

    const newNode: TreeNode = {
      id: `${index}-${name}`,
      name,
      type,
      children: type === 'folder' ? [] : undefined,
      expanded: true,
    };

    while (stack.length > 0 && stack[stack.length - 1].level >= level) {
      stack.pop();
    }

    const parent = stack[stack.length - 1].node;
    parent.push(newNode);

    if (type === 'folder' && newNode.children) {
      stack.push({ node: newNode.children, level });
    }
  });

  return root;
}

function getTreeLevel(line: string): number {
  const match = line.match(/^([\s│]*)/);
  if (!match) return 0;
  return Math.floor(match[1].length / 4);
}

function getIndentLevel(line: string): number {
  const match = line.match(/^(\s*)/);
  if (!match) return 0;
  return Math.floor(match[1].length / 2);
}

function guessType(name: string): 'file' | 'folder' {
  if (name.endsWith('/') || name.endsWith('\\')) return 'folder';
  if (name.includes('.')) return 'file';
  return 'folder';
}
