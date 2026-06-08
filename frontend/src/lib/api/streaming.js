function parseSseEvent(eventText) {
    const lines = eventText.split(/\r?\n/);
    const eventType = lines
        .find((line) => line.startsWith('event:'))
        ?.slice(6)
        .trim() || 'message';
    const dataText = lines
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).trimStart())
        .join('\n');

    return { dataText, eventType };
}

function readSseToken(eventText) {
    const { dataText, eventType } = parseSseEvent(eventText);

    if (!dataText || eventType === 'done') return '';

    if (eventType === 'error') {
        try {
            return JSON.parse(dataText).message || '';
        } catch {
            return dataText;
        }
    }

    try {
        const data = JSON.parse(dataText);
        return data.token || data.response || '';
    } catch {
        return dataText;
    }
}

export async function readStreamingResponse(response, { onToken }) {
    const contentType = response.headers.get('content-type') || '';
    const isSse = contentType.includes('text/event-stream');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let eventBuffer = '';

    const handleChunk = (chunk) => {
        if (!isSse) {
            onToken(chunk);
            return;
        }

        eventBuffer += chunk;
        const events = eventBuffer.split(/\r?\n\r?\n/);
        eventBuffer = events.pop() || '';

        events.forEach((eventText) => {
            const token = readSseToken(eventText);
            if (token) onToken(token);
        });
    };

    while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        handleChunk(decoder.decode(value, { stream: true }));
    }

    const trailingChunk = decoder.decode();
    if (trailingChunk) {
        handleChunk(trailingChunk);
    }

    if (eventBuffer.trim()) {
        const token = readSseToken(eventBuffer);
        if (token) onToken(token);
    }
}
