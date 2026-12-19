import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe.configure({ mode: 'serial' });
test.describe('Release Readiness Full-Stack & UI Audit', () => {
  const suffix = Date.now().toString(36).slice(-5);
  const loginA = `rel_a_${suffix}`;
  const loginB = `rel_b_${suffix}`;
  const loginEve = `rel_e_${suffix}`;
  const password = 'ReleasePass123!';

  let tokenA = '';
  let tokenB = '';
  let tokenEve = '';
  let coupleId = '';

  test('1. Register users, pair couple, and verify live security boundaries (PoC)', async ({ request }) => {
    const regA = await request.post(`${BASE_URL}/api/auth/register`, {
      data: { login: loginA, password, name: 'Алексей', gender: 'male' },
    });
    expect(regA.status()).toBe(201);
    const dataA = await regA.json();
    tokenA = dataA.token;
    expect(tokenA).toBeTruthy();

    const regB = await request.post(`${BASE_URL}/api/auth/register`, {
      data: { login: loginB, password, name: 'Мария', gender: 'female' },
    });
    expect(regB.status()).toBe(201);
    const dataB = await regB.json();
    tokenB = dataB.token;

    const regEve = await request.post(`${BASE_URL}/api/auth/register`, {
      data: { login: loginEve, password, name: 'Посторонний', gender: 'female' },
    });
    expect(regEve.status()).toBe(201);
    const dataEve = await regEve.json();
    tokenEve = dataEve.token;

    // Pair A and B via pair request + accept
    const reqRes = await request.post(`${BASE_URL}/api/pair/request`, {
      headers: { Authorization: `Bearer ${tokenA}` },
      data: { fromLogin: loginA, toLogin: loginB },
    });
    expect(reqRes.status()).toBe(201);

    const accRes = await request.post(`${BASE_URL}/api/pair/accept`, {
      headers: { Authorization: `Bearer ${tokenB}` },
      data: { fromLogin: loginA, toLogin: loginB },
    });
    expect(accRes.ok()).toBeTruthy();

    coupleId = [loginA, loginB].sort().join('_');

    // PoC 1: Eve attempts spoofed senderLogin on /api/couple/touch -> 403
    const spoofTouch = await request.post(`${BASE_URL}/api/couple/touch`, {
      headers: { Authorization: `Bearer ${tokenEve}` },
      data: { senderLogin: loginB, targetLogin: loginA, actionType: 'hug' },
    });
    expect(spoofTouch.status()).toBe(403);

    // PoC 2: Eve attempts sending touch to non-partner -> 403
    const strangerTouch = await request.post(`${BASE_URL}/api/couple/touch`, {
      headers: { Authorization: `Bearer ${tokenEve}` },
      data: { senderLogin: loginEve, targetLogin: loginA, actionType: 'hug' },
    });
    expect(strangerTouch.status()).toBe(403);

    // Positive control: Paired user A sends touch to real partner B -> 200
    const validTouch = await request.post(`${BASE_URL}/api/couple/touch`, {
      headers: { Authorization: `Bearer ${tokenA}` },
      data: { senderLogin: loginA, targetLogin: loginB, actionType: 'hug' },
    });
    expect(validTouch.status()).toBe(200);

    // PoC 3: Eve attempts forged coupleId chat read & write -> 403
    const forgedCouple = [loginA, loginEve].sort().join('_');
    const chatRead = await request.get(`${BASE_URL}/api/chat/messages/${forgedCouple}`, {
      headers: { Authorization: `Bearer ${tokenEve}` },
    });
    expect(chatRead.status()).toBe(403);

    const chatWrite = await request.post(`${BASE_URL}/api/chat/messages`, {
      headers: { Authorization: `Bearer ${tokenEve}` },
      data: { coupleId: forgedCouple, senderLogin: loginEve, content: 'Unpaired probe' },
    });
    expect(chatWrite.status()).toBe(403);

    // Positive control: Paired user A posts and reads own couple chat -> 201 / 200
    const validChat = await request.post(`${BASE_URL}/api/chat/messages`, {
      headers: { Authorization: `Bearer ${tokenA}` },
      data: { coupleId, senderLogin: loginA, content: 'Привет, любимая!' },
    });
    expect(validChat.status()).toBe(201);

    // PoC 4: Unknown /api route returns JSON 404 (never falls through to HTML)
    const unknownApi = await request.get(`${BASE_URL}/api/release-nonexistent-endpoint`);
    expect(unknownApi.status()).toBe(404);
    const unknownBody = await unknownApi.json();
    expect(unknownBody.code).toBe('NOT_FOUND');

    // PoC 5: Client error logger accepts bounded report and never writes client-errors.log
    const logRes = await request.post(`${BASE_URL}/api/log-error`, {
      data: { type: 'error', message: 'Synthetic test error' },
    });
    expect(logRes.status()).toBe(200);
    expect(fs.existsSync(path.join(process.cwd(), 'client-errors.log'))).toBe(false);

    // Create shared pet so dashboard pet widget & SVG sprite render
    const birthRes = await request.post(`${BASE_URL}/api/pet/birth`, {
      headers: { Authorization: `Bearer ${tokenA}` },
      data: { species: 'dog', name: 'Лучик' },
    });
    expect(birthRes.ok()).toBeTruthy();
  });

  test('2. Mobile (390px) & Desktop (1280px) UI walkthrough: zero errors, zero 404s, dark mode & layout checks', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();

    const pageErrors: string[] = [];
    const failedResponses: string[] = [];

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().includes('/api/ai/health')) {
        failedResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    // Inject authenticated paired user + user-scoped onboarded flags
    await page.addInitScript(({ token, login, partner }) => {
      localStorage.setItem('loop_auth_token', JSON.stringify(token));
      localStorage.setItem('together_current_user', JSON.stringify({
        id: `u_${login}`,
        login,
        name: 'Алексей',
        gender: 'male',
        partnerLogin: partner,
      }));
      localStorage.setItem('together_onboarded', JSON.stringify(true));
      localStorage.setItem('together_ios_prompt_dismissed', JSON.stringify(true));
    }, { token: tokenA, login: loginA, partner: loginB });

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Check zero horizontal overflow on 390px mobile viewport
    const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(mobileOverflow).toBeLessThanOrEqual(2);

    // Test dark mode toggle actually flips .dark class and theme attribute
    const themeBtn = page.locator('#header-theme-btn');
    await expect(themeBtn).toBeVisible();
    const initialIsDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    await themeBtn.click();
    await page.waitForTimeout(300);
    const toggledIsDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(toggledIsDark).toBe(!initialIsDark);

    // Verify pet sprite loaded without broken image (if rendered on dashboard)
    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img'))
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.src)
    );
    expect(brokenImages).toEqual([]);

    // Navigate through all mobile bottom navigation tabs and confirm zero runtime errors
    const tabs = ['Мы', 'Тесты', 'Свидания', 'Чат', 'Профиль', 'Главная'];
    for (const label of tabs) {
      const btn = page.locator('nav button', { hasText: label }).first();
      if (await btn.isVisible().catch(() => false)) {
        await btn.click();
        await page.waitForTimeout(600);
        const tabOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(tabOverflow).toBeLessThanOrEqual(2);
      }
    }

    // Switch to Desktop viewport (1280x800) and confirm sidebar renders cleanly
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(500);
    await expect(page.locator('aside')).toBeVisible();
    const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(desktopOverflow).toBeLessThanOrEqual(2);

    expect(pageErrors).toEqual([]);
    expect(failedResponses).toEqual([]);
    await context.close();
  });
});
