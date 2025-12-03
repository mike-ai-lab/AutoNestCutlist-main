import React, { useState, useEffect, useCallback } from 'react';
import { processZipFile, getFileStructure, getFileBlob } from '../utils/fileSystem';
import { FileExplorer } from './FileExplorer';
// import { PdfViewer } from './PdfViewer';
import { FileNode } from '../types';

export const DocumentManager: React.FC = () => {
    const [structure, setStructure] = useState<FileNode[]>([]);
    const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
    const [fileBlob, setFileBlob] = useState<Blob | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState('');
    const [isDragOver, setIsDragOver] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    // Initial Load
    useEffect(() => {
        const load = async () => {
            try {
                const savedStructure = await getFileStructure();
                if (savedStructure && savedStructure.length > 0) {
                    setStructure(savedStructure);
                    console.log('Loaded saved structure:', savedStructure.length, 'items');
                }
            } catch (error) {
                console.error('Failed to load saved structure:', error);
            }
        };
        load();
    }, []);

    // Manage Preview URL memory leak
    useEffect(() => {
        if (fileBlob) {
            const url = URL.createObjectURL(fileBlob);
            setPreviewUrl(url);
            
            // Cleanup on unmount or when blob changes
            return () => {
                URL.revokeObjectURL(url);
            };
        } else {
            setPreviewUrl(null);
        }
    }, [fileBlob]);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        
        console.log('File selected:', file.name, file.type, file.size);
        await startProcessing(file);
        
        // Reset input to allow re-uploading the same file
        e.target.value = '';
    };

    const startProcessing = async (file: File) => {
        setUploading(true);
        setUploadStatus('');
        
        try {
            // Validate file
            if (!file.name.toLowerCase().endsWith('.zip')) {
                throw new Error('Please select a valid ZIP file');
            }
            
            if (file.size === 0) {
                throw new Error('ZIP file is empty');
            }
            
            if (file.size > 100 * 1024 * 1024) { // 100MB limit
                throw new Error('ZIP file is too large (max 100MB)');
            }

            const newStructure = await processZipFile(file, setUploadStatus);
            
            if (newStructure.length === 0) {
                throw new Error('No valid files found in ZIP archive');
            }
            
            setStructure(newStructure);
            setUploadStatus('Upload completed successfully!');
            
            // Reset selection
            setSelectedFile(null);
            setFileBlob(null);
            
            // Clear success message after 3 seconds
            setTimeout(() => setUploadStatus(''), 3000);
            
        } catch (err) {
            console.error('Upload error:', err);
            const errorMessage = err instanceof Error ? err.message : 'Error processing ZIP file';
            setUploadStatus(`Error: ${errorMessage}`);
            
            // Clear error message after 5 seconds
            setTimeout(() => setUploadStatus(''), 5000);
        } finally {
            setUploading(false);
        }
    };

    // Drag and Drop Handlers
    const onDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const onDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const onDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file && (file.name.toLowerCase().endsWith('.zip') || file.type.includes('zip'))) {
            await startProcessing(file);
        } else {
            setUploadStatus('Error: Please upload a valid ZIP file');
            setTimeout(() => setUploadStatus(''), 3000);
        }
    }, []);

    // File Selection
    const handleSelectFile = async (node: FileNode) => {
        try {
            setSelectedFile(node);
            const flatFile = await getFileBlob(node.id);
            if (flatFile) {
                setFileBlob(flatFile.blob);
            } else {
                console.warn(`File not found in storage: ${node.name}`);
                setFileBlob(null);
            }
        } catch (error) {
            console.error('Error loading file:', error);
            setFileBlob(null);
        }
    };

    return (
        <div className="h-[calc(100vh-140px)] flex gap-4">
            {/* Left Pane: Tree & Upload */}
            <div className="w-80 flex flex-col gap-4 shrink-0">
                {/* Upload Area */}
                <div 
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                    className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors relative overflow-hidden ${
                        isDragOver ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white hover:border-blue-400'
                    }`}
                >
                    <input 
                        type="file" 
                        accept=".zip,application/zip,application/x-zip-compressed" 
                        onChange={handleFileUpload} 
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    
                    {uploading ? (
                        <div className="space-y-2">
                            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                            <p className="text-sm font-medium text-blue-600">{uploadStatus}</p>
                        </div>
                    ) : uploadStatus ? (
                        <div className="space-y-2">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center mx-auto text-2xl ${
                                uploadStatus.startsWith('Error') ? 'bg-red-100' : 'bg-green-100'
                            }`}>
                                {uploadStatus.startsWith('Error') ? '❌' : '✅'}
                            </div>
                            <p className={`text-sm font-medium ${
                                uploadStatus.startsWith('Error') ? 'text-red-600' : 'text-green-600'
                            }`}>{uploadStatus}</p>
                        </div>
                    ) : (
                        <div className="pointer-events-none">
                            <div className="bg-slate-100 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-2 text-2xl">📂</div>
                            <p className="text-sm font-bold text-slate-700">Drop Project ZIP</p>
                            <p className="text-xs text-slate-400 mt-1">or click to browse</p>
                        </div>
                    )}
                </div>

                {/* File Explorer */}
                <div className="flex-1 min-h-0">
                    <FileExplorer 
                        structure={structure} 
                        onSelectFile={handleSelectFile}
                        selectedFileId={selectedFile?.id}
                    />
                </div>
            </div>

            {/* Right Pane: Preview */}
            <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                {selectedFile && fileBlob && previewUrl ? (
                    <>
                        <div className="px-6 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div>
                                <h3 className="font-bold text-slate-800">{selectedFile.name}</h3>
                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">{selectedFile.category} • {((selectedFile.size || 0) / 1024).toFixed(1)} KB</p>
                            </div>
                            <a 
                                href={previewUrl} 
                                download={selectedFile.name}
                                className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                Download
                            </a>
                        </div>
                        
                        <div className="flex-1 overflow-hidden p-4 bg-slate-100/50">
                            {selectedFile.category === 'Specifications' || selectedFile.category === 'Schedules' || selectedFile.name.endsWith('.pdf') ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                    <span className="text-4xl mb-4">📄</span>
                                    <p>PDF Preview temporarily disabled</p>
                                    <p className="text-sm mt-2">Download to view content.</p>
                                </div>
                            ) : selectedFile.category === 'Photos' ? (
                                <div className="h-full flex items-center justify-center">
                                    <img 
                                        src={previewUrl} 
                                        alt="Preview" 
                                        className="max-h-full max-w-full rounded shadow-lg object-contain" 
                                    />
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                    <span className="text-4xl mb-4">📄</span>
                                    <p>Preview not available for this file type.</p>
                                    <p className="text-sm mt-2">Download to view content.</p>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50">
                        <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mb-4 text-3xl opacity-50">👀</div>
                        <p className="font-medium text-slate-500">Select a file to preview</p>
                        <p className="text-sm">Supports PDF, Images, and basic metadata.</p>
                    </div>
                )}
            </div>
        </div>
    );
};