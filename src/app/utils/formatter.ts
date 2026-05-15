import { TreeNode } from '../context/DirectoryContext';

export function formatTree(nodes: TreeNode[], format: 'tree' | 'indent' | 'markdown'): string {
  switch (format) {
    case 'tree':
      return formatAsTree(nodes);
    case 'indent':
      return formatAsIndent(nodes);
    case 'markdown':
      return formatAsMarkdown(nodes);
    default:
      return '';
  }
}

function formatAsTree(nodes: TreeNode[], prefix = '', isLast = true): string {
  let result = '';

  nodes.forEach((node, index) => {
    const isLastNode = index === nodes.length - 1;
    const connector = isLastNode ? '└── ' : '├── ';
    const icon = node.type === 'folder' ? '📁 ' : '📄 ';

    result += prefix + connector + icon + node.name + '\n';

    if (node.children && node.children.length > 0) {
      const newPrefix = prefix + (isLastNode ? '    ' : '│   ');
      result += formatAsTree(node.children, newPrefix, isLastNode);
    }
  });

  return result;
}

function formatAsIndent(nodes: TreeNode[], level = 0): string {
  let result = '';

  nodes.forEach(node => {
    const indent = '  '.repeat(level);
    const icon = node.type === 'folder' ? '📁 ' : '📄 ';
    result += indent + icon + node.name + '\n';

    if (node.children && node.children.length > 0) {
      result += formatAsIndent(node.children, level + 1);
    }
  });

  return result;
}

function formatAsMarkdown(nodes: TreeNode[], level = 0): string {
  let result = '';

  nodes.forEach(node => {
    const indent = '  '.repeat(level);
    const icon = node.type === 'folder' ? '📁' : '📄';
    result += indent + `- ${icon} **${node.name}**\n`;

    if (node.children && node.children.length > 0) {
      result += formatAsMarkdown(node.children, level + 1);
    }
  });

  return result;
}
