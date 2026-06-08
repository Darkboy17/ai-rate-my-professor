"use client"

import { STARTER_PROMPTS } from '@/app/constants/chat';
import ScrapePanel from '@/app/components/sidebar/ScrapePanel';
import ShortcutsPanel from '@/app/components/sidebar/ShortcutsPanel';
import SidebarHeader from '@/app/components/sidebar/SidebarHeader';
import ProfilePanel from '@/app/components/sidebar/ProfilePanel';
import StatusPanel from '@/app/components/sidebar/StatusPanel';

export default function ProfessorSidebar({
    darkMode,
    initializingAuth,
    lastIndexed,
    onOpenGuide,
    onScrape,
    onShortcut,
    profile,
    scraping,
    setUrl,
    toggleDarkMode,
    url,
}) {
    return (
        <aside className="flex max-h-[42vh] min-h-0 flex-col overflow-hidden border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 lg:h-screen lg:max-h-none lg:border-b-0 lg:border-r">
            <SidebarHeader
                darkMode={darkMode}
                onOpenGuide={onOpenGuide}
                toggleDarkMode={toggleDarkMode}
            />
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
                <ProfilePanel initializing={initializingAuth} user={profile} />
                <ScrapePanel
                    onScrape={onScrape}
                    scraping={scraping}
                    setUrl={setUrl}
                    url={url}
                />
                <StatusPanel lastIndexed={lastIndexed} scraping={scraping} />
                <ShortcutsPanel prompts={STARTER_PROMPTS} onShortcut={onShortcut} />
            </div>
        </aside>
    );
}
