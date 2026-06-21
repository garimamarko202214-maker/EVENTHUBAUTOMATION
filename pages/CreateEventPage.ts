// pages/CreateEventPage.ts
// Organiser form to create a new event.
//
// UNVERIFIED: requires authenticated session. Label strings (e.g., "Event
// title", "Start date", "Capacity") and the category combobox's option
// labels are inferred from typical event-platform semantics. Confirm against
// the live /events/new DOM in the next pass.

import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { EventDetailsPage } from './EventDetailsPage';

export class CreateEventPage extends BasePage {
  private readonly titleInput = this.page.getByLabel(/event title|^title$/i).first();
  private readonly descriptionInput = this.page.getByLabel(/description/i).first();
  private readonly locationInput = this.page.getByLabel(/location/i).first();
  private readonly startDateInput = this.page.getByLabel(/start date/i).first();
  private readonly endDateInput = this.page.getByLabel(/end date/i).first();
  private readonly categoryCombobox = this.page.getByRole('combobox', { name: /category/i }).first();
  private readonly capacityInput = this.page.getByLabel(/capacity/i).first();
  private readonly publishButton = this.page.getByRole('button', { name: /publish|create|save/i }).first();
  private readonly cancelLink = this.page.getByRole('link', { name: /cancel/i }).first();
  private readonly errorAlert = this.page.getByRole('alert').first();
  private readonly successToast = this.page.getByRole('status').first();

  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.step('Open create-event form', async () => {
      await this.page.goto('/events/new');
      await this.waitForPageLoad();
    });
  }

  getError(): Locator {
    return this.errorAlert;
  }

  getSuccessToast(): Locator {
    return this.successToast;
  }

  async fillTitle(value: string): Promise<void> {
    await this.titleInput.fill(value);
  }

  async fillDescription(value: string): Promise<void> {
    await this.descriptionInput.fill(value);
  }

  async fillLocation(value: string): Promise<void> {
    await this.locationInput.fill(value);
  }

  async fillStartDate(iso: string): Promise<void> {
    await this.startDateInput.fill(iso);
  }

  async fillEndDate(iso: string): Promise<void> {
    await this.endDateInput.fill(iso);
  }

  async selectCategory(category: string): Promise<void> {
    await this.categoryCombobox.selectOption({ label: category });
  }

  async fillCapacity(n: number): Promise<void> {
    await this.capacityInput.fill(String(n));
  }

  async publish(): Promise<EventDetailsPage> {
    return this.step('Publish event', async () => {
      await this.publishButton.click();
      return new EventDetailsPage(this.page);
    });
  }

  async cancel(): Promise<void> {
    await this.cancelLink.click();
  }
}
