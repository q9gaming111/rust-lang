import { test, expect, type Page } from '@playwright/test';

const THEMES = ['warm-light', 'sepia', 'slate-dark', 'midnight-navy'] as const;
const FONT_SIZES = [
  { id: 'sm', px: '15px', mobileLabel: 'A- (15px)' },
  { id: 'md', px: '17px', mobileLabel: 'A (17px)' },
  { id: 'lg', px: '19px', mobileLabel: 'A+ (19px)' },
] as const;

function attachErrorCollector(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });
  return { consoleErrors, pageErrors };
}

test.describe('Home Page, Responsive Layout & Preferences', () => {
  test('Home page renders Hero, 5 Learning Tracks, progress stats, and Appendix shortcuts with zero errors', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = attachErrorCollector(page);

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Hero section & CTA
    await expect(page.locator('h1')).toContainText('Học Lập trình Rust bằng Tiếng Việt');
    await expect(page.getByTestId('hero-start-ch1')).toBeVisible();
    await expect(page.getByTestId('hero-start-ch1')).toHaveAttribute(
      'href',
      '/book/ch01-00-getting-started'
    );

    // Continue learning card & personal progress stats
    await expect(page.getByTestId('continue-learning-card')).toBeVisible();
    await expect(page.getByTestId('dashboard-progress-summary')).toBeVisible();
    await expect(page.getByTestId('dashboard-progress-summary')).toContainText('0%');
    await expect(page.getByTestId('dashboard-progress-summary')).toContainText('0 / 110 bài');

    // 5 Learning Stages (Chặng học)
    const tracksGrid = page.getByTestId('learning-tracks-grid');
    await expect(tracksGrid).toBeVisible();
    for (const trackId of ['getting-started', 'core', 'practical', 'performance', 'advanced']) {
      await expect(page.getByTestId(`track-card-${trackId}`)).toBeVisible();
    }
    await expect(tracksGrid.locator('[data-testid^="track-card-"]')).toHaveCount(5);

    // Appendix A & B shortcuts
    await expect(page.getByTestId('quick-reference-section')).toBeVisible();
    await expect(page.getByTestId('shortcut-appendix-a')).toHaveAttribute(
      'href',
      '/book/appendix-01-keywords'
    );
    await expect(page.getByTestId('shortcut-appendix-b')).toHaveAttribute(
      'href',
      '/book/appendix-02-operators'
    );

    expect(consoleErrors, `Unexpected console.error: ${consoleErrors.join('; ')}`).toEqual([]);
    expect(pageErrors, `Unexpected pageerror: ${pageErrors.join('; ')}`).toEqual([]);
  });

  test('Responsive 3-column layout on Desktop and Sidebar Drawer on Mobile with zero horizontal overflow', async ({
    page,
    isMobile,
  }) => {
    const keyPages = [
      '/',
      '/book/ch04-01-what-is-ownership',
      '/book/ch02-00-guessing-game-tutorial',
      '/book/appendix-01-keywords',
      '/book/appendix-02-operators',
      '/print',
    ];

    for (const url of keyPages) {
      const { consoleErrors, pageErrors } = attachErrorCollector(page);
      await page.goto(url);
      await page.waitForLoadState('networkidle');

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        overflow.scrollWidth,
        `Horizontal overflow detected on ${url}: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`
      ).toBeLessThanOrEqual(overflow.innerWidth);

      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
    }

    // Check reading layout structure specifically on a full lesson page
    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    const mainReader = page.locator('main');
    await expect(mainReader).toBeVisible();

    if (!isMobile) {
      // Desktop 1440x900: 3-column reading layout (Left Sidebar + Main + Right Rail)
      const leftAside = page.locator('aside').first();
      const rightAside = page.locator('aside[aria-label="Trên trang này"]');

      await expect(leftAside).toBeVisible();
      await expect(rightAside).toBeVisible();
      await expect(page.getByTestId('mobile-toc-toggle')).toBeHidden();

      const leftBox = await leftAside.boundingBox();
      const mainBox = await mainReader.boundingBox();
      const rightBox = await rightAside.boundingBox();

      expect(leftBox).not.toBeNull();
      expect(mainBox).not.toBeNull();
      expect(rightBox).not.toBeNull();

      // Side-by-side 3 columns in horizontal order
      expect(leftBox!.x + leftBox!.width).toBeLessThanOrEqual(mainBox!.x + 2);
      expect(mainBox!.x + mainBox!.width).toBeLessThanOrEqual(rightBox!.x + 2);
    } else {
      // Mobile 390x844: Desktop sidebars hidden, Mobile Drawer opens & closes smoothly
      await expect(page.locator('aside[aria-label="Trên trang này"]')).toBeHidden();

      const mobileToggle = page.getByTestId('mobile-toc-toggle');
      await expect(mobileToggle).toBeVisible();

      await mobileToggle.click();
      const drawer = page.getByTestId('mobile-toc-drawer');
      await expect(drawer).toBeVisible();
      await expect(drawer.getByTestId('sidebar-toc-nav')).toBeVisible();

      // Close via close button
      await drawer.getByRole('button', { name: 'Đóng mục lục' }).click();
      await expect(drawer).toBeHidden();

      // Re-open and close via Escape key
      await mobileToggle.click();
      await expect(drawer).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(drawer).toBeHidden();
    }
  });

  test('All 4 Eye-Comfort themes and 3 font sizes persist across page reloads via localStorage', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    // Verify Escape closes the theme popover
    await page.getByTestId('theme-menu-button').click();
    await expect(page.getByTestId('theme-menu-popover')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('theme-menu-popover')).toBeHidden();

    // Test all 4 themes
    for (const themeId of THEMES) {
      await page.getByTestId('theme-menu-button').click();
      await expect(page.getByTestId('theme-menu-popover')).toBeVisible();
      await page.getByTestId(`theme-option-${themeId}`).click();

      await expect(page.locator('html')).toHaveAttribute('data-theme', themeId);
      const savedTheme = await page.evaluate(() => localStorage.getItem('rust-vn-theme'));
      expect(savedTheme).toBe(themeId);

      // Reload and verify anti-FOUC inline script + React state preserve the theme
      await page.reload();
      await page.waitForLoadState('networkidle');
      await expect(page.locator('html')).toHaveAttribute('data-theme', themeId);
    }

    // Test all 3 font sizes (sm / md / lg)
    for (const size of FONT_SIZES) {
      if (!isMobile) {
        await page.getByTestId(`fontsize-${size.id}`).click();
      } else {
        await page.getByTestId('theme-menu-button').click();
        const popover = page.getByTestId('theme-menu-popover');
        await expect(popover).toBeVisible();
        const mobileSizeBtn = popover.getByTestId(`mobile-fontsize-${size.id}`);
        await mobileSizeBtn.click();
        await expect(mobileSizeBtn).toHaveAttribute('aria-pressed', 'true');
        // Close popover via Escape
        await page.keyboard.press('Escape');
        await expect(popover).toBeHidden();
      }

      await expect(page.locator('html')).toHaveAttribute('data-font-size', size.id);
      const savedSize = await page.evaluate(() => localStorage.getItem('rust-vn-fontsize'));
      expect(savedSize).toBe(size.id);

      // Verify computed prose font-size matches specification
      const computedFontSize = await page.locator('.prose-rust').evaluate((el) => {
        return window.getComputedStyle(el).fontSize;
      });
      expect(computedFontSize).toBe(size.px);

      // Reload and verify persistence
      await page.reload();
      await page.waitForLoadState('networkidle');
      await expect(page.locator('html')).toHaveAttribute('data-font-size', size.id);
      const reloadedFontSize = await page.locator('.prose-rust').evaluate((el) => {
        return window.getComputedStyle(el).fontSize;
      });
      expect(reloadedFontSize).toBe(size.px);
    }
  });
});
