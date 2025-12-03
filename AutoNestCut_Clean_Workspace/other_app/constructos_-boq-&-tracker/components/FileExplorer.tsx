import React, { useState } from 'react';
import { FileNode, FileCategory } from '../types';

interface FileExplorerProps {
    structure: FileNode[];
    onSelectFile: (node: FileNode) => void;
    selectedFileId?: string;
}

const CategoryIcon = ({ category }: { category?: FileCategory }) => {
    switch (category) {
        case 'Drawings': return <span className="text-blue-500">📐</span>;
        case 'Specifications': return <span className="text-purple-500">📝</span>;
        case 'BOQ': return <span className="text-green-500">📊</span>;
        case 'Photos': return <span className="text-orange-500">📷</span>;
        case 'Schedules': return <span className="text-pink-500">📅</span>;
        default: return <span className="text-slate-400">📄</span>;
    }
};

const TreeNode: React.FC<{ 
    node: FileNode; 
    onSelect: (node: FileNode) => void;
    selectedId?: string;
    level: number;
    searchTerm: string;
}> = ({ node, onSelect, selectedId, level, searchTerm }) => {
    const [isExpanded, setIsExpanded] = useState(false); // Folders start collapsed
    
    // Auto-expand if children match search
    const hasMatchingChildren = (n: FileNode): boolean => {
        if (n.name.toLowerCase().includes(searchTerm.toLowerCase())) return true;
        return n.children ? n.children.some(hasMatchingChildren) : false;
    };
    
    const matchesSearch = searchTerm ? node.name.toLowerCase().includes(searchTerm.toLowerCase()) : true;
    const shouldShow = matchesSearch || (node.children && node.children.some(hasMatchingChildren));

    if (!shouldShow) return null;

    // Open if searching
    const expandedState = searchTerm ? true : isExpanded;

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (node.type === 'folder') {
            setIsExpanded(!isExpanded);
        } else {
            onSelect(node);
        }
    };

    return (
        <div className="select-none">
            <div 
                onClick={handleClick}
                className={`flex items-center gap-2 py-1.5 px-2 rounded-md cursor-pointer transition-colors text-sm ${
                    node.id === selectedId 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
                style={{ paddingLeft: `${level * 12 + 8}px` }}
            >
                {node.type === 'folder' ? (
                    <span className="text-slate-400 w-4 h-4 flex items-center justify-center">
                         {expandedState 
                            ? <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg> 
                            : <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                         }
                    </span>
                ) : (
                    <span className="w-4"></span>
                )}
                
                <span className="w-5 h-5 flex items-center justify-center">
                    {node.type === 'folder' ? '📁' : <CategoryIcon category={node.category} />}
                </span>
                
                <span className="truncate font-medium">{node.name}</span>
            </div>

            {node.type === 'folder' && expandedState && node.children && (
                <div>
                    {node.children.map(child => (
                        <TreeNode 
                            key={child.id} 
                            node={child} 
                            onSelect={onSelect} 
                            selectedId={selectedId} 
                            level={level + 1}
                            searchTerm={searchTerm}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export const FileExplorer: React.FC<FileExplorerProps> = ({ structure, onSelectFile, selectedFileId }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState<FileCategory | 'All'>('All');

    // Filter by Category Helper
    const filterByCategory = (nodes: FileNode[]): FileNode[] => {
        if (activeCategory === 'All') return nodes;
        
        return nodes.reduce((acc: FileNode[], node) => {
            if (node.type === 'file') {
                if (node.category === activeCategory) acc.push(node);
            } else if (node.children) {
                const filteredChildren = filterByCategory(node.children);
                if (filteredChildren.length > 0) {
                    acc.push({ ...node, children: filteredChildren });
                }
            }
            return acc;
        }, []);
    };

    const displayStructure = filterByCategory(structure);

    return (
        <div className="flex flex-col h-full bg-white rounded-lg border border-slate-200 overflow-hidden">
            {/* Search & Filter Header */}
            <div className="p-3 border-b border-slate-100 bg-slate-50 space-y-2">
                <input 
                    type="text" 
                    placeholder="Search files..." 
                    className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                
                <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
                    {['All', 'Drawings', 'Specifications', 'BOQ'].map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat as any)}
                            className={`px-2 py-1 text-[10px] uppercase font-bold rounded tracking-wider whitespace-nowrap ${
                                activeCategory === cat 
                                ? 'bg-slate-800 text-white' 
                                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-100'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tree Area */}
            <div className="flex-1 overflow-y-auto p-2">
                {displayStructure.length > 0 ? (
                    displayStructure.map(node => (
                        <TreeNode 
                            key={node.id} 
                            node={node} 
                            onSelect={onSelectFile} 
                            selectedId={selectedFileId} 
                            level={0}
                            searchTerm={searchTerm}
                        />
                    ))
                ) : (
                    <div className="text-center py-8 text-slate-400 text-sm">
                        No files found. <br/> Try adjusting filters.
                    </div>
                )}
            </div>
        </div>
    );
};