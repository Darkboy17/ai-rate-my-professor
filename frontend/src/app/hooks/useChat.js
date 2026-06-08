"use client"

import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';

import { INITIAL_CHAT_HISTORY } from '@/app/constants/chat';
import { streamChat } from '@/lib/api/backend';

export function useChat() {
    const [message, setMessage] = useState('');
    const [chatHistory, setChatHistory] = useState(INITIAL_CHAT_HISTORY);
    const [loading, setLoading] = useState(false);

    const hasStreamingBotResponse = chatHistory.some((chat) => chat.sender === 'bot' && chat.streaming);

    const sendMessage = useCallback(async (overrideMessage) => {
        const outgoingMessage = (overrideMessage || message).trim();
        if (!outgoingMessage || loading) return;

        const newChat = [...chatHistory, { sender: 'user', text: outgoingMessage }];
        const botMessageIndex = newChat.length;
        let streamedText = '';

        const updateBotMessage = (text, streaming = false) => {
            setChatHistory((current) => current.map((chat, index) => (
                index === botMessageIndex
                    ? { sender: 'bot', text, streaming }
                    : chat
            )));
        };

        setChatHistory([...newChat, { sender: 'bot', text: '', streaming: true }]);
        setMessage('');
        setLoading(true);

        try {
            await streamChat(outgoingMessage, {
                history: chatHistory
                    .filter((chat) => chat.text && !chat.streaming)
                    .map((chat) => ({ sender: chat.sender, text: chat.text })),
                onToken: (token) => {
                    streamedText += token;
                    updateBotMessage(streamedText, true);
                },
            });

            updateBotMessage(streamedText || 'No response received.');
        } catch (error) {
            console.error('Chat request failed:', error);
            toast.error('Chat request failed');
            updateBotMessage('The backend did not return a response.');
        } finally {
            setLoading(false);
        }
    }, [chatHistory, loading, message]);

    return {
        chatHistory,
        hasStreamingBotResponse,
        loading,
        message,
        sendMessage,
        setMessage,
    };
}
