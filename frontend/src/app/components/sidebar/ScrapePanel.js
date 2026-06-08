"use client"

import { useState } from 'react';
import { FaBolt, FaDatabase, FaExternalLinkAlt, FaSpinner } from 'react-icons/fa';

import { isRateMyProfessorsProfessorUrl, professorUrlFormatMessage } from '@/lib/validation/rateMyProfessors';

export default function ScrapePanel({ onScrape, scraping, setUrl, url }) {
    const canScrape = url.trim() && !scraping;
    const [urlError, setUrlError] = useState('');

    const showUrlError = () => setUrlError(professorUrlFormatMessage());
    const clearUrlError = () => setUrlError('');

    const handlePaste = (event) => {
        const pastedUrl = event.clipboardData.getData('text').trim();

        if (!isRateMyProfessorsProfessorUrl(pastedUrl)) {
            event.preventDefault();
            showUrlError();
            return;
        }

        event.preventDefault();
        clearUrlError();
        setUrl(pastedUrl);
    };

    const handleChange = (event) => {
        if (urlError) clearUrlError();
        setUrl(event.target.value);
    };

    const handleScrape = () => {
        if (!url.trim() || scraping) return;

        if (!isRateMyProfessorsProfessorUrl(url)) {
            showUrlError();
            return;
        }

        clearUrlError();
        onScrape();
    };

    return (
        <div className="scrape rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-slate-950 dark:text-white">Source Intake</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">RateMyProfessors profile</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    <FaDatabase className="h-4 w-4" />
                </div>
            </div>

            <div className="space-y-3">
                <div className="relative">
                    <FaExternalLinkAlt className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                    <input
                        type="text"
                        placeholder="Professor page URL"
                        className={`h-11 w-full rounded-md border bg-white pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 ${urlError ? 'border-rose-500 focus:border-rose-600 focus:ring-rose-100 dark:border-rose-500 dark:focus:border-rose-400 dark:focus:ring-rose-950' : 'border-slate-300 focus:border-emerald-700 focus:ring-emerald-100 dark:border-slate-700 dark:focus:border-emerald-400 dark:focus:ring-emerald-950'}`}
                        value={url}
                        onChange={handleChange}
                        onFocus={() => {
                            if (urlError) clearUrlError();
                        }}
                        onPaste={handlePaste}
                        aria-invalid={Boolean(urlError)}
                        aria-describedby={urlError ? 'professor-url-error' : undefined}
                    />
                    {urlError && (
                        <div
                            id="professor-url-error"
                            className="absolute left-0 right-0 top-[calc(100%+8px)] z-20 rounded-md border border-rose-200 bg-white px-3 py-2 text-xs font-medium leading-5 text-rose-700 shadow-lg dark:border-rose-900 dark:bg-slate-950 dark:text-rose-300"
                            role="alert"
                        >
                            <span className="absolute left-8 top-0 h-2 w-2 -translate-y-1/2 rotate-45 border-l border-t border-rose-200 bg-white dark:border-rose-900 dark:bg-slate-950" />
                            {urlError}
                        </div>
                    )}
                </div>

                <button
                    onClick={handleScrape}
                    className={`flex h-11 w-full items-center justify-center gap-2 rounded-md text-sm font-semibold text-white transition ${canScrape ? "bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500" : "cursor-not-allowed bg-slate-400 dark:bg-slate-700"}`}
                    disabled={!canScrape}
                >
                    {scraping ? <FaSpinner className="h-4 w-4 animate-spin" /> : <FaBolt className="h-4 w-4" />}
                    {scraping ? 'Indexing' : 'Scrape and index'}
                </button>
            </div>
        </div>
    );
}
