import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { TrackerItem } from '../types';

interface DashboardChartsProps {
    items: TrackerItem[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export const DashboardCharts: React.FC<DashboardChartsProps> = ({ items }) => {

    // Calculate Design Approval Status
    const designStats = items.reduce((acc, item) => {
        const status = item.designApproval.status;
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const designData = Object.keys(designStats).map(key => ({
        name: key,
        value: designStats[key]
    }));

    // Calculate Completion by Building
    const buildingProgress = items.reduce((acc, item) => {
        const completedPhases = [
            item.designApproval, item.materialStatus, item.fabrication, 
            item.delivery, item.installation, item.handover
        ].filter(p => p.status === 'Completed').length;
        
        // Max score is 6 phases * total items in building
        if (!acc[item.building]) acc[item.building] = { total: 0, current: 0 };
        acc[item.building].total += 6;
        acc[item.building].current += completedPhases;
        return acc;
    }, {} as Record<string, { total: number, current: number }>);

    const progressData = Object.keys(buildingProgress).map(b => ({
        name: b,
        percentage: Math.round((buildingProgress[b].current / buildingProgress[b].total) * 100) || 0
    }));

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Design Approval Status</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={designData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                fill="#8884d8"
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {designData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Overall Completion by Building</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={progressData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" domain={[0, 100]} hide />
                            <YAxis dataKey="name" type="category" width={50} tick={{fill: '#475569'}} />
                            <Tooltip cursor={{fill: 'transparent'}} />
                            <Bar dataKey="percentage" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={40}>
                                {progressData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.name === 'BWB' ? '#0ea5e9' : '#f43f5e'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};