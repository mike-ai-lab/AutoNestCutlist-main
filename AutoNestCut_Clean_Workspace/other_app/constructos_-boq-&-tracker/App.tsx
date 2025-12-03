import React, { useState, useEffect } from 'react';
import { BoqValidation } from './components/BoqValidation';
import { ProjectTracker } from './components/ProjectTracker';
import { TeamChat } from './components/TeamChat';
import { AIAssistant } from './components/AIAssistant';
import { DocumentManager } from './components/DocumentManager';
import { UserProfile, AIContext, TrackerItem } from './types';

// Mock Users
const USERS: UserProfile[] = [
    { id: 'user-1', name: 'Alex Johnson', role: 'Project Manager', avatar: 'AJ', color: 'bg-blue-500' },
    { id: 'user-2', name: 'Sarah Connor', role: 'Architect', avatar: 'SC', color: 'bg-purple-500' },
    { id: 'user-3', name: 'Mike Ross', role: 'Site Engineer', avatar: 'MR', color: 'bg-green-500' },
];

function App() {
  const [activeView, setActiveView] = useState<'validation' | 'tracker' | 'documents'>('validation');
  const [currentUser, setCurrentUser] = useState<UserProfile>(USERS[0]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [aiContext, setAiContext] = useState<AIContext | null>(null);

  const handleTriggerAI = (item: TrackerItem) => {
    setAiContext({
        item,
        type: 'RFI' // Default
    });
    setIsAIOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg shadow-blue-200 shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-none">ConstructOS</h1>
                <span className="text-xs text-slate-500 font-medium">Intelligent Project Management</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
                {/* View Nav */}
                <nav className="hidden md:flex gap-1 bg-slate-100 p-1 rounded-xl">
                    <button 
                        onClick={() => setActiveView('validation')}
                        className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        activeView === 'validation' 
                            ? 'bg-white text-slate-900 shadow-sm' 
                            : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                        }`}
                    >
                        BOQ Validation
                    </button>
                    <button 
                        onClick={() => setActiveView('tracker')}
                        className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        activeView === 'tracker' 
                            ? 'bg-white text-slate-900 shadow-sm' 
                            : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                        }`}
                    >
                        Project Tracker
                    </button>
                    <button 
                        onClick={() => setActiveView('documents')}
                        className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        activeView === 'documents' 
                            ? 'bg-white text-slate-900 shadow-sm' 
                            : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                        }`}
                    >
                        Documents
                    </button>
                </nav>

                <div className="h-6 w-px bg-slate-200 mx-2 hidden md:block"></div>

                {/* User & Collab Controls */}
                <div className="flex items-center gap-3">
                    {/* Role Switcher (Simulated Login) */}
                    <div className="relative group">
                        <button className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 hover:bg-slate-200 transition-colors">
                            <div className={`w-6 h-6 rounded-full ${currentUser.color} text-white flex items-center justify-center text-xs font-bold`}>
                                {currentUser.avatar}
                            </div>
                            <span className="text-sm font-medium text-slate-700 hidden sm:block">{currentUser.role}</span>
                            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </button>
                        
                        {/* Dropdown */}
                        <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 p-1 hidden group-hover:block z-50">
                            <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Switch Profile</div>
                            {USERS.map(user => (
                                <button
                                    key={user.id}
                                    onClick={() => setCurrentUser(user)}
                                    className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${currentUser.id === user.id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
                                >
                                    <div className={`w-5 h-5 rounded-full ${user.color} text-white flex items-center justify-center text-[10px]`}>{user.avatar}</div>
                                    {user.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Chat Toggle */}
                    <button 
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className={`p-2 rounded-full relative transition-colors ${isChatOpen ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                        <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white bg-red-500"></span>
                    </button>
                </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-all duration-300 ${isChatOpen ? 'pr-80' : ''}`}>
        <div className="mb-8">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800">
                        {activeView === 'validation' ? 'BOQ Analysis Dashboard' : activeView === 'tracker' ? 'Lifecycle Project Tracker' : 'Document Manager'}
                    </h2>
                    <p className="text-slate-500 mt-2 text-lg">
                        {activeView === 'validation' && 'Compare source quantities against contract targets and validate line item specifications.'}
                        {activeView === 'tracker' && 'Track status of design, manufacturing, and installation phases across all buildings.'}
                        {activeView === 'documents' && 'Centralized repository for project files, drawings, and specifications.'}
                    </p>
                </div>
                {activeView === 'tracker' && (
                    <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-lg flex items-center gap-3">
                         <div className="bg-indigo-100 p-1.5 rounded-md">
                            <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <div className="text-sm">
                            <span className="font-bold text-indigo-900 block">ConstructAI Ready</span>
                            <span className="text-indigo-700">Select items to generate RFIs</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
        
        {/* View Switcher Animation Container */}
        <div className="transition-opacity duration-300 ease-in-out">
            {activeView === 'validation' && <BoqValidation />}
            {activeView === 'tracker' && <ProjectTracker onTriggerAI={handleTriggerAI} />}
            {activeView === 'documents' && <DocumentManager />}
        </div>
      </main>

      {/* Components */}
      <TeamChat isOpen={isChatOpen} currentUser={currentUser} onClose={() => setIsChatOpen(false)} />
      <AIAssistant 
        isOpen={isAIOpen} 
        onClose={() => setIsAIOpen(false)} 
        context={aiContext}
        user={currentUser}
      />
    </div>
  );
}

export default App;