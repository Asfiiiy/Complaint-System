import React from 'react';

const ChatView = ({ complaint, user }) => {
    const noteItems = (complaint.notes || []).map(n => ({ ...n, _type: 'note' }));

    const reopenItems = (complaint.auditLogs || [])
        .filter(log => log.action === 'REOPENED')
        .map(log => ({
            ...log,
            _type: 'reopen',
            reason: log.details?.replace('Student reopened complaint. Reason: ', '') || log.details
        }));

    const infoProvidedItems = (complaint.auditLogs || [])
        .filter(log => log.action === 'INFO_PROVIDED')
        .map(log => ({ ...log, _type: 'info_provided' }));

    const allItems = [...noteItems, ...reopenItems, ...infoProvidedItems].sort(
        (a, b) => new Date(a.createdAt || a.timestamp) - new Date(b.createdAt || b.timestamp)
    );

    if (allItems.length === 0) return (
        <div className="text-center py-12 flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                <span className="material-icons text-slate-300 text-3xl">chat_bubble_outline</span>
            </div>
            <p className="text-slate-500 text-sm font-medium">No internal notes yet.</p>
            <p className="text-slate-400 text-xs">Use notes to collaborate with your team.</p>
        </div>
    );

    return allItems.map((item) => {
        if (item._type === 'reopen') {
            return (
                <div key={item.id} className="flex items-end gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-white text-[10px] shadow-sm bg-rose-500">
                        {complaint.learnerName?.charAt(0) || 'L'}
                    </div>
                    <div className="max-w-[85%] flex flex-col items-start">
                        <div className="px-4 py-2.5 shadow-sm text-sm leading-relaxed bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl rounded-tl-sm">
                            <p className="text-[10px] font-bold text-rose-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                                <span className="material-icons text-[12px]">replay</span>
                                Reopen Request
                            </p>
                            <p className="whitespace-pre-wrap">{item.reason}</p>
                        </div>
                        <div className="flex items-center gap-2 mt-1 px-1">
                            <span className="text-[10px] font-bold text-slate-400">{complaint.learnerName}</span>
                            <span className="text-[10px] text-slate-300">•</span>
                            <span className="text-[10px] text-slate-400">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                    </div>
                </div>
            );
        }

        if (item._type === 'info_provided') {
            const parts = item.details?.split(' | ') || [];
            const textPart = parts.find(p => p.startsWith('Text:'))?.replace('Text: ', '');
            const attachPart = parts.find(p => p.startsWith('Attachment:'))?.replace('Attachment: ', '');
            return (
                <div key={item.id} className="flex items-end gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-white text-[10px] shadow-sm bg-blue-500">
                        {complaint.learnerName?.charAt(0) || 'L'}
                    </div>
                    <div className="max-w-[85%] flex flex-col items-start">
                        <div className="px-4 py-2.5 shadow-sm text-sm leading-relaxed bg-blue-50 border border-blue-200 text-blue-900 rounded-2xl rounded-tl-sm">
                            <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                                <span className="material-icons text-[12px]">info</span>
                                Info Provided
                            </p>
                            {textPart && <p className="whitespace-pre-wrap">{textPart}</p>}
                            {attachPart && (
                                <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:5005'}${attachPart}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-blue-600 font-bold text-xs mt-1.5 hover:underline">
                                    <span className="material-icons text-[13px]">attach_file</span> View Attachment
                                </a>
                            )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 px-1">
                            <span className="text-[10px] font-bold text-slate-400">{complaint.learnerName}</span>
                            <span className="text-[10px] text-slate-300">•</span>
                            <span className="text-[10px] text-slate-400">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                    </div>
                </div>
            );
        }

        const note = item;
        const isMe = note.author?.email === user?.email;
        return (
            <div key={note.id} className={`flex items-end gap-3 mb-4 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-white text-[10px] shadow-sm ${note.isInternal ? (isMe ? 'bg-indigo-600' : 'bg-slate-500') : 'bg-amber-500'}`}>
                    {note.author?.name?.charAt(0) || '?'}
                </div>
                <div className={`max-w-[85%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <div className={`px-4 py-2.5 shadow-sm text-sm leading-relaxed relative ${isMe ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-sm' : 'bg-white text-slate-700 border border-slate-200 rounded-2xl rounded-tl-sm'}`}>
                        <p className="whitespace-pre-wrap">{note.content}</p>
                    </div>
                    <div className="flex items-center gap-2 mt-1 px-1">
                        <span className="text-[10px] font-bold text-slate-400">{isMe ? 'You' : note.author?.name}</span>
                        <span className="text-[10px] text-slate-300">•</span>
                        <span className="text-[10px] text-slate-400">{new Date(note.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                </div>
            </div>
        );
    });
};

export default ChatView;
