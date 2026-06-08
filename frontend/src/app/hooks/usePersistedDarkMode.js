"use client"

import { useCallback, useEffect, useState } from 'react';

const DARK_MODE_KEY = 'rmp_dark_mode';

export function usePersistedDarkMode() {
    const [darkMode, setDarkMode] = useState(false);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const stored = window.localStorage.getItem(DARK_MODE_KEY);
        const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
        setDarkMode(stored ? stored === 'true' : Boolean(prefersDark));
        setReady(true);
    }, []);

    useEffect(() => {
        if (!ready) return;
        window.localStorage.setItem(DARK_MODE_KEY, String(darkMode));
    }, [darkMode, ready]);

    const toggleDarkMode = useCallback(() => {
        setDarkMode((current) => !current);
    }, []);

    return { darkMode, ready, toggleDarkMode };
}
