import { chromium } from 'playwright-core';

const url = process.env.SHOWROOM_URL || 'http://127.0.0.1:4176/';
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome-stable',
  headless: true,
  args: ['--no-sandbox', '--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const browserErrors = [];
const failedRequests = [];
page.on('pageerror', (error) => browserErrors.push(error.message));
page.on('response', (response) => {
  if (response.status() >= 400 && response.url().startsWith(url)) {
    failedRequests.push(`${response.status()} ${response.url()}`);
  }
});
try {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'The Architecture of Forward Mobility' }).waitFor();
  const banner = page.locator('img[alt*="Facade at Twilight"]');
  if (!(await banner.evaluate((img) => img.complete && img.naturalWidth > 0))) throw new Error('Hero image not loaded');

  await page.getByRole('button', { name: 'Gallery & Turntable' }).click();
  await page.getByRole('button', { name: 'Prologue EV Lab' }).click();
  await page.getByRole('button', { name: 'Configure in Studio' }).click();
  const prologue = page.getByRole('button', { name: 'Honda Prologue EV' });
  if (!(await prologue.getAttribute('class')).includes('bg-red-600')) throw new Error('Gallery vehicle not propagated');
  await page.getByRole('button', { name: 'Save Build' }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('honda-showroom:builds') || '[]'));
  if (saved[0]?.modelId !== 'prologue-ev') throw new Error('Build not saved locally');
  await page.getByRole('button', { name: 'Stage in VIP Reveal' }).click();
  const selected = await page.locator('input').evaluateAll((elements) => elements.filter((el) => el.value === 'Honda Prologue EV').length);
  if (selected !== 1) throw new Error('VIP reveal not receiving model');

  await page.getByRole('button', { name: 'Gallery & Turntable' }).click();
  await page.getByRole('button', { name: 'Explore 3D Concept' }).click();
  await page.locator('canvas[aria-label="Interactive generic concept car 3D model"]').waitFor({ timeout: 10000 });
  await page.getByText('3D model loaded — drag to rotate, scroll to zoom.').waitFor({ timeout: 12000 });
  await page.screenshot({ path: '/tmp/honda-showroom-glb-smoke.png', fullPage: false });

  await page.getByRole('button', { name: 'Schedule Visit' }).first().click();
  await page.locator('#demo-full-name').fill('Demo Customer');
  await page.locator('#demo-email').fill('demo@example.test');
  await page.locator('#demo-phone').fill('5550101234');
  await page.getByRole('button', { name: 'Preview Demo Visit Request' }).click();
  await page.getByText(/no appointment has been booked/i).waitFor();
  await page.getByRole('button', { name: 'Close', exact: true }).click();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('combobox', { name: 'Showroom section' }).selectOption('service');
  await page.getByRole('heading', { name: 'Express Service & Maintenance Center' }).waitFor();
  if (browserErrors.length || failedRequests.length) {
    throw new Error(`Browser errors: ${browserErrors.join('; ')} HTTP errors: ${failedRequests.join('; ')}`);
  }
  console.log('PASS: Chrome production smoke — imagery, gallery -> configure -> save -> VIP, GLB WebGL, honest demo scheduling, mobile navigation');
  console.log('Screenshot: /tmp/honda-showroom-glb-smoke.png');
} finally {
  await browser.close();
}
