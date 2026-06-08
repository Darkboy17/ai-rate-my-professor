"use client"

import { useState } from 'react';
import Link from 'next/link';
import { FaChevronDown, FaIdBadge, FaSpinner, FaUserCircle } from 'react-icons/fa';

import { APP_TIME_ZONE } from '@/lib/config';

function formatDate(value) {
    if (!value) return '-';

    try {
        let normalizedValue = value;

        if (typeof normalizedValue === 'string') {
            normalizedValue = normalizedValue.replace(
                /\.(\d{3})\d*(?=Z|[+-]\d{2}:\d{2}$|$)/,
                '.$1',
            );

            if (!/[zZ]|[+-]\d{2}:\d{2}$/.test(normalizedValue)) {
                normalizedValue = `${normalizedValue}Z`;
            }
        }

        const date = new Date(normalizedValue);

        if (Number.isNaN(date.getTime())) return value;

        return new Intl.DateTimeFormat('en-US', {
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            month: 'short',
            timeZone: APP_TIME_ZONE,
            timeZoneName: 'short',
            year: 'numeric',
        }).format(date);
    } catch {
        return value;
    }
}

export default function ProfilePanel({ initializing, user }) {
    const [expanded, setExpanded] = useState(false);

    if (initializing) {
        return (
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.08em] text-slate-950 dark:text-white">Profile</h2>
                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <FaSpinner className="h-3.5 w-3.5 animate-spin" />
                    Checking Auth Credentials
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-slate-950 dark:text-white">Profile</h2>
                    <FaUserCircle className="h-4 w-4 text-slate-400" />
                </div>
                <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Sign in to view account details and keep your review workspace connected.
                </p>
                <Link
                    href="/auth"
                    className="mt-4 flex h-10 items-center justify-center rounded-md bg-slate-950 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                >
                    Sign in
                </Link>
            </div>
        );
    }

    const details = [
        ['Name', user.name],
        ['Email', user.email],
        ['User ID', user.id],
        ['Created', formatDate(user.created_at)],
    ];

    return (
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <button
                type="button"
                onClick={() => setExpanded((current) => !current)}
                className="flex w-full items-center gap-3 text-left"
                aria-expanded={expanded}
            >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-700 dark:bg-slate-950 dark:text-slate-200">
                    <FaIdBadge className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-slate-950 dark:text-white">Profile</h2>
                    <p className="truncate text-sm text-slate-500 dark:text-slate-400">Signed in</p>
                </div>
                <FaChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform dark:text-slate-400 ${expanded ? 'rotate-180' : ''}`}
                />
            </button>

            {expanded && (
                <dl className="mt-4 space-y-3 text-sm">
                    {details.map(([label, value]) => (
                        <div key={label} className="space-y-1">
                            <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">{label}</dt>
                            <dd className="break-words font-medium text-slate-900 dark:text-slate-100">{value || '-'}</dd>
                        </div>
                    ))}
                </dl>
            )}
        </div>
    );
}
