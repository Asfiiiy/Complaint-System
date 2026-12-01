import React from 'react';

const StatusBadge = ({ status }) => {
    const styles = {
        'PENDING': 'bg-amber-100 text-amber-700 border-amber-200',
        'OPEN': 'bg-blue-100 text-blue-700 border-blue-200',
        'IN_PROGRESS': 'bg-indigo-100 text-indigo-700 border-indigo-200',
        'RESOLVED_PENDING': 'bg-purple-100 text-purple-700 border-purple-200',
        'RESOLVED': 'bg-emerald-100 text-emerald-700 border-emerald-200',
        'REOPENED': 'bg-rose-100 text-rose-700 border-rose-200'
    };
    return (
        <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider border ${styles[status] || styles['PENDING']}`}>
            {status?.replace('_', ' ')}
        </span>
    );
};

export const DrawerHeader = ({ complaint, onClose, setShowInfoModal, setShowResolveModal, onDelete, isMaster }) => {
    return (
        <header className="h-[72px] lg:h-[80px] flex-shrink-0 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between z-30 sticky top-0">
            <div className="flex items-center gap-4">
                <button onClick={onClose} className="p-2 -ml-2 hover:bg-slate-100 rounded-full transition-colors group">
                    <span className="material-icons text-slate-400 group-hover:text-slate-600">arrow_back</span>
                </button>
                <div>
                    <div className="flex items-center gap-3 mb-0.5">
                        <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            #{complaint.trackingToken}
                        </span>
                        <StatusBadge status={complaint.status} />
                    </div>
                    <h1 className="text-lg lg:text-xl font-bold text-slate-900 line-clamp-1 max-w-[200px] lg:max-w-2xl" title={complaint.title}>
                        {complaint.title}
                    </h1>
                </div>
            </div>

            <div className="flex items-center gap-3 lg:gap-4">
                {complaint.status !== 'RESOLVED' && complaint.slaStatus?.resolutionTimeRemaining && (
                    <div className={`px-3 py-1.5 lg:px-4 lg:py-2 rounded-xl border flex items-center gap-2 lg:gap-3 ${complaint.slaStatus.resolutionStatus === 'breached'
                        ? 'bg-rose-50 border-rose-100 text-rose-700' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}>
                        <div className="text-right leading-tight hidden sm:block">
                            <p className="text-xs font-bold uppercase opacity-70">Due In</p>
                            <p className="text-sm font-black font-mono">{complaint.slaStatus.resolutionTimeRemaining}h</p>
                        </div>
                        <div className="sm:hidden font-mono font-bold text-xs">{complaint.slaStatus.resolutionTimeRemaining}h</div>
                        <span className="material-icons text-base lg:text-xl">timer</span>
                    </div>
                )}

                {/* Delete Button — MASTER Only */}
                {isMaster && onDelete && (
                    <button
                        onClick={() => {
                            if (window.confirm(`Are you sure you want to permanently delete complaint #${complaint.trackingToken}? This action cannot be undone.`)) {
                                onDelete(complaint.id);
                            }
                        }}
                        className="bg-rose-50 text-rose-600 border border-rose-200 p-2 lg:px-4 lg:py-2.5 rounded-xl font-bold hover:bg-rose-100 hover:text-rose-700 transition-all flex items-center gap-2 text-sm"
                        title="Delete Complaint"
                    >
                        <span className="material-icons text-base">delete_forever</span>
                        <span className="hidden lg:inline">Delete</span>
                    </button>
                )}

                {complaint.status !== 'RESOLVED' && complaint.status !== 'RESOLVED_PENDING' && (
                    <>
                        <button
                            onClick={() => setShowInfoModal(true)}
                            className="bg-amber-50 text-amber-700 border border-amber-200 p-2 lg:px-4 lg:py-2.5 rounded-xl font-bold hover:bg-amber-100 transition-all flex items-center gap-2 text-sm"
                        >
                            <span className="material-icons text-base">help_outline</span>
                            <span className="hidden lg:inline">Request Info</span>
                        </button>
                        <button onClick={() => setShowResolveModal(true)} className="bg-emerald-600 text-white p-2 lg:px-6 lg:py-2.5 rounded-xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all flex items-center gap-2">
                            <span className="material-icons text-lg">check_circle</span>
                            <span className="hidden lg:inline">Mark Resolved</span>
                        </button>
                    </>
                )}
            </div>
        </header>
    );
};
