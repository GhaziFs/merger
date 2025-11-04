
import React, { useRef } from 'react';
import type { UploadedFile } from '../types';
import { UploadIcon, FileIcon, XIcon } from './Icons';

interface FileUploadProps {
  id: string;
  file: UploadedFile | null;
  onFileChange: (file: File) => void;
  onClear: () => void;
  title: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ id, file, onFileChange, onClear, title }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onFileChange(event.target.files[0]);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      onFileChange(event.dataTransfer.files[0]);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full">
      <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">{title}</h3>
      <div className="w-full h-64 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 flex justify-center items-center relative overflow-hidden bg-white dark:bg-gray-800 transition-colors">
        {!file ? (
          <label
            htmlFor={id}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="w-full h-full flex flex-col justify-center items-center cursor-pointer text-gray-500 dark:text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <UploadIcon className="w-10 h-10 mb-2" />
            <span className="font-semibold">Click to upload or drag & drop</span>
            <span className="text-sm">PDF or Image file</span>
            <input
              id={id}
              ref={inputRef}
              type="file"
              accept="application/pdf,image/png,image/jpeg"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        ) : (
          <div className="w-full h-full p-4 flex flex-col justify-center items-center text-center">
            {file.type === 'image' && file.previewUrl ? (
              <img src={file.previewUrl} alt="Preview" className="max-w-full max-h-full object-contain rounded-md" />
            ) : (
              <div className="flex flex-col items-center text-gray-700 dark:text-gray-200">
                <FileIcon className="w-16 h-16 text-indigo-500 dark:text-indigo-400" />
              </div>
            )}
            <div className="mt-2 text-sm text-gray-600 dark:text-gray-300 w-full truncate px-2" title={file.file.name}>
              {file.file.name}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{formatFileSize(file.file.size)}</div>
            <button
              onClick={onClear}
              className="absolute top-2 right-2 p-1.5 bg-gray-200/80 dark:bg-gray-900/80 rounded-full text-gray-600 dark:text-gray-300 hover:bg-red-100 dark:hover:bg-red-900/50 hover:text-red-600 dark:hover:text-red-500 transition-all"
              aria-label="Clear file"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUpload;
