import { FaSpinner } from 'react-icons/fa';

export default function TypingIndicator({ compact = false }) {
    const content = (
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <FaSpinner className="h-4 w-4 animate-spin text-emerald-700 dark:text-emerald-300" />
            Thinking
        </div>
    );

    if (compact) return content;

    return (
        <div className="flex justify-start">
            <div className="flex max-w-xs items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                <FaSpinner className="h-4 w-4 animate-spin text-emerald-700 dark:text-emerald-300" />
                Thinking
            </div>
        </div>
    );
}
