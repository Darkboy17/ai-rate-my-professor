"use client"

import Image from 'next/image';
import { FaMoon, FaQuestionCircle, FaSun } from 'react-icons/fa';

import logo from '../../../../public/professor_logo.png';

export default function SidebarHeader({ darkMode, onOpenGuide, toggleDarkMode }) {
    return (
        <div className="border-b border-slate-200 px-5 py-5 dark:border-slate-800">
            <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                    <Image
                        src={logo}
                        alt="AI Rate My Professor"
                        width={34}
                        height={34}
                        className="h-8 w-8 object-contain"
                        priority
                    />
                </div>
                <div className="min-w-0">
                    <h1 className="truncate text-base font-semibold tracking-tight text-slate-950 dark:text-white">
                        AI Rate My Professor
                    </h1>
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                        Review Intelligence
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <button
                    type="button"
                    onClick={toggleDarkMode}
                    className="flex h-10 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    {darkMode ? <FaSun className="h-3.5 w-3.5" /> : <FaMoon className="h-3.5 w-3.5" />}
                    {darkMode ? 'Light' : 'Dark'}
                </button>

                <button
                    type="button"
                    onClick={onOpenGuide}
                    className="flex h-10 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    <FaQuestionCircle className="h-3.5 w-3.5" />
                    Guide
                </button>

            </div>
        </div>
    );
}
