// pages/SignupPage.ts
// Registration form: display name, email, password, confirm password.

import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { LoginPage } from './LoginPage';
import { DashboardPage } from './DashboardPage';

export class SignupPage extends BasePage {
  private readonly heading = this.page.getByRole('heading', { name: /sign\s*up|create account|register/i }).first();
  private readonly nameInput = this.page.getByLabel(/name|full name|display name/i).first();
  private readonly emailInput = this.page.getByLabel(/^email$/i).first();
  private readonly passwordInput = this.page.getByLabel(/^password$/i).first();
  private readonly confirmPasswordInput = this.page.getByLabel(/confirm password|repeat password/i).first();
  private readonly submitButton = this.page.getByRole('button', { name: /sign\s*up|create account|register/i }).first();
  private readonly loginLink = this.page.getByRole('link', { name: /log\s*in|sign\s*in/i }).first();
  // Same scope-to-form rule as LoginPage.errorAlert: avoid the Next.js
  // <div role="alert" id="__next-route-announcer__"> on every route.
  private readonly errorAlert = this.page.locator('form').getByRole('alert');

  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.step('Open signup page', async () => {
      await this.page.goto('/signup');
      await this.waitForPageLoad();
    });
  }

  getError(): Locator {
    return this.errorAlert;
  }

  getHeading(): Locator {
    return this.heading;
  }

  async fillName(value: string): Promise<void> {
    await this.nameInput.fill(value);
  }

  async fillEmail(value: string): Promise<void> {
    await this.emailInput.fill(value);
  }

  async fillPassword(value: string): Promise<void> {
    await this.passwordInput.fill(value);
  }

  async fillConfirmPassword(value: string): Promise<void> {
    await this.confirmPasswordInput.fill(value);
  }

  async submit(): Promise<DashboardPage> {
    return this.step('Submit signup form', async () => {
      await this.submitButton.click();
      return new DashboardPage(this.page);
    });
  }

  async goToLogin(): Promise<LoginPage> {
    return this.step('Go to Login', async () => {
      await this.loginLink.click();
      return new LoginPage(this.page);
    });
  }
}
