import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
const base = await readFile(new URL('../firestore.rules', import.meta.url), 'utf8');
const needle = "request.resource.data.diff(resource.data).affectedKeys()\n          .hasOnly(['displayName', 'preferences'])";
if (!base.includes(needle)) throw new Error('Mutation anchor not found; refusing to report detection');
const dir = await mkdtemp(join(tmpdir(), 'firebase-audit-mutation-'));
try {
  const mutated = join(dir, 'insecure.rules');
  await writeFile(mutated, base.replace(needle, 'true'));
  const check = (override) => spawnSync(process.execPath, ['--test', 'tests/firestore.test.mjs'], {
    cwd: new URL('..', import.meta.url).pathname,
    env: { ...process.env, ...(override ? { AUDIT_RULES_OVERRIDE: override } : {}) },
    encoding: 'utf8', timeout: 120000
  });
  const clean = check(null);
  if (clean.status !== 0) {
    process.stdout.write(clean.stdout || '');
    process.stderr.write(clean.stderr || '');
    throw new Error('Baseline tests did not pass; mutation detection not assessed');
  }
  const mutant = check(mutated);
  const output = (mutant.stdout || '') + (mutant.stderr || '');
  if (mutant.status !== 0 && /not ok.*FB-SEC-001: employee cannot grant self admin role/.test(output)) {
    process.stdout.write('DETECTED: intentionally weakened profile rule triggered FB-SEC-001.\n');
  } else {
    process.stdout.write(output);
    throw new Error('Mutation not specifically detected by FB-SEC-001');
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
