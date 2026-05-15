import { useState, useRef, useEffect } from 'react';
import { ChevronRight, ChevronDown, Folder, File, FolderOpen, Plus, Trash2, FileText } from 'lucide-react';
import { TreeNode } from '../context/DirectoryContext';
import { useDirectory } from '../context/DirectoryContext';

interface EditableDirectoryTreeViewProps {
  nodes: TreeNode[];
  level?: number;
}

export function EditableDirectoryTreeView({ nodes, level = 0 }: EditableDirectoryTreeViewProps) {
  const { addNode } = useDirectory();

  return (
    <div className="space-y-1">
      {nodes.map((node) => (
        <EditableTreeNodeItem key={node.id} node={node} level={level} />
      ))}
      {level === 0 && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-200">
          <button
            onClick={() => addNode(null, 'folder')}
            className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm font-medium"
          >
            <Folder className="w-4 h-4" />
            <Plus className="w-3 h-3" />
            Add Folder
          </button>
          <button
            onClick={() => addNode(null, 'file')}
            className="flex items-center gap-2 px-3 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors text-sm font-medium"
          >
            <FileText className="w-4 h-4" />
            <Plus className="w-3 h-3" />
            Add File
          </button>
        </div>
      )}
    </div>
  );
}

interface EditableTreeNodeItemProps {
  node: TreeNode;
  level: number;
}

function EditableTreeNodeItem({ node, level }: EditableTreeNodeItemProps) {
  const { addNode, deleteNode, renameNode } = useDirectory();
  const [isExpanded, setIsExpanded] = useState(node.expanded ?? true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(node.name);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasChildren = node.children && node.children.length > 0;
  const isFolder = node.type === 'folder';

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleToggle = () => {
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  const handleNameClick = () => {
    setIsEditing(true);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditedName(e.target.value);
  };

  const handleNameBlur = () => {
    if (editedName.trim() && editedName !== node.name) {
      renameNode(node.id, editedName.trim());
    } else {
      setEditedName(node.name);
    }
    setIsEditing(false);
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleNameBlur();
    } else if (e.key === 'Escape') {
      setEditedName(node.name);
      setIsEditing(false);
    }
  };

  const handleAddChild = (type: 'file' | 'folder') => {
    if (isFolder) {
      addNode(node.id, type);
      setIsExpanded(true);
    }
  };

  const handleDelete = () => {
    deleteNode(node.id);
  };

  return (
    <div>
      <div
        className="flex items-center gap-2 py-1 px-2 hover:bg-indigo-50 rounded group transition-colors"
        style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
      >
        {hasChildren ? (
          <button
            onClick={handleToggle}
            className="flex-shrink-0 w-4 h-4 text-gray-500 hover:text-gray-700"
          >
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

        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editedName}
            onChange={handleNameChange}
            onBlur={handleNameBlur}
            onKeyDown={handleNameKeyDown}
            className="flex-1 px-2 py-0.5 text-sm font-medium text-gray-700 border border-indigo-400 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        ) : (
          <span
            onClick={handleNameClick}
            className="flex-1 text-sm font-medium text-gray-700 group-hover:text-indigo-700 cursor-pointer truncate"
          >
            {node.name}
          </span>
        )}

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isFolder && (
            <>
              <button
                onClick={() => handleAddChild('folder')}
                className="p-1 rounded hover:bg-blue-100 text-blue-600"
                title="Add folder"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleAddChild('file')}
                className="p-1 rounded hover:bg-green-100 text-green-600"
                title="Add file"
              >
                <FileText className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          <button
            onClick={handleDelete}
            className="p-1 rounded hover:bg-red-100 text-red-600"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {hasChildren && isExpanded && node.children && (
        <EditableDirectoryTreeView nodes={node.children} level={level + 1} />
      )}
    </div>
  );
}
