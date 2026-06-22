// pages/DashboardPage.ts
// Authenticated landing — greets the user, surfaces their registered events,
// and exposes the "Create event" CTA for organisers.
//
// UNVERIFIED: requires authenticated session. Locators were inferred from
// typical event-platform semantics. Confirm against the live /dashboard DOM
// in the next pass and tighten the regexes / role targets as needed.

import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { CreateEventPage } from './CreateEventPage';
import { EventsPage } from './EventsPage';
import { ProfilePage } from './ProfilePage';

export class DashboardPage extends BasePage {
  private readonly greeting = this.page.getByRole('heading', { level: 1 }).first();
  private readonly createEventButton = this.page.getByRole('button', { name: /create event|new event/i }).first();
  private readonly browseEventsLink = this.page.getByRole('link', { name: /browse events|all events/i }).first();
  // The post-login header on the live AUT exposes a "Logout" button
  // directly (verified against the running app) — there is no
  // account-menu trigger to open first. The previous regex
  // /account|profile|menu/i matched nothing and timed out.
  private readonly accountMenuButton = this.page.getByRole('button', { name: /^admin$/i });
  // Sign-out is the visible "Logout" button in the header.
  private readonly signOutButton = this.page.getByRole('button', { name: /^log\s*out$|^sign\s*out$/i });
  private readonly myEventsRegion = this.page.getByRole('region', { name: /my events|registered/i }).first();

  constructor(page: Page) {
    super(page);
  }

  getGreeting(): Locator {
    return this.greeting;
  }

  getMyEvents(): Locator {
    return this.myEventsRegion;
  }

  getSignOutButton(): Locator {
    return this.signOutButton;
  }

  getAccountMenuButton(): Locator {
    return this.accountMenuButton;
  }

  async openAccountMenu(): Promise<void> {
    await this.accountMenuButton.click();
  }

  async clickCreateEvent(): Promise<CreateEventPage> {
    return this.step('Click Create Event', async () => {
      await this.createEventButton.click();
      return new CreateEventPage(this.page);
    });
  }

  async goToEvents(): Promise<EventsPage> {
    return this.step('Go to events listing', async () => {
      await this.browseEventsLink.click();
      return new EventsPage(this.page);
    });
  }

  async openProfile(): Promise<ProfilePage> {
    return this.step('Open profile', async () => {
      await this.openAccountMenu();
      await this.page.getByRole('link', { name: /profile/i }).first().click();
      return new ProfilePage(this.page);
    });
  }

  async signOut(): Promise<void> {
    await this.step('Sign out', async () => {
      // The "Logout" button is visible directly in the post-login header;
      // no menu trigger to open first.
      await this.signOutButton.click();
    });
  }
}
