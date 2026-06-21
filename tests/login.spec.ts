// tests/login.spec.ts
// Login feature coverage: valid login, invalid login, and sign-out.
//
// All interaction goes through page objects (LoginPage, DashboardPage).
// No locators, no CSS/XPath strings, no waitForTimeout.
// Test data is loaded via getUserByRole — never hard-coded.
//
// Assertions are content-based (page-object Locators) rather than URL-based.
// This matches CLAUDE.md §5.1 (no locators in tests, no raw page.goto) and
// catches more real regressions: a page at /dashboard with no greeting is a
// bug, and a URL-only test would miss it.

import { test, expect } from '../fixtures/test-fixtures';
import { getUserByRole } from '../test-data';

test.describe('Login', () => {
  test('lands the user on the dashboard after entering valid credentials', { tag: '@smoke' }, async ({ loginPage }) => {
    const user = getUserByRole('user');

    await test.step('arrange — open the login page', async () => {
      await expect(loginPage.getHeading()).toBeVisible();
      await expect(loginPage.getError()).toBeHidden();
    });

    await test.step('act — submit valid credentials', async () => {
      // Capture the return value so the assert step has a handle on the
      // post-login page object.
      const dashboard = await loginPage.loginAs(user);
      // Probe immediately so a wrong-credential path fails the act step
      // (and the test) with a clear "greeting not visible" message.
      await expect(dashboard.getGreeting()).toBeVisible();
    });

    await test.step('assert — the login form is no longer rendered', async () => {
      // loginPage wraps the same underlying page; after loginAs() it now
      // points at the dashboard. The login form's heading and submit button
      // must no longer be on screen.
      await expect(loginPage.getHeading()).toBeHidden();
    });
  });

  test('shows an error and keeps the user on the login page when the password is wrong', { tag: '@regression' }, async ({ loginPage }) => {
    const user = getUserByRole('user');

    await test.step('arrange — open the login page', async () => {
      await expect(loginPage.getHeading()).toBeVisible();
      await expect(loginPage.getError()).toBeHidden();
    });

    await test.step('act — submit a valid email with a wrong password', async () => {
      await loginPage.fillEmail(user.email);
      await loginPage.fillPassword('definitely-not-the-password');
      await loginPage.submit();
    });

    await test.step('assert — error is shown and the login form is still rendered', async () => {
      await expect(loginPage.getError()).toBeVisible();
      await expect(loginPage.getError()).toContainText(/invalid|incorrect|wrong|credentials/i);
      await expect(loginPage.getHeading()).toBeVisible();
    });
  });

  test('signs the user out and returns them to a logged-out state', { tag: '@smoke' }, async ({ loggedInUser }) => {
    await test.step('arrange — confirm the dashboard is rendered for the authenticated user', async () => {
      await expect(loggedInUser.getGreeting()).toBeVisible();
    });

    await test.step('act — sign out from the account menu', async () => {
      await loggedInUser.signOut();
    });

    await test.step('assert — the dashboard greeting is no longer rendered', async () => {
      await expect(loggedInUser.getGreeting()).toBeHidden();
    });
  });
});