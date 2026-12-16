import { test, expect } from '@playwright/test';

test.describe('Appendices A–B Reference Filtering, /print & Full TOC Link Integrity', () => {
  test('Appendix A (Keywords) filters async, gen, and Vietnamese descriptions accurately', async ({
    page,
  }) => {
    await page.goto('/book/appendix-01-keywords');
    await page.waitForLoadState('networkidle');

    const filterInput = page.getByTestId('reference-filter-input');
    const countBadge = page.getByTestId('reference-count');
    const rows = page.getByTestId('reference-table-row');

    const initialCount = await rows.count();
    expect(initialCount).toBeGreaterThanOrEqual(50);

    // Filter by 'async'
    await filterInput.fill('async');
    const asyncCount = await rows.count();
    expect(asyncCount).toBeGreaterThan(0);
    expect(asyncCount).toBeLessThan(initialCount);
    await expect(rows.first()).toContainText('async');
    await expect(countBadge).toContainText(`Hiển thị ${asyncCount} / ${initialCount} mục`);

    // Filter by Rust 2024 reserved keyword 'gen'
    await filterInput.fill('gen');
    await expect(rows.filter({ hasText: 'Dự trữ (2024)' }).first()).toContainText('gen');

    // Clear filter restores full count
    await filterInput.fill('');
    await expect(rows).toHaveCount(initialCount);
  });

  test('Appendix B (Operators) filters ..= and ? symbols accurately', async ({ page }) => {
    await page.goto('/book/appendix-02-operators');
    await page.waitForLoadState('networkidle');

    const filterInput = page.getByTestId('reference-filter-input');
    const rows = page.getByTestId('reference-table-row');

    const initialCount = await rows.count();
    expect(initialCount).toBeGreaterThanOrEqual(20);

    // Filter '..='
    await filterInput.fill('..=');
    const rangeCount = await rows.count();
    expect(rangeCount).toBeGreaterThan(0);
    expect(rangeCount).toBeLessThan(initialCount);
    await expect(rows.first()).toContainText('..=');
    await expect(rows.first()).toContainText('Dải đóng');

    // Filter '?'
    await filterInput.fill('?');
    const qMarkCount = await rows.count();
    expect(qMarkCount).toBeGreaterThan(0);
    expect(qMarkCount).toBeLessThan(initialCount);
    await expect(rows.first()).toContainText('?');
    await expect(rows.first()).toContainText('Toán tử lan truyền lỗi');
  });

  test('/print page loads cleanly without console or page errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const res = await page.goto('/print');
    expect(res?.status()).toBe(200);
    await page.waitForLoadState('networkidle');

    await expect(page.locator('h1').first()).toContainText('Chế độ In');
    await expect(page.locator('main')).toContainText('110 bài học');
    await expect(page.locator('a[href="/book/ch04-01-what-is-ownership"]')).toBeVisible();
    await expect(page.locator('a[href="/book/appendix-07-nightly-rust"]')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Every single link in Sidebar TOC (all 110 book pages) returns HTTP 200 (zero 404s)', async ({
    page,
    request,
    isMobile,
  }) => {
    await page.goto('/book/foreword');
    await page.waitForLoadState('networkidle');

    // Open mobile drawer if on mobile viewport so SidebarTOC DOM is rendered
    let tocNav = page.getByTestId('sidebar-toc-nav');
    if (isMobile) {
      await page.getByTestId('mobile-toc-toggle').click();
      const drawer = page.getByTestId('mobile-toc-drawer');
      await expect(drawer).toBeVisible();
      tocNav = drawer.getByTestId('sidebar-toc-nav');
    }

    // Expand every collapsed chapter so all 110 chapter & section links are rendered in the TOC
    const collapsedButtons = tocNav.locator('button[aria-expanded="false"]');
    let remaining = await collapsedButtons.count();
    while (remaining > 0) {
      await collapsedButtons.first().click();
      remaining = await collapsedButtons.count();
    }

    const rawHrefs = await tocNav
      .locator('a[href^="/book/"]')
      .evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href') || ''));

    const uniqueHrefs = Array.from(new Set(rawHrefs.filter(Boolean)));
    expect(uniqueHrefs).toHaveLength(110);

    // Check every single TOC route returns HTTP 200 in concurrent batches
    const failures: string[] = [];
    const batchSize = 15;
    for (let i = 0; i < uniqueHrefs.length; i += batchSize) {
      const batch = uniqueHrefs.slice(i, i + batchSize);
      const responses = await Promise.all(
        batch.map(async (href) => {
          const resp = await request.get(href);
          return { href, status: resp.status() };
        })
      );
      for (const { href, status } of responses) {
        if (status !== 200) {
          failures.push(`${href} -> HTTP ${status}`);
        }
      }
    }

    expect(failures, `Broken TOC links found: ${failures.join(', ')}`).toEqual([]);
  });
});
