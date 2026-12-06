import { roles, scenarios, canAccess } from './policy.mjs';

const $ = id => document.getElementById(id);
let role = 'employee';
let scenario = 'escalate-role';
let mutant = false;

for (const item of roles) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = item.label;
  button.className = 'role-button';
  button.dataset.role = item.id;
  button.addEventListener('click', () => { role = item.id; paint(); });
  $('roles').append(button);
}
for (const item of scenarios) {
  const option = document.createElement('option');
  option.value = item.id;
  option.textContent = item.label;
  $('scenario').append(option);
}
$('scenario').value = scenario;
$('scenario').addEventListener('change', event => { scenario = event.target.value; paint(); });
$('mutant').addEventListener('change', event => { mutant = event.target.checked; paint(); });

function paint() {
  const current = scenarios.find(item => item.id === scenario);
  const allowed = canAccess(role, scenario, mutant);
  const decision = $('decision');
  decision.textContent = allowed ? 'ALLOW' : 'DENY';
  decision.className = 'decision ' + (allowed ? 'allow' : 'deny');
  $('claimRef').textContent = current.claim;
  $('actor').textContent = role;
  $('resource').textContent = current.path;
  $('mode').textContent = mutant ? 'MUTATED REFERENCE MODEL' : 'REFERENCE MODEL';
  $('decisionText').textContent = mutant && scenario === 'escalate-role'
    ? 'Injected fault: the unsafe policy allows self-assigned admin privileges. This illustrates what an emulator assertion should catch.'
    : allowed
    ? 'Expected ALLOW under the illustrative policy. Actual Firestore behavior has not been verified here.'
    : 'Expected DENY under the illustrative policy. Actual Firestore behavior has not been verified here.';
  for (const button of document.querySelectorAll('.role-button')) {
    button.setAttribute('aria-pressed', String(button.dataset.role === role));
  }
  $('scenario').value = scenario;
  const cells = document.querySelectorAll('td button[data-role]');
  for (const cell of cells) {
    const yes = canAccess(cell.dataset.role, cell.dataset.scenario, mutant);
    cell.className = yes ? 'yes' : 'no';
    cell.textContent = yes ? '✓' : '×';
    cell.setAttribute('aria-label', cell.dataset.role + ': ' + (yes ? 'expected allow' : 'expected deny') + ' for ' + cell.dataset.scenario);
  }
}

for (const item of scenarios) {
  const tr = document.createElement('tr');
  const label = document.createElement('td');
  const title = document.createElement('b');
  title.textContent = item.label;
  const id = document.createElement('small');
  id.textContent = item.claim;
  label.append(title, id);
  tr.append(label);
  for (const candidate of roles) {
    const td = document.createElement('td');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.role = candidate.id;
    btn.dataset.scenario = item.id;
    btn.addEventListener('click', () => {
      role = candidate.id;
      scenario = item.id;
      paint();
      $('sandbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    td.append(btn);
    tr.append(td);
  }
  $('matrixBody').append(tr);
}
paint();
