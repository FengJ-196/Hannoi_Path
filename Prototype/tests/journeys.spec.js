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
  await expect(phone).toHaveAttribute('data-theme','contrast');
  await dark.check();
  await expect(dark).toBeChecked();
  await expect(phone).toHaveCSS('background-color', 'rgb(16, 31, 61)');
  await expect(phone).toHaveCSS('color', 'rgb(255, 255, 255)');
  await checkWorkspace();
  await page.locator('#destination-query').fill('D8');
  await light.check();
  await expect(phone).toHaveCSS('color', 'rgb(11, 23, 54)');
  await checkWorkspace();
  await expect(page.locator('#destination-query')).toHaveValue('D8');
  await page.locator('#destination-query').press('Enter');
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

test('Vision preview changes only the phone and preserves the current ride and theme', async ({page}) => {
  const toggle = page.getByRole('button', {name:'Emulate vision deficiencies'});
  const phone = page.locator('.phone');
  const field = page.locator('#destination-query');
  await field.fill('D8');
  await expect(toggle).toHaveAttribute('aria-pressed','false');
  await toggle.click();
  await expect(phone).toHaveCSS('filter','blur(2.5px)');
  for(const selector of ['.demo-mode','.demo-events','.campus-map']) {
    await expect(page.locator(selector)).toHaveCSS('filter','none');
  }
  await page.locator('#preferences-button').click();
  await expect(page.locator('#preferences')).toHaveCSS('filter','blur(2.5px)');
  await expect(page.locator('#share-vision')).toHaveAttribute('aria-checked','false');
  await page.locator('#preferences-done').click();
  await page.getByRole('radio',{name:'Dark'}).check();
  await expect(field).toHaveValue('D8');
  await field.press('Enter');
  await expect(page.locator('#result')).toContainText('D8');
  await expect(phone).toHaveCSS('filter','blur(2.5px)');
  await toggle.click();
  await expect(phone).toHaveCSS('filter','none');
  await expect(phone).toHaveAttribute('data-theme','dark');
});

test('Vision settings support keyboard adjustment, dismissal and restoring the last effect', async ({page}) => {
  const options = page.getByRole('button',{name:'Vision preview settings'});
  const toggle = page.locator('#vision-toggle');
  const phone = page.locator('.phone');
  await options.click();
  await page.locator('#vision-effect').selectOption('combined');
  await page.locator('#vision-strength').press('Home');
  await expect(phone).toHaveCSS('filter','blur(0.5px) contrast(0.92)');
  await page.keyboard.press('Escape');
  await expect(options).toBeFocused();
  await expect(options).toHaveAttribute('aria-expanded','false');
  await options.click();
  await page.locator('#vision-effect').selectOption('contrast');
  await expect(phone).toHaveCSS('filter','contrast(0.92)');
  await page.locator('#vision-effect').selectOption('grayscale');
  await expect(page.locator('#vision-strength')).toBeDisabled();
  await expect(phone).toHaveCSS('filter','grayscale(1)');
  await toggle.click();
  await expect(phone).toHaveCSS('filter','none');
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed','false');
  await toggle.click();
  await expect(phone).toHaveCSS('filter','grayscale(1)');
});

test('Color blindness presets affect the phone and its dialogs independently of the theme', async ({page}) => {
  await page.locator('#vision-options').click();
  const effect = page.locator('#vision-effect');
  for (const mode of ['protanopia','deuteranopia','tritanopia']) {
    await effect.selectOption(mode);
    await expect(page.locator('.phone')).toHaveCSS('filter',new RegExp('#vision-' + mode));
    await expect(page.locator('#vision-strength')).toBeDisabled();
    await expect(page.locator('.campus-map')).toHaveCSS('filter','none');
  }
  // On a phone the expanded settings cover the Preferences button.
  await page.locator('#vision-options').click();
  await page.locator('#preferences-button').click();
  await expect(page.locator('#preferences')).toHaveCSS('filter',/#vision-tritanopia/);
  await page.keyboard.press('Escape');
  await page.locator('#vision-toggle').click();
  await expect(page.locator('.phone')).toHaveCSS('filter','none');
});

test('Field previews track the pointer without intercepting rider controls', async ({page}) => {
  await page.setViewportSize({width:1280,height:960});
  const phone = page.locator('.phone');
  const mask = property => phone.evaluate((node, prop) => getComputedStyle(node,'::before').getPropertyValue(prop), property);
  await page.locator('#vision-options').click();
  await page.locator('#vision-effect').selectOption('tunnel');
  await expect.poll(()=>mask('background-image')).toContain('radial-gradient');
  expect(await mask('pointer-events')).toBe('none');
  await expect.poll(()=>mask('--field-radius')).toMatch(/px$/);
  const initialRadius = parseFloat(await mask('--field-radius'));
  await page.locator('#vision-strength').press('End');
  await expect.poll(async()=>parseFloat(await mask('--field-radius'))).toBeLessThan(initialRadius);
  await page.locator('#vision-effect').selectOption('central');
  await expect(phone).toHaveAttribute('data-vision-field','central');
  await expect(phone).toHaveCSS('filter','none');
  await page.locator('#vision-options').click();
  await phone.hover({position:{x:65,y:200}});
  await expect.poll(()=>mask('--field-x')).toBe('65px');
  await page.locator('#recent-place').click();
  await expect(page.locator('#result')).toContainText('D8');
  await expect(phone).toHaveAttribute('data-vision-field','central');
  await page.locator('#vision-toggle').click();
  await expect.poll(()=>mask('background-image')).toBe('none');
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
  await page.getByRole('button',{name:/Mild obstacle/}).click();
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
  await expect(page.locator('#walk-now')).toContainText('south shore');
  await page.locator('#sim-advance').click();
  await expect(page.locator('#arrive-button')).toBeVisible();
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
  await expect(page.locator('.demo-mode__readout')).toContainText('High contrast. switch. off');
  for(let i=0;i<3;i++)await page.keyboard.press('ArrowRight');
  await expect(page.locator('.demo-mode__readout')).toContainText('Share my vision status. switch. off');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.demo-mode__readout')).toContainText('Search microphone position. Left-handed. radio. selected');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.demo-mode__readout')).toContainText('Right-handed. radio. unselected');
  await page.keyboard.press('Enter');
  await expect(page.locator('.demo-mode__readout')).toContainText('Right-handed. radio. selected');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.demo-mode__readout')).toContainText('Done');
  await page.keyboard.press('Enter');
  await expect(page.locator('#preferences-button')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.demo-mode__readout')).toContainText('Voice search. button');
});

test('Microphone position persists independently of the destination, theme and ride',async({page})=>{
  const prefs = page.locator('#preferences-button');
  const done = page.locator('#preferences-done');
  const field = page.locator('#destination-query');
  const mic = page.locator('#speak');
  const left = page.getByRole('radio',{name:'Left-handed'});
  const right = page.getByRole('radio',{name:'Right-handed'});
  await field.fill('D8');
  await prefs.click();
  await expect(left).toBeChecked();
  await right.check();
  await done.click();
  await expect(field).toHaveValue('D8');
  const input = await field.boundingBox();
  expect((await mic.boundingBox()).x).toBeGreaterThanOrEqual(input.x+input.width);
  await expect(page.locator('#destination-search')).toHaveCSS('height','176px');
  await page.getByRole('radio',{name:'Light'}).check();
  await page.reload();
  await expect(page.locator('#destination-search')).toHaveCSS('flex-direction','row-reverse');
  await mic.click();
  await expect(page.getByRole('button',{name:'Stop voice search'})).toBeVisible();
  await mic.click();
  await page.locator('#recent-place').click();
  await page.locator('#result').click();
  await page.locator('[data-service="Walk"]').click();
  for(let i=0;i<4;i++)await page.locator('#sim-advance').click();
  await page.locator('#arrive-button').click();
  await restart(page);
  await expect(page.locator('#destination-search')).toHaveCSS('flex-direction','row-reverse');
  await prefs.click();
  await expect(right).toBeChecked();
  await left.check();
  await done.click();
  const button = await mic.boundingBox();
  expect(button.x+button.width).toBeLessThanOrEqual((await field.boundingBox()).x);
});

test('The rider header reserves Back space and keeps the logo and gear fixed', async ({ page }) => {
  const back = page.getByRole('button', {name:'Back', exact:true});
  const prefs = page.getByRole('button', {name:'Preferences', exact:true});
  async function readHeader() {
    await page.evaluate(() => document.fonts.ready);
    const header = await page.locator('#top').boundingBox();
    const logo = await page.locator('.wordmark').boundingBox();
    const gear = await prefs.boundingBox();
    expect(logo.x + logo.width/2).toBeCloseTo(header.x + header.width/2, 1);
    expect(logo.x + logo.width).toBeLessThan(gear.x);
    expect(gear).toMatchObject({width:52, height:52});
    await expect(prefs.locator('svg')).toBeVisible();
    return {header, logo, gear};
  }
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height:844});
    await expect(back).toHaveCount(0);
    const home = await readHeader();
    await page.locator('#recent-place').click();
    await expect(back.locator('svg')).toBeVisible();
    expect(await back.boundingBox()).toMatchObject({width:52, height:52});
    expect(await readHeader()).toEqual(home);
    await back.click();
    await expect(page.locator('#recent-place')).toBeVisible();
  }
});

test('Every rider screen uses the same 390 by 844 demo frame', async ({page}) => {
  await page.setViewportSize({width:1366, height:768});
  const picker = page.locator('.demo-mode__screen');
  const screens = await picker.locator('option').evaluateAll(options => options.map(option => option.value));
  for (const screen of screens) {
    if (screen !== await picker.inputValue()) await picker.selectOption(screen);
    const phone = page.locator('body[data-screen="' + screen + '"] .phone');
    await expect(phone).toHaveCSS('width', '390px');
    await expect(phone).toHaveCSS('height', '844px');
    await expect(phone.locator('#top')).toHaveCSS('height', '79px');
  }
});

test('Desktop keeps the phone aligned with or without a presenter panel', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 960 });
  const phone = page.locator('.phone');
  const position = async () => {
    const { x, y, width, height } = await phone.boundingBox();
    return { x, y, width, height };
  };
  await expect(page.locator('.campus-panel')).toBeVisible();
  const start = await position();
  expect(start.width).toBe(390);
  expect(start.height).toBe(844);
  await page.locator('#destination-query').fill('Rạp chiếu phim');
  await page.locator('#destination-query').press('Enter');
  await expect(page.locator('#title')).toHaveText('Choose destination');
  await expect(page.locator('.campus-panel, .demo-events')).toHaveCount(0);
  expect(await position()).toEqual(start);
  await page.addStyleTag({content: ':root { font-size: 150% }'});
  await expect.poll(() => phone.evaluate(node => node.scrollHeight)).toBeGreaterThan(844);
  await page.getByRole('button', {name: 'Edit search'}).scrollIntoViewIfNeeded();
  expect(await phone.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
  expect(await position()).toEqual(start);
  await page.getByRole('combobox', {name:'Jump to demo screen'}).selectOption('matched');
  await expect(page.locator('#reach-dropoff')).toBeVisible();
  expect(await position()).toEqual(start);
  expect((await page.locator('.demo-events').boundingBox()).x).toBeGreaterThan(start.x + start.width);
});

test('Search button appears for a place and opens selectable results', async ({ page }) => {
  const field = page.getByRole('textbox', { name: 'Destination' });
  const submit = page.getByRole('button', { name: 'Search', exact: true });
  await field.fill('   ');
  await expect(submit).toBeHidden();
  await field.fill('D8');
  await expect(submit).toBeVisible();
  await field.clear();
  await expect(submit).toBeHidden();
  await field.fill('Rạp chiếu phim');
  await expect(field).toBeFocused();
  await expect(submit).toHaveCSS('background-color', 'rgb(255, 255, 0)');
  const inputBox = await page.locator('#destination-search').boundingBox();
  const buttonBox = await submit.boundingBox();
  expect(buttonBox.width).toBe(inputBox.width);
  expect(buttonBox.y).toBeGreaterThan(inputBox.y + inputBox.height);
  expect((await page.locator('#recent-place').boundingBox()).y).toBeGreaterThan(buttonBox.y + buttonBox.height);
  await submit.click();
  await expect(page.locator('#title')).toHaveText('Choose destination');
  await page.getByRole('button', { name: 'Edit search' }).click();
  await expect(field).toHaveValue('Rạp chiếu phim');
  await submit.click();
  await page.locator('.destination-option').filter({ hasText: cinema }).click();
  await expect(page.locator('[data-service="Taxi"]')).toBeVisible();
});

test('Demo destinations fill the search field without submitting', async ({ page }) => {
  const panel = page.getByRole('complementary', { name: 'Demo destinations' });
  await page.locator('#speak').click();
  for (const name of ['Rạp chiếu phim', 'D8']) {
    await panel.getByRole('button', { name, exact: true }).click();
    await expect(page.locator('#speak-label')).toHaveText('Voice search');
    await expect(page.locator('#destination-query')).toHaveValue(name);
    await expect(page.locator('#destination-query')).toBeFocused();
    await expect(page.locator('#search-button')).toBeVisible();
  }
  await page.locator('#destination-query').press('Enter');
  await expect(page.locator('.destination-option')).toContainText('D8');
});

test('The inline microphone opens destination review and accepts manual corrections', async ({ page }) => {
  const field = page.getByRole('textbox', {name:'Destination'});
  const mic = page.getByRole('button', {name:'Voice search', exact:true});
  await expect(page.getByRole('button', {name:'Search', exact:true})).toHaveCount(0);
  await expect(field).toHaveAttribute('enterkeyhint', 'search');
  await expect(mic).toHaveCSS('background-color', 'rgb(255, 255, 0)');
  const buttonBox = await mic.boundingBox();
  const inputBox = await field.boundingBox();
  expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(inputBox.x);
  const entryBox = await page.locator('.destination-entry').boundingBox();
  expect(buttonBox.y).toEqual(entryBox.y);
  expect(buttonBox.height).toEqual(entryBox.height);
  await expect(page.locator('#destination-search')).toHaveCSS('border-top-width','4px');
  await mic.click();
  await expect(page.getByRole('button', {name:'Stop voice search'})).toBeVisible();
  await field.fill('D8');
  await expect(mic).toBeVisible();
  await expect(field).toHaveValue('D8');
  await mic.click();
  await expect(page.locator('#search-button')).toBeHidden();
  await expect(page.locator('#result')).toContainText(cinema, {timeout:10000});
});

test('TalkBack moves from the microphone to the field and announces how to search', async ({page}) => {
  await page.getByRole('switch', {name:'TalkBack simulation'}).click();
  await page.locator('#title').focus();
  const readout = page.locator('.demo-mode__readout');
  await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('Voice search. button');
  await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('Destination. text field');
  await expect(readout).toContainText('Press Search or Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.type('D8');
  await page.keyboard.press('Enter');
  await expect(page.locator('#result')).toContainText('D8');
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
    if (method === 'button') await page.locator('#search-button').click();
    else await field.press('Enter');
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
  await page.locator('#destination-query').press('Enter');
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

async function startD8(page) {
  await search(page,'D8','D8','Walk');
  await expect(page.locator('#camera-demo')).toBeVisible();
  await expect(page.locator('#route-preview')).toBeVisible();
}

async function detect(page,scene) {
  await page.getByRole('button',{name:scene==='partial'?/Mild obstacle/:/Unavoidable obstacle/}).click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await expect(page.locator('#sim-advance')).toBeDisabled();
}

test('@walk Walking and ride status share heading, destination and button proportions', async ({page}) => {
  const picker = page.locator('.demo-mode__screen');
  const proportions = async () => {
    await page.evaluate(() => document.fonts.ready);
    return page.locator('.phone').evaluate(phone => {
      const style = selector => getComputedStyle(phone.querySelector(selector));
      return {
        heading: style('#title').fontSize,
        icon: style('.status-icon').width,
        label: style('.place-label').fontSize,
        name: style('.place-name').fontSize,
        padding: style('.place-card').padding,
        primary: style('#actions .primary:not([hidden])').fontSize
      };
    });
  };
  await picker.selectOption('walking');
  await expect(page.locator('#title')).toHaveAccessibleName(/Go straight.*35/);
  await expect(page.locator('#title')).toHaveAccessibleDescription(/From D9 parking/);
  await expect(page.locator('.place-label')).toHaveText('Destination');
  await expect(page.locator('#route-preview')).toBeVisible();
  const walking = await proportions();
  await picker.selectOption('matched');
  await expect(page.locator('#ride-status')).toBeVisible();
  expect(walking).toEqual(await proportions());
});

test('@walk Walking offers replay and detours without a manual report action',async({page})=>{
  await startD8(page);
  await expect(page.locator('.demo-mode__screen option[value="report"]')).toHaveCount(0);
  await expect(page.locator('#actions').getByRole('button')).toHaveText(['Repeat','Use alternative path']);
  await advance(page,'eastern lakeside');
  await advance(page,'bottom edge');
  await page.locator('#alternative-path').click();
  await expect(page.locator('#walk-now')).toContainText('eastern lakeside path');
  await expect(page.locator('#walk-target')).toContainText('D8');
  await expect(page.locator('#actions').getByRole('button')).toHaveText(['Repeat']);
});

test('@ride Pickup guidance only offers available walking actions',async({page})=>{
  await search(page,'cinema',cinema,'Taxi');
  await page.locator('[data-pickup-index="0"]').click();
  await page.locator('#book').click();
  await page.locator('#sim-accept').click();
  await page.locator('[data-walk="pickup"]').click();
  await expect(page.locator('#actions').getByRole('button')).toHaveText(['Repeat']);
  await expect(page.locator('.place-label')).toHaveText('Pickup point');
  await expect(page.locator('#walk-target')).toContainText(gate);
  await expect(page.locator('#sim-advance')).toBeEnabled();
  await advance(page,'Tạ Quang Bửu');
});

test('@walk D8 partial blockage allows continuing the original walk to the entrance',async({page})=>{
  await startD8(page);
  await advance(page,'eastern lakeside');
  await detect(page,'partial');
  await expect(page.locator('#warning-title')).toHaveText('Space to pass');
  await expect(page.getByRole('alertdialog')).toHaveAccessibleDescription(/The alternative route to D8 goes via Hồ Tiền/);
  await expect(page.locator('#report-info')).toBeHidden();
  await expect(page.getByRole('alertdialog').getByRole('button')).toHaveText(['Use alternative path','Continue on current route']);
  await expect(page.locator('#take-detour')).toBeVisible();
  await page.locator('#continue-original').click();
  await expect(page.locator('#direction-label')).toContainText('Turn left');
  await advance(page,'bottom edge');
  await advance(page,'south shore');
  await advance(page,'Main entrance');
  await page.locator('#arrive-button').click();
  await expect(page.locator('#title')).toHaveText('Navigation complete');
  await expect(page.locator('#finish-location')).toHaveClass('sr');
  await expect(page.locator('#title')).toHaveAccessibleDescription(/D8.*Main entrance/);
  await restart(page);
});

test('@walk Full blockage requires a detour even after dismissal and reload',async({page})=>{
  await startD8(page);
  await advance(page,'eastern lakeside');
  await advance(page,'bottom edge');
  await page.locator('#sim-approach').click();
  await detect(page,'full');
  await expect(page.locator('#warning-title')).toHaveText('Path blocked');
  await expect(page.locator('#continue-original')).toBeHidden();
  const warning = page.getByRole('alertdialog');
  await expect(warning.getByRole('button')).toHaveText(['Skip report and reroute','Submit report and reroute']);
  await expect(warning).toHaveAccessibleDescription('Stop. Construction materials block the south path at Hồ Tiền. Report this blockage?');
  await expect(page.locator('#route-option')).toBeHidden();
  await expect(page.locator('#report-info')).toHaveCSS('border-top-width','0px');
  await expect(page.locator('#report-info')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await page.reload();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await expect(page.locator('#skip-report')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#report-feedback')).toBeHidden();
  await expect(page.locator('#direction-label')).toHaveText('Path blocked');
  await expect(page.locator('#actions .primary:visible')).toHaveText(['Use alternative path']);
  await expect(page.locator('#sim-advance')).toBeDisabled();
  await expect(page.getByRole('button',{name:/Repeat warning/})).toBeVisible();
  await page.reload();
  await expect(page.locator('#sim-advance')).toBeDisabled();
  await expect(page.locator('[data-obstacle="partial"]')).toBeDisabled();
  await page.locator('#alternative-path').click();
  await expect(page.locator('#report-feedback')).toBeHidden();
  await expect(page.locator('#walk-now')).toContainText('Turn back to the lake corner');
  await expect(page.locator('#camera-demo')).toBeHidden();
  await expect(page.locator('.campus-map figcaption')).toContainText('Lakeside detour');
  await advance(page,'north lakeside');
  await advance(page,'west lakeside');
  await advance(page,'Main entrance');
  await page.locator('#arrive-button').click();
  await expect(page.locator('#title')).toHaveText('Navigation complete');
});

test('@walk Repeated camera demo can change from partial to blocked without changing destination',async({page})=>{
  await startD8(page);
  await detect(page,'partial');
  await page.locator('#continue-original').click();
  await detect(page,'full');
  await page.keyboard.press('Tab');
  await expect(page.locator('#skip-report')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#submit-report')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#report-feedback')).toHaveText('Report submitted. Lakeside detour selected.');
  await expect(page.locator('#title')).toHaveAccessibleDescription(/Report submitted.*From D9/);
  await expect(page.locator('#walk-target')).toContainText('D8');
  await expect(page.locator('#sim-advance')).toBeEnabled();
  await expect(page.locator('#alternative-path')).toBeHidden();
  await page.locator('#sim-advance').click();
  await expect(page.locator('#report-feedback')).toBeHidden();
});

test('@walk TalkBack offers Skip first and starts the same detour without sharing',async({page})=>{
  await startD8(page);
  await page.getByRole('switch',{name:'TalkBack simulation'}).click();
  await detect(page,'full');
  const readout = page.locator('.demo-mode__readout');
  await expect(readout).toContainText('Report this blockage?');
  await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('Skip report and reroute');
  await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('Submit report and reroute');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(readout).toContainText(/Report skipped.*Lakeside detour selected.*From D9/);
  await expect(page.locator('#report-feedback')).toContainText('Report skipped.');
  await expect(page.locator('.campus-map figcaption')).toContainText('Lakeside detour');
  await expect(page.locator('#sim-advance')).toBeEnabled();
});

test('@walk TalkBack reads the simulated warning and lets the rider choose a detour',async({page})=>{
  await startD8(page);
  await page.getByRole('switch',{name:'TalkBack simulation'}).click();
  await page.locator('#title').focus();
  await expect(page.locator('.demo-mode__readout')).toContainText(/Go straight.*From D9 parking/);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.demo-mode__readout')).toContainText(/Destination.*D8, Main entrance/);
  await detect(page,'partial');
  await expect(page.locator('.demo-mode__readout')).toContainText('A box');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.demo-mode__readout')).toContainText('Use alternative path');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alertdialog')).toBeHidden();
  await expect(page.locator('.campus-map figcaption')).toContainText('Lakeside detour');
});

test('@walk Screen 09 opens the camera demo and Back from a mild obstacle keeps the cue active',async({page})=>{
  await page.locator('.demo-mode__screen').selectOption('walking');
  await expect(page.locator('#walk-target')).toContainText('D8');
  await expect(page.locator('#camera-demo button')).toHaveCount(2);
  await expect(page.locator('#camera-demo select')).toHaveCount(0);
  await expect(page.getByRole('button',{name:/pause|resume/i})).toHaveCount(0);
  const cue = await page.locator('#walk-now').textContent();
  await detect(page,'partial');
  await expect(page.locator('[data-obstacle="full"]')).toBeDisabled();
  await page.goBack();
  await expect(page.getByRole('alertdialog')).toBeHidden();
  await expect(page.locator('#walk-now')).toHaveText(cue);
  await expect(page.locator('#sim-advance')).toBeEnabled();
  await advance(page,'eastern lakeside');
});

test('@ride Review opens directly, edits return to review, and the Parabol walk reaches pickup',async({page})=>{
  await expect(page.locator('.demo-mode__screen option')).toHaveCount(12);
  await search(page,'cinema',cinema,'Taxi');
  await page.locator('[data-pickup-index="0"]').click();
  await expect(page.locator('#title')).toHaveText('Review ride');
  await expect(page.locator('.summary-row')).toHaveCount(3);
  await expect(page.locator('#cards')).not.toContainText('Driver instructions');
  await page.locator('[data-edit="search"]').click();
  await page.locator('#recent-place').click();
  await expect(page.locator('#top button')).toHaveCount(2);
  await page.getByRole('button', { name: 'Cancel edit' }).click();
  await expect(page.locator('[data-edit="search"]')).toContainText(cinema);
  await page.locator('[data-edit="pickup"]').click();
  await page.locator('[data-pickup-index="1"]').click();
  await expect(page.locator('#pickup-value')).toContainText('Parabol');
  await page.locator('#book').click();
  await page.locator('#sim-accept').click();
  await page.locator('[data-walk="pickup"]').click();
  await expect(page.locator('#walk-target')).toContainText('Parabol');
  await expect(page.locator('#camera-demo')).toBeHidden();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await advance(page,'courtyard');
  await advance(page,'street side');
  await page.locator('#arrive-button').click();
  await expect(page.locator('#title')).toHaveText('Waiting for driver');
  await expect(page.locator('#driver-disclosure')).toBeHidden();
  await page.locator('#driver-confirm').click();
  await page.locator('#confirm-car').click();
  await expect(page.locator('#ride-message')).toContainText('6 minutes');
  await page.locator('#reach-dropoff').click();
  await page.reload();
  await expect(page.locator('#title')).toHaveText('Drop-off reached');
  await page.locator('#finish-trip').click();
  await expect(page.locator('#title')).toContainText('Where to?');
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

test('@ride TalkBack announces drop-off with vibration and Finish trip returns to search', async ({ page }) => {
  const picker = page.getByRole('combobox', {name:'Jump to demo screen'});
  await expect(picker.locator('option')).not.toContainText([/Screen 16 /]);
  await picker.selectOption({label: 'Screen 15 · Ride status'});
  await expect(page.locator('#title')).toHaveText('On the way');
  await expect(page.locator('.place-card')).toContainText('87 Láng Hạ');
  await expect(page.locator('#ride-entrance')).toHaveText('Main entrance');
  await expect(page.locator('.ride-details')).toHaveCount(0);
  await page.getByRole('switch', {name:'TalkBack simulation'}).click();
  const readout = page.locator('.demo-mode__readout');
  await expect(readout).toContainText('About 7 minutes remaining');
  await expect(page.locator('#ride-status')).toBeVisible();
  await page.locator('#reach-dropoff').click();
  await expect(readout).toContainText(/Drop-off reached.*Finish your trip.*87 Láng Hạ/);
  await expect(page.locator('.vibration-cue')).toBeVisible();
  await expect(page.locator('#actions').getByRole('button')).toHaveText(['Finish trip']);
  await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('Main entrance');
  await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('Finish trip');
  await page.keyboard.press('Enter');
  await expect(page.locator('#destination-query')).toBeVisible();
  await expect(readout).toContainText('Where to?');
});

test('@ride The driver confirms the rider aboard before the rider answers the driver check', async ({page}) => {
  await page.getByRole('combobox', {name:'Jump to demo screen'}).selectOption('arrived');
  await expect(page.locator('#title')).toHaveText('Waiting for driver');
  await expect(page.locator('#confirm-car')).toHaveCount(0);
  await expect(page.locator('#call-driver')).toBeVisible();
  await expect(page.locator('.plate-badge')).toHaveText('30A 245 18');
  await page.locator('#driver-confirm').click();
  await expect(page.locator('#title')).toHaveText('Is this your driver?');
  await expect(page.locator('#call-driver')).toHaveCount(0);
  await expect(page.locator('.plate-badge')).toHaveText('30A 245 18');
  await page.locator('#not-my-driver').click();
  await expect(page.locator('#title')).toHaveText('Waiting for driver');
  await expect(page.locator('#confirm-car')).toHaveCount(0);
  await expect(page.locator('#driver-confirm')).toBeVisible();
  await page.locator('#driver-confirm').click();
  await expect(page.locator('#title')).toHaveText('Is this your driver?');
  await page.locator('#confirm-car').click();
  await expect(page.locator('#title')).toHaveText('On the way');
});

test('@ride Previewing the driver check and declining returns to waiting', async ({page}) => {
  await page.locator('.demo-mode__screen').selectOption('confirm');
  await expect(page.locator('#title')).toHaveText('Is this your driver?');
  await expect(page.locator('.campus-map figcaption')).toContainText('Rider at');
  await page.locator('#not-my-driver').click();
  await expect(page.locator('#title')).toHaveText('Waiting for driver');
  await page.locator('#driver-confirm').click();
  await page.locator('.back').click();
  await expect(page.locator('#title')).toHaveText('Waiting for driver');
  await page.locator('#call-driver').click();
  await expect(page.locator('#gate-dialogue')).toBeVisible();
});

test('@ride Calling the driver returns to the waiting screen', async ({page}) => {
  await page.getByRole('combobox', {name:'Jump to demo screen'}).selectOption('arrived');
  await page.locator('#call-driver').click();
  await expect(page.locator('#title')).toHaveText('Pickup call');
  await expect(page.locator('#on-way')).toBeVisible();
  await page.locator('#end-call').click();
  await expect(page.locator('#title')).toHaveText('Waiting for driver');
  await expect(page.locator('#confirm-car')).toHaveCount(0);
});

test('@ride TalkBack hears the driver confirmation before reaching the yes and no answer', async ({page}) => {
  await page.getByRole('combobox', {name:'Jump to demo screen'}).selectOption('arrived');
  await page.getByRole('switch',{name:'TalkBack simulation'}).click();
  const readout=page.locator('.demo-mode__readout');
  await page.locator('#title').focus();
  await expect(readout).toContainText('Waiting for driver');
  await page.locator('#driver-confirm').click();
  await expect(readout).toContainText('Is this your driver?');
  await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('30A 245 18');
  await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('Yes, this is my driver');
  await expect(readout).toContainText('Only confirm when the driver’s name and full plate match your booking');
  await page.keyboard.press('ArrowRight');
  await expect(readout).toContainText('No, that’s not my driver');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(readout).toContainText('On the way');
});

test('@ride D9 to the National Cinema Center with pickup and driver verification', async ({ page }) => {
  await test.step('Select the cinema, motorbike taxi and Trần Đại Nghĩa gate', async () => {
    await search(page, 'rạp chiếu phim', cinema, 'Motorbike taxi');
    const gates = page.locator('[data-pickup-index]');
    await expect(gates).toHaveCount(4);
    await expect(page.locator('#choices')).not.toContainText(/unknown/i);
    await expect(gates.filter({hasText:gate})).toHaveAccessibleName(
      'Cổng Trần Đại Nghĩa. Inside gate · Sidewalk edge. 250 metres on foot'
    );
    await gates.filter({ hasText: gate }).click();
    await expect(page.locator('#title')).toHaveText('Review ride');
    await expect(page.locator('#cards')).toContainText(cinema);
    await expect(page.locator('#pickup-value')).toContainText(gate);
    await page.locator('#preferences-button').click();
    await page.locator('#share-vision').click();
    await page.locator('#preferences-done').click();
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
    await expect(page.locator('#confirm-car')).toHaveCount(0);
    await expect(page.locator('.plate-badge')).toHaveText('29-B1 123.45');
    await expect(page.locator('#driver-disclosure')).toBeVisible();
  });

  await test.step('Wait for the driver to confirm, then close the rider check', async () => {
    await page.locator('#driver-confirm').click();
    await expect(page.locator('#title')).toHaveText('Is this your driver?');
    await expect(page.locator('.driver-name')).toContainText('Nguyen Van An');
    await page.locator('#preferences-button').click();
    await expect(page.locator('#share-vision')).toBeDisabled();
    await expect(page.locator('#share-vision')).toHaveAttribute('aria-checked','true');
    await page.locator('#preferences-done').click();
    await expect(page.getByRole('button', { name: 'Start ride' })).toHaveCount(0);
    await page.locator('#confirm-car').click();
    await expect(page.locator('#title')).toHaveText('On the way');
    await expect(page.locator('.phone')).not.toContainText('Driver starts ride');
    await expect(page.locator('.phone .ride-details')).toHaveCount(0);
    await expect(page.locator('#finish-trip')).toBeHidden();
    await page.locator('#ride-status').click();
  });

  await test.step('Follow the drop-off event and finish directly there', async () => {
    const statusURL = page.url();
    await expect(page.locator('#ride-message')).toContainText('7 minutes');
    await expect(page).toHaveURL(statusURL);
    await page.reload();
    await expect(page.locator('#title')).toHaveText('On the way');
    await expect(page.locator('#finish-trip')).toBeHidden();
    await page.locator('#reach-dropoff').click();
    await expect(page.locator('#title')).toHaveText('Drop-off reached');
    await expect(page.locator('.ride-details')).toBeHidden();
    await expect(page.locator('#title')).toHaveAccessibleDescription(/Finish your trip.*87 Láng Hạ/);
    await expect(page).toHaveURL(statusURL);
    await expect(page.locator('#reach-dropoff')).toBeDisabled();
    await expect(page.locator('[data-walk="entrance"]')).toHaveCount(0);
    await page.locator('#finish-trip').click();
    await expect(page.locator('#title')).toContainText('Where to?');
    await expect(page.locator('#destination-query')).toHaveValue('');
    await page.locator('#preferences-button').click();
    await expect(page.locator('#share-vision')).toHaveAttribute('aria-checked','false');
  });
});
