import { test, expect } from '@playwright/test';

test.describe('Interactive Lesson Features (Ch.0 – Ch.4)', () => {
  test('Hidden boilerplate lines toggle, FerrisBadge labels, Playground run/edit & network error handling on 4.1', async ({
    page,
  }) => {
    const capturedPayloads: Array<Record<string, unknown>> = [];
    let mockMode: 'success' | 'http-error' | 'network-fail' = 'success';

    await page.route('https://play.rust-lang.org/execute', async (route) => {
      const postData = route.request().postDataJSON() as Record<string, unknown>;
      capturedPayloads.push(postData);

      if (mockMode === 'network-fail') {
        await route.abort('failed');
        return;
      }
      if (mockMode === 'http-error') {
        await route.fulfill({
          status: 503,
          contentType: 'text/plain',
          body: 'Service Unavailable',
        });
        return;
      }

      const code = String(postData.code ?? '');
      if (code.includes('EDITED_OK')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            stdout: 'EDITED_OK from Rust 2024!\n',
            stderr: '',
          }),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            stdout: 'xin chào, Rustacean!\n',
            stderr: '',
          }),
        });
      }
    });

    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    // 1. Listing 4-1: Toggle hide/show hidden boilerplate lines (# fn main())
    const listing41 = page.getByTestId('rust-code-block').first();
    const codePre = listing41.getByTestId('rust-code-pre');
    const toggleHiddenBtn = listing41.getByTestId('toggle-hidden-lines');

    await expect(toggleHiddenBtn).toBeVisible();
    await expect(codePre).not.toContainText('fn main()');
    await expect(codePre).toContainText('String::from("xin chào")');

    // Expand hidden lines
    await toggleHiddenBtn.click();
    await expect(toggleHiddenBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(codePre).toContainText('fn main()');

    // Collapse hidden lines again
    await toggleHiddenBtn.click();
    await expect(toggleHiddenBtn).toHaveAttribute('aria-pressed', 'false');
    await expect(codePre).not.toContainText('fn main()');

    // 2. Run code ("Chạy thử") while hidden lines are collapsed -> full code sent to Playground
    await listing41.getByTestId('run-rust-code').click();
    const outputPanel = listing41.getByTestId('rust-code-output');
    await expect(outputPanel).toBeVisible();
    await expect(outputPanel).toContainText('Biên dịch & chạy thành công (Edition 2024)');
    await expect(outputPanel).toContainText('xin chào, Rustacean!');

    expect(capturedPayloads).toHaveLength(1);
    expect(capturedPayloads[0].edition).toBe('2024');
    expect(capturedPayloads[0].channel).toBe('stable');
    expect(capturedPayloads[0].crateType).toBe('bin');
    expect(String(capturedPayloads[0].code)).toContain('fn main()');

    // 3. Edit code ("Sửa code") -> modify code -> run again -> verify updated output -> reset
    await listing41.getByTestId('toggle-edit-code').click();
    const editor = listing41.locator('textarea[aria-label="Trình chỉnh sửa mã Rust"]');
    await expect(editor).toBeVisible();
    await editor.fill('fn main() {\n    println!("EDITED_OK");\n}');

    await listing41.getByTestId('run-rust-code').click();
    await expect(outputPanel).toContainText('EDITED_OK from Rust 2024!');
    expect(String(capturedPayloads[1].code)).toContain('EDITED_OK');

    // Reset code restores original and clears output
    await listing41.getByTestId('reset-code').click();
    await expect(outputPanel).toBeHidden();
    await listing41.getByTestId('toggle-edit-code').click();

    // 4. Network error handling (aborted request)
    mockMode = 'network-fail';
    await listing41.getByTestId('run-rust-code').click();
    await expect(outputPanel).toBeVisible();
    await expect(outputPanel).toContainText('Không thể kết nối Rust Playground');
    await expect(outputPanel).toContainText('play.rust-lang.org');
    await expect(outputPanel.locator('a[href^="https://play.rust-lang.org/"]')).toBeVisible();

    // 5. HTTP error handling (503)
    mockMode = 'http-error';
    await listing41.getByTestId('run-rust-code').click();
    await expect(outputPanel).toBeVisible();
    await expect(outputPanel).toContainText('HTTP 503');

    // 6. Listing 4-2: FerrisBadge for does_not_compile
    const listing42 = page.getByTestId('rust-code-block').nth(1);
    const ferrisBadge = listing42.getByTestId('ferris-badge-does_not_compile');
    await expect(ferrisBadge).toBeVisible();
    await expect(ferrisBadge).toContainText('Không biên dịch được');

    // 7. MemoryDiagram components on 4.1
    await expect(page.getByTestId('memory-diagram-string-basic')).toBeVisible();
    await expect(page.getByTestId('memory-diagram-move')).toBeVisible();
    await expect(page.getByTestId('memory-diagram-clone')).toBeVisible();
  });

  test('FerrisBadge panics and all 3 badge states render on Ch.0 and Ch.3.2', async ({ page }) => {
    await page.goto('/book/ch00-00-introduction');
    await page.waitForLoadState('networkidle');
    await expect(page.getByTestId('ferris-badge-does_not_compile')).toContainText(
      'Không biên dịch được'
    );
    await expect(page.getByTestId('ferris-badge-panics')).toContainText('Gây Panic lúc chạy');
    await expect(page.getByTestId('ferris-badge-not_desired_behavior')).toContainText(
      'Chưa đúng ý muốn'
    );

    await page.goto('/book/ch03-02-data-types');
    await page.waitForLoadState('networkidle');
    await expect(page.getByTestId('ferris-badge-panics')).toBeVisible();
  });

  test('Bilingual glossary <Term> tooltip opens on click/tap and displays definition', async ({
    page,
  }) => {
    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    const termTrigger = page.getByTestId('term-ownership').first();
    await expect(termTrigger).toBeVisible();

    // Clicking/tapping a <Term> button must open the bilingual glossary popover (not immediately toggle it closed)
    await termTrigger.click();

    const termPopover = page.getByTestId('term-popover-ownership').first();
    await expect(termPopover).toBeVisible();
    await expect(termPopover).toContainText('Ownership');
    await expect(termPopover).toContainText('Quyền sở hữu');
    await expect(termPopover).toContainText('Tập quy tắc quản lý bộ nhớ');

    // Popover must stay clamped inside the viewport horizontally (Desktop & Mobile)
    const popoverBox = await termPopover.boundingBox();
    const viewport = page.viewportSize();
    expect(popoverBox).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect(popoverBox!.x).toBeGreaterThanOrEqual(0);
    expect(popoverBox!.x + popoverBox!.width).toBeLessThanOrEqual(viewport!.width + 1);

    // Close via Escape
    await page.keyboard.press('Escape');
    await expect(termPopover).toBeHidden();
  });

  test('LessonQuiz displays Vietnamese explanations for wrong and right answers and supports reset', async ({
    page,
  }) => {
    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    const quiz = page.getByTestId('lesson-quiz');
    await expect(quiz).toBeVisible();
    await expect(quiz.getByTestId('quiz-submit')).toBeDisabled();

    // Verify inline backticks in LessonQuiz render as <code> elements without raw backticks
    const q1 = quiz.getByTestId('quiz-question-1');
    await expect(q1.locator('code').first()).toBeVisible();
    await expect(q1).not.toContainText('`');

    // Q0: correctIndex is 1 -> pick wrong option 0; Q1: correctIndex is 0 -> pick right option 0
    await quiz.getByTestId('quiz-q0-opt0').click();
    await quiz.getByTestId('quiz-q1-opt0').click();
    await expect(quiz.getByTestId('quiz-submit')).toBeEnabled();
    await quiz.getByTestId('quiz-submit').click();

    await expect(quiz.getByTestId('quiz-score')).toContainText('1 / 2 câu đúng');
    await expect(quiz.getByTestId('quiz-explanation-0')).toContainText('Chưa đúng.');
    await expect(quiz.getByTestId('quiz-explanation-0')).toContainText(
      'giải phóng cùng một vùng nhớ Heap hai lần'
    );
    await expect(quiz.getByTestId('quiz-explanation-1')).toContainText('Chính xác!');
    await expect(quiz.getByTestId('quiz-explanation-1')).toContainText('Copy');

    // Reset and answer both correctly
    await quiz.getByTestId('quiz-reset').click();
    await quiz.getByTestId('quiz-q0-opt1').click();
    await quiz.getByTestId('quiz-q1-opt0').click();
    await quiz.getByTestId('quiz-submit').click();
    await expect(quiz.getByTestId('quiz-score')).toContainText('2 / 2 câu đúng');
    await expect(quiz.getByTestId('quiz-explanation-0')).toContainText('Chính xác!');
    await expect(quiz.getByTestId('quiz-explanation-1')).toContainText('Chính xác!');
  });

  test('ProgressToggle updates Sidebar checkmark and Home Dashboard continue card & percentage', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/book/ch04-01-what-is-ownership');
    await page.waitForLoadState('networkidle');

    const progressToggle = page.getByTestId('progress-toggle');
    await expect(progressToggle).toHaveAttribute('aria-pressed', 'false');
    await expect(progressToggle).toContainText('Đánh dấu đã hiểu');

    await progressToggle.click();
    await expect(progressToggle).toHaveAttribute('aria-pressed', 'true');
    await expect(progressToggle).toContainText('Đã hiểu · Hoàn thành ✓');

    // Verify checkmark and count in Sidebar
    if (isMobile) {
      await page.getByTestId('mobile-toc-toggle').click();
      const drawer = page.getByTestId('mobile-toc-drawer');
      await expect(drawer.getByTestId('sidebar-progress')).toContainText('1 / 110 bài');
      await expect(drawer.getByTestId('toc-completed-ch04-01-what-is-ownership')).toBeVisible();
      await drawer.getByRole('button', { name: 'Đóng mục lục' }).click();
    } else {
      await expect(page.getByTestId('sidebar-progress')).toContainText('1 / 110 bài');
      await expect(page.getByTestId('toc-completed-ch04-01-what-is-ownership')).toBeVisible();
      await expect(page.getByTestId('header-progress-badge')).toContainText('1%');
    }

    // Navigate to Home page and verify "Tiếp tục bài đang học" + % hoàn thành
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const continueCard = page.getByTestId('continue-learning-card');
    await expect(continueCard).toContainText('Tiếp tục bài đang học');
    await expect(continueCard).toContainText('4.1 Ownership là gì?');
    await expect(continueCard.getByTestId('continue-learning-link')).toHaveAttribute(
      'href',
      '/book/ch04-01-what-is-ownership'
    );

    const summaryCard = page.getByTestId('dashboard-progress-summary');
    await expect(summaryCard).toContainText('1%');
    await expect(summaryCard).toContainText('1 / 110 bài');

    // Chặng 2 (core) track card should show 1 completed lesson
    const coreTrack = page.getByTestId('track-card-core');
    await expect(coreTrack).toContainText('Hoàn thành: 1/');
  });
});
