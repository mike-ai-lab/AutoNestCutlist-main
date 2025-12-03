import React, { useState, useMemo } from 'react';
import { BOQ_DATA, SUMMARY_TARGETS } from '../data';
import { BoqItem, BuildingKey } from '../types';

// Icons
const IconDoor = () => <svg className="w-8 h-8 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14"/><path d="M2 20h20"/><path d="M14 12v.01"/></svg>;
const IconWindow = () => <svg className="w-8 h-8 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/></svg>;
const IconOpening = () => <svg className="w-8 h-8 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>;

interface CategoryCardProps {
    type: string;
    count: number;
    target: number;
    colorClass: string;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ type, count, target, colorClass }) => {
    const percentage = Math.min((count / (target || count || 1)) * 100, 100);
    const isMismatch = target !== 0 && count !== target;

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between h-full">
            <div>
                <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-slate-50 rounded-lg">
                        {type.includes('Door') ? <IconDoor /> : type.includes('Window') ? <IconWindow /> : <IconOpening />}
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${isMismatch ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {count} / {target}
                    </span>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-1">{type}</h3>
                <p className="text-slate-500 text-sm">
                    {isMismatch ? 'Discrepancy detected between Source & Target' : 'Counts Validated'}
                </p>
            </div>
            <div className="mt-4">
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div className={`h-2.5 rounded-full ${colorClass}`} style={{ width: `${percentage}%` }}></div>
                </div>
            </div>
        </div>
    );
};

export const BoqValidation: React.FC = () => {
    const [activeTab, setActiveTab] = useState<BuildingKey>('BWB');
    const [filterText, setFilterText] = useState('');
    const [selectedDescription, setSelectedDescription] = useState<{ title: string, desc: string } | null>(null);

    // Filter Data
    const currentData = useMemo(() => {
        if (activeTab === 'Combined') {
            return [...BOQ_DATA.BWB, ...BOQ_DATA.KSU];
        }
        return BOQ_DATA[activeTab];
    }, [activeTab]);

    // Aggregate Counts for Cards
    const categoryCounts = useMemo(() => {
        return currentData.reduce((acc, item) => {
            acc[item.type] = (acc[item.type] || 0) + item.qty;
            return acc;
        }, {} as Record<string, number>);
    }, [currentData]);

    const filteredList = useMemo(() => {
        return currentData.filter(item => 
            item.subtype.toLowerCase().includes(filterText.toLowerCase()) || 
            item.type.toLowerCase().includes(filterText.toLowerCase())
        );
    }, [currentData, filterText]);

    return (
        <div className="space-y-8">
            {/* Tabs */}
            <div className="flex justify-center border-b border-slate-200">
                {(['BWB', 'KSU', 'Combined'] as BuildingKey[]).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-8 py-3 text-sm font-medium transition-colors border-b-2 -mb-[2px] ${
                            activeTab === tab
                                ? 'border-blue-600 text-blue-600 bg-blue-50/50 rounded-t-lg'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        {tab} Building
                    </button>
                ))}
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Object.keys(categoryCounts).map((cat, idx) => {
                    const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500', 'bg-pink-500'];
                    // Logic to get target based on active tab
                    let target = 0;
                    if (activeTab === 'Combined') {
                         target = (SUMMARY_TARGETS.BWB[cat] || 0) + (SUMMARY_TARGETS.KSU[cat] || 0);
                    } else {
                         target = SUMMARY_TARGETS[activeTab][cat] || 0;
                    }

                    return (
                        <CategoryCard 
                            key={cat} 
                            type={cat} 
                            count={categoryCounts[cat]} 
                            target={target}
                            colorClass={colors[idx % colors.length]}
                        />
                    );
                })}
            </div>

            {/* Validation Table Section */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
                    <h2 className="text-xl font-bold text-slate-800">Detailed Line Item Validation</h2>
                    <input 
                        type="text" 
                        placeholder="Search Subtype or Type..." 
                        className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64"
                        value={filterText}
                        onChange={(e) => setFilterText(e.target.value)}
                    />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50 text-slate-700 font-semibold uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Type</th>
                                <th className="px-6 py-4">Subtype</th>
                                <th className="px-6 py-4">Quantity</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredList.map((item, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-900">{item.type}</td>
                                    <td className="px-6 py-4">{item.subtype}</td>
                                    <td className="px-6 py-4">
                                        <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs font-bold">
                                            {item.qty}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button 
                                            onClick={() => setSelectedDescription({ title: item.subtype, desc: item.desc })}
                                            className="text-blue-600 hover:text-blue-800 font-medium text-xs border border-blue-200 hover:bg-blue-50 px-3 py-1 rounded transition-colors"
                                        >
                                            View Spec
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredList.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                                        No items found matching your filter.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="bg-slate-50 p-4 border-t border-slate-200 text-xs text-slate-500 text-center">
                    Showing {filteredList.length} line items from {activeTab} BOQ.
                </div>
            </div>

            {/* Description Modal */}
            {selectedDescription && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="bg-blue-600 px-6 py-4 flex justify-between items-center">
                            <h3 className="text-white font-bold text-lg">{selectedDescription.title}</h3>
                            <button onClick={() => setSelectedDescription(null)} className="text-white/80 hover:text-white">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <div className="p-6">
                            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Technical Description</h4>
                            <p className="text-slate-700 leading-relaxed text-base">{selectedDescription.desc}</p>
                        </div>
                        <div className="bg-slate-50 px-6 py-4 flex justify-end">
                            <button 
                                onClick={() => setSelectedDescription(null)}
                                className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};