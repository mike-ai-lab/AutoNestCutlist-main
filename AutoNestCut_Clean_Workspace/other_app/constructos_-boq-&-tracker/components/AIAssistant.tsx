import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { AIContext, TrackerItem, UserProfile } from '../types';

interface AIAssistantProps {
    isOpen: boolean;
    onClose: () => void;
    context: AIContext | null;
    user: UserProfile;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ isOpen, onClose, context, user }) => {
    const [generatedContent, setGeneratedContent] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [customPrompt, setCustomPrompt] = useState('');
    const [selectedMode, setSelectedMode] = useState<string>('RFI');

    // Reset state when context changes
    useEffect(() => {
        if (context) {
            setSelectedMode(context.type);
            setGeneratedContent('');
            setCustomPrompt('');
        }
    }, [context]);

    const generateContent = async () => {
        if (!context) return;
        setIsLoading(true);

        try {
            // Robustly check for API Key to prevent ReferenceError if process is undefined
            let apiKey = '';
            try {
                if (typeof process !== 'undefined' && process.env) {
                    apiKey = process.env.API_KEY || '';
                }
            } catch (e) {
                console.warn("Environment variable access failed", e);
            }
            
            if (!apiKey) {
                setGeneratedContent("API Key not found. Please check environment configuration.");
                return;
            }

            const ai = new GoogleGenAI({ apiKey });
            
            let systemInstruction = "You are an expert Construction Manager assistant.";
            let prompt = "";

            const itemDetails = `
                Item ID: ${context.item.id}
                Category: ${context.item.category}
                Description: ${context.item.description}
                Building: ${context.item.building}
                Current Status: ${context.item.installation.status}
                Subcontractor: ${context.item.subcontractor}
                Notes: ${context.item.notes}
            `;

            switch (selectedMode) {
                case 'RFI':
                    systemInstruction += " Write a formal Request for Information (RFI). Be precise, professional, and highlight potential schedule impacts.";
                    prompt = `Draft an RFI regarding this item: ${itemDetails}. \n\nAdditional Context from User: ${customPrompt || "Please address the technical ambiguity or site condition preventing installation."}`;
                    break;
                case 'MethodStatement':
                    systemInstruction += " Write a brief Method Statement / Installation Guide. Focus on safety and sequence of work.";
                    prompt = `Create a method statement for the installation of: ${itemDetails}. \n\nSpecific Focus: ${customPrompt || "Standard installation procedure."}`;
                    break;
                case 'Email':
                    systemInstruction += " Write a professional email to the subcontractor.";
                    prompt = `Draft an email to ${context.item.subcontractor} regarding the status of: ${itemDetails}. \n\nPurpose: ${customPrompt || "Follow up on pending materials."}`;
                    break;
                case 'Summary':
                    systemInstruction += " Summarize the technical specifications and current status for a non-technical stakeholder.";
                    prompt = `Summarize this item: ${itemDetails}.`;
                    break;
            }

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    systemInstruction: systemInstruction,
                    temperature: 0.7,
                },
            });

            setGeneratedContent(response.text || "No content generated.");
        } catch (error) {
            console.error("AI Generation Error", error);
            setGeneratedContent("Error generating content. Please check your API configuration.");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="bg-white/20 p-1.5 rounded-lg">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-white font-bold text-lg">ConstructAI Engine</h3>
                            <p className="text-indigo-100 text-xs">Generated by {user.name} ({user.role})</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto flex-1">
                    {context && (
                        <div className="mb-6 bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm">
                            <span className="font-bold text-slate-700">Context Item:</span> {context.item.id} - {context.item.description}
                        </div>
                    )}

                    <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                        {['RFI', 'MethodStatement', 'Email', 'Summary'].map(mode => (
                            <button
                                key={mode}
                                onClick={() => setSelectedMode(mode)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                                    selectedMode === mode 
                                    ? 'bg-indigo-600 text-white shadow-md' 
                                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                {mode === 'MethodStatement' ? 'Method Statement' : mode}
                            </button>
                        ))}
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Specific Instructions (Optional)</label>
                        <textarea
                            className="w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                            rows={2}
                            placeholder="E.g., 'Mention delay impacts' or 'Focus on safety requirements'..."
                            value={customPrompt}
                            onChange={(e) => setCustomPrompt(e.target.value)}
                        />
                    </div>

                    {generatedContent && (
                        <div className="mt-4 animate-in fade-in slide-in-from-bottom-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Generated Output</label>
                            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-slate-800 text-sm leading-relaxed whitespace-pre-wrap font-mono">
                                {generatedContent}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-end gap-3 shrink-0">
                    <button 
                        onClick={onClose}
                        className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={generateContent}
                        disabled={isLoading}
                        className={`px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium shadow-sm hover:bg-indigo-700 transition-all flex items-center gap-2 ${isLoading ? 'opacity-75 cursor-not-allowed' : ''}`}
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Thinking...
                            </>
                        ) : (
                            <>
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                Generate Content
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};