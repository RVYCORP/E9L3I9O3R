import React, { useState, useMemo, useRef } from 'react';
import { ProjectFile } from '../types';
import { FOLDER_ICON_SVG, FILE_CODE_ICON_SVG, CHEVRON_RIGHT_ICON_SVG, UPLOAD_ICON_SVG } from '../constants';

interface FileExplorerProps {
  files: ProjectFile[];
  onFileSelect: (file: ProjectFile) => void;
  selectedFilePath: string | null;
  onProjectUpload: (files: ProjectFile[]) => void;
}

interface FileTreeNode {
  name: string;
  type: 'file' | 'folder';
  path: string;
  file?: ProjectFile;
  children?: { [key: string]: FileTreeNode };
}

const buildFileTree = (files: ProjectFile[]): { [key: string]: FileTreeNode } => {
  const tree: { [key: string]: FileTreeNode } = {};

  if (!Array.isArray(files)) return tree;

  files.forEach(file => {
    // FIX: Safety check to ensure file and file.path exist before accessing properties
    if (!file || typeof file.path !== 'string') return;

    const parts = file.path.split('/');
    let currentLevel: { [key: string]: FileTreeNode } = tree;

    parts.forEach((part, index) => {
      if (!currentLevel[part]) {
        const isFile = index === parts.length - 1;
        currentLevel[part] = {
          name: part,
          type: isFile ? 'file' : 'folder',
          path: parts.slice(0, index + 1).join('/'),
          ...(isFile ? { file } : { children: {} }),
        };
      }
      if (currentLevel[part].type === 'folder') {
        currentLevel = currentLevel[part].children!;
      }
    });
  });

  return tree;
};

const TreeNode: React.FC<{ node: FileTreeNode; onFileSelect: (file: ProjectFile) => void; selectedFilePath: string | null; level: number }> = ({ node, onFileSelect, selectedFilePath, level }) => {
  const [isOpen, setIsOpen] = useState(true);

  if (node.type === 'file' && node.file) {
    const isSelected = selectedFilePath === node.path;
    return (
      <button
        onClick={() => onFileSelect(node.file!)}
        className={`w-full flex items-center text-left text-xs py-1.5 transition-colors font-mono ${isSelected ? 'bg-[var(--theme-primary)] text-white' : 'text-gray-400 hover:bg-[var(--theme-primary)]/20 hover:text-white'}`}
        style={{ paddingLeft: `${level * 1 + 0.5}rem` }}
      >
        <span className={`mr-2 ${isSelected ? 'text-white' : 'text-[var(--theme-accent)]'}`}><FILE_CODE_ICON_SVG /></span>
        {node.name}
      </button>
    );
  }

  if (node.type === 'folder' && node.children) {
    return (
      <div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center text-left text-xs py-1.5 text-gray-300 hover:bg-[var(--theme-primary)]/10 font-bold tracking-wide"
          style={{ paddingLeft: `${level * 1 + 0.5}rem` }}
        >
          <span className={`mr-1 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}>
            <CHEVRON_RIGHT_ICON_SVG />
          </span>
          <span className="mr-2 text-yellow-500"><FOLDER_ICON_SVG /></span>
          {node.name}
        </button>
        {isOpen && (
          <div className="border-l border-[var(--theme-panel-border)] ml-3">
            {Object.values(node.children!).sort((a: FileTreeNode, b: FileTreeNode) => {
              if (a.type !== b.type) {
                  return a.type === 'folder' ? -1 : 1;
              }
              return a.name.localeCompare(b.name);
            }).map((child: FileTreeNode) => (
              <TreeNode key={child.path} node={child} onFileSelect={onFileSelect} selectedFilePath={selectedFilePath} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return null;
};

const FileExplorer: React.FC<FileExplorerProps> = ({ files, onFileSelect, selectedFilePath, onProjectUpload }) => {
  const fileTree = useMemo(() => buildFileTree(files), [files]);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    uploadInputRef.current?.click();
  };

  const handleFolderUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const uploadedFiles = Array.from(event.target.files);
      const projectFiles: ProjectFile[] = await Promise.all(
        uploadedFiles.map((file: File) => {
          return new Promise<ProjectFile>((resolve, reject) => {
            const isBinary = !file.type.startsWith('text/') && !/\.(json|xml|svg|js|ts|tsx|jsx|css|html|md|gitignore|lock|env)$/i.test(file.name);

            const reader = new FileReader();
            reader.onload = e => {
              resolve({
                path: (file as any).webkitRelativePath || file.name, // Fallback if regular file selection
                content: isBinary ? (e.target?.result as string).split(',')[1] : (e.target?.result as string),
                isBinary,
              });
            };
            reader.onerror = reject;
            
            if (isBinary) {
                reader.readAsDataURL(file);
            } else {
                reader.readAsText(file);
            }
          });
        })
      );
      onProjectUpload(projectFiles);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[var(--theme-explorer-bg)]">
      <div className="flex justify-between items-center text-xs uppercase text-[var(--theme-text-muted-dark)] p-2 font-bold tracking-wider border-b border-[var(--theme-panel-border)] bg-[var(--theme-editor-header-bg)]">
        <h3>File Structure</h3>
        <button onClick={handleUploadClick} title="Import Folder as New Project" className="p-1 hover:text-[var(--theme-accent)] transition-colors">
            <UPLOAD_ICON_SVG className="w-4 h-4" />
        </button>
        {/* Use spread attributes for non-standard `webkitdirectory` */}
        <input
            type="file"
            ref={uploadInputRef}
            onChange={handleFolderUpload}
            className="hidden"
            {...{ webkitdirectory: "", directory: "" }}
        />
      </div>
      <div className="flex-1 py-2 overflow-y-auto custom-scrollbar-themed">
        {files.length === 0 ? (
            <div className="text-center p-4 text-xs text-gray-600">No files in this branch.</div>
        ) : (
            Object.values(fileTree).sort((a: FileTreeNode, b: FileTreeNode) => {
                if (a.type !== b.type) {
                    return a.type === 'folder' ? -1 : 1;
                }
                return a.name.localeCompare(b.name);
            }).map((node: FileTreeNode) => (
            <TreeNode key={node.path} node={node} onFileSelect={onFileSelect} selectedFilePath={selectedFilePath} level={0} />
            ))
        )}
      </div>
    </div>
  );
};

export default FileExplorer;