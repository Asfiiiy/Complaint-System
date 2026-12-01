import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Send, CheckCircle, AlertCircle } from 'lucide-react';
import API_URL from '../config';
import axios from 'axios';

const Feedback = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [complaint, setComplaint] = useState(null);

    useEffect(() => {
        // Optional: Fetch complaint details to show title?
        // For now, we assume token is valid or backend will reject.
    }, [token]);

    const handleSubmit = async () => {
        if (rating === 0) return;
        setLoading(true);
        try {
            await axios.post(`${API_URL}/api/complaints/${token}/rate`, {
                rating,
                feedbackComment: comment
            });
            setSubmitted(true);
        } catch (err) {
            console.error(err);
            setError('Failed to submit feedback. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <div className="bg-white max-w-md w-full p-8 rounded-2xl shadow-xl text-center">
                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-10 h-10 text-emerald-600" />
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 mb-2">Thank You!</h2>
                    <p className="text-slate-500 mb-8">Your feedback helps us improve our services.</p>
                    <button
                        onClick={() => navigate('/')}
                        className="px-6 py-2 bg-slate-900 text-white rounded-lg font-bold shadow-lg hover:bg-slate-800 transition-all"
                    >
                        Return to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="bg-white max-w-md w-full p-8 rounded-2xl shadow-xl border border-slate-100">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-black text-slate-900 mb-2">We Value Your Feedback</h1>
                    <p className="text-slate-500 text-sm">Please rate your experience with complaint resolution.</p>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg flex items-center gap-2 mb-6 text-sm font-medium">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </div>
                )}

                <div className="flex justify-center gap-2 mb-8">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            onClick={() => setRating(star)}
                            className="transition-transform hover:scale-110 focus:outline-none"
                        >
                            <Star
                                className={`w-10 h-10 transition-colors ${rating >= star ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                            />
                        </button>
                    ))}
                </div>

                <div className="mb-6">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Comments (Optional)</label>
                    <textarea
                        className="w-full p-3 bg-slate-50 border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm min-h-[100px]"
                        placeholder="Tell us more about your experience..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    ></textarea>
                </div>

                <button
                    onClick={handleSubmit}
                    disabled={rating === 0 || loading}
                    className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                    {loading ? 'Submitting...' : (
                        <>
                            <span>Submit Feedback</span>
                            <Send className="w-4 h-4" />
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default Feedback;
