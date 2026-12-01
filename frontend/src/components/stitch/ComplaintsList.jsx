import React from 'react';

const ComplaintsList = ({ complaints, onOpenDetail }) => {

    // Helper: Priority Badge
    const getPriorityBadge = (p) => {
        const style = {
            CRITICAL: 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400',
            HIGH: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
            MEDIUM: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
            LOW: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
        }[p] || 'bg-slate-100 text-slate-600';

        return (
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${style}`}>
                {p}
            </span>
        );
    };

    // Helper: Status Badge
    const getStatusBadge = (s) => {
        const style = {
            OPEN: 'bg-blue-100 text-blue-600',
            IN_PROGRESS: 'bg-indigo-100 text-indigo-600',
            RESOLVED: 'bg-emerald-100 text-emerald-600',
            RESOLVED_PENDING: 'bg-amber-100 text-amber-700',
            PENDING: 'bg-amber-100 text-amber-600',
            CLOSED: 'bg-slate-100 text-slate-500',
            REOPENED: 'bg-rose-100 text-rose-600'
        }[s] || 'bg-slate-100 text-slate-600';

        const label = {
            IN_PROGRESS: 'In Progress',
            RESOLVED_PENDING: 'Pending Review',
            REOPENED: '↩ Reopened',
            CLOSED: 'Closed ✓'
        }[s] || s;

        return (
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${style}`}>
                {label}
            </span>
        );
    };

    // Helper: Initial Avatar
    const getAvatar = (name) => {
        return (
            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-bold text-xs uppercase flex-shrink-0">
                {name ? name.charAt(0) : 'U'}
            </div>
        );
    };

    if (complaints.length === 0) {
        return (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-8 text-center text-slate-500">
                No complaints found.
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            {/* ─── MOBILE: Card Layout ────────────────────── */}
            <div className="block xl:hidden divide-y divide-slate-100 dark:divide-slate-800">
                {complaints.map((complaint) => (
                    <div
                        key={complaint.id}
                        onClick={() => onOpenDetail(complaint)}
                        className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer active:bg-slate-100"
                    >
                        {/* Top Row: Avatar + Name + Status */}
                        <div className="flex items-center gap-3 mb-2">
                            {getAvatar(complaint.learnerName)}
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-sm text-slate-900 dark:text-white truncate capitalize">{complaint.learnerName}</p>
                                <p className="text-[11px] text-slate-500 font-mono">#{complaint.trackingToken || complaint.id.toString().slice(-8)}</p>
                            </div>
                            {getStatusBadge(complaint.status)}
                        </div>

                        {/* Title */}
                        <p className="text-sm text-slate-700 dark:text-slate-300 font-medium line-clamp-1 mb-2 ml-11">
                            {complaint.title}
                        </p>

                        {/* Bottom Row: Meta Info */}
                        <div className="flex items-center gap-3 ml-11 flex-wrap">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 capitalize">
                                {complaint.department?.toLowerCase() || 'Unassigned'}
                            </span>
                            {getPriorityBadge(complaint.priority)}
                            {complaint.slaStatus?.resolutionTimeRemaining && (
                                <span className={`flex items-center gap-1 text-[10px] font-bold ${complaint.slaStatus.resolutionStatus === 'breached' ? 'text-rose-600' : 'text-emerald-600'}`}>
                                    <span className="material-icons text-[12px]">
                                        {complaint.slaStatus.resolutionStatus === 'breached' ? 'error_outline' : 'schedule'}
                                    </span>
                                    {complaint.slaStatus.resolutionTimeRemaining}h
                                </span>
                            )}
                            <span className="text-[10px] text-slate-400 ml-auto">
                                {new Date(complaint.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* ─── DESKTOP: Table Layout ──────────────────── */}
            <div className="hidden xl:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 uppercase tracking-wider">
                            <th className="p-4 py-3">ID</th>
                            <th className="p-4 py-3">Student</th>
                            <th className="p-4 py-3">Course</th>
                            <th className="p-4 py-3">Subject</th>
                            <th className="p-4 py-3">Department</th>
                            <th className="p-4 py-3">SLA Time</th>
                            <th className="p-4 py-3">Status</th>
                            <th className="p-4 py-3">Assigned To</th>
                            <th className="p-4 py-3">Created</th>
                            <th className="p-4 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {complaints.map((complaint) => (
                            <tr key={complaint.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                                {/* ID */}
                                <td className="p-4 py-3">
                                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                        #{complaint.trackingToken || complaint.id.toString().slice(-4)}
                                    </span>
                                </td>

                                {/* Student */}
                                <td className="p-4 py-3">
                                    <div className="flex items-center gap-3">
                                        {getAvatar(complaint.learnerName)}
                                        <div>
                                            <p className="font-semibold text-sm text-slate-900 dark:text-white capitalize">{complaint.learnerName}</p>
                                            <p className="text-[11px] text-slate-500">{complaint.learnerEmail}</p>
                                        </div>
                                    </div>
                                </td>

                                {/* Course Name */}
                                <td className="p-4 py-3">
                                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                        {complaint.courseName || 'N/A'}
                                    </span>
                                </td>

                                {/* Subject */}
                                <td className="p-4 py-3">
                                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium line-clamp-1 max-w-[150px]" title={complaint.title}>
                                        {complaint.title}
                                    </p>
                                </td>

                                {/* Department */}
                                <td className="p-4 py-3">
                                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 capitalize">
                                        {complaint.department?.toLowerCase() || 'Unassigned'}
                                    </span>
                                </td>

                                {/* SLA Time */}
                                <td className="p-4 py-3">
                                    {complaint.slaStatus?.resolutionTimeRemaining ? (
                                        <div className={`flex items-center gap-1.5 text-[11px] font-bold ${complaint.slaStatus.resolutionStatus === 'breached' ? 'text-rose-600' : 'text-emerald-600'}`}>
                                            <span className="material-icons text-[14px]">
                                                {complaint.slaStatus.resolutionStatus === 'breached' ? 'error_outline' : 'schedule'}
                                            </span>
                                            {complaint.slaStatus.resolutionTimeRemaining}h
                                        </div>
                                    ) : (
                                        <span className="text-xs text-slate-400">-</span>
                                    )}
                                </td>

                                {/* Status */}
                                <td className="p-4 py-3">
                                    {getStatusBadge(complaint.status)}
                                </td>

                                {/* Assigned To */}
                                <td className="p-4 py-3">
                                    <div className="flex items-center gap-2">
                                        <span className="material-icons text-slate-400 text-sm">person_outline</span>
                                        <span className="text-sm text-slate-600 dark:text-slate-400">
                                            {complaint.department || 'Pending'}
                                        </span>
                                    </div>
                                </td>

                                {/* Created */}
                                <td className="p-4 py-3">
                                    <div className="flex items-center gap-2 text-slate-500 text-xs">
                                        <span className="material-icons text-[14px]">calendar_today</span>
                                        {new Date(complaint.createdAt).toLocaleDateString()}
                                    </div>
                                </td>

                                {/* Action */}
                                <td className="p-4 py-3 text-right">
                                    <button
                                        onClick={() => onOpenDetail(complaint)}
                                        className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium text-sm inline-flex items-center gap-1 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 px-3 py-1.5 rounded-lg transition-colors"
                                    >
                                        View
                                        <span className="material-icons text-[16px]">visibility</span>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ComplaintsList;
