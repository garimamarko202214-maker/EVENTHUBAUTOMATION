// pages/BasePage.ts
// Abstract base for all page objects. Provides small, page-agnostic helpers
// and a `step()` wrapper around Playwright's test.step so page objects can
// emit reportable phases without importing `test` directly into every file.
//
// Page objects do NOT call `expect()` here. The base only offers *actions* and
// *queries*. Assertions live in tests.

import { test, type Locator, type Page } from '@playwright/test';

export abstract class BasePage {
  protected readonly page: Page;

  protected constructor(page: Page) {
    this.page = page;
  }

  /** Run `body` inside a Playwright reportable step. */
  protected async step<T>(name: string, body: () => Promise<T>): Promise<T> {
    return test.step(name, body);
  }

  /** Wait until the document is fully loaded. */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('load');
  }

  /** Current page title. */
  async getTitle(): Promise<string> {
    return this.page.title();
  }

  /** Current URL. */
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  /** Wait until the URL matches a pattern. */
  async waitForUrl(url: RegExp | string): Promise<void> {
    await this.page.waitForURL(url);
  }

  /** Save a screenshot into the project's screenshots/ folder. */
  async takeScreenshot(name: string): Promise<void> {
    const safe = name.replace(/[^a-z0-9-_]/gi, '_');
    await this.page.screenshot({ path: `screenshots/${safe}.png`, fullPage: true });
  }

  /** Convenience: returns true when a locator is currently visible. */
  async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }
}
