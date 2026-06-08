import { API_BASE_URL, API_ROUTES } from '@/lib/config';
import { readStreamingResponse } from '@/lib/api/streaming';

function buildApiUrl(path) {
    return `${API_BASE_URL}${path}`;
}

function getResponseText(data) {
    if (typeof data?.response === 'string') return data.response;
    if (typeof data?.response?.response === 'string') return data.response.response;
    return 'No response received.';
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

export async function streamChat(query, { history = [], onToken }) {
    const response = await fetch(buildApiUrl(API_ROUTES.chat), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, history }),
    });

    if (!response.ok) {
        throw new Error(await parseError(response));
    }

    const contentType = response.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
        onToken(getResponseText(await response.json()));
        return;
    }

    if (!response.body) {
        onToken(await response.text() || 'No response received.');
        return;
    }

    await readStreamingResponse(response, { onToken });
}

export function scrapeProfessor(url) {
    return requestJson(API_ROUTES.scrape, {
        method: 'POST',
        body: JSON.stringify({ url }),
    });
}

export function getTokenStatus() {
    return requestJson(API_ROUTES.tokenStatus);
}
