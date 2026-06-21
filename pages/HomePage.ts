// pages/HomePage.ts
// Landing page. Renders the global header, hero, and featured event carousel.

import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { EventsPage } from './EventsPage';
import { LoginPage } from './LoginPage';
import { SignupPage } from './SignupPage';

export class HomePage extends BasePage {
  // Header
  private readonly header = this.page.getByRole('banner');
  private readonly homeLink = this.header.getByRole('link', { name: /home/i }).first();
  private readonly eventsLink = this.header.getByRole('link', { name: /events/i }).first();
  private readonly loginLink = this.header.getByRole('link', { name: /^login$/i }).first();
  private readonly signupLink = this.header.getByRole('link', { name: /sign\s*up/i }).first();
  private readonly userMenuButton = this.header.getByRole('button', { name: /account|profile|menu/i }).first();

  // Hero — scoped to <main> so the brand mark inside the global <header>
  // banner cannot collide with the hero heading.
  private readonly heroHeading = this.page.getByRole('main').getByRole('heading', { level: 1 }).first();
  private readonly browseEventsButton = this.page.getByRole('link', { name: /browse events/i }).first();

  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.step('Open home page', async () => {
      await this.page.goto('/');
      await this.waitForPageLoad();
    });
  }

  // ── Queries ─────────────────────────────────────────────────────────────
  getHeroHeading(): Locator {
    return this.heroHeading;
  }

  getUserMenuButton(): Locator {
    return this.userMenuButton;
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goToEvents(): Promise<EventsPage> {
    return this.step('Navigate to Events', async () => {
      await this.eventsLink.click();
      return new EventsPage(this.page);
    });
  }

  async goToLogin(): Promise<LoginPage> {
    return this.step('Navigate to Login', async () => {
      await this.loginLink.click();
      return new LoginPage(this.page);
    });
  }

  async goToSignup(): Promise<SignupPage> {
    return this.step('Navigate to Signup', async () => {
      await this.signupLink.click();
      return new SignupPage(this.page);
    });
  }

  async clickBrowseEvents(): Promise<EventsPage> {
    return this.step('Click Browse Events', async () => {
      await this.browseEventsButton.click();
      return new EventsPage(this.page);
    });
  }

  // Unused-but-available so subclasses / tests can introspect header
  getHomeLink(): Locator {
    return this.homeLink;
  }
}
