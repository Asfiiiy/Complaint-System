import React from 'react';

const SidebarInfo = ({ complaint, isMaster, selectedDept, setSelectedDept, departments, onAssign, onStatusChange, handleResolveClick }) => {
    return (
        <aside className="w-full lg:w-[350px] border-l border-slate-200 bg-white p-6 overflow-y-auto order-1 lg:order-2 border-b lg:border-b-0">
            {/* Master Admin Approval Card for RESOLVED_PENDING */}
            {isMaster && complaint.status === 'RESOLVED_PENDING' && (
                <div className="mb-8">
                    <div className="bg-purple-50 border border-purple-100 rounded-xl p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-3 text-purple-700">
                            <span className="material-icons text-xl">verified</span>
                            <h3 className="text-sm font-bold">Resolution Approval</h3>
                        </div>
                        <p className="text-xs text-purple-800 mb-4 leading-relaxed">
                            Department admin has proposed a resolution. Review and approve to finalize.
                        </p>
                        <div className="bg-white p-3 rounded-lg border border-purple-100 mb-4">
                            <p className="text-xs font-bold text-slate-500 uppercase mb-1">Proposed Resolution:</p>
                            <p className="text-sm text-slate-700">{complaint.resolutionSummary || 'No summary provided.'}</p>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={handleResolveClick}
                                className="flex-1 bg-purple-600 text-white py-2 rounded-lg font-bold text-xs shadow hover:bg-purple-700 transition-all"
                            >
                                Approve & Close
                            </button>
                            <button
                                onClick={() => onStatusChange(complaint.id, 'IN_PROGRESS')}
                                className="flex-1 bg-white border border-purple-200 text-purple-700 py-2 rounded-lg font-bold text-xs hover:bg-purple-50 transition-all"
                            >
                                Reject
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Staff Pending Banner */}
            {!isMaster && complaint.status === 'RESOLVED_PENDING' && (
                <div className="mb-8 p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-3">
                    <span className="material-icons text-amber-500 text-xl">hourglass_top</span>
                    <div>
                        <h3 className="text-sm font-bold text-amber-800">Pending Approval</h3>
                        <p className="text-xs text-amber-700 mt-1">This resolution is waiting for Master Admin approval.</p>
                    </div>
                </div>
            )}

            {/* Master Admin Reassign Card for REOPENED */}
            {isMaster && complaint.status === 'REOPENED' && (
                <div className="mb-8">
                    <div className="bg-rose-50 border border-rose-100 rounded-xl p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-3 text-rose-700">
                            <span className="material-icons text-xl">replay</span>
                            <h3 className="text-sm font-bold">Complaint Reopened</h3>
                        </div>
                        <p className="text-xs text-rose-800 mb-4 leading-relaxed">
                            Student was not satisfied with the resolution. Reassign to a department to handle again.
                        </p>
                        <div className="space-y-3">
                            <select
                                value={selectedDept}
                                onChange={(e) => setSelectedDept(e.target.value)}
                                className="w-full bg-white border border-rose-200 rounded-lg text-sm p-3 font-medium outline-none text-rose-900 focus:ring-2 focus:ring-rose-500/20"
                            >
                                {departments.length > 0 ? departments.map(dept => (
                                    <option key={dept} value={dept}>{dept}</option>
                                )) : <option value="SUPPORT">No departments found</option>}
                            </select>
                            <button onClick={() => onAssign(complaint.id, selectedDept)} className="w-full bg-rose-600 text-white py-3 rounded-xl font-bold text-sm shadow-md hover:bg-rose-700 transition-all">
                                Reassign & Reopen
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Approval Action Card */}
            {isMaster && !complaint.isApproved && complaint.status !== 'RESOLVED_PENDING' && complaint.status !== 'REOPENED' && (
                <div className="mb-8">
                    <div className="bg-rose-50 border border-rose-100 rounded-xl p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-3 text-rose-700">
                            <span className="material-icons text-xl">gpp_maybe</span>
                            <h3 className="text-sm font-bold">Action Required</h3>
                        </div>
                        <p className="text-xs text-rose-800 mb-4 leading-relaxed">This ticket is pending. Review and assign to a department to start the SLA timer.</p>
                        <div className="space-y-3">
                            <select
                                value={selectedDept}
                                onChange={(e) => setSelectedDept(e.target.value)}
                                className="w-full bg-white border border-rose-200 rounded-lg text-sm p-3 font-medium outline-none text-rose-900 focus:ring-2 focus:ring-rose-500/20"
                            >
                                {departments.length > 0 ? departments.map(dept => (
                                    <option key={dept} value={dept}>{dept}</option>
                                )) : <option value="SUPPORT">No departments found</option>}
                            </select>
                            <button onClick={() => onAssign(complaint.id, selectedDept)} className="w-full bg-rose-600 text-white py-3 rounded-xl font-bold text-sm shadow-md hover:bg-rose-700 transition-all">
                                Approve & Assign
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Ticket Info Fields */}
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-5">Ticket Info</h3>
            <div className="space-y-6">
                <div className="group">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-2">
                        <span className="material-icons text-[14px]">domain</span> Department
                    </label>
                    <div className="text-sm font-bold text-slate-800 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200">
                        {complaint.department}
                    </div>
                </div>

                <div className="group">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-2">
                        <span className="material-icons text-[14px]">flag</span> Priority
                    </label>
                    <div className={`text-sm font-bold px-4 py-3 rounded-xl border flex items-center justify-between ${complaint.priority === 'CRITICAL' ? 'bg-rose-50 border-rose-100 text-rose-700' :
                        complaint.priority === 'HIGH' ? 'bg-orange-50 border-orange-100 text-orange-700' :
                            'bg-slate-50 border-slate-200 text-slate-700'
                        }`}>
                        {complaint.priority}
                    </div>
                </div>

                {complaint.isApproved && (
                    <div className="group">
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-2">
                            <span className="material-icons text-[14px]">update</span> Update Status
                        </label>
                        <div className="relative">
                            <select
                                value={complaint.status}
                                onChange={(e) => {
                                    if (e.target.value === 'RESOLVED') handleResolveClick();
                                    else onStatusChange(complaint.id, e.target.value);
                                }}
                                className="w-full appearance-none bg-white border border-slate-200 rounded-xl text-sm px-4 py-3 font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-100 transition-all hover:border-indigo-300"
                            >
                                <option value="PENDING">PENDING</option>
                                <option value="OPEN">OPEN (Assigned)</option>
                                <option value="IN_PROGRESS">IN PROGRESS</option>
                                <option value="RESOLVED">RESOLVED</option>
                            </select>
                            <span className="material-icons absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">expand_more</span>
                        </div>
                    </div>
                )}

                {/* Assignment Info */}
                <div className="pt-6 border-t border-slate-100">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-slate-400 font-medium">Assigned To</span>
                        <span className="text-xs font-bold text-slate-700">{complaint.assignedTo ? complaint.assignedTo.name : 'Unassigned'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-xs text-slate-400 font-medium">Created</span>
                        <span className="text-xs font-bold text-slate-700">{new Date(complaint.createdAt).toLocaleDateString()}</span>
                    </div>
                    {complaint.status === 'RESOLVED' && complaint.closedAt && (
                        <div className="flex justify-between items-center mt-2">
                            <span className="text-xs text-emerald-500 font-medium">Resolved</span>
                            <span className="text-xs font-bold text-emerald-600">
                                {new Date(complaint.closedAt).toLocaleDateString()} {new Date(complaint.closedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
};

export default SidebarInfo;
