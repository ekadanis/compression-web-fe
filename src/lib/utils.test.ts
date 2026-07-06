import { describe, it, expect } from 'vitest';
import { formatBytes, formatDuration, formatDate, fileTypeIcon, cn } from './utils';

describe('formatBytes', () => {
  it('returns "0 B" for falsy or zero values', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(null)).toBe('0 B');
    expect(formatBytes(undefined)).toBe('0 B');
  });

  it('formats bytes below 1 KB', () => {
    expect(formatBytes(512)).toBe('512 B');
  });

  it('formats kilobytes, megabytes and gigabytes', () => {
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1024 * 1024)).toBe('1 MB');
    expect(formatBytes(1024 * 1024 * 1024)).toBe('1 GB');
  });

  it('rounds to the requested number of decimals', () => {
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(1536, 0)).toBe('2 KB');
    expect(formatBytes(1234567, 2)).toBe('1.18 MB');
  });
});

describe('formatDuration', () => {
  it('returns em dash for falsy values', () => {
    expect(formatDuration(null)).toBe('—');
    expect(formatDuration(undefined)).toBe('—');
    expect(formatDuration(0)).toBe('—');
  });

  it('formats durations under an hour as m:ss', () => {
    expect(formatDuration(5)).toBe('0:05');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(600)).toBe('10:00');
  });

  it('formats durations of an hour or more as h:mm:ss', () => {
    expect(formatDuration(3661)).toBe('1:01:01');
    expect(formatDuration(3600)).toBe('1:00:00');
  });

  it('floors fractional seconds', () => {
    expect(formatDuration(65.9)).toBe('1:05');
  });
});

describe('formatDate', () => {
  it('formats an ISO date string with the id-ID locale', () => {
    const result = formatDate('2024-01-15T13:45:00Z');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    // The year should always appear regardless of the runtime timezone.
    expect(result).toContain('2024');
  });
});

describe('fileTypeIcon', () => {
  it('returns a musical note for audio', () => {
    expect(fileTypeIcon('audio')).toBe('🎵');
  });

  it('returns a clapperboard for anything else', () => {
    expect(fileTypeIcon('video')).toBe('🎬');
    expect(fileTypeIcon('unknown')).toBe('🎬');
  });
});

describe('cn', () => {
  it('joins truthy class names with a space', () => {
    expect(cn('a', 'b', 'c')).toBe('a b c');
  });

  it('filters out falsy values', () => {
    expect(cn('a', false, undefined, null, 'b')).toBe('a b');
  });

  it('returns an empty string when no classes are truthy', () => {
    expect(cn(false, null, undefined)).toBe('');
  });
});
