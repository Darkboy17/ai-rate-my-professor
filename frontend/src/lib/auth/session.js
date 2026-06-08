const ACCESS_TOKEN_KEY = 'rmp_access_token';
const REFRESH_TOKEN_KEY = 'rmp_refresh_token';
const USER_KEY = 'rmp_auth_user';
const EXPIRES_AT_KEY = 'rmp_access_token_expires_at';

export function saveSession({ user, tokens }) {
    if (typeof window === 'undefined') return;

    window.localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access_token);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh_token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    window.localStorage.setItem(
        EXPIRES_AT_KEY,
        String(Date.now() + Number(tokens.expires_in || 0) * 1000),
    );
}

export function getAccessToken() {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function getStoredUser() {
    if (typeof window === 'undefined') return null;

    try {
        const user = window.localStorage.getItem(USER_KEY);
        return user ? JSON.parse(user) : null;
    } catch {
        return null;
    }
}

export function getAccessTokenExpiresAt() {
    if (typeof window === 'undefined') return 0;
    return Number(window.localStorage.getItem(EXPIRES_AT_KEY) || 0);
}

export function clearSession() {
    if (typeof window === 'undefined') return;

    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
    window.localStorage.removeItem(EXPIRES_AT_KEY);
}
