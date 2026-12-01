import React from 'react';

const Sidebar = ({ activeTab, setActiveTab, user, mobileOpen, complaints = [] }) => {
    const isMaster = user?.role === 'MASTER';

    // Count complaints per tab
    const counts = {
        complaints: complaints.length,
        resolved: complaints.filter(c => c.status === 'RESOLVED').length,
        pending: complaints.filter(c => c.status === 'PENDING').length,
        pending_approval: complaints.filter(c => c.status === 'PENDING').length,
        resolved_pending: complaints.filter(c => c.status === 'RESOLVED_PENDING').length,
        reopened: complaints.filter(c => c.status === 'REOPENED').length,
        breached: complaints.filter(c => c.isEscalated).length,
        open: complaints.filter(c => c.status === 'OPEN').length,
        in_progress: complaints.filter(c => c.status === 'IN_PROGRESS').length,
    };

    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
        { id: 'complaints', label: 'All Complaints', icon: 'assignment' },
        { id: 'resolved', label: 'Resolved', icon: 'check_circle' },
    ];

    // Master Admin Specific
    if (isMaster) {
        menuItems.push(
            { id: 'pending_approval', label: 'Pending Approval', icon: 'pending_actions' },
            { id: 'resolved_pending', label: 'Resolved Pending', icon: 'rule' },
            { id: 'reopened', label: 'Reopened', icon: 'replay' },
            { id: 'breached', label: 'SLA Breached', icon: 'error_outline' },
            { id: 'reports', label: 'Reports & Stats', icon: 'bar_chart' }
        );
    } else {
        // Staff Specific
        menuItems.push(
            { id: 'open', label: 'Open', icon: 'folder_open' },
            { id: 'in_progress', label: 'In Progress', icon: 'hourglass_top' }
        );
    }

    return (
        <aside className={`
            fixed inset-y-0 left-0 z-50 w-64 glass border-r border-slate-200/50 dark:border-slate-800/50 
            bg-white/70 dark:bg-slate-900/80 backdrop-blur-md transition-transform duration-300 ease-in-out
            ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
            <div className="p-6">
                <div className="flex items-center gap-2 mb-10">
                    <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/30">
                        <span className="material-icons text-white text-sm">shield</span>
                    </div>
                    <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">ILC Complaint System</span>
                </div>
                <nav className="space-y-1">
                    {menuItems.map((item) => {
                        const count = counts[item.id];
                        const isActive = activeTab === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${isActive
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 translate-x-1'
                                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400'
                                    }`}
                            >
                                <span className="material-icons text-[20px]">{item.icon}</span>
                                <span className="font-medium flex-1 text-left">{item.label}</span>
                                {count > 0 && (
                                    <span className={`text-[11px] font-black px-1.5 py-0.5 rounded-full min-w-[20px] text-center leading-none ${isActive
                                        ? 'bg-white/25 text-white'
                                        : 'bg-indigo-100 text-indigo-700'
                                        }`}>
                                        {count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* Administration Section - Master Admin Only */}
                {isMaster && (
                    <div className="mt-10 pt-10 border-t border-slate-200/50 dark:border-slate-800/50">
                        <h4 className="px-4 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4">Administration</h4>
                        <button
                            onClick={() => setActiveTab('staff')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'staff'
                                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-primary/10 hover:text-primary dark:hover:text-primary-400'
                                }`}
                        >
                            <span className="material-icons text-[20px]">people_alt</span>
                            <span className="font-medium">Manage Staff</span>
                        </button>
                    </div>
                )}
            </div>
        </aside>
    );
};

export default Sidebar;
