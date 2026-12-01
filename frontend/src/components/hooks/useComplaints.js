import { useState, useEffect, useMemo, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { io } from 'socket.io-client';
import API_URL from '../../config';

const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return { headers: { Authorization: `Bearer ${token}` } };
};

const fetchComplaintsAPI = async (user) => {
    if (!user) return [];
    const role = user?.role || 'STAFF';
    const dept = user?.role === 'MASTER' ? null : user?.department;

    let url = `${API_URL}/api/complaints`;
    const params = new URLSearchParams();
    if (dept) params.append('department', dept);
    if (role !== 'MASTER') params.append('isApproved', 'true');
    params.append('role', role);
    if (params.toString()) url += `?${params.toString()}`;

    const res = await axios.get(url, getAuthHeaders());
    if (res.data && res.data.success) {
        return res.data.data;
    }
    return res.data || [];
};

export const useComplaints = (user) => {
    const queryClient = useQueryClient();
    const [selectedComplaint, setSelectedComplaint] = useState(null);

    // ─── React Query: Fetch Complaints ────────────────
    const { data: complaints = [], isLoading: loading, refetch: fetchComplaints } = useQuery({
        queryKey: ['complaints', user?.id, user?.role, user?.department],
        queryFn: () => fetchComplaintsAPI(user),
        enabled: !!user,
        staleTime: 30 * 1000, // 30 seconds
        refetchInterval: 60 * 1000, // Auto-refetch every 60s
    });

    // Internal setter to optimistically update complaints in the React Query cache
    const setComplaints = useCallback((updater) => {
        queryClient.setQueryData(
            ['complaints', user?.id, user?.role, user?.department],
            (old) => {
                if (typeof updater === 'function') return updater(old || []);
                return updater;
            }
        );
    }, [queryClient, user]);

    // ─── Socket.io: Real-time Updates ─────────────────
    useEffect(() => {
        const socket = io(API_URL);

        socket.on('complaint:new', (complaint) => {
            setComplaints(prev => [complaint, ...prev]);
        });

        socket.on('complaint:update', (updated) => {
            setComplaints(prev => prev.map(c => c.id === updated.id ? updated : c));
            setSelectedComplaint(prev => (prev?.id === updated.id ? updated : prev));
        });

        socket.on('note:new', ({ complaintId, note }) => {
            setSelectedComplaint(prev => {
                if (prev && String(prev.id) === String(complaintId)) {
                    const alreadyExists = prev.notes?.some(n =>
                        n.id === note.id ||
                        (n.id.toString().startsWith('temp-') && n.content === note.content && n.author.email === note.author.email)
                    );
                    if (alreadyExists) return prev;
                    return { ...prev, notes: prev.notes ? [...prev.notes, note] : [note] };
                }
                return prev;
            });
        });

        socket.on('complaint:escalated', (escalatedIds) => {
            const ids = Array.isArray(escalatedIds) ? escalatedIds : [escalatedIds];
            setComplaints(prev => prev.map(c => ids.includes(c.id) ? { ...c, isEscalated: true } : c));
        });

        socket.on('complaint:deleted', (deletedId) => {
            setComplaints(prev => prev.filter(c => c.id !== deletedId));
            setSelectedComplaint(prev => (prev?.id === deletedId ? null : prev));
        });

        return () => {
            socket.disconnect();
        };
    }, [setComplaints]);

    // ─── Stats (Memoized) ─────────────────────────────
    const stats = useMemo(() => {
        const safeComplaints = Array.isArray(complaints) ? complaints : [];
        return {
            total: safeComplaints.length,
            active: safeComplaints.filter(c => ['OPEN', 'IN_PROGRESS', 'ASSIGNED'].includes(c.status)).length,
            resolved: safeComplaints.filter(c => c.status === 'RESOLVED').length,
            breached: safeComplaints.filter(c => c.isEscalated).length,
            pending: safeComplaints.filter(c => c.status === 'PENDING').length,
        };
    }, [complaints]);

    // ─── Mutations with Optimistic Updates ────────────
    const handleResolve = async (id, resolutionNote = null, showToast) => {
        const previousComplaints = [...complaints];
        const previousSelected = selectedComplaint ? { ...selectedComplaint } : null;

        setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: 'RESOLVED', resolutionSummary: resolutionNote } : c));
        if (selectedComplaint && selectedComplaint.id === id) {
            setSelectedComplaint(prev => ({ ...prev, status: 'RESOLVED', resolutionSummary: resolutionNote }));
        }

        try {
            const payload = { status: 'RESOLVED' };
            if (resolutionNote) payload.resolutionNote = resolutionNote;
            await axios.patch(`${API_URL}/api/complaints/${id}`, payload, getAuthHeaders());
            showToast("Complaint resolved successfully!");
        } catch (err) {
            console.error("Resolve failed, reverting...", err);
            setComplaints(previousComplaints);
            setSelectedComplaint(previousSelected);
            showToast("Failed to resolve", "error");
        }
    };

    const handleNote = async (id, content, showToast) => {
        if (!user) return;
        const tempId = 'temp-' + Date.now();
        const optimisticNote = {
            id: tempId, content, isInternal: true, createdAt: new Date().toISOString(),
            author: { id: user.id, name: user.name, email: user.email }
        };

        if (selectedComplaint && selectedComplaint.id === id) {
            setSelectedComplaint(prev => ({ ...prev, notes: prev.notes ? [...prev.notes, optimisticNote] : [optimisticNote] }));
        }

        try {
            const res = await axios.post(`${API_URL}/api/complaints/${id}/notes`, { content, staffId: user.id }, getAuthHeaders());
            const realNote = res.data.data;
            if (selectedComplaint && selectedComplaint.id === id) {
                setSelectedComplaint(prev => ({ ...prev, notes: prev.notes.map(n => n.id === tempId ? realNote : n) }));
            }
            showToast("Note added");
        } catch (err) {
            if (selectedComplaint && selectedComplaint.id === id) {
                setSelectedComplaint(prev => ({ ...prev, notes: prev.notes.filter(n => n.id !== tempId) }));
            }
            showToast("Failed to add note", "error");
        }
    };

    const handleStatusChange = async (id, newStatus, resolutionNote = null, showToast) => {
        const previousComplaints = [...complaints];
        const previousSelected = selectedComplaint ? { ...selectedComplaint } : null;

        setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: newStatus, resolutionSummary: resolutionNote || c.resolutionSummary } : c));
        if (selectedComplaint && selectedComplaint.id === id) {
            setSelectedComplaint(prev => ({ ...prev, status: newStatus, resolutionSummary: resolutionNote || prev.resolutionSummary }));
        }

        try {
            const payload = { status: newStatus };
            if (resolutionNote) payload.resolutionNote = resolutionNote;
            await axios.patch(`${API_URL}/api/complaints/${id}`, payload, getAuthHeaders());
            showToast(`Status updated to ${newStatus}`);
        } catch (err) {
            setComplaints(previousComplaints);
            setSelectedComplaint(previousSelected);
            showToast("Failed to update status", "error");
        }
    };

    const handleAssign = async (id, department, showToast) => {
        try {
            const res = await axios.patch(`${API_URL}/api/complaints/${id}/approve`, { department }, getAuthHeaders());
            if (res.data.success) {
                setComplaints(prev => prev.map(c => c.id === id ? { ...c, isApproved: true, department, status: 'OPEN' } : c));
                if (selectedComplaint && selectedComplaint.id === id) {
                    setSelectedComplaint({ ...selectedComplaint, isApproved: true, department, status: 'OPEN' });
                }
                showToast(`Approved and assigned to ${department}`);
            }
        } catch (err) {
            showToast("Failed to assign department", "error");
        }
    };
    const handleDelete = async (id, showToast) => {
        try {
            await axios.delete(`${API_URL}/api/complaints/${id}`, getAuthHeaders());
            setComplaints(prev => prev.filter(c => c.id !== id));
            setSelectedComplaint(null);
            showToast('Complaint deleted successfully');
        } catch (err) {
            showToast(err.response?.data?.error || 'Failed to delete complaint', 'error');
        }
    };

    return {
        complaints, setComplaints,
        loading,
        selectedComplaint, setSelectedComplaint,
        stats,
        fetchComplaints,
        handleResolve,
        handleNote,
        handleStatusChange,
        handleAssign,
        handleDelete
    };
};
