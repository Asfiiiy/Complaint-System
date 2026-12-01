import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import API_URL from '../config';

// Hooks
import { useComplaints } from './hooks/useComplaints';

// Stitch Components
import Sidebar from './stitch/Sidebar';
import Header from './stitch/Header';
import StatsOverview from './stitch/StatsOverview';
import ComplaintsList from './stitch/ComplaintsList';
import StaffPanel from './stitch/StaffPanel';
import ComplaintDetailDrawer from './stitch/ComplaintDetailDrawer';
import ReportsPanel from './stitch/ReportsPanel';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [staff, setStaff] = useState([]);
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Load User + Set Axios Auth Header
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('adminToken');
    if (storedUser) setUser(JSON.parse(storedUser));
    if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          console.warn("Auth Error Detected (401/403):", error.response.data);
          // If token expired or invalid, log them out
          if (error.response.data?.error === 'Invalid or expired token' || error.response.data?.error === 'Unauthorized — login required') {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('user');
            window.location.href = '/admin-login';
          }
        }
        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  const {
    complaints, loading, selectedComplaint, setSelectedComplaint, stats,
    handleResolve, handleNote, handleStatusChange, handleAssign, handleDelete
  } = useComplaints(user);

  useEffect(() => {
    if (user?.role === 'MASTER') {
      axios.get(`${API_URL}/api/staff`)
        .then(res => { if (res.data.success) setStaff(res.data.data); })
        .catch(err => console.error("Failed to fetch staff:", err));
    }
  }, [user]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  // Live Toast Notifications for new/updated complaints
  useEffect(() => {
    const socket = io(API_URL);

    socket.on('complaint:new', (complaint) => {
      showToast(`📋 New Complaint: ${complaint.title?.substring(0, 50) || 'Untitled'}`, 'info');
    });

    socket.on('complaint:update', (updated) => {
      if (updated.status === 'RESOLVED') {
        showToast(`✅ Resolved: ${updated.title?.substring(0, 50)}`, 'success');
      } else if (updated.staffId && updated.assignedTo) {
        showToast(`👤 Assigned to ${updated.assignedTo.name}: ${updated.title?.substring(0, 40)}`, 'info');
      }
    });

    return () => socket.disconnect();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('role');
    localStorage.removeItem('department');
    localStorage.removeItem('user');
    window.location.href = '/admin-login';
  };

  const handleCreateStaff = async (newStaffData) => {
    try {
      const res = await axios.post(`${API_URL}/api/staff`, newStaffData);
      if (res.data.success) {
        setStaff([...staff, res.data.data]);
        showToast(`Staff ${res.data.data.name} created! Password: ${res.data.generatedPassword}`);
      }
    } catch (err) {
      showToast("Failed to create staff", "error");
    }
  };

  const handleDeleteStaff = async (id) => {
    if (!window.confirm("Delete this staff member?")) return;
    try {
      await axios.delete(`${API_URL}/api/staff/${id}`);
      setStaff(staff.filter(s => s.id !== id));
      showToast("Staff deleted");
    } catch (err) { showToast("Failed to delete", "error"); }
  };

  const getFilteredComplaints = () => {
    switch (activeTab) {
      case 'resolved': return complaints.filter(c => c.status === 'RESOLVED');
      case 'breached': return complaints.filter(c => c.isEscalated);
      case 'pending': return complaints.filter(c => c.status === 'PENDING');
      case 'pending_approval': return complaints.filter(c => c.status === 'PENDING');
      case 'open': return complaints.filter(c => c.status === 'OPEN');
      case 'in_progress': return complaints.filter(c => c.status === 'IN_PROGRESS');
      case 'resolved_pending': return complaints.filter(c => c.status === 'RESOLVED_PENDING');
      case 'reopened': return complaints.filter(c => c.status === 'REOPENED');
      case 'dashboard':
      case 'complaints':
      default: return complaints;
    }
  };

  const filteredComplaints = getFilteredComplaints();

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-display text-slate-800 transition-colors duration-300">
      {toast && (
        <div className={`fixed top-4 right-4 z-[60] flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl text-white font-semibold text-sm animate-in slide-in-from-top-4 duration-300 max-w-md ${toast.type === 'error' ? 'bg-gradient-to-r from-red-500 to-red-600' :
          toast.type === 'info' ? 'bg-gradient-to-r from-indigo-500 to-indigo-600' :
            'bg-gradient-to-r from-green-500 to-emerald-600'
          }`}>
          <span className="flex-1">{toast.message}</span>
          <button onClick={() => setToast(null)} className="p-0.5 hover:bg-white/20 rounded-md transition-colors flex-shrink-0">
            <span className="material-icons text-base">close</span>
          </button>
        </div>
      )}

      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => { setActiveTab(tab); setMobileSidebarOpen(false); }}
        user={user} mobileOpen={mobileSidebarOpen} setMobileOpen={setMobileSidebarOpen}
        complaints={complaints}
      />

      {mobileSidebarOpen && <div className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden transition-opacity" onClick={() => setMobileSidebarOpen(false)} />}

      <div className="flex-1 flex flex-col lg:ml-64 transition-all duration-300">
        <Header user={user} logout={handleLogout} onMenuClick={() => setMobileSidebarOpen(!mobileSidebarOpen)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {activeTab === 'dashboard' && (
            <>
              <StatsOverview stats={stats} />
              <div className="mb-6">
                <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
                <ComplaintsList complaints={complaints.slice(0, 5)} onOpenDetail={setSelectedComplaint} />
              </div>
            </>
          )}

          {['complaints', 'resolved', 'breached', 'pending', 'pending_approval', 'open', 'in_progress', 'resolved_pending', 'reopened'].includes(activeTab) && (
            <div>
              {activeTab === 'complaints' && (() => {
                const ObjectKeys = ['ALL', 'PENDING', 'OPEN', 'IN_PROGRESS', 'RESOLVED_PENDING', 'RESOLVED', 'REOPENED'];
                const LabelKeys = ['All', 'Pending', 'Open', 'In Progress', 'Resolved Pending', 'Resolved', 'Reopened'];
                const Colors = [
                  'bg-slate-100 text-slate-700 border-slate-300', 'bg-yellow-100 text-yellow-800 border-yellow-300',
                  'bg-blue-100 text-blue-800 border-blue-300', 'bg-amber-100 text-amber-800 border-amber-300',
                  'bg-purple-100 text-purple-800 border-purple-300', 'bg-emerald-100 text-emerald-800 border-emerald-300',
                  'bg-rose-100 text-rose-800 border-rose-300'
                ];
                return (
                  <div className="flex flex-wrap gap-2 px-6 pt-4 pb-2">
                    {ObjectKeys.map((key, index) => {
                      const count = key === 'ALL' ? complaints.length : complaints.filter(c => c.status === key).length;
                      const isActive = statusFilter === key;
                      return (
                        <button key={key} onClick={() => setStatusFilter(key)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${isActive ? `ring-2 ring-offset-1 ring-indigo-400 ${Colors[index]}` : `${Colors[index]} opacity-70 hover:opacity-100`}`}>
                          {LabelKeys[index]}
                          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${isActive ? 'bg-white/70' : 'bg-white/50'}`}>
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
              <ComplaintsList
                complaints={activeTab === 'complaints' ? (statusFilter === 'ALL' ? filteredComplaints : filteredComplaints.filter(c => c.status === statusFilter)) : filteredComplaints}
                onOpenDetail={setSelectedComplaint}
              />
            </div>
          )}

          {activeTab === 'staff' && <StaffPanel staff={staff} onAddStaff={handleCreateStaff} onDeleteStaff={handleDeleteStaff} />}
          {activeTab === 'reports' && <ReportsPanel />}
        </main>
      </div>

      {selectedComplaint && (
        <ComplaintDetailDrawer
          complaint={selectedComplaint} onClose={() => setSelectedComplaint(null)}
          onStatusChange={(id, status, note) => handleStatusChange(id, status, note, showToast)}
          onResolve={(id, note) => handleResolve(id, note, showToast)}
          onAssign={(id, dept) => handleAssign(id, dept, showToast)}
          onNote={(id, content) => handleNote(id, content, showToast)}
          onDelete={(id) => handleDelete(id, showToast)}
          user={user} staff={staff}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
