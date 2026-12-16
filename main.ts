// Boost X entry runner: validates POSTS.json, then copies it to the output directory.
// The entry itself is the four quote posts listed in POSTS.json; this program only
// hands that list to the grader and fails loudly if the list is malformed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const statusPattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function loadPosts(): string[] {
  const raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');
  const parsed: unknown = JSON.parse(raw);
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error('POSTS.json must list between 1 and 4 post addresses');
  }
  for (const post of posts) {
    if (typeof post !== 'string' || !statusPattern.test(post)) {
      throw new Error(`not an X post address: ${String(post)}`);
    }
  }
  if (new Set(posts).size !== posts.length) {
    throw new Error('POSTS.json lists the same post twice');
  }
  return posts as string[];
}

try {
  const posts = loadPosts();
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, 'POSTS.json'), JSON.stringify({ posts }, null, 2) + '\n');
  console.log(`boost-x: handed in ${posts.length} post(s)`);
} catch (err) {
  console.error(`boost-x entry failed: ${(err as Error).message}`);
  process.exit(1);
}
