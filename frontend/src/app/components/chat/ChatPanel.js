"use client"

import AuthHeaderActions from '@/app/components/auth/AuthHeaderActions';
import ChatInput from '@/app/components/chat/ChatInput';
import MessageBubble from '@/app/components/chat/MessageBubble';
import TypingIndicator from '@/app/components/chat/TypingIndicator';
import { useAutoScroll } from '@/app/hooks/useAutoScroll';

export default function ChatPanel({
    chatHistory,
    darkMode,
    hasStreamingBotResponse,
    loading,
    message,
    onLogout,
    onMessageChange,
    onSend,
    refreshingAuth,
    user,
}) {
    const chatContainerRef = useAutoScroll([chatHistory]);

    return (
        <section className="flex h-full min-h-0 flex-col overflow-hidden bg-white dark:bg-slate-950 lg:h-screen">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 md:px-8">
                <div>
                    <h2 className="text-base font-semibold text-slate-950 dark:text-slate-50">Professor Review Assistant</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Grounded on indexed professor evaluations</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                        {loading ? 'Thinking' : 'Ready'}
                    </div>
                    <AuthHeaderActions
                        darkMode={darkMode}
                        onLogout={onLogout}
                        refreshing={refreshingAuth}
                        user={user}
                    />
                </div>
            </div>

            <div
                ref={chatContainerRef}
                className="chat-container min-h-0 flex-1 overflow-y-auto bg-slate-100/70 px-4 py-6 dark:bg-slate-950 md:px-8"
            >
                <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
                    {chatHistory.map((chat, index) => (
                        <MessageBubble chat={chat} key={`${chat.sender}-${index}`} />
                    ))}
                    {loading && !hasStreamingBotResponse && <TypingIndicator />}
                </div>
            </div>

            <ChatInput
                loading={loading}
                message={message}
                onMessageChange={onMessageChange}
                onSend={onSend}
            />
        </section>
    );
}
