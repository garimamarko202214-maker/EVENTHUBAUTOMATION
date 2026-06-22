// pages/LoginPage.ts
// Email + password login form.

import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { DashboardPage } from './DashboardPage';
import { SignupPage } from './SignupPage';
import type { User } from '../test-data';

export class LoginPage extends BasePage {
  private readonly heading = this.page.getByRole('heading', { name: /log\s*in|sign\s*in/i }).first();
  private readonly emailInput = this.page.getByLabel(/^email$/i).first();
  private readonly passwordInput = this.page.getByLabel(/^password$/i).first();
  private readonly submitButton = this.page.getByRole('button', { name: /^log\s*in$|^sign\s*in$/i }).first();
  private readonly signupLink = this.page.getByRole('link', { name: /sign\s*up|create account/i }).first();
  // Scope the error alert to the login form so it does not match the
  // Next.js <div role="alert" id="__next-route-announcer__"> that is
  // rendered on every route. The AUT renders the announcer with
  // role="alert" and aria-live="assertive", so a page-level getByRole('alert')
  // always resolves to that empty div and any toBeHidden() check is
  // tautologically false. Scoping to the form excludes the announcer.
  private readonly errorAlert = this.page.locator('form').getByRole('alert');

  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.step('Open login page', async () => {
      await this.page.goto('/login');
      await this.waitForPageLoad();
    });
  }

  // ── Queries ─────────────────────────────────────────────────────────────
  getError(): Locator {
    return this.errorAlert;
  }

  getHeading(): Locator {
    return this.heading;
  }

  // ── Actions ─────────────────────────────────────────────────────────────
  async fillEmail(value: string): Promise<void> {
    await this.emailInput.fill(value);
  }

  async fillPassword(value: string): Promise<void> {
    await this.passwordInput.fill(value);
  }

  /**
   * Atomic submit. Returns the next page object so callers can keep chaining.
   * Tests should assert on the landing page (e.g., Dashboard URL) rather than
   * calling this directly without context.
   */
  async submit(): Promise<DashboardPage> {
    return this.step('Submit login form', async () => {
      await this.submitButton.click();
      return new DashboardPage(this.page);
    });
  }

  // ── Composite flow ─────────────────────────────────────────────────────
  /** Composite: fill credentials for a User and submit. */
  async loginAs(user: User): Promise<DashboardPage> {
    return this.step(`Log in as ${user.email}`, async () => {
      await this.fillEmail(user.email);
      await this.fillPassword(user.password);
      return this.submit();
    });
  }

  async goToSignup(): Promise<SignupPage> {
    return this.step('Go to Signup', async () => {
      await this.signupLink.click();
      return new SignupPage(this.page);
    });
  }
}
