#!/usr/bin/env node
// Repo guardrails run by CI (.github/workflows/ci.yml) and locally with `npm run check:repo`.
// 1. No env files except .env.example are tracked, and no tracked text file contains a credential.
// 2. Every catalog imageUrl points at a file that exists under public/.
// Values are never printed; only the file and the rule that matched.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
const errors = [];

// --- 1. secrets ---
for (const f of tracked) {
  const base = path.basename(f);
  if (/^\.env(\..+)?$/.test(base) && base !== '.env.example') errors.push(`${f}: env files must not be committed (only .env.example)`);
}
const patterns = [
  ['Google/Firebase API key', /AIza[0-9A-Za-z_-]{35}/],
  ['private key block', /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['GitHub token', /gh[pousr]_[0-9A-Za-z]{36}/],
  ['OpenAI-style secret key', /\bsk-[A-Za-z0-9_-]{32,}/],
];
const textExt = /\.(m?[jt]sx?|cjs|json|md|html|css|ya?ml|txt|rules|example|svg)$|(^|\/)\.env\.example$/;
for (const f of tracked) {
  if (!textExt.test(f) || f === 'package-lock.json') continue;
  let text;
  try { text = fs.readFileSync(path.join(root, f), 'utf8'); } catch { continue; }
  for (const [label, re] of patterns) if (re.test(text)) errors.push(`${f}: looks like it contains a ${label}; keep secrets in .env.local or repository secrets`);
}

// --- 2. catalog images ---
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/data/selangor-hikes.json'), 'utf8'));
const ids = new Set();
for (const h of catalog) {
  if (ids.has(h.id)) errors.push(`src/data/selangor-hikes.json: duplicate id "${h.id}"`);
  ids.add(h.id);
  if (h.imageUrl && !fs.existsSync(path.join(root, 'public', h.imageUrl))) {
    errors.push(`src/data/selangor-hikes.json: "${h.id}" imageUrl ${h.imageUrl} has no file at public${h.imageUrl}`);
  }
}

if (errors.length) {
  console.error('check-repo failed:\n' + errors.map(e => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log(`check-repo ok: ${tracked.length} tracked files, ${catalog.length} catalog entries`);
