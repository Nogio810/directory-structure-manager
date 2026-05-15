import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Copy, Check, FileText, Download } from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';
import { formatTree } from '../utils/formatter';
import { toast } from 'sonner';

export function OutputPage() {
  const navigate = useNavigate();
  const { tree, selectedFormat, setSelectedFormat } = useDirectory();
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (tree.length > 0) {
      const formatted = formatTree(tree, selectedFormat);
      setOutput(formatted);
    }
  }, [tree, selectedFormat]);

  useEffect(() => {
    if (tree.length === 0) {
      navigate('/');
    }
  }, [tree, navigate]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([output], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `directory-structure-${selectedFormat}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('File downloaded!');
  };

  const formats = [
    { id: 'tree' as const, name: 'Tree Format', description: 'Classic tree with symbols (├── └──)' },
    { id: 'indent' as const, name: 'Indent Format', description: 'Simple indented list with icons' },
    { id: 'markdown' as const, name: 'Markdown Format', description: 'Markdown bullet list format' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Input
          </button>

          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <FileText className="w-10 h-10 text-purple-600" />
              <h1 className="text-4xl font-bold text-gray-900">Formatted Output</h1>
            </div>
            <p className="text-gray-600">Choose your preferred format and copy to clipboard</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {formats.map((format) => (
            <button
              key={format.id}
              onClick={() => setSelectedFormat(format.id)}
              className={`p-6 rounded-lg border-2 transition-all ${
                selectedFormat === format.id
                  ? 'border-purple-600 bg-purple-50 shadow-lg'
                  : 'border-gray-200 bg-white hover:border-purple-300 hover:shadow'
              }`}
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{format.name}</h3>
              <p className="text-sm text-gray-600">{format.description}</p>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold text-gray-800">Preview</h2>
            <div className="flex gap-3">
              <button
                onClick={handleDownload}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
              <button
                onClick={handleCopy}
                className={`px-4 py-2 rounded-lg transition-all font-medium flex items-center gap-2 ${
                  copied
                    ? 'bg-green-600 text-white'
                    : 'bg-purple-600 text-white hover:bg-purple-700'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="border border-gray-300 rounded-lg p-6 bg-gray-50">
            <pre className="font-mono text-sm text-gray-800 whitespace-pre overflow-x-auto max-h-[600px] overflow-y-auto">
              {output || 'No content to display'}
            </pre>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>💡 Tip:</strong> This formatted text is ready to paste into Discord, Slack, GitHub,
              or any chat application. The format is optimized for readability in monospace text environments.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
