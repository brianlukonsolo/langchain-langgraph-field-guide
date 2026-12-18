// Publish prebuilt assets while leaving the source checkout and index intact.
// Configure GitHub Pages once to publish gh-pages from its / (root) directory.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, unlinkSync, rmdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const base = '/langchain-langgraph-field-guide/';
function run(command, args, options = {}) {
  const result = spawnSync(command, args, { cwd: root, encoding: 'utf8', ...options });
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || result.error?.message || `${command} failed`);
  }
  return (result.stdout || '').trim();
}

run(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'build', '--base', base], { stdio: 'inherit' });
writeFileSync(join(dist, '.nojekyll'), '');
const gitDir = run('git', ['rev-parse', '--absolute-git-dir']);
const sourceCommit = run('git', ['rev-parse', '--short', 'HEAD']);
const remote = run('git', ['ls-remote', '--heads', 'origin', 'gh-pages']);
let parent;
if (remote) {
  run('git', ['fetch', 'origin', 'gh-pages']);
  parent = run('git', ['rev-parse', 'FETCH_HEAD']);
}

const temp = mkdtempSync(join(tmpdir(), 'field-guide-pages-'));
const indexPath = join(temp, 'index');
const env = { ...process.env, GIT_INDEX_FILE: indexPath };
try {
  run('git', ['read-tree', '--empty'], { env });
  run('git', [`--git-dir=${gitDir}`, `--work-tree=${dist}`, 'add', '--all', '--', '.'], { cwd: dist, env });
  const tree = run('git', ['write-tree'], { env });
  const args = ['commit-tree', tree, '-m', `Publish course from ${sourceCommit}`];
  if (parent) args.push('-p', parent);
  const commit = run('git', args);
  // A concurrent deployment causes a normal non-fast-forward rejection.
  run('git', ['push', 'origin', `${commit}:refs/heads/gh-pages`], { stdio: 'inherit' });
  console.log(`Published ${commit.slice(0, 7)} to gh-pages. GitHub must finish its Pages deployment before the site is live.`);
} finally {
  for (const file of [indexPath, `${indexPath}.lock`]) if (existsSync(file)) unlinkSync(file);
  rmdirSync(temp);
}
