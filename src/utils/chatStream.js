export async function readChatStream(response, { signal, onToken }) {
  if (!response.ok) throw new Error(`Server error (${response.status})`);
  if (!response.headers.get('content-type')?.includes('text/event-stream') || !response.body) {
    throw new Error('Expected a chat event stream');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let eventData = [];
  let completed = false;
  let fullText = '';
  let rejectAbort;
  const aborted = new Promise((resolve, reject) => { rejectAbort = reject; });
  const cancelReader = () => { Promise.resolve(reader.cancel()).catch(() => {}); };
  const onAbort = () => { cancelReader(); rejectAbort(new Error('Chat request cancelled')); };

  function dispatchEvent() {
    if (!eventData.length) return;
    const data = eventData.join('\n');
    eventData = [];
    if (data === '[DONE]') { completed = true; return; }
    let parsed;
    try { parsed = JSON.parse(data); }
    catch { throw new Error('Invalid chat event'); }
    if (!parsed || typeof parsed !== 'object') throw new Error('Invalid chat event');
    if (parsed.error) throw new Error(String(parsed.error));
    if (parsed.token !== undefined) {
      if (typeof parsed.token !== 'string') throw new Error('Invalid chat token');
      fullText += parsed.token;
      onToken(parsed.token);
    }
  }

  function consumeLine(line) {
    const normalized = line.endsWith('\r') ? line.slice(0, -1) : line;
    if (!normalized) dispatchEvent();
    else if (normalized.startsWith('data:')) eventData.push(normalized.slice(5).replace(/^ /, ''));
  }

  try {
    if (signal?.aborted) throw new Error('Chat request cancelled');
    signal?.addEventListener('abort', onAbort, { once: true });
    while (!completed) {
      const { done, value } = await Promise.race([reader.read(), aborted]);
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      let newline;
      while (!completed && (newline = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, newline);
        buffer = buffer.slice(newline + 1);
        consumeLine(line);
      }
      if (done && !completed) {
        if (buffer) consumeLine(buffer);
        dispatchEvent();
        if (!completed) throw new Error('Chat stream ended before completion. Please retry.');
      }
    }
    return fullText;
  } finally {
    signal?.removeEventListener('abort', onAbort);
    cancelReader();
    reader.releaseLock();
  }
}
