import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('translates multiline text and downloads a non-empty Aurebesh PNG', async ({ page, baseURL }) => {
  const errors = [];
  const externalRequests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(baseURL).origin) {
      externalRequests.push(request.url());
    }
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Get Translation Image' })).toBeDisabled();
  const text = 'May the Force be with you!\nHello there.\n0123456789';
  await page.getByLabel('Text To Translate', { exact: true }).fill(text);
  const output = page.getByRole('textbox', { name: 'Text Translated in Aurebesh' });
  await expect(output).toHaveText(text);
  await expect(output).toHaveCSS('font-family', 'Conv_Aurek-Besh, sans-serif');
  await page.getByRole('button', { name: 'Get Translation Image' }).click();
  const image = page.getByRole('img', { name: 'Your text translated into Aurebesh' });
  await expect(image).toBeVisible();
  const details = await image.evaluate(async img => {
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const context = canvas.getContext('2d');
    context.drawImage(img, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let darkPixels = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index] < 100 && pixels[index + 3] > 0) darkPixels += 1;
    }
    context.font = '24px Conv_Aurek-Besh';
    const aurebeshWidth = context.measureText('Hello there').width;
    context.font = '24px sans-serif';
    return {
      width: canvas.width,
      height: canvas.height,
      darkPixels,
      fontLoaded: document.fonts.check('24px Conv_Aurek-Besh'),
      distinctFont: aurebeshWidth !== context.measureText('Hello there').width,
    };
  });
  expect(details.width).toBeGreaterThan(100);
  expect(details.height).toBeGreaterThan(100);
  expect(details.darkPixels).toBeGreaterThan(100);
  expect(details.fontLoaded).toBe(true);
  expect(details.distinctFont).toBe(true);
  const downloading = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download Image' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('Aurebesh Translation.png');
  const bytes = await readFile(await download.path());
  expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  await page.getByLabel('Text To Translate', { exact: true }).fill('Changed text');
  await expect(image).not.toBeVisible();
  await expect(page.getByRole('link', { name: 'Download Image' })).not.toBeVisible();
  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test('exports long text in full, not just the visible textarea rows', async ({ page }) => {
  await page.goto('/');
  const text = Array.from({ length: 25 }, (_value, index) => `Line ${index + 1}: The Force`).join('\n');
  await page.getByLabel('Text To Translate', { exact: true }).fill(text);
  const output = page.getByRole('textbox', { name: 'Text Translated in Aurebesh' });
  const size = await output.boundingBox();
  await page.getByRole('button', { name: 'Get Translation Image' }).click();
  const image = page.getByRole('img', { name: 'Your text translated into Aurebesh' });
  await expect(image).toBeVisible();
  const height = await image.evaluate(async img => {
    await img.decode();
    return img.naturalHeight;
  });
  expect(height).toBeGreaterThanOrEqual(Math.floor(size.height));
  await expect(output).toHaveText(text);
});

test('navigation works after reload on static hosting', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL(/#\/about$/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();
  if (isMobile) await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page.getByLabel('Text To Translate', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.goto('/#/missing');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('does not exist');
  await page.getByRole('link', { name: 'Return to the translator' }).click();
  await expect(page.getByLabel('Text To Translate', { exact: true })).toBeVisible();
});
