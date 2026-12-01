import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import API_URL from '../../config';

const Header = ({ user, logout, onMenuClick }) => {
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const socket = io(API_URL, { transports: ['websocket', 'polling'] });

        socket.on('connect', () => setIsConnected(true));
        socket.on('disconnect', () => setIsConnected(false));
        socket.on('connect_error', () => setIsConnected(false));

        return () => socket.disconnect();
    }, []);

    return (
        <header className="sticky top-0 z-40 px-4 md:px-8 py-4 glass border-b border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between bg-white/70 dark:bg-slate-900/80 backdrop-blur-md transition-colors duration-300">
            <div className="flex items-center gap-4 md:gap-6">
                {/* Mobile Menu Toggle */}
                <button
                    onClick={onMenuClick}
                    className="lg:hidden p-2 -ml-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                    <span className="material-icons">menu</span>
                </button>
                <div className="relative group">
                    <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-[18px]">search</span>
                    <input
                        className="pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800/50 dark:text-white border-none rounded-xl focus:ring-2 focus:ring-primary w-32 sm:w-64 md:w-96 text-sm outline-none transition-all"
                        placeholder="Search complaints, IDs, learners..."
                        type="text"
                    />
                </div>
            </div>
            <div className="flex items-center gap-4">
                {/* Dynamic Connection Indicator */}
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-500 ${isConnected
                        ? 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 border-green-100 dark:border-green-500/20'
                        : 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-100 dark:border-red-500/20'
                    }`}>
                    <span className={`inline-block w-2 h-2 rounded-full mr-1 ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                        }`}></span>
                    <span className="hidden sm:inline">{isConnected ? 'LIVE' : 'OFFLINE'}</span>
                    <span className="sm:hidden">{isConnected ? '●' : '○'}</span>
                </div>

                <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-700 mx-2 hidden sm:block"></div>

                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-slate-900 dark:text-white leading-none">{user?.name || 'Admin User'}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 uppercase font-semibold">{user?.role || 'Administrator'}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-primary dark:text-indigo-300 font-bold">
                        {user?.name ? user.name.charAt(0) : 'A'}
                    </div>
                    <button onClick={logout} className="ml-1 p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg transition-colors" title="Logout">
                        <span className="material-icons">logout</span>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
