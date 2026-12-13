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

test('The theme changes only the phone and persists across screens', async ({ page }) => {
  const toolbar = page.getByRole('region', { name: 'Demo controls' });
  const dark = toolbar.getByRole('radio', { name: 'Dark' });
  const light = toolbar.getByRole('radio', { name: 'Light' });
  const phone = page.locator('.phone');
  async function checkWorkspace() {
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(233, 238, 245)');
    await expect(toolbar).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.locator('.demo-events')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.locator('.campus-map')).toHaveCSS('color', 'rgb(11, 23, 54)');
    await expect(page.locator('.campus-map canvas')).toHaveCSS('filter', 'none');
  }
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(dark).toBeChecked();
  await expect(phone).toHaveCSS('background-color', 'rgb(16, 31, 61)');
  await expect(phone).toHaveCSS('color', 'rgb(255, 255, 255)');
  await checkWorkspace();
  await page.locator('#destination-query').fill('D8');
  await light.check();
  await expect(phone).toHaveCSS('color', 'rgb(11, 23, 54)');
  await checkWorkspace();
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
  await expect(page.locator('.campus-map canvas')).toHaveCSS('filter', 'none');
});

test('Preferences keep the previous theme, voice and vibration choices across the D8 shortcut', async ({page}) => {
  await page.addInitScript(() => {
    window.spoken = [];
    window.pulses = [];
    window.speechSynthesis.speak = utterance => window.spoken.push(utterance.text);
    navigator.vibrate = pattern => { if (pattern) window.pulses.push(pattern); return true; };
  });
  await page.reload();
  const phone = page.locator('.phone');
  const prefs = page.getByRole('button',{ name:'Preferences' });
  const panel = page.getByRole('dialog',{name:'Preferences'});
  await page.getByRole('radio', {name:'Dark'}).check();
  await prefs.click();
  await panel.getByRole('switch',{name:'High contrast'}).click();
  await expect(phone).toHaveCSS('background-color','rgb(0, 0, 0)');
  await expect(page.locator('.demo-mode')).toHaveCSS('background-color','rgb(255, 255, 255)');
  await panel.getByRole('switch',{name:'Automatic voice guidance'}).click();
  await panel.getByRole('switch',{name:'Vibration'}).click();
  await page.keyboard.press('Escape');
  await expect(prefs).toBeFocused();
  await expect(page.getByRole('radio',{name:'High contrast'})).toBeChecked();
  await page.getByRole('button',{name:/Recent destination, D8/}).click();
  await page.locator('#result').click();
  await page.locator('[data-service="Walk"]').click();
  await expect(page.locator('#walk-target')).toContainText('D8');
  await expect(phone).toHaveAttribute('data-theme','contrast');
  await page.locator('#sim-advance').click();
  expect(await page.evaluate(()=>window.spoken)).toEqual([]);
  await page.locator('#repeat-direction').click();
  expect(await page.evaluate(()=>window.spoken[0])).toContain('Turn left');
  await page.locator('#outside-report').click();
  expect(await page.evaluate(()=>window.pulses)).toEqual([]);
  await page.locator('#continue-original').click();
  await prefs.click();
  await expect(panel.getByRole('switch',{name:'Vibration'})).not.toBeChecked();
  await panel.getByRole('switch',{name:'High contrast'}).click();
  await panel.getByRole('switch',{name:'Automatic voice guidance'}).click();
  await panel.getByRole('switch',{name:'Vibration'}).click();
  await panel.getByRole('button',{name:'Done'}).click();
  await expect(phone).toHaveAttribute('data-theme','dark');
  await page.locator('#sim-advance').click();
  expect(await page.evaluate(()=>window.spoken.at(-1))).toContain('Turn right');
  await page.locator('#sim-advance').click();
  expect(await page.evaluate(()=>window.pulses)).toHaveLength(1);
});

test('TalkBack can open, change and leave Preferences without moving into the background', async ({page}) => {
  await page.getByRole('switch',{name:'TalkBack simulation'}).click();
  await page.locator('#title').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.demo-mode__readout')).toContainText('Preferences');
  await page.keyboard.press('Enter');
  await expect(page.locator('#preferences')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page.locator('.demo-mode__readout')).toContainText('High contrast. switch. on');
  for(let i=0;i<4;i++)await page.keyboard.press('ArrowRight');
  await expect(page.locator('.demo-mode__readout')).toContainText('Done');
  await page.keyboard.press('Enter');
  await expect(page.locator('#preferences-button')).toBeFocused();
});

test('Desktop keeps the phone aligned with or without a presenter panel', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 960 });
  const phone = page.locator('.phone');
  const position = async () => {
    const { x, y, width } = await phone.boundingBox();
    return { x, y, width };
  };
  await expect(page.locator('.campus-panel')).toBeVisible();
  const start = await position();
  expect(start.width).toBe(390);
  await page.locator('#destination-query').fill('Rạp chiếu phim');
  await page.locator('#search').click();
  await expect(page.locator('#title')).toHaveText('Choose destination');
  await expect(page.locator('.campus-panel, .demo-events')).toHaveCount(0);
  expect(await position()).toEqual(start);
  await page.getByRole('combobox', {name:'Jump to demo screen'}).selectOption('matched');
  await expect(page.locator('#driver-start')).toBeVisible();
  expect(await position()).toEqual(start);
  expect((await page.locator('.demo-events').boundingBox()).x).toBeGreaterThan(start.x + start.width);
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
    await expect(page.locator('#continue-original')).toBeHidden();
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

test('@walk Keep the D8 route after a volunteer alert and take the detour at the obstacle', async ({ page }) => {
  await search(page, 'D8', 'D8', 'Walk');
  await advance(page, 'eastern lakeside path');
  const cue = await page.locator('#walk-now').textContent();
  await page.locator('#outside-report').click();
  await expect(page.locator('#warning-title')).toHaveText('Obstacle reported ahead');
  await expect(page.locator('#direction-label')).toContainText('Turn left');
  await expect(page.locator('#sim-advance')).toBeDisabled();
  await expect(page.getByRole('alertdialog').getByRole('button')).toHaveText([
    'Use alternative path', 'Continue on current route'
  ]);
  await expect(page.locator('#warning-title')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#take-detour')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#continue-original')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#blockage')).toBeHidden();
  await expect(page.locator('#walk-now')).toHaveText(cue);
  await expect(page.locator('#outside-report')).toBeHidden();
  await expect(page.locator('#alternative-path')).toBeVisible();
  await expect(page.locator('#alternative-path')).toBeEnabled();
  await advance(page, 'bottom edge');
  await page.locator('#sim-advance').click();
  await expect(page.locator('#warning-text')).toContainText('Stop here');
  await expect(page.locator('#continue-original')).toBeHidden();
  await page.locator('#stay-paused').click();
  await expect(page.locator('#sim-advance')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Continue on current route' })).toHaveCount(0);
  await page.locator('#alternative-path').click();
  await expect(page.locator('#walk-now')).toContainText('Turn back');
  await expect(page.locator('#direction-label')).toHaveText('Turn back');
  await advance(page, 'north lakeside walkway');
  await advance(page, 'west lakeside path');
  await advance(page, 'D8, Main entrance');
  await page.locator('#arrive-button').click();
  await expect(page.locator('#finish-place')).toHaveText('D8');
});

test('@walk Accept a detour directly from the advance report', async ({ page }) => {
  await search(page, 'D8', 'D8', 'Walk');
  await page.locator('#outside-report').click();
  await page.locator('#take-detour').click();
  await expect(page.locator('#blockage')).toBeHidden();
  await expect(page.locator('#walk-now')).toContainText('turn right onto the eastern lakeside path');
  await expect(page.locator('#sim-advance')).toBeEnabled();
});

test('@walk Back dismisses an advance report without opening a paused screen', async ({ page }) => {
  await search(page, 'D8', 'D8', 'Walk');
  await advance(page, 'eastern lakeside path');
  const cue = await page.locator('#walk-now').textContent();
  await page.locator('#outside-report').click();
  await expect(page.locator('#continue-original')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#blockage')).toBeHidden();
  await expect(page.locator('#walk-now')).toHaveText(cue);
  await expect(page.locator('#pause-label')).toHaveText('Pause');
  await expect(page.locator('#sim-advance')).toBeEnabled();
});

test('@walk Change paths before reaching the reported spot without restarting from D9', async ({ page }) => {
  await search(page, 'D8', 'D8', 'Walk');
  await page.locator('#outside-report').click();
  await page.locator('#continue-original').click();
  await advance(page, 'eastern lakeside path');
  await page.locator('#alternative-path').click();
  await expect(page.locator('#walk-now')).toContainText('Turn right at Hồ Tiền');
  await expect(page.locator('#walk-target')).toContainText('D8');
  await expect(page.locator('#alternative-path')).toBeHidden();
});

test('@walk Turn back when changing paths just short of the reported spot', async ({ page }) => {
  await search(page, 'D8', 'D8', 'Walk');
  await advance(page, 'eastern lakeside path');
  await advance(page, 'bottom edge');
  await page.locator('#sim-approach').click();
  await page.locator('#outside-report').click();
  await page.locator('#continue-original').click();
  await expect(page.locator('#direction-label')).toHaveText('Obstacle ahead');
  await page.locator('#alternative-path').click();
  await expect(page.locator('#direction-label')).toHaveText('Turn back');
  await expect(page.locator('#walk-now')).toContainText('Turn back to the lake corner');
});

test('@ride Keep going to Cổng Parabol and reroute at the reported motorbikes', async ({ page }) => {
  await search(page, 'cinema', cinema, 'Taxi');
  await page.locator('[data-pickup-index="1"]').click();
  await page.locator('#continue').click();
  await page.locator('#book').click();
  await page.locator('#sim-accept').click();
  await page.locator('[data-walk="pickup"]').click();
  await expect(page.locator('#continue-original')).toBeVisible();
  await expect(page.locator('#stay-paused')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#blockage')).toBeHidden();
  await expect(page.locator('#sim-advance')).toBeEnabled();
  await expect(page.locator('#direction-label')).toHaveText('Go straight');
  await expect(page.locator('#alternative-path')).toBeVisible();
  await advance(page, 'At the courtyard');
  await page.locator('#sim-approach').click();
  await expect(page.locator('#direction-label')).toHaveText('Obstacle ahead');
  await page.locator('#sim-advance').click();
  await expect(page.locator('#warning-text')).toContainText('Parked motorbikes');
  await expect(page.locator('#continue-original')).toBeHidden();
  await page.locator('#take-detour').click();
  await expect(page.locator('#walk-now')).toContainText('Return to the courtyard');
  await expect(page.locator('#walk-target')).toHaveText('Cổng Parabol');
  await advance(page, 'pedestrian path');
  await advance(page, 'street side of Cổng Parabol');
  await page.locator('#arrive-button').click();
  await expect(page.locator('#title')).toHaveText('Waiting for driver');
  await page.locator('#simulate-arrival').click();
  await page.locator('#verify-driver').click();
  await page.locator('#driver-match').click();
  await expect(page.locator('#title')).toHaveText('Pickup confirmed');
  await page.locator('#driver-start').click();
  await expect(page.locator('#ride-message')).toContainText('6 minutes');
  await page.locator('#reach-dropoff').click();
  await expect(page.locator('#title')).toHaveText('Drop-off reached');
  await page.reload();
  await expect(page.locator('#actions').getByRole('button')).toHaveText(['Finish trip']);
  await page.locator('#finish-trip').click();
  await expect(page.locator('#title')).toHaveText('Ride complete');
  await expect(page.locator('#finish-landmark')).toContainText('87 Láng Hạ');
  await expect(page.locator('#finish-place')).toHaveText(cinema);
  await page.locator('.ride-details summary').click();
  await expect(page.locator('.ride-details')).toContainText('30A 245 18');
  await restart(page);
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

test('@ride TalkBack announces both driver events and offers only Finish trip at drop-off', async ({ page }) => {
  const picker = page.getByRole('combobox', {name:'Jump to demo screen'});
  await expect(picker.locator('option')).not.toContainText([/Screen 16 /]);
  await picker.selectOption({label: 'Screen 15 · Ride status'});
  await expect(page.locator('#title')).toHaveText('Pickup confirmed');
  await expect(page.locator('.place-card')).toContainText('87 Láng Hạ');
  await expect(page.locator('#ride-entrance')).toHaveText('Main entrance');
  await page.getByRole('switch', {name:'TalkBack simulation'}).click();
  const readout = page.locator('.demo-mode__readout');
  await expect(readout).toContainText('Both checks matched');
  await page.locator('#driver-start').click();
  await expect(readout).toContainText('On the way');
  await expect(page.locator('#ride-status')).toBeVisible();
  await page.locator('#reach-dropoff').click();
  await expect(readout).toContainText(/Drop-off reached.*Finish your trip.*87 Láng Hạ/);
  await expect(page.locator('.ride-details')).toBeHidden();
  await expect(page.locator('#actions').getByRole('button')).toHaveText(['Finish trip']);
  await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('Main entrance');
  await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('Finish trip');
  await page.keyboard.press('Enter');
  await expect(page.locator('#title')).toHaveText('Ride complete');
  await expect(readout).toContainText('Ride complete');
});

test('@ride Rejecting a vehicle clears verification and preserves the booked driver until cancellation', async ({page}) => {
  await page.getByRole('combobox', {name:'Jump to demo screen'}).selectOption('arrived');
  await expect(page.locator('#wrong-vehicle')).toBeHidden();
  await page.locator('#simulate-arrival').click();
  await page.getByRole('button',{name:'Name and plate match'}).click();
  await expect(page.locator('#driver-match')).toBeVisible();
  await page.getByRole('button',{name:'Wrong vehicle'}).click();
  const dialog=page.getByRole('alertdialog');
  await expect(dialog).toHaveAccessibleName('Vehicle rejected');
  await expect(dialog).toHaveAccessibleDescription(/booking is still active/);
  await expect(page.locator('#driver-match')).toBeHidden();
  await page.locator('#rebook').click();
  await expect(dialog).toHaveAccessibleName('Cancel this ride?');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveAccessibleName('Vehicle rejected');
  await page.locator('#retry-check').click();
  await expect(page.locator('#verify-driver')).toBeVisible();
  await expect(page.locator('#driver-match')).toBeHidden();
  await page.locator('#wrong-vehicle').click();
  await page.locator('#call-booked').click();
  await expect(page.locator('#connection')).toHaveText('Connected');
  await page.locator('#end-call').click();
  await expect(page.locator('#title')).toHaveText('Driver coming to you');
  await expect(page.locator('.plate-badge')).toHaveText('30A 245 18');
  await page.locator('#cancel-ride').click();
  await page.locator('#keep-ride').click();
  await expect(page.locator('#title')).toHaveText('Driver coming to you');
  await page.locator('#cancel-ride').click();
  await page.locator('#confirm-cancel').click();
  await expect(page.locator('#destination-query')).toHaveValue('');
});

test('@ride TalkBack keeps rejection choices separate from cancellation and announces each step', async ({page}) => {
  await page.getByRole('combobox', {name:'Jump to demo screen'}).selectOption('arrived');
  await page.locator('#simulate-arrival').click();
  await page.getByRole('switch',{name:'TalkBack simulation'}).click();
  const readout=page.locator('.demo-mode__readout');
  await page.locator('#wrong-vehicle').focus();
  await page.keyboard.press('Enter');
  await expect(readout).toContainText('Your booking is still active');
  for(let i=0;i<3;i++)await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('Cancel and rebook');
  await page.keyboard.press('Enter');
  await expect(readout).toContainText('Cancel this ride?');
  await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('Keep current booking');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(readout).toContainText('Previous ride cancelled');
  await expect(page.locator('#book')).toBeEnabled();
});

test('@ride Cancel and rebook opens a private, editable review and requires a fresh driver check', async ({page}) => {
  await search(page,'cinema',cinema,'Motorbike taxi');
  await page.locator('[data-pickup-index="0"]').click();
  await page.locator('#sharing').click();
  await page.locator('#note').fill('Please call at the gate.');
  await page.locator('#continue').click();
  await page.locator('#book').click();
  await page.locator('#sim-accept').click();
  await page.locator('[data-walk="pickup"]').click();
  for(let i=0;i<3;i++)await page.locator('#sim-advance').click();
  await page.locator('#arrive-button').click();
  await page.locator('#simulate-arrival').click();
  await expect(page.locator('#driver-disclosure')).toBeVisible();
  await page.locator('#wrong-vehicle').click();
  await page.locator('#rebook').click();
  await page.locator('#keep-booking').click();
  await expect(page.locator('#reject-title')).toHaveText('Vehicle rejected');
  await page.locator('#rebook').click();
  await page.locator('#confirm-rebook').click();
  await expect(page.locator('#title')).toHaveText('Review ride');
  await expect(page.locator('#rebook-notice')).toContainText('Previous ride cancelled');
  for(const text of [cinema,gate,'Motorbike taxi','Private','Please call at the gate.']){
    await expect(page.locator('#cards')).toContainText(text);
  }
  await page.locator('[data-edit="sharing"]').last().click();
  await expect(page.locator('#sharing')).toHaveAttribute('aria-checked','false');
  await page.locator('#note').fill('Meet at the sign.');
  await page.locator('#continue').click();
  await page.locator('#book').click();
  await expect(page.locator('#title')).toHaveText('Finding a driver');
  await page.locator('#sim-accept').click();
  await page.getByRole('button',{name:'View pickup status'}).click();
  await expect(page.locator('#title')).toHaveText('Waiting for driver');
  await expect(page.locator('#verify-driver')).toBeHidden();
  await expect(page.locator('#driver-disclosure')).toBeHidden();
  await expect(page.locator('.driver-meta')).toContainText('Meet at the sign.');
  await expect(page.locator('.plate-badge')).not.toHaveText('29-B1 123.45');
  await page.locator('#simulate-arrival').click();
  await page.locator('#verify-driver').click();
  await expect(page.locator('#title')).toHaveText('Waiting for driver confirmation');
  await page.locator('#driver-match').click();
  await expect(page.locator('#title')).toHaveText('Pickup confirmed');
});

test('@ride Only a connected meeting call after arrival brings the driver to the rider', async ({page}) => {
  await page.getByRole('combobox', {name:'Jump to demo screen'}).selectOption('arrived');
  await page.locator('#call-driver').click();
  await expect(page.locator('#on-way')).toBeVisible();
  await page.locator('#end-call').click();
  await expect(page.locator('#title')).toHaveText('Waiting for driver');
  await page.locator('#simulate-arrival').click();
  await page.locator('#driver-calls').click();
  await page.locator('#decline').click();
  await expect(page.locator('#title')).toHaveText('Driver has arrived');
  await page.locator('#driver-calls').click();
  await page.locator('#answer').click();
  await expect(page.locator('#gate-dialogue')).toContainText('Driver comes to the rider');
  await page.locator('#end-call').click();
  await expect(page.locator('#title')).toHaveText('Driver coming to you');
  await page.locator('#verify-driver').click();
  await page.locator('#call-driver').click();
  await expect(page.locator('#verify-dialogue')).toBeVisible();
  await page.locator('#end-call').click();
  await expect(page.locator('#title')).toHaveText('Waiting for driver confirmation');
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
    await expect(page.locator('#call-events input')).toHaveCount(0);
    await expect(page.locator('#gate-dialogue')).toContainText('Driver comes to the rider');
    await page.locator('#end-call').click();
    await expect(page.locator('#title')).toHaveText('Driver coming to you');
    await expect(page.locator('.driver-meta')).toContainText(gate);
    await page.locator('#replay-driver').click();
    await expect(page.locator('.driver-name')).toContainText('Nguyen Van An');
    await page.locator('#verify-driver').click();
    await expect(page.locator('#title')).toHaveText('Waiting for driver confirmation');
    await expect(page.getByRole('button', { name: 'Start ride' })).toHaveCount(0);
    await page.locator('#driver-match').click();
    await expect(page.locator('#title')).toHaveText('Pickup confirmed');
    await expect(page.locator('#title')).toHaveAccessibleDescription(/Both checks matched.*Waiting for your driver/);
    await expect(page.locator('.phone')).not.toContainText('Start ride');
    await expect(page.locator('.phone #driver-start')).toHaveCount(0);
    await expect(page.locator('#reach-dropoff')).toBeDisabled();
    await expect(page.locator('#finish-trip')).toBeHidden();
    await page.locator('#ride-status').click();
  });

  await test.step('Follow driver events on 15 and finish directly at the drop-off', async () => {
    const statusURL = page.url();
    await page.locator('.demo-events #driver-start').click();
    await expect(page.locator('#title')).toHaveText('On the way');
    await expect(page.locator('#title')).toBeFocused();
    await expect(page.locator('#ride-message')).toContainText('7 minutes');
    await expect(page).toHaveURL(statusURL);
    await page.reload();
    await expect(page.locator('#title')).toHaveText('On the way');
    await expect(page.locator('#driver-start')).toBeDisabled();
    await expect(page.locator('#finish-trip')).toBeHidden();
    await page.locator('.ride-details summary').click();
    await expect(page.locator('.ride-details')).toContainText('29-B1 123.45');
    await page.locator('#reach-dropoff').click();
    await expect(page.locator('#title')).toHaveText('Drop-off reached');
    await expect(page.locator('.ride-details')).toBeHidden();
    await expect(page.locator('#title')).toHaveAccessibleDescription(/Finish your trip.*87 Láng Hạ/);
    await expect(page).toHaveURL(statusURL);
    await expect(page.locator('#reach-dropoff')).toBeDisabled();
    await expect(page.locator('[data-walk="entrance"]')).toHaveCount(0);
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
