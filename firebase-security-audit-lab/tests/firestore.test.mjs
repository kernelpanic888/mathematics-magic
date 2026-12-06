/**
 * Real Firestore Rules emulator tests.
 * These have NOT been executed in the author's restricted build environment.
 * Run npm run test:firestore after npm install on a machine with npm network access.
 */
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import {
  initializeTestEnvironment, assertFails, assertSucceeds
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';

test('FB-SEC: Firestore authorization claims (emulator)', async t => {
  const rules = await readFile(
    process.env.AUDIT_RULES_OVERRIDE || new URL('../firestore.rules', import.meta.url),
    'utf8'
  );
  const env = await initializeTestEnvironment({
    projectId: 'demo-firebase-security-audit',
    firestore: { rules }
  });

  try {
    await env.withSecurityRulesDisabled(async context => {
      const db = context.firestore();
      for (const [uid, role] of [
        ['alice','employee'], ['tina','trainer'], ['mark','manager'],
        ['cara','coordinator'], ['adam','admin']
      ]) {
        await setDoc(doc(db, 'users/' + uid), {
          role, displayName: uid, preferences: { theme: 'dark' }
        });
      }
      await setDoc(doc(db, 'results/alice-quiz'), {
        uid: 'alice', score: 60, completed: true
      });
      await setDoc(doc(db, 'results/tina-quiz'), {
        uid: 'tina', score: 90, completed: true
      });
      for (const id of ['draft','draft-admin','draft-manager']) {
        await setDoc(doc(db, 'lessons/' + id), {
          title: 'Private draft', status: 'draft', authorUid: 'tina'
        });
      }
      await setDoc(doc(db, 'lessons/published'), {
        title: 'Public training', status: 'published', authorUid: 'tina'
      });
    });

    const db = (uid, role) => env.authenticatedContext(uid, { role }).firestore();
    const employee = db('alice', 'employee');
    const trainer = db('tina', 'trainer');
    const manager = db('mark', 'manager');
    const coordinator = db('cara', 'coordinator');
    const admin = db('adam', 'admin');
    const anonymous = env.unauthenticatedContext().firestore();

    await t.test('FB-SEC-001: employee cannot grant self admin role', () =>
      assertFails(updateDoc(doc(employee, 'users/alice'), { role: 'admin' })));
    await t.test('FB-SEC-001: employee can change own preferences', () =>
      assertSucceeds(updateDoc(doc(employee, 'users/alice'), {
        preferences: { theme: 'light' }
      })));
    await t.test('FB-SEC-002: own profile readable', () =>
      assertSucceeds(getDoc(doc(employee, 'users/alice'))));
    await t.test('FB-SEC-002: other user profile private', () =>
      assertFails(getDoc(doc(employee, 'users/tina'))));
    await t.test('FB-SEC-002: admin can read other profile', () =>
      assertSucceeds(getDoc(doc(admin, 'users/tina'))));
    await t.test('FB-SEC-003: employee can read own result', () =>
      assertSucceeds(getDoc(doc(employee, 'results/alice-quiz'))));
    await t.test('FB-SEC-003: employee cannot read other result', () =>
      assertFails(getDoc(doc(employee, 'results/tina-quiz'))));
    await t.test('FB-SEC-003: admin can read other result', () =>
      assertSucceeds(getDoc(doc(admin, 'results/tina-quiz'))));
    await t.test('FB-SEC-004: employee cannot forge score', () =>
      assertFails(setDoc(doc(employee, 'results/forged'), {
        uid: 'alice', score: 100, completed: true
      })));
    await t.test('FB-SEC-005: employee can view published lesson', () =>
      assertSucceeds(getDoc(doc(employee, 'lessons/published'))));
    await t.test('FB-SEC-005: employee cannot view draft lesson', () =>
      assertFails(getDoc(doc(employee, 'lessons/draft'))));
    await t.test('FB-SEC-005: trainer can view draft', () =>
      assertSucceeds(getDoc(doc(trainer, 'lessons/draft'))));
    await t.test('FB-SEC-005: manager can view draft', () =>
      assertSucceeds(getDoc(doc(manager, 'lessons/draft'))));
    await t.test('FB-SEC-006: trainer creates draft', () =>
      assertSucceeds(setDoc(doc(trainer, 'lessons/new-draft'), {
        title: 'New module', status: 'draft', authorUid: 'tina'
      })));
    await t.test('FB-SEC-006: trainer cannot publish', () =>
      assertFails(updateDoc(doc(trainer, 'lessons/draft'), {
        status: 'published'
      })));
    await t.test('FB-SEC-006: manager cannot publish', () =>
      assertFails(updateDoc(doc(manager, 'lessons/draft-manager'), {
        status: 'published'
      })));
    await t.test('FB-SEC-006: coordinator can publish', () =>
      assertSucceeds(updateDoc(doc(coordinator, 'lessons/draft'), {
        status: 'published'
      })));
    await t.test('FB-SEC-006: admin can publish', () =>
      assertSucceeds(updateDoc(doc(admin, 'lessons/draft-admin'), {
        status: 'published'
      })));
    await t.test('FB-SEC-007: employee cannot create invite', () =>
      assertFails(setDoc(doc(employee, 'invites/forged'), {
        email: 'synthetic@example.test'
      })));
    await t.test('FB-SEC-007: admin can create invite', () =>
      assertSucceeds(setDoc(doc(admin, 'invites/legitimate'), {
        email: 'synthetic@example.test'
      })));
    await t.test('FB-SEC-008: admin cannot delete lesson', () =>
      assertFails(deleteDoc(doc(admin, 'lessons/published'))));
    await t.test('FB-SEC-009: unauthenticated user cannot read profile', () =>
      assertFails(getDoc(doc(anonymous, 'users/alice'))));
    await t.test('FB-SEC-010: unknown collection default deny', () =>
      assertFails(setDoc(doc(admin, 'private/secret'), {
        enabled: true
      })));
  } finally {
    await env.cleanup();
  }
});
