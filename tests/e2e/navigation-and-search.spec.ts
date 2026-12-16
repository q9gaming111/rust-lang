import { test, expect } from '@playwright/test';

test.describe('Search Modal & Keyboard Navigation', () => {
  test('Search modal opens via /, Cmd/Ctrl+K, and Search button; accentless Vietnamese search finds Ch.4 lessons and navigates', async ({
    page,
  }) => {
    await page.goto('/book/ch01-01-installation');
    await page.waitForLoadState('networkidle');

    // 1. Open via '/' key
    await page.keyboard.press('/');
    await expect(page.getByTestId('search-modal')).toBeVisible();
    await expect(page.getByTestId('search-input')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('search-modal')).toBeHidden();

    // 2. Open via Control+k (cross-platform) and close with Escape
    await page.keyboard.press('Control+k');
    await expect(page.getByTestId('search-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('search-modal')).toBeHidden();

    // 3. Open via Meta+k (macOS Cmd+K) and close with Escape
    await page.keyboard.press('Meta+k');
    await expect(page.getByTestId('search-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('search-modal')).toBeHidden();

    // 4. Open via Search button in Header
    await page.getByTestId('search-trigger').click();
    await expect(page.getByTestId('search-modal')).toBeVisible();

    const searchInput = page.getByTestId('search-input');

    // Search accentless Vietnamese: "quyen so huu"
    await searchInput.fill('quyen so huu');
    const resultsList = page.getByTestId('search-results');
    await expect(resultsList).toBeVisible();
    await expect(resultsList).toContainText('Ownership');
    await expect(
      resultsList.locator('a[href="/book/ch04-01-what-is-ownership"]')
    ).toBeVisible();

    // Search accentless Vietnamese: "muon"
    await searchInput.fill('muon');
    await expect(resultsList).toBeVisible();
    const borrowingLink = resultsList.locator(
      'a[href="/book/ch04-02-references-and-borrowing"]'
    );
    await expect(borrowingLink).toBeVisible();

    // Click result and verify navigation
    await borrowingLink.click();
    await expect(page).toHaveURL(/\/book\/ch04-02-references-and-borrowing\/?$/);
    await expect(page.locator('h1')).toContainText('Tham chiếu và Mượn');
  });

  test('ArrowRight/ArrowLeft navigate lessons in order and do NOT trigger inside inputs or textareas', async ({
    page,
  }) => {
    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    // 1. Shortcuts modal via '?'
    await page.keyboard.press('?');
    await expect(page.getByTestId('shortcuts-modal')).toBeVisible();
    // Arrow keys must NOT navigate while shortcuts modal is open
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/\/book\/ch04-01-what-is-ownership\/?$/);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('shortcuts-modal')).toBeHidden();

    // 2. Arrow keys must NOT trigger while typing inside Search Modal input
    await page.getByTestId('search-trigger').click();
    const searchInput = page.getByTestId('search-input');
    await searchInput.fill('rust');
    await searchInput.press('ArrowRight');
    await searchInput.press('ArrowLeft');
    await expect(page).toHaveURL(/\/book\/ch04-01-what-is-ownership\/?$/);
    await page.keyboard.press('Escape');

    // 3. Arrow keys must NOT trigger while focused inside RustCodeBlock <textarea> editor
    const firstCodeBlock = page.getByTestId('rust-code-block').first();
    await firstCodeBlock.getByTestId('toggle-edit-code').click();
    const editorTextarea = firstCodeBlock.locator('textarea');
    await expect(editorTextarea).toBeVisible();
    await editorTextarea.focus();
    await editorTextarea.press('ArrowRight');
    await editorTextarea.press('ArrowLeft');
    await expect(page).toHaveURL(/\/book\/ch04-01-what-is-ownership\/?$/);
    // Exit edit mode and blur
    await firstCodeBlock.getByTestId('toggle-edit-code').click();
    await page.locator('h1').click();

    // 4. ArrowRight navigates to 4.2 (next lesson in TOC order)
    await Promise.all([
      page.waitForURL(/\/book\/ch04-02-references-and-borrowing\/?$/),
      page.keyboard.press('ArrowRight'),
    ]);
    await expect(page.locator('h1')).toContainText('4.2');

    // 5. ArrowLeft navigates back to 4.1 (previous lesson)
    await page.waitForLoadState('networkidle');
    await Promise.all([
      page.waitForURL(/\/book\/ch04-01-what-is-ownership\/?$/),
      page.keyboard.press('ArrowLeft'),
    ]);
    await expect(page.locator('h1')).toContainText('4.1');

    // 6. Verify Arrow keys also do NOT trigger inside ReferenceTable filter input
    await page.goto('/book/appendix-02-operators');
    await page.waitForLoadState('networkidle');
    const refFilter = page.getByTestId('reference-filter-input');
    await refFilter.focus();
    await refFilter.fill('..=');
    await refFilter.press('ArrowRight');
    await refFilter.press('ArrowLeft');
    await expect(page).toHaveURL(/\/book\/appendix-02-operators\/?$/);
  });

  test('Sidebar TOC active chapter collapse button toggles chapter open/closed', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    let tocNav = page.getByTestId('sidebar-toc-nav');
    if (isMobile) {
      await page.getByTestId('mobile-toc-toggle').click();
      const drawer = page.getByTestId('mobile-toc-drawer');
      await expect(drawer).toBeVisible();
      tocNav = drawer.getByTestId('sidebar-toc-nav');
    }

    // Active chapter 4 starts expanded
    const ch4Toggle = tocNav.getByRole('button', { name: /Hiểu về Ownership/ });
    await expect(ch4Toggle).toHaveAttribute('aria-expanded', 'true');

    // Clicking the collapse button must collapse Chapter 4
    await ch4Toggle.click();
    await expect(ch4Toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
