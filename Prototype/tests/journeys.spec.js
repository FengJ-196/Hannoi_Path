const { test, expect } = require('@playwright/test');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const home = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const cinema = 'Rạp Chiếu phim Quốc gia';
const gate = 'Cổng Trần Đại Nghĩa';

test.beforeEach(async ({ page }) => {
  await page.goto(home);
  await expect(page.locator('#title')).toContainText('D9');
});

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map(error => error.message)).toEqual([]);
});

test('The external theme control overrides the system setting across screens', async ({ page }) => {
  const toolbar = page.getByRole('region', { name: 'Demo controls' });
  const dark = toolbar.getByRole('radio', { name: 'Dark' });
  const light = toolbar.getByRole('radio', { name: 'Light' });
  const phone = page.locator('.phone');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(dark).toBeChecked();
  await expect(phone).toHaveCSS('background-color', 'rgb(16, 31, 61)');
  await page.locator('#destination-query').fill('D8');
  await light.check();
  await expect(page.locator('#destination-query')).toHaveValue('D8');
  await page.locator('#search').click();
  await expect(page.locator('#result')).toBeVisible();
  await expect(light).toBeChecked();
  await expect(phone).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await dark.check();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.reload();
  await expect(dark).toBeChecked();
  await expect(phone).toHaveCSS('background-color', 'rgb(16, 31, 61)');
});

test('Demo destinations fill the search field without submitting', async ({ page }) => {
  const panel = page.getByRole('complementary', { name: 'Demo destinations' });
  await page.locator('#speak').click();
  for (const name of ['Rạp chiếu phim', 'D8']) {
    await panel.getByRole('button', { name, exact: true }).click();
    await expect(page.locator('#speak-label')).toHaveText('Voice search');
    await expect(page.locator('#destination-query')).toHaveValue(name);
    await expect(page.locator('#search')).toBeFocused();
  }
  await page.locator('#search').click();
  await expect(page.locator('.destination-option')).toContainText('D8');
});

test('Unknown destinations stay on Search and preserve the query on dismissal', async ({ page }) => {
  const field = page.locator('#destination-query');
  const sheet = page.getByRole('alertdialog', { name: 'No destination found' });
  const edit = page.getByRole('button', { name: 'Edit search' });
  const url = page.url();
  await expect(page.locator('option[value="noMatch"]')).toHaveCount(0);
  for (const method of ['button', 'escape', 'back']) {
    const query = 'Unknown destination ' + method;
    await field.fill(query);
    if (method === 'escape') await field.press('Enter');
    else await page.locator('#search').click();
    await expect(sheet).toBeVisible();
    await expect(page).toHaveURL(url);
    await expect(page.locator('#no-match-title')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(edit).toBeFocused();
    if (method === 'button') await edit.click();
    if (method === 'escape') await page.keyboard.press('Escape');
    if (method === 'back') await page.goBack();
    await expect(sheet).toBeHidden();
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(query);
  }
  await field.fill('D8');
  await field.press('Enter');
  await expect(page.locator('.destination-option')).toContainText('D8');
});

async function search(page, query, destination, service) {
  await page.locator('#destination-query').fill(query);
  await page.locator('#search').click();
  const result = page.locator('.destination-option').filter({ hasText: destination });
  await expect(result.locator('.destination-distance')).toContainText(/\d/);
  await result.click();
  await page.locator('[data-service="' + service + '"]').click();
}

// Use the same movement controls as the presenter. No jumps via the screen picker.
async function advance(page, expectedCue) {
  await page.locator('#sim-approach').click();
  await expect(page.locator('#direction-label')).toHaveText('Approaching');
  await page.locator('#sim-advance').click();
  await expect(page.locator('#walk-now')).toContainText(expectedCue);
}

async function restart(page) {
  await page.getByRole('button', { name: 'Search for another place' }).click();
  await expect(page.locator('#destination-query')).toHaveValue('');
}

test('@walk D9 to D8 with an obstacle report and lakeside detour', async ({ page }) => {
  await test.step('Choose D8, repeat guidance and pause without moving', async () => {
    await search(page, 'D8', 'D8', 'Walk');
    await expect(page.locator('#walk-target')).toContainText('D8');
    await expect(page.locator('.navigation-card')).toHaveText('Go straight · 35 m', { useInnerText: true });
    await expect(page.locator('#title')).toHaveAccessibleDescription(/From D9 parking.*Next: At the lakeside walkway/);
    await page.locator('#repeat-direction').click();
    await page.locator('#pause-toggle').click();
    await expect(page.locator('#direction-label')).toHaveText('Guidance paused');
    await expect(page.locator('#sim-advance')).toBeDisabled();
    await page.locator('#pause-toggle').click();
    await expect(page.locator('#walk-now')).toContainText('D9');
  });

  await test.step('Record an obstacle at Hồ Tiền and review the transcript and location', async () => {
    await advance(page, 'eastern lakeside path');
    await advance(page, 'bottom edge');
    await page.locator('[data-action="report"]').click();
    const landmark = 'South edge of Hồ Tiền';
    await expect(page.locator('[data-text="reportPlace"]')).toHaveText(landmark);
    await expect(page.locator('.phone').getByRole('textbox')).toHaveCount(1);
    await expect(page.locator('.phone').getByRole('switch')).toHaveCount(0);
    await expect(page.locator('#submit')).toBeDisabled();
    await page.locator('#speak').click();
    await expect(page.locator('#speak-label')).toHaveText('Stop speaking');
    await expect(page.locator('#description')).toHaveValue('Construction materials block the sidewalk.');
    await expect(page.locator('#submit')).toBeEnabled();
    await page.locator('#description').fill('Construction materials block the entire sidewalk.');
  });

  await test.step('Submit the current obstacle and take the suggested detour', async () => {
    await page.locator('#submit').click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await expect(page.locator('#warning-title')).toHaveText('Report received');
    await expect(page.locator('#warning-text')).toContainText('South edge of Hồ Tiền');
    await expect(page.locator('#sim-advance')).toBeDisabled();
    await page.locator('#take-detour').click();
    await expect(page.locator('#blockage')).toBeHidden();
    await expect(page.locator('#walk-now')).toContainText('eastern lakeside path');
  });

  await test.step('Recognize the entrance and finish walking', async () => {
    await advance(page, 'north lakeside walkway');
    await advance(page, 'west lakeside path');
    await advance(page, 'D8, Main entrance');
    await page.getByRole('button', { name: 'Finish navigation' }).click();
    await expect(page.locator('#title')).toHaveText('Navigation complete');
    await expect(page.locator('#finish-place')).toHaveText('D8');
    await expect(page.locator('.ride-details')).toBeHidden();
    await restart(page);
  });
});

test('@walk Cancel clears a typed draft and preserves the original route and warning', async ({ page }) => {
  await search(page, 'D8', 'D8', 'Walk');
  await advance(page, 'eastern lakeside path');
  const cue = await page.locator('#walk-now').innerText();
  await page.locator('[data-action="report"]').click();
  await expect(page.locator('[data-text="reportPlace"]')).toHaveText('East shore of Hồ Tiền');
  await page.locator('#description').fill('Parked motorbikes on the sidewalk');
  await expect(page.locator('#submit')).toBeEnabled();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.locator('#walk-now')).toHaveText(cue);
  await page.locator('[data-action="report"]').click();
  await expect(page.locator('#description')).toHaveValue('');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.locator('#walk-now')).toHaveText(cue);
  await advance(page, 'bottom edge');
  await page.locator('#sim-advance').click();
  await expect(page.locator('#warning-title')).toHaveText('Sidewalk blocked ahead');
  await expect(page.locator('#sim-advance')).toBeDisabled();
  await page.locator('#take-detour').click();
  await expect(page.locator('#walk-now')).toContainText('eastern lakeside path');
});

test('@walk Submit a typed report without saving its text in trip history', async ({ page }) => {
  await search(page, 'D8', 'D8', 'Walk');
  await page.locator('[data-action="report"]').click();
  const draft = 'Boxes blocking the entrance';
  const landmark = page.locator('[data-text="reportPlace"]');
  await expect(landmark).toHaveText('Walkway beside D9');
  const reportedAt = await landmark.innerText();
  await page.locator('#description').fill('   ');
  await expect(page.locator('#submit')).toBeDisabled();
  await page.locator('#description').fill(draft);
  await expect.poll(() => page.evaluate(() => JSON.stringify(history.state))).not.toContain(draft);
  await page.locator('#submit').click();
  await expect(page.locator('#warning-title')).toHaveText('Report received');
  await expect(page.locator('#warning-text')).toContainText(reportedAt);
  expect(await page.evaluate(() => JSON.stringify(history.state))).not.toContain(draft);
});

test('@walk Direct cinema walk shows both maps and starts at D9', async ({ page }) => {
  await search(page, 'Rạp chiếu phim', cinema, 'Walk');
  await expect(page.locator('#walk-now')).toContainText('D9');
  await expect(page.locator('#route-preview')).toBeVisible();
  await expect(page.locator('.campus-map canvas')).toBeVisible();
  await expect(page.locator('.campus-map figcaption')).toContainText(cinema);
  const preview = page.locator('#route-preview');
  const start = await preview.screenshot();
  await page.locator('#sim-approach').click();
  expect(await preview.screenshot()).not.toEqual(start);
  await page.locator('#sim-advance').click();
  await expect(page.locator('#direction-label')).toContainText('Turn right');
});

test('@ride D9 to the National Cinema Center with pickup and driver verification', async ({ page }) => {
  await test.step('Select the cinema, motorbike taxi and Trần Đại Nghĩa gate', async () => {
    await search(page, 'rạp chiếu phim', cinema, 'Motorbike taxi');
    const gates = page.locator('[data-pickup-index]');
    await expect(gates).toHaveCount(4);
    await gates.filter({ hasText: gate }).click();
    await expect(page.locator('#sharing')).toHaveAttribute('aria-checked', 'false');
    await page.locator('#continue').click();
    await expect(page.locator('#cards')).toContainText(cinema);
    await expect(page.locator('#pickup-value')).toContainText(gate);
    await page.locator('#book').click();
    await page.locator('#sim-accept').click();
    await expect(page.locator('#title')).toHaveText('Ride booked');
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(page.locator('#place-card')).toContainText(gate);
    await expect(page.locator('#walk-m')).toHaveText('250');
    await expect(page.locator('#title')).toBeFocused();
    await page.reload();
    await expect(page.locator('#title')).toHaveText('Ride booked');
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await page.locator('[data-walk="pickup"]').click();
  });

  await test.step('Walk to the gate and wait for the driver separately', async () => {
    await expect(page.locator('#walk-target')).toContainText(gate);
    await advance(page, 'Tạ Quang Bửu');
    await advance(page, 'Trần Đại Nghĩa');
    await advance(page, 'sidewalk edge');
    await page.getByRole('button', { name: 'Confirm pickup arrival' }).click();
    await expect(page.locator('#title')).toHaveText('Waiting for driver');
    await expect(page.locator('#verify-driver')).toBeHidden();
    await page.locator('#simulate-arrival').click();
    await expect(page.locator('#title')).toHaveText('Driver has arrived');
    await expect(page.locator('.plate-badge')).toHaveText('29-B1 123.45');
  });

  await test.step('Find each other by phone, then verify both identities', async () => {
    await page.locator('#call-driver').click();
    await expect(page.locator('#connection')).toHaveText('Connected');
    await page.getByRole('radio', { name: 'Driver comes to the rider' }).check();
    await page.locator('#end-call').click();
    await expect(page.locator('#title')).toHaveText('Driver coming to you');
    await page.locator('#replay-driver').click();
    await expect(page.locator('.driver-name')).toContainText('Nguyen Van An');
    await page.locator('#verify-driver').click();
    await expect(page.locator('#title')).toHaveText('Waiting for driver confirmation');
    await expect(page.getByRole('button', { name: 'Start ride' })).toHaveCount(0);
    await page.locator('#driver-match').click();
    await expect(page.locator('#title')).toHaveText('Pickup confirmed');
    await page.getByRole('button', { name: 'Start ride' }).click();
  });

  await test.step('Reach the cinema and complete the ride', async () => {
    await expect(page.locator('#title')).toHaveText('On the way');
    await expect(page.locator('#finish-trip')).toBeHidden();
    await page.locator('#ride-halfway').click();
    await expect(page.locator('#ride-estimate')).toContainText('remaining');
    await page.locator('#ride-near').click();
    await expect(page.locator('#title')).toHaveText('Approaching destination');
    await page.locator('#reach-dropoff').click();
    await expect(page.locator('#title')).toHaveText('Drop-off reached');
    await page.locator('#finish-trip').click();
    await expect(page.locator('#title')).toHaveText('Ride complete');
    await expect(page.locator('#finish-place')).toHaveText(cinema);
    await expect(page.locator('#finish-landmark')).toContainText('87 Láng Hạ');
    await page.locator('.ride-details summary').click();
    await expect(page.locator('.ride-details')).toContainText('29-B1 123.45');
    await expect(page.locator('#actions button')).toHaveCount(1);
    await restart(page);
  });
});
