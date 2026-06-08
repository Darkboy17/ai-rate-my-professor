"use client"

import { FaPaperPlane, FaSpinner } from 'react-icons/fa';

export default function ChatInput({ loading, message, onMessageChange, onSend }) {
    return (
        <div className="chat-input shrink-0 border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950 md:px-8">
            <div className="mx-auto flex w-full max-w-4xl gap-2">
                <input
                    type="text"
                    placeholder="Ask about professors, ratings, subjects, or teaching style"
                    className="h-12 min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-950"
                    value={message}
                    onChange={(event) => onMessageChange(event.target.value)}
                    onKeyDown={(event) => event.key === 'Enter' && onSend()}
                />
                <button
                    onClick={() => onSend()}
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-md text-white transition ${loading ? 'cursor-not-allowed bg-slate-400 dark:bg-slate-700' : 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'}`}
                    disabled={loading}
                    aria-label="Send message"
                >
                    {loading ? <FaSpinner className="h-4 w-4 animate-spin" /> : <FaPaperPlane className="h-4 w-4" />}
                </button>
            </div>
        </div>
    );
}
