// pages/EventDetailsPage.ts
// Single event view. Shows full description, schedule, location, and a
// Register / Edit button depending on the viewer's role.

import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class EventDetailsPage extends BasePage {
  private readonly titleHeading = this.page.getByRole('heading', { level: 1 }).first();
  private readonly descriptionRegion = this.page.getByRole('region', { name: /description/i }).first();
  private readonly scheduleRegion = this.page.getByRole('region', { name: /schedule/i }).first();
  private readonly locationRegion = this.page.getByRole('region', { name: /location/i }).first();
  private readonly registerButton = this.page.getByRole('button', { name: /^register$/i }).first();
  private readonly editButton = this.page.getByRole('button', { name: /^edit$/i }).first();
  private readonly confirmationToast = this.page.getByRole('status').first();

  constructor(page: Page) {
    super(page);
  }

  // ── Queries ─────────────────────────────────────────────────────────────
  // Renamed from getTitle() to avoid shadowing BasePage.getTitle() (which
  // returns the document title as a string).
  getTitleHeading(): Locator {
    return this.titleHeading;
  }

  getDescription(): Locator {
    return this.descriptionRegion;
  }

  getSchedule(): Locator {
    return this.scheduleRegion;
  }

  getLocation(): Locator {
    return this.locationRegion;
  }

  getConfirmationToast(): Locator {
    return this.confirmationToast;
  }

  // ── Actions ─────────────────────────────────────────────────────────────
  async register(): Promise<void> {
    await this.step('Click Register', async () => {
      await this.registerButton.click();
    });
  }

  async clickEdit(): Promise<void> {
    await this.step('Click Edit', async () => {
      await this.editButton.click();
    });
  }
}
