import { FaCheckCircle } from 'react-icons/fa';

export default function StatusPanel({ lastIndexed, scraping }) {
    return (
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-slate-950 dark:text-white">System Status</h2>
                <FaCheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                    <span className="text-slate-500 dark:text-slate-400">Index</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">{scraping ? 'Updating' : 'Ready'}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                    <span className="text-slate-500 dark:text-slate-400">Latest</span>
                    <span className="max-w-44 truncate font-medium text-slate-900 dark:text-slate-100">
                        {lastIndexed?.professor || 'None'}
                    </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                    <span className="text-slate-500 dark:text-slate-400">Rating</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                        {lastIndexed?.stars ? `${lastIndexed.stars.toFixed(1)} / 5` : '-'}
                    </span>
                </div>
            </div>
        </div>
    );
}
