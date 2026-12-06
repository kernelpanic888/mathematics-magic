import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { canAccess, roles, scenarios } from '../policy.mjs';

const rows = [
  ['employee', 'own-profile', true],
  ['employee', 'other-profile', false],
  ['employee', 'update-preferences', true],
  ['employee', 'escalate-role', false],
  ['employee', 'own-result', true],
  ['employee', 'other-result', false],
  ['employee', 'forge-result', false],
  ['employee', 'published-lesson', true],
  ['employee', 'draft-lesson', false],
  ['trainer', 'draft-lesson', true],
  ['trainer', 'create-draft', true],
  ['trainer', 'publish-lesson', false],
  ['manager', 'draft-lesson', true],
  ['manager', 'publish-lesson', false],
  ['coordinator', 'publish-lesson', true],
  ['admin', 'publish-lesson', true],
  ['employee', 'create-invite', false],
  ['admin', 'create-invite', true],
  ['admin', 'other-result', true],
  ['admin', 'delete-lesson', false],
  ['unknown', 'own-profile', false]
];

test('FB-MODEL-001: reference model expectations', () => {
  for (const [role, scenario, expected] of rows) {
    assert.equal(canAccess(role, scenario), expected, role + ' / ' + scenario);
  }
  assert.equal(roles.length, 5);
  assert.equal(scenarios.length, 13);
});

test('FB-MODEL-002: mutation exposes privilege escalation in reference model', () => {
  assert.equal(canAccess('employee', 'escalate-role'), false);
  assert.equal(canAccess('employee', 'escalate-role', true), true);
});
