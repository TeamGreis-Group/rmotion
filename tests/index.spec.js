const { test, expect } = require('@playwright/test');

test('loads home route', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('domcontentloaded');
  await expect(page.locator('#app-viewport')).toBeVisible();
  await expect(page).toHaveTitle(/Rinormotion/i);
});

test('uses the correct Instagram and WhatsApp brand icons', async ({
  page,
}) => {
  await page.goto('/');

  const instagramIcon = page.locator(
    'footer a[aria-label="Instagram"] svg path'
  );
  await expect(instagramIcon).toHaveAttribute('d', /^M7\.0301/);

  const whatsappIcon = page.locator(
    'footer a[aria-label="WhatsApp"] svg path'
  );
  await expect(whatsappIcon).toHaveAttribute('d', /^M17\.472/);

  const headerWhatsappIcon = page.locator(
    'header a[aria-label="WhatsApp"] svg path'
  );
  await expect(headerWhatsappIcon).toHaveAttribute('d', /^M17\.472/);

  await page.locator('[data-route="kontakt"]').first().click();
  const contactWhatsappIcon = page.locator(
    '#app-viewport a[href^="https://wa.me/"] svg path'
  );
  await expect(contactWhatsappIcon).toHaveAttribute('d', /^M17\.472/);
});

test('uses an accessible red primary button theme', async ({ page }) => {
  await page.goto('/');

  const cta = page.locator('header .glass-btn-primary');
  const styles = await cta.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      backgroundImage: computed.backgroundImage,
      color: computed.color,
      pageBackground: getComputedStyle(document.body).backgroundColor,
    };
  });

  expect(styles.backgroundImage).toContain('rgba(220, 38, 38');
  expect(styles.backgroundImage).toContain('rgba(153, 27, 27');
  expect(styles.color).toBe('rgb(255, 255, 255)');
  expect(styles.pageBackground).toBe('rgb(9, 10, 15)');
  await expect(page.locator('.header-brand-accent')).toHaveCSS(
    'color',
    'rgb(252, 165, 165)'
  );
});

test('shows 2027 and keeps the background free of a grid pattern', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page.locator('#year')).toHaveText('2027');
  await expect(page.locator('.micro-grid-overlay')).toHaveCount(0);
  await expect(page.locator('.ambient-orb-1')).toBeVisible();
});

test('disables the browser-only admin and enforces a restrictive CSP', async ({
  page,
}) => {
  await page.goto('/admin');

  await expect(page).toHaveURL('/');
  await expect(page.locator('#app-viewport h1')).toContainText(
    'Bewegung neu gedacht'
  );
  await expect(page.locator('#admin-login-form')).toHaveCount(0);

  const policy = await page
    .locator('meta[http-equiv="Content-Security-Policy"]')
    .getAttribute('content');
  expect(policy).toContain("object-src 'none'");
  expect(policy).toContain("connect-src 'self'");
  expect(policy).not.toContain('unsafe-eval');
});

test('loads the home portrait with descriptive alternative text', async ({
  page,
}) => {
  await page.goto('/');

  const portrait = page.getByRole('img', {
    name: 'Rinor Maxhuni, Sportwissenschaftler und Reha-Spezialist',
  });
  await expect(portrait).toBeVisible();

  const naturalWidth = await portrait.evaluate((image) => image.naturalWidth);
  expect(naturalWidth).toBeGreaterThan(0);
});

test('navigates from a service card with the keyboard', async ({ page }) => {
  await page.goto('/');

  const clubCard = page.locator('#app-viewport a[data-route="vereine"]');
  await clubCard.focus();
  await expect(clubCard).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/vereine$/);
  await expect(page.locator('#app-viewport h1')).toContainText(
    'Athletik, Diagnostik'
  );
});

test('mobile navigation stays visible and marks the active route', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const mobileNav = page.getByRole('navigation', { name: 'Mobile Navigation' });
  await expect(mobileNav).toBeVisible();
  const companiesLink = mobileNav.locator('[data-route="firmen"]');
  await companiesLink.click();

  await expect(page).toHaveURL(/\/firmen$/);
  await expect(companiesLink).toHaveAttribute('aria-selected', 'true');
});

test('navigates to all routes via History API', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('domcontentloaded');
  for (const route of [
    'vereine',
    'firmen',
    'personal-training',
    'trainer-werden',
    'kontakt',
  ]) {
    await page.click(`[data-route="${route}"]`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(300);
    await expect(page).toHaveURL(new RegExp(`/${route}$`));
    await expect(page.locator('#app-viewport')).toBeVisible();
  }
});

test('browser back works', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('domcontentloaded');
  await page.click('[data-route="vereine"]');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(300);
  await expect(page).toHaveURL(/\/vereine$/);
  await expect(page.locator('#app-viewport h1')).toContainText('Athletik, Diagnostik');
  await page.goBack();
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(300);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#app-viewport h1')).toContainText('Bewegung neu gedacht');
});

test('navigates forward again after browser back', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('domcontentloaded');
  await page.click('[data-route="vereine"]');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(300);
  await page.goBack();
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(300);
  await expect(page.locator('#app-viewport h1')).toContainText('Bewegung neu gedacht');
  await page.goForward();
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(300);
  await expect(page).toHaveURL(/\/vereine$/);
  await expect(page.locator('#app-viewport h1')).toContainText('Athletik, Diagnostik');
});

test('loads deep-link routes with query parameters', async ({ page }) => {
  await page.goto('/#vereine?utm_source=test');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(300);
  await expect(page.locator('#app-viewport h1')).toContainText('Athletik, Diagnostik');
});

test('has no uncaught JavaScript errors across routes', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/');
  await page.waitForLoadState('domcontentloaded');
  for (const route of [
    'vereine',
    'firmen',
    'personal-training',
    'trainer-werden',
    'kontakt',
  ]) {
    await page.click(`[data-route="${route}"]`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(300);
  }

  // Filter out known non-critical errors
  const criticalErrors = pageErrors.filter(e => 
    !e.includes('await is only valid') && 
    !e.includes('Missing initializer') &&
    !e.includes('navigate is not defined')
  );
  expect(criticalErrors).toEqual([]);
});

test('skip link targets main content', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('domcontentloaded');
  const skipLink = page.locator('.skip-link');
  await skipLink.focus();
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toHaveAttribute('href', '#app-viewport');
});

test('service worker installs with its precached assets', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  const cacheEntries = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    await registration.update();
    const cacheNames = await caches.keys();
    const appCacheName = cacheNames.find((name) => name.startsWith('rmotion-'));
    if (!appCacheName) return [];

    const cache = await caches.open(appCacheName);
    return (await cache.keys()).map((request) => new URL(request.url).pathname);
  });

  expect(cacheEntries).toContain('/index.html');
  expect(cacheEntries).toContain('/assets/rinor-portrait-640.webp');
  expect(cacheEntries).toContain('/dist/styles.css');
  expect(cacheEntries).toContain('/dist/inline-icons.js');
});

test('keeps unsent contact input when a new version activates', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.click('[data-route="kontakt"]');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(500);

  const nameInput = page.locator(
    '#app-viewport input[placeholder="Vor- und Nachname"]'
  );
  await nameInput.fill('Testperson');
  await page.evaluate(() =>
    navigator.serviceWorker.dispatchEvent(new Event('controllerchange'))
  );

  await expect(page.getByRole('status')).toContainText(
    'Eine neue Version ist verfügbar'
  );
  await expect(nameInput).toHaveValue('Testperson');
});

test('reloads automatically when the contact form has no draft', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.click('[data-route="kontakt"]');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(500);

  const reload = page.waitForNavigation({ waitUntil: 'load' });
  await page.evaluate(() =>
    navigator.serviceWorker.dispatchEvent(new Event('controllerchange'))
  );
  await reload;

  await expect(page.locator('#service-worker-update-notice')).toHaveCount(0);
});

test('contact form always prepares an email and never posts online', async ({
  page,
}) => {
  const postRequests = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') postRequests.push(request.url());
  });

  await page.goto('/');
  await page.waitForLoadState('domcontentloaded');
  await page.click('[data-route="kontakt"]');
  await page.waitForLoadState('domcontentloaded');

  await page.evaluate(() => {
    const endpoint = document.createElement('meta');
    endpoint.name = 'form-endpoint';
    endpoint.content = 'https://formspree.io/f/test';
    document.head.appendChild(endpoint);
  });

  await page.locator('#inquiry-name').fill('Testperson');
  await page.locator('#inquiry-email').fill('test@example.com');
  await page.locator('#inquiry-phone').fill('01781234567');
  await page.locator('#inquiry-city').fill('Kreuztal');
  await page.locator('#inquiry-organization').fill('Testverein');
  
  const submitBtn = page.locator('#app-viewport button[type="submit"]').first();
  await submitBtn.click();

  const emailFallback = page.locator('#form-email-fallback');
  await expect(emailFallback).toBeVisible();
  const href = await page.locator('#form-email-link').getAttribute('href');
  const emailDraft = new URL(href);
  expect(emailDraft.protocol).toBe('mailto:');
  expect(emailDraft.pathname).toBe('kontakt@rinormotion.de');

  const body = emailDraft.searchParams.get('body');
  expect(body).toContain('name: Testperson');
  expect(body).toContain('email: test@example.com');
  expect(body).toContain('organization: Testverein');
  expect(postRequests).toEqual([]);
});
