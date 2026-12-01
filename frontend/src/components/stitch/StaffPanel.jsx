import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../../config';

const StaffPanel = ({ staff, onAddStaff, onDeleteStaff }) => {
    const [newStaff, setNewStaff] = useState({ name: '', email: '', department: 'SUPPORT', role: 'STAFF' });
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('ALL');
    const [topRated, setTopRated] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) return;
        axios.get(`${API_URL}/api/staff-ratings`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => { if (res.data.success) setTopRated(res.data.data); })
            .catch(() => { });
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        onAddStaff(newStaff);
        setNewStaff({ name: '', email: '', department: 'SUPPORT', role: 'STAFF' }); // Reset form
    };

    // Filter Logic
    const filteredStaff = useMemo(() => {
        return staff.filter(s => {
            const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                s.email.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesRole = roleFilter === 'ALL' || s.role === roleFilter;
            return matchesSearch && matchesRole;
        });
    }, [staff, searchTerm, roleFilter]);

    // Stats Calculation
    const stats = {
        total: staff.length,
        active: staff.length, // Assuming all listed are active for now
        slaCompliance: '94.2%' // Placeholder/Mock for now
    };

    return (
        <div className="space-y-8 animate-fade-in font-display">

            {/* 0. Top Rated Staff Leaderboard */}
            {topRated.length > 0 && (
                <div className="bg-white rounded-2xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-slate-100 p-6">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500">
                            <span className="material-icons text-[20px]">star</span>
                        </div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Top Rated Staff</h3>
                        <span className="ml-auto text-[10px] text-slate-400 font-medium">Based on learner feedback</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                        {topRated.slice(0, 6).map((s, idx) => {
                            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : null;
                            const stars = Math.round(s.averageRating);
                            return (
                                <div key={s.id} className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${idx === 0 ? 'border-amber-200 bg-amber-50/50' :
                                        idx === 1 ? 'border-slate-200 bg-slate-50/50' :
                                            idx === 2 ? 'border-orange-200 bg-orange-50/30' :
                                                'border-slate-100 bg-white'
                                    }`}>
                                    <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 font-black text-sm shadow-sm flex-shrink-0">
                                        {medal || <span className="text-slate-400 text-xs font-bold">#{idx + 1}</span>}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-black text-slate-900 truncate">{s.name}</p>
                                        <p className="text-[10px] text-slate-500 font-medium">{s.department}</p>
                                        <div className="flex items-center gap-1 mt-1">
                                            {[1, 2, 3, 4, 5].map(star => (
                                                <svg key={star} className={`w-3 h-3 ${stars >= star ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'}`} viewBox="0 0 24 24">
                                                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                                </svg>
                                            ))}
                                            <span className="text-[10px] font-bold text-slate-600 ml-1">{s.averageRating}</span>
                                            <span className="text-[10px] text-slate-400 ml-1">({s.totalRatings} {s.totalRatings === 1 ? 'review' : 'reviews'})</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
            {/* 1. Header & Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Total Staff</p>
                        <h3 className="text-3xl font-black text-slate-900">{stats.total}</h3>
                    </div>
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                        <span className="material-icons">people</span>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Active Now</p>
                        <h3 className="text-3xl font-black text-slate-900">{stats.active}</h3>
                    </div>
                    <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                        <span className="material-icons">wifi_tethering</span>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Avg. SLA Compliance</p>
                        <h3 className="text-3xl font-black text-slate-900">{stats.slaCompliance}</h3>
                    </div>
                    <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                        <span className="material-icons">pie_chart</span>
                    </div>
                </div>
            </div>

            <div className="flex flex-col xl:flex-row gap-8 items-start">

                {/* 2. Left Column: Staff Registry (Table) */}
                <div className="flex-1 w-full bg-white rounded-2xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden">
                    {/* Toolbar */}
                    <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="relative flex-1 max-w-md">
                            <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
                            <input
                                type="text"
                                placeholder="Search staff by name or email..."
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 placeholder:text-slate-400 font-medium"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            <select
                                className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 focus:outline-none focus:border-indigo-500"
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                            >
                                <option value="ALL">All Roles</option>
                                <option value="MASTER">Masters</option>
                                <option value="STAFF">Staff</option>
                            </select>
                            <button className="flex items-center gap-2 bg-white px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50">
                                <span className="material-icons text-[18px]">file_download</span> Export
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400">Staff Member</th>
                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400">Department</th>
                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400">Role</th>
                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredStaff.length > 0 ? filteredStaff.map((s) => (
                                    <tr key={s.id} className="group hover:bg-indigo-50/30 transition-colors">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold shadow-inner">
                                                    {s.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{s.name}</h4>
                                                    <p className="text-xs text-slate-500">{s.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 text-xs font-bold border border-indigo-100/50">
                                                {s.department || "General"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`text-xs font-black uppercase tracking-wide ${s.role === 'MASTER' ? 'text-purple-600' : 'text-slate-600'}`}>
                                                {s.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <button
                                                onClick={() => onDeleteStaff(s.id)}
                                                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                                                title="Delete Staff"
                                            >
                                                <span className="material-icons text-[18px]">delete_outline</span>
                                            </button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-12 text-center text-slate-400 italic">
                                            No staff members found matching your filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* 3. Right Column: Add Staff Form */}
                <div className="w-full xl:w-[400px] shrink-0">
                    <div className="bg-white rounded-2xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-slate-100 p-8 sticky top-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                                <span className="material-icons text-white">person_add</span>
                            </div>
                            <h3 className="text-lg font-black text-slate-900">Add New Staff</h3>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all outline-none"
                                    placeholder="e.g. Sarah Jenkins"
                                    value={newStaff.name}
                                    onChange={e => setNewStaff({ ...newStaff, name: e.target.value })}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                                <input
                                    type="email"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all outline-none"
                                    placeholder="sarah@university.edu"
                                    value={newStaff.email}
                                    onChange={e => setNewStaff({ ...newStaff, email: e.target.value })}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Department</label>
                                <select
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all outline-none appearance-none"
                                    value={newStaff.department}
                                    onChange={e => setNewStaff({ ...newStaff, department: e.target.value })}
                                >
                                    <option value="FINANCE">Accounts</option>
                                    <option value="SUPPORT">Support</option>
                                    <option value="TUTORS">Tutor</option>
                                    <option value="ADMISSIONS">Admissions</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Access Role</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setNewStaff({ ...newStaff, role: 'STAFF' })}
                                        className={`flex flex-col items-center justify-center py-4 rounded-xl border-2 transition-all ${newStaff.role === 'STAFF' ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700' : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200'}`}
                                    >
                                        <span className="material-icons mb-1">support_agent</span>
                                        <span className="text-xs font-black uppercase">Staff</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setNewStaff({ ...newStaff, role: 'MASTER' })}
                                        className={`flex flex-col items-center justify-center py-4 rounded-xl border-2 transition-all ${newStaff.role === 'MASTER' ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700' : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200'}`}
                                    >
                                        <span className="material-icons mb-1">admin_panel_settings</span>
                                        <span className="text-xs font-black uppercase">Master</span>
                                    </button>
                                </div>
                            </div>

                            <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300 hover:-translate-y-0.5 transition-all mt-4 flex items-center justify-center gap-2">
                                Register Member <span className="material-icons text-[18px]">arrow_forward</span>
                            </button>

                            <p className="text-[10px] text-slate-400 text-center leading-tight px-4">
                                New members will receive an email invitation to set up their password.
                            </p>
                        </form>
                    </div>

                    {/* Quick Insights (Optional Bottom Widget) */}
                    <div className="mt-6 bg-white rounded-2xl p-6 border border-slate-100">
                        <h4 className="text-xs font-bold uppercase text-slate-400 mb-4">Quick Insights</h4>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs">8</div>
                                <div className="flex-1">
                                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-indigo-500 w-3/4 rounded-full"></div>
                                    </div>
                                    <p className="text-[10px] text-slate-500 mt-1">Pending Invitations</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 font-bold text-xs">2</div>
                                <div className="flex-1">
                                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-amber-500 w-1/4 rounded-full"></div>
                                    </div>
                                    <p className="text-[10px] text-slate-500 mt-1">Below SLA Target</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StaffPanel;
