import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, ChatMessage } from '../types';

interface TeamChatProps {
    isOpen: boolean;
    currentUser: UserProfile;
    onClose: () => void;
}

export const TeamChat: React.FC<TeamChatProps> = ({ isOpen, currentUser, onClose }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Simulated initial messages
    useEffect(() => {
        const initialMessages: ChatMessage[] = [
            { id: '1', userId: 'user-2', userName: 'Sarah Connor', role: 'Architect', text: 'Has the BWB glazing spec been approved yet?', timestamp: Date.now() - 10000000 },
            { id: '2', userId: 'user-3', userName: 'Mike Ross', role: 'Site Engineer', text: 'Not yet, still waiting on the acoustic report.', timestamp: Date.now() - 9000000 },
        ];
        
        const saved = localStorage.getItem('constructos-chat');
        if (saved) {
            setMessages(JSON.parse(saved));
        } else {
            setMessages(initialMessages);
        }
    }, []);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        localStorage.setItem('constructos-chat', JSON.stringify(messages));
    }, [messages]);

    const sendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const newMessage: ChatMessage = {
            id: Date.now().toString(),
            userId: currentUser.id,
            userName: currentUser.name,
            role: currentUser.role,
            text: inputText,
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, newMessage]);
        setInputText('');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-y-0 right-0 z-40 w-80 bg-white shadow-2xl border-l border-slate-200 flex flex-col transform transition-transform duration-300 ease-in-out">
            {/* Header */}
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div>
                    <h3 className="font-bold text-slate-800">Team Chat</h3>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <span className="text-xs text-slate-500">3 Members Online</span>
                    </div>
                </div>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
                {messages.map((msg) => {
                    const isMe = msg.userId === currentUser.id;
                    return (
                        <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            <div className="flex items-baseline gap-2 mb-1">
                                <span className="text-xs font-semibold text-slate-700">{msg.userName}</span>
                                <span className="text-[10px] text-slate-400">{new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <div className={`px-4 py-2 rounded-xl text-sm max-w-[85%] shadow-sm ${
                                isMe 
                                ? 'bg-blue-600 text-white rounded-br-none' 
                                : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none'
                            }`}>
                                {msg.text}
                            </div>
                            <span className="text-[10px] text-slate-400 mt-1">{msg.role}</span>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-200">
                <form onSubmit={sendMessage} className="flex gap-2">
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                    <button 
                        type="submit"
                        className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                    </button>
                </form>
            </div>
        </div>
    );
};