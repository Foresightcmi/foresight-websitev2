import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');

const anthemPath = path.join(ROOT, 'public', 'audio', 'foresight-anthem.mp3');
const widgetWrapperPath = path.join(ROOT, 'app', 'components', 'WidgetWrapper.js');
const playerPath = path.join(ROOT, 'app', 'components', 'BackgroundAudioPlayer.js');
const layoutPath = path.join(ROOT, 'app', 'layout.js');

test('foresight-anthem.mp3 asset exists and is non-empty', () => {
  assert.equal(fs.existsSync(anthemPath), true, 'Missing public/audio/foresight-anthem.mp3');
  const stats = fs.statSync(anthemPath);
  assert.ok(stats.size > 100_000, `Expected anthem MP3 > 100KB, got ${stats.size} bytes`);
});

test('WidgetWrapper dynamically mounts BackgroundAudioPlayer with ssr: false and excludes admin/dashboard/concierge', () => {
  const code = fs.readFileSync(widgetWrapperPath, 'utf8');
  assert.match(code, /dynamic\(\s*\(\)\s*=>\s*import\(['"]\.\/BackgroundAudioPlayer['"]\)\s*,\s*\{\s*ssr:\s*false\s*\}\s*\)/);
  assert.match(code, /['"]\/dashboard['"]/);
  assert.match(code, /['"]\/admin['"]/);
  assert.match(code, /['"]\/concierge['"]/);
  assert.match(code, /<BackgroundAudioPlayer\s*\/>/);
});

test('layout.js does not directly reference BackgroundAudioPlayer (performance-guard Check 7)', () => {
  const code = fs.readFileSync(layoutPath, 'utf8');
  assert.equal(/BackgroundAudioPlayer/i.test(code), false);
});

test('BackgroundAudioPlayer uses zero cold-load MP3 fetch, silent WAV autoplay probe, and first-gesture activation', () => {
  const code = fs.readFileSync(playerPath, 'utf8');
  const audioTagMatch = code.match(/<audio[\s\S]*?\/>/);
  assert.ok(audioTagMatch, 'Missing <audio ... /> element');
  assert.match(audioTagMatch[0], /preload=["']none["']/);
  assert.equal(/\bsrc=/.test(audioTagMatch[0]), false, 'Static src= on <audio> would trigger cold-load MP3 fetch');
  assert.match(code, /SILENT_WAV_DATA_URI/);
  assert.match(code, /data:audio\/wav;base64,/);
  assert.match(code, /const ANTHEM_SRC = ['"]\/audio\/foresight-anthem\.mp3['"]/);
  assert.equal(/new AudioContext/i.test(code), false, 'AudioContext before gesture logs console warnings');
  assert.match(code, /\.foresight-bg-music-pill, video, audio, \[data-vsl-trigger\]/);
  assert.match(code, /foresight_bg_audio_paused/);
  assert.match(code, /foresight_bg_audio_dismissed/);
});

test('BackgroundAudioPlayer enforces semantic aside landmark, WCAG Label in Name, focus-visible, and reduced-motion', () => {
  const code = fs.readFileSync(playerPath, 'utf8');
  assert.match(code, /<aside[\s\S]*aria-label=["']Foresight Anthem Audio Player["']/);
  assert.equal(/aria-pressed=/.test(code), false, 'Omit aria-pressed when visible label flips Play/Pause');
  assert.match(code, /Pause Anthem — Foresight Theme Song/);
  assert.match(code, /Play Anthem — Foresight Theme Song/);
  assert.match(code, /:focus-visible\s*\{[\s\S]*outline:\s*3px solid #d4af37;/);
  assert.match(code, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.equal(/console\.(warn|error)\(/.test(code), false, 'Avoid console warnings on autoplay rejections');
});
