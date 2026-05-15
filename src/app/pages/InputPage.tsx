import { useState, ChangeEvent } from 'react';
import { useNavigate } from 'react-router';
import { Upload, ArrowRight, FolderTree } from 'lucide-react';
import { useDirectory, TreeNode } from '../context/DirectoryContext';
import { parseDirectoryText } from '../utils/parser';
import { EditableDirectoryTreeView } from '../components/EditableDirectoryTreeView';

export function InputPage() {
  const navigate = useNavigate();
  const { tree, setTree } = useDirectory();
  const [inputText, setInputText] = useState('');

  const handleTextChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
  };

  const handleParse = () => {
    if (inputText.trim()) {
      const parsed = parseDirectoryText(inputText);
      setTree(parsed);
    }
  };

  const handleFolderUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const tree = await buildTreeFromFiles(files);
    setTree(tree);
    setInputText('Folder structure loaded from upload');
  };

  const buildTreeFromFiles = async (files: FileList): Promise<TreeNode[]> => {
    const root: TreeNode[] = [];
    const pathMap = new Map<string, TreeNode>();

    const sortedFiles = Array.from(files).sort((a, b) => a.webkitRelativePath.localeCompare(b.webkitRelativePath));

    sortedFiles.forEach((file) => {
      const parts = file.webkitRelativePath.split('/');
      let currentPath = '';

      parts.forEach((part, index) => {
        const parentPath = currentPath;
        currentPath = currentPath ? `${currentPath}/${part}` : part;

        if (pathMap.has(currentPath)) {
          return;
        }

        const isFile = index === parts.length - 1;
        const node: TreeNode = {
          id: currentPath,
          name: part,
          type: isFile ? 'file' : 'folder',
          children: isFile ? undefined : [],
          expanded: true,
        };

        pathMap.set(currentPath, node);

        if (parentPath) {
          const parent = pathMap.get(parentPath);
          if (parent && parent.children) {
            parent.children.push(node);
          }
        } else {
          root.push(node);
        }
      });
    });

    return root;
  };

  const handleNext = () => {
    if (tree.length > 0) {
      navigate('/output');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <FolderTree className="w-10 h-10 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-900">Directory Structure Manager</h1>
          </div>
          <p className="text-gray-600">Paste your tree/ls/dir command output or upload a file</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">Input</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Paste Command Output
                </label>
                <textarea
                  value={inputText}
                  onChange={handleTextChange}
                  placeholder="Paste tree, ls, or dir command output here..."
                  className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleParse}
                  className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  Parse
                </button>

                <label className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium cursor-pointer text-center">
                  <Upload className="inline-block w-4 h-4 mr-2" />
                  Upload Folder
                  <input
                    type="file"
                    onChange={handleFolderUpload}
                    webkitdirectory=""
                    directory=""
                    className="hidden"
                  />
                </label>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-500 mb-2">Example format:</p>
                <pre className="bg-gray-50 p-3 rounded text-xs text-gray-700 overflow-x-auto">
{`project/
├── src/
│   ├── components/
│   │   └── Button.tsx
│   └── App.tsx
└── package.json`}
                </pre>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-gray-800">Preview</h2>
              {tree.length > 0 && (
                <button
                  onClick={handleNext}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium flex items-center gap-2"
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="border border-gray-300 rounded-lg p-4 h-[500px] overflow-auto bg-gray-50">
              {tree.length > 0 ? (
                <EditableDirectoryTreeView nodes={tree} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <p>Parse or upload a folder to see the directory structure</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
