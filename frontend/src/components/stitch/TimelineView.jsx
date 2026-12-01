import React from 'react';
import { format } from 'date-fns';
import { Circle, CheckCircle, AlertCircle, MessageSquare, User, ArrowRight } from 'lucide-react';

const TimelineView = ({ auditLogs = [] }) => {
    if (!auditLogs || auditLogs.length === 0) {
        return (
            <div className="text-center py-8 text-slate-400">
                <p className="text-sm">No activity recorded yet.</p>
            </div>
        );
    }

    // Sort logs by newest first
    const sortedLogs = [...auditLogs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    const getIcon = (action) => {
        switch (action) {
            case 'STATUS_CHANGE': return <CheckCircle className="w-4 h-4 text-emerald-500" />;
            case 'sl_escalation': return <AlertCircle className="w-4 h-4 text-red-500" />;
            case 'assign': return <User className="w-4 h-4 text-blue-500" />;
            case 'FEEDBACK_RECEIVED': return <MessageSquare className="w-4 h-4 text-amber-500" />;
            default: return <Circle className="w-4 h-4 text-slate-400" />;
        }
    };

    return (
        <div className="relative pl-4 border-l-2 border-slate-100 space-y-8 my-6">
            {sortedLogs.map((log) => (
                <div key={log.id} className="relative">
                    {/* Dot on line */}
                    <div className="absolute -left-[21px] top-1 bg-white p-1 rounded-full border border-slate-200 shadow-sm">
                        {getIcon(log.action)}
                    </div>

                    <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            {format(new Date(log.timestamp), 'MMM d, h:mm a')}
                        </span>
                        <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                            <p className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                                {log.action.replace(/_/g, ' ')}
                            </p>
                            <p className="text-sm text-slate-600 mt-1">
                                {log.details}
                            </p>
                            {log.actor && (
                                <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 border-t border-slate-200 pt-2">
                                    <User className="w-3 h-3" />
                                    <span>by {log.actor.name} ({log.actor.role})</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default TimelineView;
