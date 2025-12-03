export interface BoqItem {
    type: string;
    subtype: string;
    qty: number;
    desc: string;
}

export interface BoqData {
    BWB: BoqItem[];
    KSU: BoqItem[];
}

export type BuildingKey = 'BWB' | 'KSU' | 'Combined';

export interface TrackerStatus {
    status: string;
    date: string;
}

export interface TrackerItem {
    id: string;
    building: string;
    category: string;
    description: string;
    totalQty: number;
    subcontractor: string;
    designApproval: TrackerStatus;
    materialStatus: TrackerStatus;
    fabrication: TrackerStatus;
    delivery: TrackerStatus;
    installation: TrackerStatus;
    handover: TrackerStatus;
    notes: string;
}

export const STATUS_OPTIONS = [
    'Not Started',
    'Pending Submission',
    'Submitted to MC',
    'Approved by MC',
    'In Progress',
    'On Hold',
    'Completed',
    'Issue / RFI'
];

export const STATUS_COLORS: Record<string, string> = {
    'Not Started': 'bg-gray-200 text-gray-700',
    'Pending Submission': 'bg-sky-200 text-sky-800',
    'Submitted to MC': 'bg-blue-500 text-white',
    'Approved by MC': 'bg-green-600 text-white',
    'In Progress': 'bg-yellow-100 text-yellow-800 border border-yellow-300',
    'On Hold': 'bg-orange-100 text-orange-800 border border-orange-300',
    'Completed': 'bg-emerald-700 text-white',
    'Issue / RFI': 'bg-red-100 text-red-800 border border-red-300'
};

// --- New Types for Collaboration & AI ---

export interface UserProfile {
    id: string;
    name: string;
    role: 'Project Manager' | 'Architect' | 'Site Engineer' | 'Subcontractor';
    avatar: string;
    color: string;
}

export interface ChatMessage {
    id: string;
    userId: string;
    userName: string;
    text: string;
    timestamp: number;
    role: string;
}

export type AIGenerationType = 'RFI' | 'MethodStatement' | 'Email' | 'Summary';

export interface AIContext {
    item: TrackerItem;
    type: AIGenerationType;
    additionalPrompt?: string;
}

// --- New Types for Document Management (Phase 2) ---

export type FileCategory = 'Drawings' | 'Specifications' | 'BOQ' | 'Schedules' | 'Photos' | 'Uncategorized';

export interface FileNode {
    id: string;
    name: string;
    type: 'folder' | 'file';
    size?: number; // in bytes
    category?: FileCategory;
    path: string;
    children?: FileNode[];
    parentId?: string | null;
}

export interface FlatFile {
    id: string;
    path: string;
    name: string;
    size: number;
    type: string;
    blob: Blob;
    category: FileCategory;
}