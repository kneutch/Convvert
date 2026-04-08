import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import clsx from 'clsx';

interface Props {
  onFile: (file: File) => void;
  accept?: Record<string, string[]>;
  maxSize?: number;
  loading?: boolean;
  label?: string;
}

const DEFAULT_ACCEPT = {
  'text/csv': ['.csv'],
  'application/json': ['.json'],
  'application/xml': ['.xml'],
  'text/xml': ['.xml'],
  'application/pdf': ['.pdf'],
};

export default function FileUploader({ onFile, accept = DEFAULT_ACCEPT, maxSize = 10 * 1024 * 1024, loading, label }: Props) {
  const onDrop = useCallback((files: File[]) => {
    if (files[0]) onFile(files[0]);
  }, [onFile]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: false,
    disabled: loading,
  });

  return (
    <div>
      <div
        {...getRootProps()}
        className={clsx(
          'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors',
          isDragActive ? 'border-brand-500 bg-brand-50' : 'border-gray-300 hover:border-brand-400 hover:bg-gray-50',
          loading && 'opacity-50 cursor-not-allowed',
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-3">
          <span className="text-4xl">{loading ? '⏳' : isDragActive ? '📂' : '📁'}</span>
          <div>
            <p className="text-sm font-medium text-gray-700">
              {label || (isDragActive ? 'Drop your file here' : 'Drag & drop or click to browse')}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Supports CSV, JSON, XML, PDF · Max {(maxSize / 1024 / 1024).toFixed(0)}MB
            </p>
          </div>
        </div>
      </div>
      {fileRejections.length > 0 && (
        <p className="mt-2 text-xs text-red-600">
          {fileRejections[0]?.errors[0]?.message || 'File rejected'}
        </p>
      )}
    </div>
  );
}
