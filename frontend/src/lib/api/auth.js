import { API_BASE_URL, API_ROUTES } from '@/lib/config';
import { clearSession, getAccessToken, getRefreshToken, saveSession } from '@/lib/auth/session';

function buildApiUrl(path) {
    return `${API_BASE_URL}${path}`;
}

async function parseError(response) {
    const contentType = response.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
        const data = await response.json();
        return data.detail || data.message || response.statusText;
    }

    return await response.text() || response.statusText;
}

async function requestJson(path, options = {}) {
    const response = await fetch(buildApiUrl(path), {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    if (!response.ok) {
        throw new Error(await parseError(response));
    }

    return response.json();
}

export async function registerUser({ name, email, password }) {
    const session = await requestJson(API_ROUTES.authRegister, {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
    });
    saveSession(session);
    return session;
}

export async function loginUser({ email, password }) {
    const session = await requestJson(API_ROUTES.authLogin, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
    saveSession(session);
    return session;
}

export async function refreshSession() {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return null;

    const session = await requestJson(API_ROUTES.authRefresh, {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken }),
    });
    saveSession(session);
    return session;
}

export function getCurrentUser() {
    const accessToken = getAccessToken();
    if (!accessToken) return null;

    return requestJson(API_ROUTES.authMe, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });
}

export async function logoutUser() {
    const refreshToken = getRefreshToken();

    try {
        if (refreshToken) {
            await requestJson(API_ROUTES.authLogout, {
                method: 'POST',
                body: JSON.stringify({ refresh_token: refreshToken }),
            });
        }
    } finally {
        clearSession();
    }
}
