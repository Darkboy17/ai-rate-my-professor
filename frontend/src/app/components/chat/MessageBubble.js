import ReactMarkdown from 'react-markdown';

import TypingIndicator from '@/app/components/chat/TypingIndicator';

export default function MessageBubble({ chat }) {
    const isBot = chat.sender === 'bot';

    return (
        <div className={`flex ${isBot ? 'justify-start' : 'justify-end'}`}>
            <div
                className={`max-w-[min(820px,90%)] rounded-lg px-4 py-3 text-sm leading-6 shadow-sm ${isBot
                    ? 'border border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
                    : 'bg-emerald-800 text-white dark:bg-emerald-700'
                    }`}
            >
                {chat.text ? (
                    <ReactMarkdown
                        className="prose prose-sm max-w-none dark:prose-invert"
                        components={{
                            p: ({ children }) => (
                                <p className="m-0">{children}</p>
                            ),
                            a: ({ children, href, title }) => (
                                <a
                                    className={isBot ? "text-emerald-700 underline dark:text-emerald-300" : "text-white underline"}
                                    href={href}
                                    title={title}
                                >
                                    {children}
                                </a>
                            ),
                            code: ({ children, inline }) => (
                                inline
                                    ? <code className="rounded bg-black/10 px-1">{children}</code>
                                    : <code className="block overflow-x-auto rounded bg-black/10 p-2">{children}</code>
                            ),
                        }}
                    >
                        {chat.text}
                    </ReactMarkdown>
                ) : chat.streaming ? (
                    <TypingIndicator compact />
                ) : null}
            </div>
        </div>
    );
}
