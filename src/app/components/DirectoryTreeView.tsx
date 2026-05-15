import { useState } from 'react';
import { ChevronRight, ChevronDown, Folder, File, FolderOpen } from 'lucide-react';
import { TreeNode } from '../context/DirectoryContext';

interface DirectoryTreeViewProps {
  nodes: TreeNode[];
  level?: number;
}

export function DirectoryTreeView({ nodes, level = 0 }: DirectoryTreeViewProps) {
  return (
    <div className="space-y-1">
      {nodes.map((node) => (
        <TreeNodeItem key={node.id} node={node} level={level} />
      ))}
    </div>
  );
}

interface TreeNodeItemProps {
  node: TreeNode;
  level: number;
}

function TreeNodeItem({ node, level }: TreeNodeItemProps) {
  const [isExpanded, setIsExpanded] = useState(node.expanded ?? true);

  const hasChildren = node.children && node.children.length > 0;
  const isFolder = node.type === 'folder';

  const handleToggle = () => {
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <div>
      <div
        className="flex items-center gap-2 py-1 px-2 hover:bg-indigo-50 rounded cursor-pointer group transition-colors"
        style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
        onClick={handleToggle}
      >
        {hasChildren ? (
          <button className="flex-shrink-0 w-4 h-4 text-gray-500 hover:text-gray-700">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        ) : (
          <span className="w-4 h-4 flex-shrink-0" />
        )}

        {isFolder ? (
          isExpanded ? (
            <FolderOpen className="w-5 h-5 text-yellow-500 flex-shrink-0" />
          ) : (
            <Folder className="w-5 h-5 text-yellow-500 flex-shrink-0" />
          )
        ) : (
          <File className="w-5 h-5 text-blue-500 flex-shrink-0" />
        )}

        <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-700 truncate">
          {node.name}
        </span>
      </div>

      {hasChildren && isExpanded && node.children && (
        <DirectoryTreeView nodes={node.children} level={level + 1} />
      )}
    </div>
  );
}
