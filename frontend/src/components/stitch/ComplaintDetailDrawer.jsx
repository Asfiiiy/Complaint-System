import React, { useState } from 'react';
import API_URL from '../../config';
import TimelineView from './TimelineView';
import { ResolveModal, InfoRequestModal } from './drawer/Modals';
import ChatView from './drawer/ChatView';
import SidebarInfo from './drawer/SidebarInfo';
import { DrawerHeader } from './drawer/DrawerHeader';

const ComplaintDetailDrawer = ({ complaint, onClose, onResolve, onAssign, onStatusChange, onNote, onDelete, user, staff = [] }) => {
    const isMaster = user?.role === 'MASTER';
    const departments = [...new Set(staff.map(s => s.department).filter(Boolean))];

    const [note, setNote] = useState('');
    const [selectedDept, setSelectedDept] = useState(complaint?.department || departments[0] || 'SUPPORT');
    const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'timeline'
    const [showResolveModal, setShowResolveModal] = useState(false);
    const [showInfoModal, setShowInfoModal] = useState(false);

    if (!complaint) return null;

    const handleSendNote = () => {
        if (!note.trim()) return;
        onNote(complaint.id, note);
        setNote('');
    };

    const confirmResolution = (resolutionNote) => {
        onStatusChange(complaint.id, 'RESOLVED', resolutionNote);
        setShowResolveModal(false);
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
            {showResolveModal && (
                <ResolveModal
                    isMaster={isMaster}
                    onClose={() => setShowResolveModal(false)}
                    onConfirm={confirmResolution}
                />
            )}

            {showInfoModal && (
                <InfoRequestModal
                    complaintId={complaint.id}
                    onClose={() => setShowInfoModal(false)}
                    onSuccess={() => setShowInfoModal(false)}
                />
            )}

            <div className={`
                w-full lg:max-w-7xl bg-white shadow-2xl flex flex-col font-display border-l border-slate-200
                /* Mobile: bottom-sheet style */
                fixed inset-x-0 bottom-0 top-12 rounded-t-2xl lg:rounded-none
                /* Desktop: right-side drawer */
                lg:static lg:h-screen lg:ml-auto
                animate-in slide-in-from-bottom lg:slide-in-from-right duration-300
            `} style={{ maxHeight: '100dvh' }}>
                <DrawerHeader
                    complaint={complaint}
                    onClose={onClose}
                    setShowInfoModal={setShowInfoModal}
                    setShowResolveModal={setShowResolveModal}
                    onDelete={onDelete}
                    isMaster={isMaster}
                />

                <div className="flex-1 overflow-y-auto bg-slate-50/50 custom-scrollbar">
                    <div className="max-w-7xl mx-auto flex flex-col h-full">
                        {/* TOP SECTION: Student & Complaint Info */}
                        <section className="bg-white border-b border-slate-200 p-6 lg:p-8 flex flex-col lg:flex-row gap-6 lg:gap-12 flex-shrink-0">
                            {/* Student Profile */}
                            <div className="flex items-center gap-4 lg:w-1/3 border-b lg:border-b-0 border-slate-100 pb-6 lg:pb-0">
                                <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-2xl bg-indigo-50 flex items-center justify-center font-black text-indigo-600 text-2xl shadow-inner flex-shrink-0">
                                    {complaint.learnerName?.charAt(0) || 'L'}
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900 leading-tight">{complaint.learnerName}</h2>
                                    <p className="text-sm text-slate-500 font-mono mb-1">{complaint.learnerId || 'No ID'}</p>
                                    {complaint.learnerEmail && (
                                        <p className="text-xs text-indigo-600 font-medium mb-1 flex items-center gap-1">
                                            <span className="material-icons text-[13px]">email</span>
                                            {complaint.learnerEmail}
                                        </p>
                                    )}
                                    <div className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded inline-block">
                                        {complaint.courseName || 'Course Not Assigned'}
                                    </div>
                                </div>
                            </div>

                            {/* Complaint Description */}
                            <div className="flex-1 lg:border-l lg:border-slate-100 lg:pl-12">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="material-icons text-slate-400 text-sm">article</span>
                                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">Subject: {complaint.title}</h3>
                                </div>
                                <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap max-w-4xl">
                                    {complaint.description}
                                </p>
                                {complaint.attachmentUrl && (
                                    <div className="mt-4 space-y-2">
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Attachments</p>
                                        <div className="flex flex-wrap gap-2">
                                            {complaint.attachmentUrl.split(',').map((url, index) => (
                                                <a
                                                    key={index}
                                                    href={`${API_URL || 'http://192.168.1.138:5005'}${url.trim()}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors border border-indigo-100"
                                                >
                                                    <span className="material-icons text-sm">attachment</span>
                                                    Attachment {index + 1}
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* BOTTOM SECTION: Split View */}
                        <div className="flex-1 flex flex-col lg:flex-row h-full min-h-[500px]">
                            {/* LEFT: Internal Notes & Chat */}
                            <section className="flex-1 flex flex-col min-w-0 bg-slate-50 h-full">
                                <div className="px-6 pt-4 flex gap-6 border-b border-slate-200 bg-slate-50/50 sticky top-0 z-10 backdrop-blur-sm">
                                    <button onClick={() => setActiveTab('chat')} className={`pb-3 text-sm font-bold border-b-[3px] transition-all flex items-center gap-2 ${activeTab === 'chat' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                                        <span className="material-icons text-base">forum</span> Internal Notes
                                    </button>
                                    <button onClick={() => setActiveTab('timeline')} className={`pb-3 text-sm font-bold border-b-[3px] transition-all flex items-center gap-2 ${activeTab === 'timeline' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                                        <span className="material-icons text-base">history</span> Timeline
                                    </button>
                                </div>

                                <div className="flex-1 overflow-y-auto p-4 lg:p-6 custom-scrollbar">
                                    {activeTab === 'chat' ? (
                                        <div className="space-y-4 pb-4">
                                            <ChatView complaint={complaint} user={user} />
                                        </div>
                                    ) : (
                                        <TimelineView auditLogs={complaint.auditLogs} />
                                    )}
                                </div>

                                {activeTab === 'chat' && (
                                    <div className="p-4 bg-white border-t border-slate-200 sticky bottom-0 z-20">
                                        <div className="flex gap-2 items-end bg-slate-50 p-2 rounded-2xl border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-100 transition-all shadow-inner">
                                            <textarea
                                                value={note}
                                                onChange={(e) => setNote(e.target.value)}
                                                className="flex-1 bg-transparent border-0 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 resize-none outline-none max-h-32"
                                                placeholder="Write an internal note..."
                                                rows="1"
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' && !e.shiftKey) {
                                                        e.preventDefault();
                                                        handleSendNote();
                                                    }
                                                }}
                                            ></textarea>
                                            <button onClick={handleSendNote} disabled={!note.trim()} className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-md hover:bg-indigo-700 disabled:opacity-50 disabled:shadow-none transition-all mb-0.5">
                                                <span className="material-icons text-lg block">send</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </section>

                            {/* RIGHT: Ticket Info Sidebar */}
                            <SidebarInfo
                                complaint={complaint}
                                isMaster={isMaster}
                                selectedDept={selectedDept}
                                setSelectedDept={setSelectedDept}
                                departments={departments}
                                onAssign={onAssign}
                                onStatusChange={onStatusChange}
                                handleResolveClick={() => setShowResolveModal(true)}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ComplaintDetailDrawer;
