"use client"

import { FaSearch } from 'react-icons/fa';

export default function ShortcutsPanel({ onShortcut, prompts }) {
    return (
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.08em] text-slate-950 dark:text-white">Research Prompts</h2>
            <div className="space-y-2">
                {prompts.map((prompt) => (
                    <button
                        key={prompt}
                        type="button"
                        onClick={() => onShortcut(prompt)}
                        className="flex w-full items-start gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-left text-sm text-slate-700 transition hover:border-emerald-700 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-emerald-500 dark:hover:bg-emerald-950"
                    >
                        <FaSearch className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                        <span>{prompt}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
