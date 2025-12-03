import React, { useState, useEffect } from 'react';
import { INITIAL_TRACKER_ITEMS } from '../data';
import { TrackerItem, STATUS_OPTIONS, STATUS_COLORS } from '../types';
import { DashboardCharts } from './DashboardCharts';

interface ProjectTrackerProps {
    onTriggerAI: (item: TrackerItem) => void;
}

export const ProjectTracker: React.FC<ProjectTrackerProps> = ({ onTriggerAI }) => {
    const [items, setItems] = useState<TrackerItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
    const [tempNote, setTempNote] = useState('');

    // Filter States
    const [filterBuilding, setFilterBuilding] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');

    // Load Data
    useEffect(() => {
        const saved = localStorage.getItem('constructos-tracker');
        if (saved) {
            try {
                setItems(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse saved items", e);
                setItems(INITIAL_TRACKER_ITEMS);
            }
        } else {
            setItems(INITIAL_TRACKER_ITEMS);
        }
        setLoading(false);
    }, []);

    // Save Data
    useEffect(() => {
        if (!loading) {
            localStorage.setItem('constructos-tracker', JSON.stringify(items));
        }
    }, [items, loading]);

    const handleStatusChange = (id: string, phase: keyof TrackerItem, newStatus: string) => {
        setItems(prev => prev.map(item => {
            if (item.id === id) {
                return {
                    ...item,
                    [phase]: {
                        status: newStatus,
                        date: new Date().toISOString().split('T')[0]
                    }
                };
            }
            return item;
        }));
    };

    const saveNote = () => {
        if (!editingNoteId) return;
        setItems(prev => prev.map(item => 
            item.id === editingNoteId ? { ...item, notes: tempNote } : item
        ));
        setEditingNoteId(null);
    };

    const filteredItems = items.filter(item => {
        const buildingMatch = filterBuilding === 'All' || item.building === filterBuilding;
        const statusMatch = filterStatus === 'All' || 
            [item.designApproval, item.materialStatus, item.fabrication, item.installation]
            .some(s => s.status === filterStatus);
        return buildingMatch && statusMatch;
    });

    if (loading) return <div className="p-10 text-center text-slate-500">Loading Tracker Data...</div>;

    return (
        <div className="space-y-8">
            {/* Dashboard Charts */}
            <DashboardCharts items={items} />

            {/* Controls */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-slate-200">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <select 
                        className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={filterBuilding}
                        onChange={(e) => setFilterBuilding(e.target.value)}
                    >
                        <option value="All">All Buildings</option>
                        <option value="BWB">BWB</option>
                        <option value="KSU">KSU</option>
                    </select>
                    <select 
                        className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div className="text-sm text-slate-500">
                    Tracking <span className="font-bold text-slate-900">{filteredItems.length}</span> Packages
                </div>
            </div>

            {/* Data Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold uppercase tracking-wider">
                        <tr>
                            <th className="px-4 py-3 sticky left-0 bg-slate-50 z-10 shadow-sm">Package ID</th>
                            <th className="px-4 py-3">Building</th>
                            <th className="px-4 py-3">Total Qty</th>
                            <th className="px-4 py-3 text-center">Design</th>
                            <th className="px-4 py-3 text-center">Material</th>
                            <th className="px-4 py-3 text-center">Fabrication</th>
                            <th className="px-4 py-3 text-center">Installation</th>
                            <th className="px-4 py-3 text-center">AI Actions</th>
                            <th className="px-4 py-3">Notes</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredItems.map(item => (
                            <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-4 py-3 font-medium text-slate-900 sticky left-0 bg-white hover:bg-slate-50 z-10">
                                    {item.id}
                                    <div className="text-xs text-slate-400 font-normal truncate max-w-[120px]">{item.category}</div>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${item.building === 'BWB' ? 'bg-cyan-100 text-cyan-800' : 'bg-rose-100 text-rose-800'}`}>
                                        {item.building}
                                    </span>
                                </td>
                                <td className="px-4 py-3 font-mono">{item.totalQty}</td>
                                
                                {/* Status Cells */}
                                {(['designApproval', 'materialStatus', 'fabrication', 'installation'] as const).map(phase => (
                                    <td key={phase} className="px-4 py-3">
                                        <select
                                            value={item[phase].status}
                                            onChange={(e) => handleStatusChange(item.id, phase, e.target.value)}
                                            className={`w-36 text-xs px-2 py-1 rounded border-0 cursor-pointer focus:ring-2 focus:ring-blue-500 font-medium ${STATUS_COLORS[item[phase].status]}`}
                                        >
                                            {STATUS_OPTIONS.map(opt => (
                                                <option key={opt} value={opt} className="bg-white text-slate-900">
                                                    {opt}
                                                </option>
                                            ))}
                                        </select>
                                        {item[phase].date && (
                                            <div className="text-[10px] text-slate-400 mt-1 text-center">
                                                {item[phase].date}
                                            </div>
                                        )}
                                    </td>
                                ))}

                                <td className="px-4 py-3 text-center">
                                    <button
                                        onClick={() => onTriggerAI(item)}
                                        className="text-purple-600 hover:text-purple-800 hover:bg-purple-50 p-2 rounded-lg transition-colors group relative"
                                        title="Generate AI Content"
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                        <span className="absolute hidden group-hover:block bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs bg-slate-800 text-white rounded whitespace-nowrap">
                                            Generate
                                        </span>
                                    </button>
                                </td>

                                <td className="px-4 py-3">
                                    <button 
                                        onClick={() => {
                                            setEditingNoteId(item.id);
                                            setTempNote(item.notes);
                                        }}
                                        className={`text-xs px-3 py-1 rounded-full border ${item.notes ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : 'bg-white text-slate-400 border-slate-200'}`}
                                    >
                                        {item.notes ? 'View/Edit' : '+ Add'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

             {/* Notes Modal */}
             {editingNoteId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                        <h3 className="text-lg font-bold text-slate-800 mb-4">Package Notes: {editingNoteId}</h3>
                        <textarea
                            className="w-full h-32 p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            placeholder="Enter notes here..."
                            value={tempNote}
                            onChange={(e) => setTempNote(e.target.value)}
                        />
                        <div className="flex justify-end gap-3 mt-4">
                            <button 
                                onClick={() => setEditingNoteId(null)}
                                className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg text-sm font-medium"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={saveNote}
                                className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-sm font-medium"
                            >
                                Save Note
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};