"use client"

import { useCallback, useEffect, useState } from 'react';

import { getCurrentUser, logoutUser, refreshSession } from '@/lib/api/auth';
import { clearSession, getAccessTokenExpiresAt, getRefreshToken, getStoredUser } from '@/lib/auth/session';

const REFRESH_BEFORE_EXPIRY_MS = 60_000;
const FALLBACK_REFRESH_MS = 12 * 60_000;

export function useAuthSession() {
    const [user, setUser] = useState(null);
    const [initializing, setInitializing] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const silentRefresh = useCallback(async () => {
        if (!getRefreshToken()) {
            clearSession();
            setUser(null);
            return null;
        }

        setRefreshing(true);
        try {
            const session = await refreshSession();
            setUser(session?.user || null);
            return session;
        } catch (error) {
            console.error('Silent auth refresh failed:', error);
            clearSession();
            setUser(null);
            return null;
        } finally {
            setRefreshing(false);
        }
    }, []);

    const signOut = useCallback(async () => {
        await logoutUser();
        setUser(null);
    }, []);

    useEffect(() => {
        let active = true;

        async function hydrate() {
            const storedUser = getStoredUser();
            if (storedUser && active) setUser(storedUser);

            if (!getRefreshToken()) {
                if (active) setInitializing(false);
                return;
            }

            const expiresAt = getAccessTokenExpiresAt();
            const shouldRefreshNow = !expiresAt || expiresAt - Date.now() <= REFRESH_BEFORE_EXPIRY_MS;

            try {
                if (shouldRefreshNow) {
                    await silentRefresh();
                } else {
                    const currentUser = await getCurrentUser();
                    if (active) setUser(currentUser);
                }
            } catch (error) {
                console.error('Auth hydration failed:', error);
                await silentRefresh();
            } finally {
                if (active) setInitializing(false);
            }
        }

        hydrate();

        return () => {
            active = false;
        };
    }, [silentRefresh]);

    useEffect(() => {
        if (!getRefreshToken()) return undefined;

        const expiresAt = getAccessTokenExpiresAt();
        const delay = expiresAt
            ? Math.max(expiresAt - Date.now() - REFRESH_BEFORE_EXPIRY_MS, 30_000)
            : FALLBACK_REFRESH_MS;

        const timer = window.setTimeout(() => {
            silentRefresh();
        }, delay);

        return () => window.clearTimeout(timer);
    }, [silentRefresh, user]);

    return {
        initializing,
        isAuthenticated: Boolean(user),
        refreshing,
        silentRefresh,
        signOut,
        user,
    };
}
