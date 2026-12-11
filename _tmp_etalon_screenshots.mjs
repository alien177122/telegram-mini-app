import {chromium} from '@playwright/test';
import {mkdir} from 'node:fs/promises';

const STORE =
  '/Users/stevengord/Library/Application Support/Cursor/AgentStores/cursor_agent_stores/bc-19b92860-334c-4728-acf2-a89502639228/files/media/etalon';
const BASE = 'http://127.0.0.1:5173';
const name = `etalon${Date.now()}`;
const password = 'squat123';

await mkdir(STORE, {recursive: true});

const register = await fetch(`${BASE}/api/auth/register`, {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({name, password}),
});
const session = await register.json();
if (!session?.token) {
  throw new Error(`register failed: ${register.status} ${JSON.stringify(session)}`);
}

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: {width: 412, height: 915},
  deviceScaleFactor: 2,
});

async function shot(file, locator) {
  const target = locator ?? page;
  await target.screenshot({path: `${STORE}/${file}`, animations: 'disabled'});
  console.log(file);
}

await page.goto(`${BASE}/?eruda=0`, {waitUntil: 'networkidle'});
await page.waitForSelector('.auth-screen, .calc-test__submit, .tab-bar');
if (await page.locator('.auth-screen').count()) {
  await shot('auth-cta.png', page.locator('.auth-card'));
}

await page.addInitScript(
  ({token, userName}) => {
    localStorage.setItem('gym_token', token);
    localStorage.setItem('gym_username', userName);
  },
  {token: session.token, userName: session.name ?? name},
);

await page.goto(`${BASE}/?tab=calculator&eruda=0`, {waitUntil: 'networkidle'});
await page.waitForSelector('.calc-test__submit', {timeout: 20_000});
await page.waitForTimeout(400);

await shot('calculator-buttons.png', page.locator('.calc-test-section'));
await shot('calculator-ghost-header.png', page.locator('.user-bar'));
await shot('calculator-tab-selected.png', page.locator('.tab-bar.ta-mode-nav'));

const weight = page.locator('#calc-weight');
const reps = page.locator('#calc-reps');
if (await weight.count()) {
  await weight.fill('80');
  await reps.fill('6');
  await page.getByRole('button', {name: 'Рассчитать'}).click();
  const chart = page.locator('.ta-period').first();
  try {
    await chart.waitFor({state: 'visible', timeout: 12_000});
    await shot('calculator-chart.png', chart);
  } catch {
    await shot('calculator-chart-missing.png');
  }
}

await shot('calculator-full.png');

for (const [tab, file] of [
  ['split', 'split-screen.png'],
  ['journal', 'journal-screen.png'],
  ['theory', 'theory-screen.png'],
  ['training', 'training-screen.png'],
]) {
  await page.goto(`${BASE}/?tab=${tab}&eruda=0`, {waitUntil: 'networkidle'});
  await page.waitForTimeout(500);
  await shot(file);
}

await browser.close();
console.log('done', STORE);
