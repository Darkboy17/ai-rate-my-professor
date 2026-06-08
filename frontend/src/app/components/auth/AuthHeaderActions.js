"use client"

import { useState } from 'react';
import { FaSignOutAlt, FaUserCircle } from 'react-icons/fa';

import LogoutConfirmDialog from '@/app/components/auth/LogoutConfirmDialog';

export default function AuthHeaderActions({ darkMode, onLogout, refreshing, user }) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const confirmLogout = async () => {
        setLoggingOut(true);
        try {
            await onLogout();
            setConfirmOpen(false);
        } finally {
            setLoggingOut(false);
        }
    };

    if (!user) {
        return null;
    }

    return (
        <>
            <div className="flex items-center gap-2">
                <div className="hidden items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 sm:flex">
                    <FaUserCircle className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                    <span className="max-w-36 truncate font-medium">{user.name}</span>
                    {refreshing && <span className="text-xs text-slate-400">refreshing</span>}
                </div>
                <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    className="flex h-9 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    <FaSignOutAlt className="h-3.5 w-3.5" />
                    Logout
                </button>
            </div>

            <LogoutConfirmDialog
                darkMode={darkMode}
                loading={loggingOut}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={confirmLogout}
                open={confirmOpen}
            />
        </>
    );
}
