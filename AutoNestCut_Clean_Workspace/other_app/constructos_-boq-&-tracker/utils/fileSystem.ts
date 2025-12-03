import JSZip from 'jszip';
import { openDB, DBSchema } from 'idb';
import { FileNode, FlatFile, FileCategory } from '../types';

interface FileDB extends DBSchema {
    files: {
        key: string;
        value: FlatFile;
    };
    metadata: {
        key: string;
        value: { id: string; structure: FileNode[] };
    };
}

const DB_NAME = 'ConstructOS_DB';
const DB_VERSION = 1;

// --- Database Operations ---

let dbInstance: any = null;

export const initDB = async () => {
    if (dbInstance) return dbInstance;
    
    try {
        dbInstance = await openDB<FileDB>(DB_NAME, DB_VERSION, {
            upgrade(db, oldVersion, newVersion, transaction) {
                try {
                    if (!db.objectStoreNames.contains('files')) {
                        db.createObjectStore('files', { keyPath: 'id' });
                    }
                    if (!db.objectStoreNames.contains('metadata')) {
                        db.createObjectStore('metadata', { keyPath: 'id' });
                    }
                } catch (e) {
                    console.warn('Store creation warning:', e);
                }
            },
            blocked() {
                console.warn('Database blocked');
            },
            blocking() {
                console.warn('Database blocking');
            }
        });
        return dbInstance;
    } catch (error) {
        console.error('Database init failed:', error);
        // Fallback: use memory storage
        return null;
    }
};

let memoryStructure: FileNode[] = [];

export const saveFileStructure = async (structure: FileNode[]) => {
    try {
        const db = await initDB();
        if (db) {
            await db.put('metadata', { id: 'root_structure', structure });
        } else {
            memoryStructure = structure;
        }
    } catch (error) {
        console.warn('Using memory fallback for structure');
        memoryStructure = structure;
    }
};

export const getFileStructure = async (): Promise<FileNode[]> => {
    try {
        const db = await initDB();
        if (db) {
            const data = await db.get('metadata', 'root_structure');
            return data?.structure || memoryStructure;
        }
        return memoryStructure;
    } catch (error) {
        return memoryStructure;
    }
};

let memoryFiles = new Map<string, FlatFile>();

export const saveFileBlob = async (file: FlatFile) => {
    try {
        const db = await initDB();
        if (db) {
            await db.put('files', file);
        } else {
            memoryFiles.set(file.id, file);
        }
    } catch (error) {
        memoryFiles.set(file.id, file);
    }
};

export const getFileBlob = async (id: string): Promise<FlatFile | undefined> => {
    try {
        const db = await initDB();
        if (db) {
            return await db.get('files', id);
        }
        return memoryFiles.get(id);
    } catch (error) {
        return memoryFiles.get(id);
    }
};

export const clearDatabase = async () => {
    try {
        const db = await initDB();
        if (db) {
            await db.clear('files');
            await db.clear('metadata');
        }
        memoryFiles.clear();
        memoryStructure = [];
    } catch (error) {
        memoryFiles.clear();
        memoryStructure = [];
    }
};

// --- Helper Functions ---

const determineCategory = (filename: string): FileCategory => {
    if (!filename) return 'Uncategorized';
    
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    const name = filename.toLowerCase();

    // Drawings
    if (['dwg', 'dxf', 'rvt', 'dwf'].includes(ext)) return 'Drawings';
    
    // PDFs - categorize by name
    if (ext === 'pdf') {
        if (name.includes('spec') || name.includes('specification')) return 'Specifications';
        if (name.includes('sched') || name.includes('schedule') || name.includes('rfi')) return 'Schedules';
        return 'Specifications'; // Default PDF category
    }
    
    // BOQ files
    if (['xls', 'xlsx', 'csv', 'xlsm'].includes(ext)) return 'BOQ';
    
    // Images
    if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tiff', 'tif'].includes(ext)) return 'Photos';
    
    return 'Uncategorized';
};

const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export { formatSize };

// --- Processing Logic ---

export const processZipFile = async (file: File, onProgress: (msg: string) => void): Promise<FileNode[]> => {
    try {
        onProgress('Initializing database...');
        await clearDatabase();

        onProgress('Reading ZIP file...');
        console.log('Processing ZIP file:', file.name, 'Size:', file.size);
        
        // Handle different JSZip import formats
        const ZipConstructor = (JSZip as any).default || JSZip;
        const zip = new ZipConstructor();
        
        let zipContent;
        try {
            zipContent = await zip.loadAsync(file);
            console.log('ZIP loaded successfully, files found:', Object.keys(zipContent.files).length);
        } catch (error) {
            console.error('Failed to load ZIP file:', error);
            throw new Error('Invalid ZIP file format');
        }
        
        const rootNodes: FileNode[] = [];
        const filesToSave: FlatFile[] = [];
        const folderMap = new Map<string, FileNode>();

        onProgress('Extracting files...');
        const entries = Object.entries(zipContent.files);
        console.log('ZIP entries to process:', entries.length);
        
        if (entries.length === 0) {
            throw new Error('ZIP file is empty');
        }
        
        for (const [relativePath, zipEntry] of entries) {
            try {
                // Clean path first
                const cleanPath = relativePath.replace(/\\/g, '/');
                
                // Skip system files but allow directories
                if (relativePath.startsWith('__MACOSX/') || relativePath.includes('.DS_Store')) {
                    continue;
                }
                
                // Handle directories - create folder structure
                if (zipEntry.dir) {
                    const pathParts = cleanPath.split('/').filter(part => part.length > 0);
                    let currentLevel = rootNodes;
                    
                    pathParts.forEach((folderName, index) => {
                        let existingFolder = currentLevel.find(n => n.name === folderName && n.type === 'folder');
                        if (!existingFolder) {
                            const folderPath = pathParts.slice(0, index + 1).join('/');
                            existingFolder = {
                                id: `folder_${folderName}_${index}_${Math.random().toString(36).substr(2, 6)}`,
                                name: folderName,
                                type: 'folder',
                                path: folderPath,
                                children: []
                            };
                            currentLevel.push(existingFolder);
                        }
                        if (!existingFolder.children) existingFolder.children = [];
                        currentLevel = existingFolder.children;
                    });
                    continue;
                }

                const pathParts = cleanPath.split('/').filter(part => part.length > 0);
                const fileName = pathParts[pathParts.length - 1];
                
                if (!fileName) continue;

                // Extract file content
                let blob: Blob;
                try {
                    blob = await zipEntry.async('blob');
                } catch (e) {
                    console.warn(`Failed to extract ${fileName}:`, e);
                    continue;
                }

                if (blob.size === 0) {
                    console.warn(`Skipping empty file: ${fileName}`);
                    continue;
                }

                const category = determineCategory(fileName);
                const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

                const fileNode: FileNode = {
                    id: fileId,
                    name: fileName,
                    type: 'file',
                    size: blob.size,
                    path: cleanPath,
                    category: category
                };

                const flatFile: FlatFile = {
                    id: fileId,
                    path: cleanPath,
                    name: fileName,
                    size: blob.size,
                    type: fileName.split('.').pop()?.toLowerCase() || 'unknown',
                    blob: blob,
                    category: category
                };

                filesToSave.push(flatFile);
                
                // Build directory tree
                let currentLevel = rootNodes;
                const folderParts = pathParts.slice(0, -1); // All parts except filename
                
                // Create folder structure
                folderParts.forEach((folderName, index) => {
                    let existingFolder = currentLevel.find(n => n.name === folderName && n.type === 'folder');
                    if (!existingFolder) {
                        const folderPath = folderParts.slice(0, index + 1).join('/');
                        existingFolder = {
                            id: `folder_${folderName}_${index}_${Math.random().toString(36).substr(2, 6)}`,
                            name: folderName,
                            type: 'folder',
                            path: folderPath,
                            children: []
                        };
                        currentLevel.push(existingFolder);
                    }
                    if (!existingFolder.children) existingFolder.children = [];
                    currentLevel = existingFolder.children;
                });
                
                // Add file to the appropriate level
                currentLevel.push(fileNode);
                console.log(`Processed file: ${fileName} (${blob.size} bytes) -> ${category}`);
                
            } catch (err) {
                console.warn(`Error processing entry ${relativePath}:`, err);
                continue;
            }
        }
        
        console.log('Final structure:', rootNodes.length, 'root nodes');
        console.log('Files to save:', filesToSave.length);

        if (filesToSave.length === 0) {
            throw new Error('No valid files found in ZIP archive');
        }

        onProgress(`Saving ${filesToSave.length} files to storage...`);
        
        // Save files to IndexedDB
        for (const flatFile of filesToSave) {
            try {
                await saveFileBlob(flatFile);
            } catch (error) {
                console.warn(`Failed to save file ${flatFile.name}:`, error);
            }
        }

        await saveFileStructure(rootNodes);
        console.log('File structure saved successfully');
        onProgress('Complete');
        
        return rootNodes;
        
    } catch (error) {
        console.error('ZIP processing error:', error);
        throw error instanceof Error ? error : new Error('Unknown error occurred while processing ZIP file');
    }
};