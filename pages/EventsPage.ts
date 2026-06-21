// pages/EventsPage.ts
// Event listing with search and category filter. Each event is rendered as a
// card with a title, date, location, and a "View details" link.

import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { EventDetailsPage } from './EventDetailsPage';
import { CreateEventPage } from './CreateEventPage';

export class EventsPage extends BasePage {
  // Toolbar
  private readonly searchBox = this.page.getByRole('searchbox', { name: /search/i }).first();
  private readonly categoryCombobox = this.page.getByRole('combobox', { name: /category/i }).first();
  private readonly newEventButton = this.page.getByRole('button', { name: /new event|create event/i }).first();

  // Listing
  private readonly eventCards = this.page.getByRole('article').filter({ hasText: /.+/ });
  private readonly resultCount = this.page.getByRole('status').first();

  // Empty / error
  private readonly emptyHeading = this.page.getByRole('heading', { name: /no events found/i }).first();

  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.step('Open events listing', async () => {
      await this.page.goto('/events');
      await this.waitForPageLoad();
    });
  }

  // ── Queries ─────────────────────────────────────────────────────────────
  getEventCard(title: string): Locator {
    return this.eventCards.filter({ hasText: title });
  }

  getEmptyState(): Locator {
    return this.emptyHeading;
  }

  getResultCount(): Locator {
    return this.resultCount;
  }

  // ── Actions ─────────────────────────────────────────────────────────────
  async search(query: string): Promise<void> {
    await this.step(`Search events for "${query}"`, async () => {
      await this.searchBox.fill(query);
    });
  }

  async clearSearch(): Promise<void> {
    await this.step('Clear search', async () => {
      await this.searchBox.fill('');
    });
  }

  async filterByCategory(category: string): Promise<void> {
    await this.step(`Filter by category "${category}"`, async () => {
      await this.categoryCombobox.selectOption({ label: category });
    });
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async openEvent(title: string): Promise<EventDetailsPage> {
    return this.step(`Open event "${title}"`, async () => {
      const card = this.getEventCard(title);
      await card.getByRole('link', { name: /view details|view event/i }).first().click();
      return new EventDetailsPage(this.page);
    });
  }

  async clickNewEvent(): Promise<CreateEventPage> {
    return this.step('Click New Event', async () => {
      await this.newEventButton.click();
      return new CreateEventPage(this.page);
    });
  }
}
