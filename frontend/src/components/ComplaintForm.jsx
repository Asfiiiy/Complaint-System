import React, { useState } from 'react';
import axios from 'axios';
import {
  Send, CheckCircle, Loader2, Paperclip, Shield, AlertCircle, Search
} from 'lucide-react';
import API_URL from '../config';
import { categoryStructure } from '../utils/constants';

// --- COMPACT UI CLASSES ---
const inputClass = "w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all";
const labelClass = "block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1";

const SubmitTab = ({ setActiveTab, setTrackToken }) => {
  const [formData, setFormData] = useState({
    learnerName: '', learnerId: '', learnerEmail: '',
    courseName: '', category: 'Admission & Enrollment Issues', subCategory: 'Application Status',
    title: '', description: ''
  });
  const [attachment, setAttachment] = useState(null);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCategoryChange = (e) => {
    const newCategory = e.target.value;
    setFormData({
      ...formData,
      category: newCategory,
      subCategory: categoryStructure[newCategory][0]
    });
  };

  const handleSubmit = async () => {
    if (!formData.learnerName || !formData.learnerEmail || !formData.title) {
      alert('Please fill all required fields');
      return;
    }

    setLoading(true);
    const data = new FormData();
    Object.keys(formData).forEach(k => data.append(k, formData[k]));

    if (attachment && attachment.length > 0) {
      Array.from(attachment).forEach(file => {
        data.append('attachments', file);
      });
    }

    try {
      const res = await axios.post(`${API_URL}/api/complaints`, data);
      setToken(res.data.token);
      setFormData({
        learnerName: '', learnerId: '', learnerEmail: '',
        courseName: '', category: 'Admission & Enrollment Issues', subCategory: 'Application Status',
        title: '', description: ''
      });
      setAttachment(null);
    } catch (err) {
      alert(err.response?.data?.error || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  if (token) {
    return (
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden text-center py-16 px-8 flex flex-col items-center justify-center min-h-[400px]">
        <div className="mb-6 relative">
          <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-75"></div>
          <CheckCircle className="w-20 h-20 text-emerald-600 relative z-10 bg-white rounded-full p-1" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Complaint Submitted!</h2>
        <div className="bg-indigo-50 border border-indigo-100 px-8 py-4 rounded-xl my-6">
          <p className="text-xs text-indigo-500 font-bold uppercase tracking-widest mb-1">Tracking Token</p>
          <code className="text-3xl font-mono font-black text-indigo-700">{token}</code>
        </div>
        <p className="text-sm text-slate-500 mb-6">Use this token to check your status later.</p>
        <button
          onClick={() => {
            setTrackToken(token);
            setToken('');
            setActiveTab('track');
          }}
          className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-lg shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
        >
          Track Complaint Status
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden p-4 sm:p-6 md:p-8">
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className={labelClass}>Full Name *</label>
            <input type="text" className={inputClass} placeholder="e.g. John Doe" value={formData.learnerName} onChange={(e) => setFormData({ ...formData, learnerName: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Learner ID</label>
            <input type="text" className={inputClass} placeholder="e.g. ILC01234" value={formData.learnerId} onChange={(e) => setFormData({ ...formData, learnerId: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Email Address *</label>
            <input type="email" className={inputClass} placeholder="e.g. john@example.com" value={formData.learnerEmail} onChange={(e) => setFormData({ ...formData, learnerEmail: e.target.value })} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className={labelClass}>Course Name</label>
            <input type="text" className={inputClass} placeholder="e.g. Web Development" value={formData.courseName} onChange={(e) => setFormData({ ...formData, courseName: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Category *</label>
            <select className={`${inputClass} appearance-none`} value={formData.category} onChange={handleCategoryChange}>
              {Object.keys(categoryStructure).map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Sub-Category *</label>
            <select className={`${inputClass} appearance-none`} value={formData.subCategory} onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}>
              {categoryStructure[formData.category].map(sub => <option key={sub} value={sub}>{sub}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>Subject / Title *</label>
          <input type="text" className={`${inputClass} font-semibold`} placeholder="Brief summary of your issue..." value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
        </div>

        <div>
          <label className={labelClass}>Detailed Description *</label>
          <textarea className={`${inputClass} min-h-[100px] resize-y`} placeholder="Please describe your issue in detail so we can help you faster..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
        </div>

        <div className="flex flex-col gap-3 pt-2 border-t border-slate-100 mt-4">
          <label className={labelClass}>Attachments (Max 5)</label>
          <label htmlFor="file-upload" className="flex flex-col items-center justify-center p-6 bg-slate-50 border-2 border-slate-200 border-dashed hover:border-indigo-400 rounded-xl cursor-pointer transition-all group">
            <div className="p-3 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform mb-2">
              <Paperclip className="w-6 h-6 text-indigo-500" />
            </div>
            <span className="text-sm text-slate-600 font-medium">Click to upload files</span>
            <span className="text-xs text-slate-400 mt-1">JPG, PNG, PDF (Max 5MB each)</span>
          </label>
          <input
            type="file" multiple className="hidden" id="file-upload" accept=".jpg,.jpeg,.png,.gif,.webp,.pdf"
            onChange={(e) => {
              const newFiles = Array.from(e.target.files);
              const currentFiles = attachment ? Array.from(attachment) : [];
              const totalFiles = [...currentFiles, ...newFiles];
              if (totalFiles.length > 5) return alert("You can only upload up to 5 files total.");
              setAttachment(totalFiles);
              e.target.value = null;
            }}
          />
          {attachment && attachment.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
              {Array.from(attachment).map((file, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-indigo-50 border border-indigo-100 rounded-lg text-xs text-indigo-700 font-medium group">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <Paperclip className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{file.name}</span>
                  </div>
                  <button onClick={() => {
                    const newFiles = Array.from(attachment).filter((_, i) => i !== index);
                    setAttachment(newFiles.length > 0 ? newFiles : null);
                  }} className="p-1 hover:bg-white rounded-full text-indigo-400 hover:text-rose-500 transition-colors" title="Remove file">
                    <span className="material-icons text-[14px] block">close</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 flex justify-end">
            <button onClick={handleSubmit} disabled={loading} className="w-full md:w-auto px-8 py-3 bg-slate-900 text-white text-sm font-bold rounded-lg shadow-xl shadow-slate-900/20 hover:bg-slate-800 hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0 transition-all flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Submit Complaint</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const TrackTab = ({ initialTrackToken }) => {
  const [trackToken, setTrackToken] = useState(initialTrackToken || '');
  const [trackResult, setTrackResult] = useState(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [reopenMode, setReopenMode] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [infoReply, setInfoReply] = useState('');
  const [infoAttachment, setInfoAttachment] = useState(null);
  const [infoSubmitting, setInfoSubmitting] = useState(false);
  const [infoSent, setInfoSent] = useState(false);

  const [ratingMode, setRatingMode] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [ratingSubmitting, setRatingSubmitting] = useState(false);
  const [ratingDone, setRatingDone] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);

  const handleTrack = async () => {
    if (!trackToken) return;
    setTrackLoading(true);
    setTrackError('');
    setRatingDone(false); setRatingMode(false); setSelectedRating(0); setRatingComment(''); setHoveredRating(0);
    setReopenMode(false); setReopenReason(''); setInfoSent(false);

    try {
      const res = await axios.get(`${API_URL}/api/complaints/track/${trackToken}`);
      if (res.data.success) setTrackResult(res.data.data);
      else { setTrackError('Complaint not found'); setTrackResult(null); }
    } catch {
      setTrackError('Complaint not found'); setTrackResult(null);
    } finally { setTrackLoading(false); }
  };

  const handleReopen = async () => {
    if (!reopenReason.trim()) return;
    const cleanToken = trackToken.trim().replace(/^#/, '');
    try {
      setTrackLoading(true);
      const res = await axios.post(`${API_URL}/api/complaints/${cleanToken}/reopen`, { reason: reopenReason });
      if (res.data.success) {
        setTrackResult(prev => ({ ...prev, status: 'REOPENED' }));
        setReopenMode(false); setReopenReason('');
      }
    } catch (e) {
      alert(e?.response?.data?.error || 'Failed to reopen. Please try again.');
    } finally { setTrackLoading(false); }
  };

  return (
    <div className="max-w-xl mx-auto mt-12">
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 p-8 text-center">
        <h2 className="text-xl font-black text-slate-900 mb-2">Track Your Status</h2>
        <p className="text-xs text-slate-500 mb-6">Enter the token you received upon submission.</p>

        <div className="flex gap-2 mb-6">
          <input
            type="text" placeholder="Enter Token (e.g. CMP-1234)"
            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500/20 uppercase text-center tracking-widest"
            value={trackToken} onChange={(e) => setTrackToken(e.target.value.toUpperCase())}
          />
          <button onClick={handleTrack} disabled={trackLoading} className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-bold text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all">
            {trackLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Track'}
          </button>
        </div>

        {trackError && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg flex items-center gap-3 text-left animate-in slide-in-from-top-2">
            <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
            <p className="text-xs text-rose-700 font-bold">{trackError}</p>
          </div>
        )}

        {trackResult && (
          <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 text-left animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-sm font-black text-slate-900">{trackResult.title}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${trackResult.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-700' :
                    trackResult.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700' :
                      trackResult.status === 'OPEN' ? 'bg-blue-100 text-blue-700' :
                        trackResult.status === 'RESOLVED_PENDING' ? 'bg-amber-100 text-amber-700' :
                          trackResult.status === 'REOPENED' ? 'bg-rose-100 text-rose-700' : 'bg-slate-200 text-slate-600'
                    }`}>
                    {trackResult.status === 'RESOLVED_PENDING' ? 'Under Review' :
                      trackResult.status === 'PENDING' ? 'Received' :
                        trackResult.status === 'CLOSED' ? 'Closed ✓' : trackResult.status.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">#{trackResult.trackingToken}</span>
                </div>
              </div>
              <div className="text-right">
                <span className="block text-[10px] font-bold text-slate-500 uppercase">Department</span>
                <span className="text-xs font-bold text-indigo-600">{trackResult.department || 'Pending'}</span>
              </div>
            </div>

            {(trackResult.auditLogs || []).filter(l => l.action === 'INFO_REQUESTED').length > 0 && (
              <div className="mt-4 pt-4 border-t border-amber-100 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-amber-600 uppercase tracking-wider">⚠ More Information Required</span>
                </div>
                {(trackResult.auditLogs || []).filter(l => l.action === 'INFO_REQUESTED').map(log => (
                  <div key={log.id} className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-900 leading-relaxed">
                    <p className="text-[10px] font-bold text-amber-500 uppercase mb-1">Message from Admin</p>
                    <p>{log.details}</p>
                    <p className="text-[9px] text-amber-400 mt-1">{new Date(log.timestamp).toLocaleString()}</p>
                  </div>
                ))}
                {(trackResult.auditLogs || []).filter(l => l.action === 'INFO_PROVIDED').map(log => (
                  <div key={log.id} className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-900">
                    <p className="text-[10px] font-bold text-blue-500 uppercase mb-1">Your Reply</p>
                    {log.details?.split(' | ').map((part, i) => {
                      if (part.startsWith('Text:')) return <p key={i}>{part.replace('Text: ', '')}</p>;
                      if (part.startsWith('Attachment:')) {
                        const url = part.replace('Attachment: ', '');
                        return <a key={i} href={`${API_URL}${url}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-blue-600 font-bold text-xs mt-1 hover:underline"><Paperclip className="w-3 h-3" /> View Attachment</a>;
                      }
                      return null;
                    })}
                    <p className="text-[9px] text-blue-400 mt-1">{new Date(log.timestamp).toLocaleString()}</p>
                  </div>
                ))}
                {trackResult.status !== 'CLOSED' && (
                  !infoSent ? (
                    <div className="mt-3 border border-amber-200 rounded-lg bg-white p-3 space-y-2">
                      <p className="text-xs font-bold text-slate-600">Send Your Reply</p>
                      <textarea value={infoReply} onChange={e => setInfoReply(e.target.value)} className="w-full border border-slate-200 rounded-lg p-2.5 text-xs resize-none outline-none focus:ring-2 focus:ring-amber-300" rows="3" placeholder="Type your response here..." />
                      <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-500 hover:text-slate-700">
                        <Paperclip className="w-3.5 h-3.5" />
                        {infoAttachment ? <span className="text-amber-600 font-bold">{infoAttachment.name}</span> : 'Attach file (optional)'}
                        <input type="file" className="hidden" onChange={e => setInfoAttachment(e.target.files[0])} />
                      </label>
                      <button disabled={infoSubmitting || (!infoReply.trim() && !infoAttachment)} onClick={async () => {
                        setInfoSubmitting(true);
                        const fd = new FormData();
                        if (infoReply.trim()) fd.append('message', infoReply.trim());
                        if (infoAttachment) fd.append('attachment', infoAttachment);
                        try {
                          await axios.post(`${API_URL}/api/complaints/${trackResult.trackingToken}/provide-info`, fd);
                          setInfoSent(true); setInfoReply(''); setInfoAttachment(null);
                        } catch { alert('Submission failed'); }
                        finally { setInfoSubmitting(false); }
                      }} className="w-full py-2 bg-amber-500 text-white text-xs font-bold rounded-lg hover:bg-amber-600 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
                        {infoSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                        {infoSubmitting ? 'Sending...' : 'Send Reply'}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center">
                      <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
                      <p className="text-xs font-bold text-emerald-700">Reply sent! Admin will review it shortly.</p>
                    </div>
                  )
                )}
              </div>
            )}

            {(trackResult.status === 'RESOLVED' || trackResult.status === 'CLOSED') && trackResult.resolutionSummary && (
              <div className="mt-4 pt-4 border-t border-slate-200">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-700 uppercase">Resolution</span>
                </div>
                <p className="text-sm text-slate-700 bg-white p-3 rounded-lg border border-slate-100 shadow-sm leading-relaxed">{trackResult.resolutionSummary}</p>
              </div>
            )}

            {trackResult.status === 'CLOSED' && (
              <div className="mt-4 pt-4 border-t border-slate-200">
                <div className="text-center py-4 bg-emerald-50 rounded-xl border border-emerald-100">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="w-6 h-6 text-emerald-600" />
                  </div>
                  <p className="text-sm font-black text-emerald-700">Complaint Closed</p>
                  <p className="text-xs text-slate-500 mt-1">Thank you for your feedback. This complaint has been resolved and closed.</p>
                  {trackResult.rating && (
                    <div className="flex justify-center gap-1 mt-3">
                      {[1, 2, 3, 4, 5].map(star => (
                        <svg key={star} className={`w-4 h-4 ${trackResult.rating >= star ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'}`} viewBox="0 0 24 24">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                      ))}
                      <span className="text-xs text-slate-500 ml-1">Your rating</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {trackResult.status === 'REOPENED' && (
              <div className="mt-4 pt-4 border-t border-slate-200">
                <div className="text-center py-4 bg-rose-50 rounded-xl border border-rose-100">
                  <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-3"><span className="text-xl">↩️</span></div>
                  <p className="text-sm font-black text-rose-700">Complaint Reopened</p>
                  <p className="text-xs text-slate-500 mt-1">Your complaint is back under review. Our team will contact you shortly.</p>
                </div>
              </div>
            )}

            {trackResult.status === 'RESOLVED' && (
              <div className="mt-4 pt-4 border-t border-slate-200">
                {ratingDone ? (
                  <div className="text-center py-4">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3"><CheckCircle className="w-6 h-6 text-emerald-600" /></div>
                    <p className="text-sm font-bold text-emerald-700">Thank you for your feedback!</p>
                    <p className="text-xs text-slate-500 mt-1">Your complaint has been closed.</p>
                  </div>
                ) : !ratingMode && !reopenMode ? (
                  <div className="text-center">
                    <p className="text-xs font-bold text-slate-700 mb-3">Are you satisfied with this resolution?</p>
                    <div className="flex gap-2 justify-center">
                      <button className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg font-bold text-xs hover:bg-emerald-200 transition-colors" onClick={() => setRatingMode(true)}>✓ Yes, Satisfied</button>
                      <button onClick={() => setReopenMode(true)} className="px-4 py-2 bg-rose-50 border border-rose-200 text-rose-600 rounded-lg font-bold text-xs hover:bg-rose-100 transition-colors">↺ Reopen Complaint</button>
                    </div>
                  </div>
                ) : ratingMode ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <p className="text-sm font-bold text-slate-800 text-center mb-1">Rate Our Service</p>
                    <p className="text-xs text-slate-500 text-center mb-4">How satisfied are you with the resolution?</p>
                    <div className="flex justify-center gap-2 mb-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} onClick={() => setSelectedRating(star)} onMouseEnter={() => setHoveredRating(star)} onMouseLeave={() => setHoveredRating(0)} className="transition-transform hover:scale-110 focus:outline-none">
                          <svg className={`w-9 h-9 transition-colors ${(hoveredRating || selectedRating) >= star ? 'text-amber-400 fill-amber-400' : 'text-slate-300 fill-slate-200'}`} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                        </button>
                      ))}
                    </div>
                    {selectedRating > 0 && <p className="text-center text-xs font-bold text-amber-600 mb-3">{['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent!'][selectedRating]}</p>}
                    <textarea value={ratingComment} onChange={e => setRatingComment(e.target.value)} placeholder="Tell us more (optional)..." rows="2" className="w-full p-2.5 border border-slate-200 rounded-lg bg-slate-50 text-xs focus:ring-2 focus:ring-indigo-100 outline-none resize-none mb-3" />
                    <div className="flex gap-2">
                      <button onClick={async () => {
                        if (selectedRating === 0) return;
                        setRatingSubmitting(true);
                        try {
                          await axios.post(`${API_URL}/api/complaints/${trackResult.trackingToken}/rate`, { rating: selectedRating, feedbackComment: ratingComment });
                          setRatingDone(true); setRatingMode(false); setTrackResult(prev => ({ ...prev, status: 'CLOSED' }));
                        } catch { alert('Failed to submit'); }
                        finally { setRatingSubmitting(false); }
                      }} disabled={selectedRating === 0 || ratingSubmitting} className="flex-1 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                        {ratingSubmitting ? 'Submitting...' : 'Submit Feedback'}
                      </button>
                      <button onClick={() => { setRatingMode(false); setSelectedRating(0); setRatingComment(''); }} className="px-3 py-2 text-slate-500 font-bold text-xs hover:text-slate-700">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-bold text-slate-600 mb-2">Reason for Reopening</p>
                    <textarea className="w-full p-2.5 border border-slate-200 rounded-lg bg-white text-xs focus:ring-2 focus:ring-indigo-100 outline-none resize-none mb-2" rows="3" placeholder="Please explain why you are not satisfied..." value={reopenReason} onChange={(e) => setReopenReason(e.target.value)} />
                    <div className="flex gap-2">
                      <button onClick={handleReopen} disabled={!reopenReason.trim() || trackLoading} className="flex-1 bg-rose-600 text-white py-2 rounded-lg font-bold text-xs hover:bg-rose-700 transition-colors disabled:opacity-50">
                        {trackLoading ? 'Submitting...' : 'Submit Reopen Request'}
                      </button>
                      <button onClick={() => { setReopenMode(false); setReopenReason(''); }} className="px-3 py-2 text-slate-500 font-bold text-xs hover:text-slate-700">Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Main Parent Component
const ComplaintForm = () => {
  const [activeTab, setActiveTab] = useState('submit');
  const [trackToken, setTrackToken] = useState('');

  return (
    <div className="min-h-screen bg-slate-50/50 py-4 sm:py-8 px-3 sm:px-4 flex justify-center items-start">
      <div className="w-full max-w-6xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 px-1 sm:px-2 gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/20">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">Complaint Portal</h1>
              <p className="text-xs text-slate-500 font-medium">Submit & Track Issues</p>
            </div>
          </div>

          <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
            <button onClick={() => setActiveTab('submit')} className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'submit' ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              <Send className="w-3.5 h-3.5" /> Submit
            </button>
            <div className="w-px bg-slate-200 mx-1"></div>
            <button onClick={() => setActiveTab('track')} className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'track' ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              <Search className="w-3.5 h-3.5" /> Track
            </button>
          </div>
        </div>

        {activeTab === 'submit' && <SubmitTab setActiveTab={setActiveTab} setTrackToken={setTrackToken} />}
        {activeTab === 'track' && <TrackTab initialTrackToken={trackToken} />}
      </div>
    </div>
  );
};

export default ComplaintForm;