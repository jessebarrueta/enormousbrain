import { createHash } from 'node:crypto';

export const sha256 = value => createHash('sha256').update(value).digest('hex');

// A recording belongs to this exact source revision, not merely its version label.
export function getNarration({ slug, version, markdown, readAsset }) {
  const prefix = slug + '/' + version + '-narration';
  const raw = readAsset(prefix + '.json');
  if (!raw) return null;
  const meta = JSON.parse(raw.toString('utf8'));
  if (meta.sourceSha256 !== sha256(markdown)) return null; // stale: don't play an older draft
  if (!/^[a-f0-9]{64}$/.test(meta.audioSha256) ||
      !Number.isFinite(meta.durationSeconds) || meta.durationSeconds <= 0 ||
      typeof meta.voice !== 'string' || !meta.voice.trim()) {
    throw new Error('Invalid narration metadata for ' + prefix);
  }
  const file = prefix + '-' + meta.audioSha256.slice(0, 16) + '.mp3';
  const bytes = readAsset(file);
  if (!bytes || !bytes.length || sha256(bytes) !== meta.audioSha256) {
    throw new Error('Missing or corrupt narration: ' + file);
  }
  return { file, bytes, durationSeconds: meta.durationSeconds, voice: meta.voice };
}

export function durationLabel(seconds) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  return minutes < 60 ? minutes + ' min' : Math.floor(minutes / 60) + ' hr ' + minutes % 60 + ' min';
}
