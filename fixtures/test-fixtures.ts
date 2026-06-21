// fixtures/test-fixtures.ts
// Single import surface for specs. Re-exports `test` and `expect` from
// @playwright/test (with our custom fixtures merged in) so that
//
//   import { test, expect } from '../fixtures/test-fixtures';
//
// gives the spec every custom fixture below.

import { test as base, expect, type APIRequestContext, type Page } from '@playwright/test';

import { HomePage } from '../pages/HomePage';
import { EventsPage } from '../pages/EventsPage';
import { EventDetailsPage } from '../pages/EventDetailsPage';
import { LoginPage } from '../pages/LoginPage';
import { SignupPage } from '../pages/SignupPage';
import { DashboardPage } from '../pages/DashboardPage';

import { getUserByRole } from '../test-data';
import { getBaseUrl, getAdminEmail, getAdminPassword } from '../utils/env';
import { logger } from '../utils/log';

type Fixtures = {
  // Public page objects — initialised and on the right URL.
  homePage: HomePage;
  eventsPage: EventsPage;
  eventDetailsPage: EventDetailsPage;
  loginPage: LoginPage;
  signupPage: SignupPage;

  // Authenticated contexts. These are page objects the test can act on after
  // login has already been performed by the fixture.
  loggedInUser: DashboardPage;
  loggedInAdmin: DashboardPage;

  // Reusable API context (Playwright's request fixture is already injected on
  // each test; this is a thin alias with our logger attached for clarity).
  apiContext: APIRequestContext;
};

export const test = base.extend<Fixtures>({
  apiContext: async ({ request }, use) => {
    logger.info('apiContext fixture initialised', { baseURL: getBaseUrl() });
    await use(request);
  },

  homePage: async ({ page }, use) => {
    const home = new HomePage(page);
    await home.open();
    await use(home);
  },

  eventsPage: async ({ page }, use) => {
    const events = new EventsPage(page);
    await events.open();
    await use(events);
  },

  eventDetailsPage: async ({ page }, use) => {
    // Default to the first event in the listing. Specs that need a specific
    // event should call EventsPage.open() + openEvent(title) and discard this.
    const events = new EventsPage(page);
    await events.open();
    const firstTitle = 'QA Summit 2026';
    const details = await events.openEvent(firstTitle);
    await use(details);
  },

  loginPage: async ({ page }, use) => {
    const login = new LoginPage(page);
    await login.open();
    await use(login);
  },

  signupPage: async ({ page }, use) => {
    const signup = new SignupPage(page);
    await signup.open();
    await use(signup);
  },

  loggedInUser: async ({ page }, use) => {
    const login = new LoginPage(page);
    await login.open();
    const user = getUserByRole('user');
    const dashboard = await login.loginAs(user);
    await use(dashboard);
  },

  loggedInAdmin: async ({ page }, use) => {
    const login = new LoginPage(page);
    await login.open();
    const admin = getUserByRole('admin');
    logger.info('loggedInAdmin fixture: using admin email', { email: admin.email || getAdminEmail() });
    const dashboard = await login.loginAs({
      ...admin,
      email: admin.email || getAdminEmail(),
      password: admin.password || getAdminPassword(),
    });
    await use(dashboard);
  },
});

export { expect };

/** Helper for specs that need to act on a `Page` directly (rare). */
export type { Page };
