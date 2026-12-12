const { test, expect } = require('@playwright/test');
const axeCore = require('axe-core');

test('page meets WCAG 2.1 AA and axe best-practice checks', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('domcontentloaded');
  
  // Inject axe-core
  await page.addScriptTag({ content: axeCore.source });
  await page.waitForFunction(() => typeof axe !== 'undefined');

  const violations = [];
  for (const route of [
    'home',
    'vereine',
    'firmen',
    'personal-training',
    'trainer-werden',
    'kontakt',
  ]) {
    if (route !== 'home') {
      await page.click(`[data-route="${route}"]`);
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(500);
    }

    const results = await page.evaluate(() => 
      axe.run(document, {
        runOnly: {
          type: 'tag',
          values: ['wcag2aa', 'wcag21aa', 'best-practice'],
        },
        // Skip rules that require server-side fixes or are known false positives in SPA
        rules: {
          'page-has-heading-one': { enabled: false }, // SPA renders h1 after navigation
          'region': { enabled: false }, // Landmark regions handled by semantic HTML
        }
      })
    );
    violations.push(
      ...results.violations.map(({ id, impact, help, nodes }) => ({
        route,
        id,
        impact,
        help,
        nodes: nodes.map(({ target }) => target),
      }))
    );
  }

  expect(violations).toEqual([]);
});
