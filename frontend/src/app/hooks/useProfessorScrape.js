"use client"

import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';

import { scrapeProfessor } from '@/lib/api/backend';

const warn = (message) => {
    toast(message, {
        icon: '!',
        style: {
            borderRadius: '8px',
            background: '#f8d36b',
            color: '#111827',
        },
    });
};

export function useProfessorScrape() {
    const [url, setUrl] = useState('');
    const [scraping, setScraping] = useState(false);
    const [lastIndexed, setLastIndexed] = useState(null);

    const scrapeData = useCallback(async () => {
        if (!url.trim() || scraping) return;

        setScraping(true);

        try {
            const data = await scrapeProfessor(url);

            if (data.code === 100) {
                toast.success(data.message);
                setLastIndexed(data.ratingsData);
                setUrl('');
                return;
            }

            if (data.code === 300) {
                warn(data.message);
                setLastIndexed(data.ratingsData);
                setUrl('');
                return;
            }

            toast.error(data.detail || 'Scrape failed');
            setUrl('');
        } catch (error) {
            console.error('Scrape request failed:', error);
            toast.error('Scrape request failed');
        } finally {
            setScraping(false);
        }
    }, [scraping, url]);

    return {
        lastIndexed,
        scrapeData,
        scraping,
        setUrl,
        url,
    };
}
