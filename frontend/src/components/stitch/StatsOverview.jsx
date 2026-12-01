import React from 'react';

const StatsOverview = ({ stats }) => {
    return (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4 xl:gap-6 mb-6 md:mb-8">
            {/* Total */}
            <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-4 sm:p-6 rounded-2xl shadow-xl shadow-indigo-500/20 dark:shadow-indigo-900/40 text-white relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                    <span className="material-icons text-[120px]">assignment</span>
                </div>
                <div className="relative z-10">
                    <p className="text-white/80 text-xs sm:text-sm font-medium">Total Complaints</p>
                    <h3 className="text-2xl sm:text-4xl font-bold mt-1 sm:mt-2">{stats.total}</h3>
                </div>
            </div>

            {/* Active */}
            <div className="bg-gradient-to-br from-orange-400 to-orange-600 p-4 sm:p-6 rounded-2xl shadow-xl shadow-orange-500/20 dark:shadow-orange-900/40 text-white relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                    <span className="material-icons text-[120px]">pending_actions</span>
                </div>
                <div className="relative z-10">
                    <p className="text-white/80 text-xs sm:text-sm font-medium">Active Issues</p>
                    <h3 className="text-2xl sm:text-4xl font-bold mt-1 sm:mt-2">{stats.active}</h3>
                </div>
            </div>

            {/* Resolved */}
            <div className="bg-gradient-to-br from-emerald-400 to-emerald-600 p-4 sm:p-6 rounded-2xl shadow-xl shadow-emerald-500/20 dark:shadow-emerald-900/40 text-white relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                    <span className="material-icons text-[120px]">check_circle</span>
                </div>
                <div className="relative z-10">
                    <p className="text-white/80 text-xs sm:text-sm font-medium">Resolved</p>
                    <h3 className="text-2xl sm:text-4xl font-bold mt-1 sm:mt-2">{stats.resolved}</h3>
                </div>
            </div>

            {/* Breached */}
            <div className="bg-gradient-to-br from-rose-500 to-rose-700 p-4 sm:p-6 rounded-2xl shadow-xl shadow-rose-600/20 dark:shadow-rose-900/40 text-white relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                    <span className="material-icons text-[120px]">gpp_maybe</span>
                </div>
                <div className="relative z-10">
                    <p className="text-white/80 text-xs sm:text-sm font-medium">SLA Breached</p>
                    <h3 className="text-2xl sm:text-4xl font-bold mt-1 sm:mt-2">{stats.breached}</h3>
                </div>
            </div>
        </div>
    );
};

export default StatsOverview;
