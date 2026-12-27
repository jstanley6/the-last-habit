import assert from 'node:assert/strict';
import test from 'node:test';
import { exportBackup, inspectBackup } from '../src/domain/portableBackup.ts';
import { emptyProgress, setHabit } from '../src/domain/habitEngine.ts';

test('portable backup round-trips validated progress', () => {
  const progress = setHabit(emptyProgress(), '2026-12-26', 'water', true);
  const raw = exportBackup(progress, new Date('2026-12-26T20:00:00Z'));
  assert.deepEqual(inspectBackup(raw), { progress, exportedAt: '2026-12-26T20:00:00.000Z' });
  assert.equal(raw.includes('password'), false);
});

test('backup rejects tampered records without changing source state', () => {
  const progress = setHabit(emptyProgress(), '2026-12-26', 'sleep', true);
  const envelope = JSON.parse(exportBackup(progress));
  envelope.record = envelope.record.replace('sleep', 'water');
  assert.throws(() => inspectBackup(JSON.stringify(envelope)), /integrity|Invalid/);
  assert.deepEqual(progress.days['2026-12-26'], ['sleep']);
});

test('backup rejects unsupported formats, malformed input and oversized payloads', () => {
  assert.throws(() => inspectBackup('not json'));
  assert.throws(() => inspectBackup(JSON.stringify({format:'other',version:1,record:'x'})));
  assert.throws(() => inspectBackup('x'.repeat(2_000_001)));
  assert.throws(() => exportBackup(emptyProgress(), new Date('invalid')));
});

test('backup never silently imports into a live journal', () => {
  const progress = setHabit(emptyProgress(), '2026-12-26', 'journal', true);
  const inspected = inspectBackup(exportBackup(progress));
  inspected.progress.days['2026-12-26'].push('water');
  assert.deepEqual(progress.days['2026-12-26'], ['journal']);
});
