import React, { useState, useEffect, useCallback } from 'react';
import { Folder, File, Check, ChevronRight, ChevronDown, FolderOpen, Zap } from 'lucide-react';
import { GitHubFile } from '../types';
import GitHubService from '../services/githubService';

interface FileExplorerProps {
  owner: string;
  repo: string;
  token: string;
  onFilesSelected: (files: GitHubFile[]) => void;
  onNextStep: () => void;
}

const FileExplorer: React.FC<FileExplorerProps> = ({ owner, repo, token, onFilesSelected, onNextStep }) => {
  const [files, setFiles] = useState<GitHubFile[]>([]);
  const [folderContents, setFolderContents] = useState<Map<string, GitHubFile[]>>(new Map());
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFiles = useCallback(async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const githubService = new GitHubService(token);
      const repoFiles = await githubService.getRepositoryFiles(owner, repo);
      setFiles(repoFiles);
    } catch (err) {
      setError('Failed to load repository files');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [owner, repo, token]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const toggleFileSelection = (filePath: string) => {
    const newSelected = new Set(selectedFiles);
    if (newSelected.has(filePath)) {
      newSelected.delete(filePath);
    } else {
      newSelected.add(filePath);
    }
    setSelectedFiles(newSelected);
    
    // Get all selected files from root and all expanded folders
    const allFiles = [...files];
    folderContents.forEach((folderFiles) => {
      allFiles.push(...folderFiles);
    });
    
    const selectedFileObjects = allFiles.filter(file => newSelected.has(file.path));
    console.log('Selected files:', selectedFileObjects.map(f => f.name));
    onFilesSelected(selectedFileObjects);
  };

  const toggleFolderExpansion = async (folderPath: string) => {
    const newExpanded = new Set(expandedFolders);
    
    if (newExpanded.has(folderPath)) {
      // Collapse folder
      newExpanded.delete(folderPath);
      setExpandedFolders(newExpanded);
    } else {
      // Expand folder - load contents if not already loaded
      if (!folderContents.has(folderPath)) {
        try {
          const githubService = new GitHubService(token);
          const contents = await githubService.getRepositoryFiles(owner, repo, folderPath);
          setFolderContents(prev => new Map(prev).set(folderPath, contents));
        } catch (err) {
          console.error('Failed to load folder contents:', err);
          setError('Failed to load folder contents');
          return;
        }
      }
      
      newExpanded.add(folderPath);
      setExpandedFolders(newExpanded);
    }
  };

  const isFolderExpanded = (folderPath: string) => expandedFolders.has(folderPath);
  const isFileSelected = (filePath: string) => selectedFiles.has(filePath);

  const renderFileItem = (file: GitHubFile, level: number = 0) => {
    const indent = level * 20;
    
    return (
      <div key={file.path} className="file-item rounded-lg transition-all duration-200">
        <button
          onClick={() => file.type === 'dir' ? toggleFolderExpansion(file.path) : toggleFileSelection(file.path)}
          className="flex items-center w-full text-left px-3 py-2 rounded-lg hover:bg-gradient-to-r hover:from-primary-50 hover:to-secondary-50 transition-all duration-200"
          style={{ paddingLeft: `${indent + 12}px` }}
        >
          <div className="flex items-center flex-1">
            {file.type === 'dir' && getFileIcon(file)}
            {getFileTypeIcon(file)}
            <span className="ml-3 text-sm font-medium text-gray-700">{file.name}</span>
          </div>
          
          {file.type === 'file' && (
            <div className="flex items-center">
              {isFileSelected(file.path) && (
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          )}
        </button>
      </div>
    );
  };

  const renderFilesRecursively = (fileList: GitHubFile[], level: number = 0) => {
    return fileList.map((file) => (
      <div key={file.path}>
        {renderFileItem(file, level)}
        {file.type === 'dir' && isFolderExpanded(file.path) && folderContents.has(file.path) && (
          <div>
            {renderFilesRecursively(folderContents.get(file.path)!, level + 1)}
          </div>
        )}
      </div>
    ));
  };

  const getFileIcon = (file: GitHubFile) => {
    if (file.type === 'dir') {
      return isFolderExpanded(file.path) ? 
        <ChevronDown className="w-4 h-4 text-primary-500" /> : 
        <ChevronRight className="w-4 h-4 text-primary-500" />;
    }
    return <File className="w-4 h-4" />;
  };

  const getFileTypeIcon = (file: GitHubFile) => {
    if (file.type === 'dir') {
      return isFolderExpanded(file.path) ? 
        <FolderOpen className="w-5 h-5 text-primary-500" /> : 
        <Folder className="w-5 h-5 text-primary-500" />;
    }
    return <File className="w-5 h-5 text-gray-500" />;
  };

  if (isLoading) {
    return (
      <div className="glass-card rounded-2xl p-8">
        <div className="flex items-center justify-center">
          <div className="loading-spinner-primary mr-3"></div>
          <span className="text-gray-600 font-medium">Loading repository files...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card rounded-2xl p-6">
        <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl">
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl shadow-xl overflow-hidden">
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-primary-50 to-secondary-50">
        <div className="flex items-center">
          <div className="p-2 rounded-lg bg-gradient-to-r from-primary-500 to-secondary-500 mr-3">
            <Folder className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Repository Files</h3>
            <p className="text-sm text-gray-600 mt-1">
              Select files to generate comprehensive test cases
            </p>
          </div>
        </div>
      </div>
      
      <div className="max-h-96 overflow-y-auto">
        {files.length === 0 ? (
          <div className="p-8 text-center">
            <File className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">No files found in repository</p>
            <p className="text-sm text-gray-400 mt-1">Check your repository permissions</p>
          </div>
        ) : (
          <div className="p-4 space-y-1">
            {renderFilesRecursively(files)}
          </div>
        )}
      </div>
      
      {selectedFiles.size > 0 && (
        <div className="p-6 border-t border-gray-200 bg-gradient-to-r from-primary-50 to-secondary-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center mr-3">
                <span className="text-white font-bold text-sm">{selectedFiles.size}</span>
              </div>
              <p className="text-sm font-semibold text-gray-700">
                {selectedFiles.size} file{selectedFiles.size !== 1 ? 's' : ''} selected
              </p>
            </div>
            <button
              onClick={onNextStep}
              className="flex items-center px-6 py-3 btn-primary text-white font-semibold rounded-xl hover:transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all duration-300"
            >
              <Zap className="w-4 h-4 mr-2" />
              Generate Tests
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileExplorer;