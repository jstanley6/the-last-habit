import { validateProgress } from './habitEngine.ts';
import type { Progress } from './habitEngine.ts';
import { decodeProgress, encodeProgress } from './progressJournal.ts';

const FORMAT = 'the-last-habit-backup';
const MAX_BACKUP_CHARS = 2_000_000;

export type PortableBackup = {
  format: typeof FORMAT;
  version: 1;
  exportedAt: string;
  record: string;
};

/** Produces a portable, integrity-checked file without credentials or device identifiers. */
export function exportBackup(state: Progress, now: Date = new Date()): string {
  if (!Number.isFinite(now.getTime())) throw new Error('Invalid export date');
  const record = encodeProgress(validateProgress(state));
  return JSON.stringify({
    format: FORMAT,
    version: 1,
    exportedAt: now.toISOString(),
    record,
  } satisfies PortableBackup);
}

/** Validates an imported file; never writes or merges progress automatically. */
export function inspectBackup(raw: string): { progress: Progress; exportedAt: string } {
  if (typeof raw !== 'string' || raw.length > MAX_BACKUP_CHARS) {
    throw new Error('Backup is missing or too large');
  }
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { throw new Error('Backup is not valid JSON'); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Invalid backup envelope');
  }
  const value = parsed as Record<string, unknown>;
  if (value.format !== FORMAT || value.version !== 1 || typeof value.record !== 'string') {
    throw new Error('Unsupported backup format');
  }
  if (typeof value.exportedAt !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}T/.test(value.exportedAt) ||
      !Number.isFinite(Date.parse(value.exportedAt))) {
    throw new Error('Invalid backup timestamp');
  }
  return { progress: decodeProgress(value.record), exportedAt: value.exportedAt };
}
