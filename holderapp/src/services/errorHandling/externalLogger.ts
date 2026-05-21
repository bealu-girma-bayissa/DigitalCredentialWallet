import { getApiConfig } from '../api/config';

const EXTERNAL_LOG_URL = getApiConfig().errorLogUrl;

export interface SanitizedLogPayload {
  source: 'error-context' | 'background-sync';
  context?: string;
  payload: Record<string, unknown>;
}

export async function sendSanitizedLog(entry: SanitizedLogPayload): Promise<void> {
  if (!EXTERNAL_LOG_URL) {
    return;
  }

  try {
    await fetch(EXTERNAL_LOG_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...entry,
        timestamp: new Date().toISOString(),
      }),
    });
  } catch {
    // Never throw from logging transport.
  }
}
