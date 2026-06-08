"use client"

import { createPortal } from 'react-dom';
import { FaTimes } from 'react-icons/fa';

export default function LogoutConfirmDialog({ darkMode, loading, onCancel, onConfirm, open }) {
    if (!open) return null;

    return createPortal(
        <div
            className={`${darkMode ? 'dark' : ''} fixed inset-0 z-[100] grid min-h-dvh w-screen place-items-center bg-slate-950/60 px-4 py-6 backdrop-blur-md`}
            role="dialog"
            aria-modal="true"
        >
            <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-950">
                <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                        <h2 className="text-base font-semibold text-slate-950 dark:text-slate-50">Sign out?</h2>
                        <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                            You will need to sign in again to access your profile and saved session.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100"
                        aria-label="Close logout confirmation"
                    >
                        <FaTimes className="h-3.5 w-3.5" />
                    </button>
                </div>

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="h-10 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={`h-10 rounded-md px-4 text-sm font-semibold text-white transition ${loading ? 'cursor-not-allowed bg-slate-400 dark:bg-slate-700' : 'bg-slate-950 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white'}`}
                    >
                        {loading ? 'Signing out' : 'Sign out'}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}
