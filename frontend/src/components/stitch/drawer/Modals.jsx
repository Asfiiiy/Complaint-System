import React, { useState } from 'react';
import API_URL from '../../../config';

export const ResolveModal = ({ isMaster, onClose, onConfirm }) => {
    const [resolutionNote, setResolutionNote] = useState('');

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <span className="material-icons text-emerald-500">check_circle</span>
                        Mark as Resolved
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <span className="material-icons">close</span>
                    </button>
                </div>
                <div className="p-6 space-y-6">
                    <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                        <p className="text-sm text-emerald-800 font-medium">
                            {isMaster
                                ? "You are approving this resolution. The student will be notified immediately."
                                : "You are submitting this for approval. Master Admin will review it before notifying the student."
                            }
                        </p>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Resolution Summary <span className="text-rose-500">*</span></label>
                        <textarea
                            value={resolutionNote}
                            onChange={(e) => setResolutionNote(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none h-32"
                            placeholder="Explain the solution provided..."
                            autoFocus
                        ></textarea>
                    </div>
                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
                    <button onClick={onClose} className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                    <button onClick={() => onConfirm(resolutionNote)} disabled={!resolutionNote.trim()} className="px-6 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-lg shadow-emerald-200 disabled:opacity-50 transition-all flex items-center gap-2">
                        Confirm Resolution <span className="material-icons text-sm">done_all</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export const InfoRequestModal = ({ onClose, onSuccess, complaintId }) => {
    const [infoMessage, setInfoMessage] = useState('');

    const handleRequestInfo = async () => {
        if (!infoMessage.trim()) return;
        try {
            const axios = (await import('axios')).default;
            const token = localStorage.getItem('adminToken');
            await axios.post(
                `${API_URL}/api/complaints/${complaintId}/request-info`,
                { message: infoMessage },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            onSuccess();
        } catch (e) {
            alert('Failed to send info request');
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <span className="material-icons text-amber-500">help_outline</span>
                        Request More Information
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <span className="material-icons">close</span>
                    </button>
                </div>
                <div className="p-6 space-y-4">
                    <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                        <p className="text-sm text-amber-800 font-medium">
                            This message will be sent to the learner via email and shown on their tracking page.
                        </p>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Your Message <span className="text-rose-500">*</span></label>
                        <textarea
                            value={infoMessage}
                            onChange={(e) => setInfoMessage(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none resize-none h-32"
                            placeholder="e.g. Please provide your payment receipt or invoice number..."
                            autoFocus
                        />
                    </div>
                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
                    <button onClick={onClose} className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                    <button onClick={handleRequestInfo} disabled={!infoMessage.trim()} className="px-6 py-2.5 text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-xl shadow-lg shadow-amber-200 disabled:opacity-50 transition-all flex items-center gap-2">
                        Send Request <span className="material-icons text-sm">send</span>
                    </button>
                </div>
            </div>
        </div>
    );
};
