// pages/ProfilePage.ts
// User profile: read-only fields plus an "Edit profile" affordance.

import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { DashboardPage } from './DashboardPage';

export class ProfilePage extends BasePage {
  private readonly heading = this.page.getByRole('heading', { level: 1 }).first();
  // UNVERIFIED: the AUT may not expose `data-testid="profile-display-name"`
  // or `data-testid="profile-email"`. The `.or(...)` falls back to a
  // role-/text-based locator so the page object still resolves when the
  // testids are absent. Next pass: confirm against /profile and drop the
  // fallback if the testids are confirmed.
  private readonly displayNameValue = this.page
    .getByTestId('profile-display-name')
    .or(this.page.getByText(/display name|full name/i))
    .first();
  private readonly emailValue = this.page
    .getByTestId('profile-email')
    .or(this.page.getByText(/^email$/i))
    .first();
  private readonly editButton = this.page.getByRole('button', { name: /edit profile|edit/i }).first();
  private readonly backToDashboardLink = this.page.getByRole('link', { name: /dashboard/i }).first();

  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.step('Open profile page', async () => {
      await this.page.goto('/profile');
      await this.waitForPageLoad();
    });
  }

  getHeading(): Locator {
    return this.heading;
  }

  getDisplayName(): Locator {
    return this.displayNameValue;
  }

  getEmail(): Locator {
    return this.emailValue;
  }

  async clickEdit(): Promise<void> {
    await this.editButton.click();
  }

  async backToDashboard(): Promise<DashboardPage> {
    return this.step('Back to dashboard', async () => {
      await this.backToDashboardLink.click();
      return new DashboardPage(this.page);
    });
  }
}
