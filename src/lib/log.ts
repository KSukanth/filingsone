import 'server-only';

/**
 * Structured server log. Never pass personal data (names, phone numbers, emails, requirement text)
 * or secrets: log lead ids, statuses and error codes only.
 */
export function logEvent(level: 'info' | 'warn' | 'error', event: string, data: Record<string, unknown> = {}) {
  const line = JSON.stringify({ level, event, time: new Date().toISOString(), ...data });
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.info(line);
}
