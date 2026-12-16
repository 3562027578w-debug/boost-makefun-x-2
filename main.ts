// Entry runner for the Boost X daily bounty, round of 2026-12-15.
// The scored entry is the set of quote posts named in POSTS.json.
// This program reads that list, sanity-checks every address, and
// writes the same list into the output folder for the grader.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const addressShape = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;

function readPostList(): string[] {
  const text = readFileSync(join(sourceDir, 'POSTS.json'), 'utf8');
  const data = JSON.parse(text) as { posts?: unknown };
  if (!Array.isArray(data.posts)) {
    throw new Error('POSTS.json needs a posts array');
  }
  const posts = data.posts as unknown[];
  if (posts.length === 0 || posts.length > 4) {
    throw new Error('the bounty takes between one and four posts');
  }
  const seen = new Set<string>();
  const authors = new Set<string>();
  for (const item of posts) {
    const match = typeof item === 'string' ? addressShape.exec(item) : null;
    if (!match) {
      throw new Error('bad post address: ' + String(item));
    }
    if (seen.has(item as string)) {
      throw new Error('duplicate post address: ' + item);
    }
    seen.add(item as string);
    authors.add(match[1].toLowerCase());
  }
  if (authors.size !== 1) {
    throw new Error('all posts must come from one X account');
  }
  return posts as string[];
}

const posts = readPostList();
mkdirSync(targetDir, { recursive: true });
writeFileSync(join(targetDir, 'POSTS.json'), JSON.stringify({ posts }, null, 2) + '\n');
console.log('boost-x round 2026-12-15: ' + posts.length + ' posts handed in');
