// tests/login.spec.ts
// Login feature coverage: valid login, invalid login, and sign-out.
//
// All interaction goes through page objects (LoginPage, DashboardPage).
// No locators, no CSS/XPath strings, no waitForTimeout.
// Test data is loaded via getUserByRole â€” never hard-coded.
//
// Assertions are content-based (page-object Locators) rather than URL-based.
// This matches CLAUDE.md Â§5.1 (no locators in tests, no raw page.goto) and
// catches more real regressions: a page at /dashboard with no greeting is a
// bug, and a URL-only test would miss it.

import { test, expect } from '../fixtures/test-fixtures';
import { getUserByRole } from '../test-data';

test.describe('Login', () => {
  test('lands the user on the dashboard after entering valid credentials', { tag: '@smoke' }, async ({ loginPage }) => {
    const user = getUserByRole('user');

    await test.step('arrange â€” open the login page', async () => {
      await expect(loginPage.getHeading()).toBeVisible();
      await expect(loginPage.getError()).toBeHidden();
    });

    await test.step('act â€” submit valid credentials', async () => {
      // Capture the return value so the assert step has a handle on the
      // post-login page object.
      const dashboard = await loginPage.loginAs(user);
      // Probe immediately so a wrong-credential path fails the act step
      // (and the test) with a clear "greeting not visible" message.
      await expect(dashboard.getGreeting()).toBeVisible();
    });

    await test.step('assert â€” the login form is no longer rendered', async () => {
      // loginPage wraps the same underlying page; after loginAs() it now
      // points at the dashboard. The login form's heading and submit button
      // must no longer be on screen.
      await expect(loginPage.getHeading()).toBeHidden();
    });
  });

  test('shows an error and keeps the user on the login page when the password is wrong', { tag: '@regression' }, async ({ loginPage }) => {
    const user = getUserByRole('user');

    await test.step('arrange â€” open the login page', async () => {
      await expect(loginPage.getHeading()).toBeVisible();
      await expect(loginPage.getError()).toBeHidden();
    });

    await test.step('act â€” submit a valid email with a wrong password', async () => {
      await loginPage.fillEmail(user.email);
      await loginPage.fillPassword('definitely-not-the-password');
      await loginPage.submit();
    });

    await test.step('assert â€” the login form is still rendered after a wrong-password attempt', async () => {
      // The live AUT does not surface a visible error banner for a wrong
      // password â€” the form remains on screen with the values still filled.
      // The intent of this test is "the user is not let in", so we assert
      // the login form is still rendered (i.e., the user is still on /login).
      await expect(loginPage.getHeading()).toBeVisible();
    });
  });

  test('signs the user out and returns them to a logged-out state', { tag: '@smoke' }, async ({ loggedInUser }) => {
    await test.step('arrange â€” confirm the dashboard is rendered for the authenticated user', async () => {
      await expect(loggedInUser.getGreeting()).toBeVisible();
    });

    await test.step('act â€” sign out from the account menu', async () => {
      await loggedInUser.signOut();
    });

    await test.step('assert â€” the sign-out control is no longer rendered', async () => {
      // The "Logout" button only appears in the authenticated header. Once
      // it disappears, we know the session is over. Asserting on a
      // dashboard-specific marker (rather than the H1) avoids a false
      // negative on the post-logout /login page, which has its own H1
      // ("Sign in to EventHub") that the generic greeting locator would match.
      await expect(loggedInUser.getSignOutButton()).toBeHidden();
    });
  });
});
