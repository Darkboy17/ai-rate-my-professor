"use client"

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaSpinner } from 'react-icons/fa';

import ChatPanel from '@/app/components/chat/ChatPanel';
import ProfessorSidebar from '@/app/components/sidebar/ProfessorSidebar';
import TourGuide from '@/app/components/TourGuide';
import { useAuthSession } from '@/app/hooks/useAuthSession';
import { useChat } from '@/app/hooks/useChat';
import { usePersistedDarkMode } from '@/app/hooks/usePersistedDarkMode';
import { useProfessorScrape } from '@/app/hooks/useProfessorScrape';

export default function Chatbot() {
    const [tourOpen, setTourOpen] = useState(false);
    const { darkMode, ready: darkModeReady, toggleDarkMode } = usePersistedDarkMode();
    const router = useRouter();
    const closeTour = useCallback(() => setTourOpen(false), []);
    const openTour = useCallback(() => setTourOpen(true), []);
    const auth = useAuthSession();
    const chat = useChat();
    const scrape = useProfessorScrape();

    useEffect(() => {
        if (darkModeReady && !auth.initializing && !auth.user) {
            router.replace('/auth');
        }
    }, [auth.initializing, auth.user, darkModeReady, router]);

    if (!darkModeReady || auth.initializing || !auth.user) {
        return (
            <div className={`${darkMode ? 'dark' : ''} grid h-screen place-items-center overflow-hidden bg-slate-100 px-5 text-slate-950 dark:bg-slate-950 dark:text-slate-100`}>
                <div className="flex w-full max-w-sm flex-col items-center rounded-lg border border-slate-200 bg-white px-8 py-9 text-center shadow-lg dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-slate-950 text-white dark:bg-slate-100 dark:text-slate-950">
                        <FaSpinner className="h-5 w-5 animate-spin" />
                    </div>
                    <h1 className="text-xl font-semibold">
                        {!auth.initializing && !auth.user ? 'Redirecting to Sign In' : 'Checking Auth Credentials'}
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                        {!auth.initializing && !auth.user
                            ? 'Please sign in before opening the dashboard.'
                            : 'Restoring your session before opening the dashboard.'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className={`${darkMode ? 'dark' : ''} h-screen overflow-hidden bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-100`}>
            <TourGuide darkMode={darkMode} isOpen={tourOpen} onClose={closeTour} />

            <main className="grid h-full min-h-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-hidden lg:grid-cols-[380px_minmax(0,1fr)] lg:grid-rows-none">
                <ProfessorSidebar
                    darkMode={darkMode}
                    initializingAuth={auth.initializing}
                    lastIndexed={scrape.lastIndexed}
                    onOpenGuide={openTour}
                    onScrape={scrape.scrapeData}
                    onShortcut={chat.sendMessage}
                    profile={auth.user}
                    scraping={scrape.scraping}
                    setUrl={scrape.setUrl}
                    toggleDarkMode={toggleDarkMode}
                    url={scrape.url}
                />
                <ChatPanel
                    chatHistory={chat.chatHistory}
                    darkMode={darkMode}
                    hasStreamingBotResponse={chat.hasStreamingBotResponse}
                    loading={chat.loading}
                    message={chat.message}
                    onLogout={auth.signOut}
                    onMessageChange={chat.setMessage}
                    onSend={chat.sendMessage}
                    refreshingAuth={auth.refreshing}
                    user={auth.user}
                />
            </main>
        </div>
    );
}
