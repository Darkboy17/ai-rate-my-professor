"use client"

import Image from 'next/image';
import { FaQuestionCircle } from 'react-icons/fa';

import logo from '../../../../public/professor_logo.png';

export default function AppHeader({ onOpenGuide }) {
    return (
        <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
                <div className="flex items-center gap-3">
                    <Image
                        src={logo}
                        alt="AI Rate My Professor"
                        width={42}
                        height={42}
                        className="h-10 w-10 object-contain"
                        priority
                    />
                    <div>
                        <h1 className="text-lg font-semibold tracking-tight text-slate-950">AI Rate My Professor</h1>
                        <p className="text-sm text-slate-500">Professor review search</p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onOpenGuide}
                    className="flex h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                    <FaQuestionCircle className="h-4 w-4 text-slate-500" />
                    Guide
                </button>
            </div>
        </header>
    );
}
