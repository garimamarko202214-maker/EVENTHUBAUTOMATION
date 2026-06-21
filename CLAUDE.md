# CLAUDE.md — EventHub Automation Framework

Project-specific instructions for Claude (and any AI assistant) working in this repository.
Follow these rules whenever you write, edit, review, or refactor code in this project.

---

## 1. Project Overview

- **Application under test:** https://eventhub.rahulshettyacademy.com/events
- **Framework:** Playwright (Test runner + browser automation)
- **Language:** TypeScript (strict mode)
- **Pattern:** Page Object Model (POM)
- **Working directory:** `C:\Users\harsh\EventHubAutomation`
- **Purpose:** Production-ready automation suite for the EventHub platform — event creation, browsing, registration, user profile flows, and regression coverage.

---

## 2. Tech Stack (do not deviate)

| Layer | Choice |
|---|---|
| Test runner | `@playwright/test` |
| Language | TypeScript (ES2022+, strict) |
| Pattern | Page Object Model |
| Assertions | `expect()` from `@playwright/test` |
| Locators | Playwright Locator API (`page.getByRole`, `getByLabel`, `getByText`, `getByTestId`, `locator(...)`) |
| Reports | Playwright HTML + `reports/` artefacts |
| Screenshots | `screenshots/` (auto on failure) |

No Selenium, no Cypress, no third-party assertion libraries, no Mocha/Jest.

---

## 3. Folder Structure

```
EventHubAutomation/
├── .claude/
│   └── agents/
├── pages/              # Page Object classes (one per page/component)
├── tests/              # Test specs (*.spec.ts) — NO locators here
├── utils/              # Helpers (env, dates, string utils, API helpers)
├── fixtures/           # Playwright custom fixtures (extended test)
├── test-data/          # JSON / CSV / TS data sets
├── reports/            # Generated test reports
├── screenshots/        # Captured screenshots (incl. on failure)
├── resources/          # Static assets (images, fixtures for upload)
├── CLAUDE.md
├── README.md
├── playwright.config.ts
├── package.json
└── tsconfig.json
```

Rules:
- `pages/` contains **only** page object classes.
- `tests/` contains **only** spec files. Spec files import page objects — never the reverse.
- `utils/` is pure-function helpers. No Playwright `page` references unless wrapped in a fixture.
- `fixtures/` extends `test` from `@playwright/test`.

---

## 4. Page Object Model Rules

### 4.1 One class per page
- File name: `pages/<PageName>Page.ts` (e.g., `LoginPage.ts`, `EventsPage.ts`).
- Class name: `<PageName>Page`.
- Constructor receives a `Page` and stores it as `private readonly page: Page`.

### 4.2 Locators
- Locators are declared as `readonly` class properties using the Locator API.
- They are defined as expressions (lazy) — never resolved at construction time.
- ✅ `private readonly loginBtn = this.page.getByRole('button', { name: 'Login' });`
- ❌ `private loginBtn: Locator; constructor(p: Page) { this.loginBtn = p.locator('#login'); }`
- Never expose raw selectors. Never use `page.locator('xpath=...')` unless absolutely required and commented why.

### 4.3 Methods
- Actions return `Promise<void>` or `Promise<Locator>` (for queries).
- Navigation methods may return the next page object: `async clickLogin(): Promise<DashboardPage>`.
- No assertions in page objects (except in intentional, named `expectXxx()` helpers used sparingly).
- No `expect()` inside page object action methods.

### 4.4 Reusability
- Small, atomic methods (`fillEmail`, `clickSubmit`).
- Composite methods for flows (`loginAs`, `createEvent`).
- Avoid god-methods that do 10 things.

---

## 5. Test File Rules (strict)

1. **No locators in tests.** A test file contains no `page.locator(...)`, no CSS/XPath strings, no `getByXxx` selectors. All interaction goes through page objects.
2. **No raw `page.goto()` for application routes** except in setup/fixtures — use page-object navigation methods.
3. **One logical scenario per `test()`.** Title reads like a sentence.
4. **Use `expect()`** for all assertions. No `assert` libraries.
5. **Use `test.step()`** to group meaningful phases in a single test.
6. **Tags:** apply `@smoke`, `@regression`, `@critical` via `test.describe.configure({ tag: ... })` or `test('...', { tag: '...' })`.
7. **No `page.waitForTimeout(...)`** — wait on locators (`expect(locator).toBeVisible()`, `locator.waitFor()`).
8. **Data-driven tests:** parameterise via `test-data/` JSON or arrays — never hard-code users/events in the spec body.
9. **Test independence:** each test must set up its own state. No order dependencies.

---

## 6. Locator Strategy (priority order)

Use the **most resilient** locator available, in this order:

1. `getByRole('button' | 'link' | 'textbox' | ..., { name: '...' })`
2. `getByLabel('...')`
3. `getByPlaceholder('...')`
4. `getByText('...')`
5. `getByTestId('...')` — prefer adding `data-testid` to the AUT if missing.
6. `locator('css=...')` — last resort.
7. XPath — **only** when CSS cannot express the traversal and the reasoning is documented inline.

Never:
- Rely on auto-generated class names (`__css-xyz123`).
- Use index-based selectors (`nth-child`) unless the index is semantically stable.
- Hard-code long absolute XPaths.

---

## 7. Async / Await

- All Playwright APIs are async — always `await`.
- Never use `.then()` chains — use `await` in `async` functions.
- `Promise.all` is fine for independent parallel actions.
- Page object methods are `async` even when a sync-looking API exists — keeps the contract uniform.

---

## 8. Assertions

- Use Playwright's `expect()`:
  - `await expect(locator).toBeVisible()`
  - `await expect(locator).toHaveText('...')`
  - `await expect(locator).toHaveCount(n)`
  - `await expect(page).toHaveURL(/.../)`
- Use auto-retrying assertions (matchers on `Locator`) — never read text and assert with `if`/`throw`.
- Negative assertions: `not.toBeVisible()`, `not.toHaveText(...)`.
- Soft assertions (`expect.soft`) only when a failure should not abort the test.

---

## 9. Screenshots & Tracing

- **Failure screenshots:** configured globally in `playwright.config.ts` (`screenshot: 'only-on-failure'`). On failure, the screenshot lands in `test-results/`.
- **Manual screenshots:** save to `screenshots/` with a descriptive filename:
  `screenshots/<feature>/<scenario>-<step>.png`
- **Tracing:** enabled on first retry by default. Do not disable unless debugging performance.
- **Video:** retained on first retry only.

---

## 10. Configuration

- `playwright.config.ts` is the single source of truth for: base URL, timeouts, retries, projects (browsers), reporters, screenshot/tracing/video policies.
- `baseURL` is set to `https://eventhub.rahulshettyacademy.com`. Use `page.goto('/events')` — never hard-code the host in tests.
- Environment-specific values (credentials, tokens) live in `utils/env.ts`, read from `process.env` with sensible defaults from `.env.example`. Never commit real secrets.

---

## 11. Naming Conventions

| Item | Convention | Example |
|---|---|---|
| Folder | kebab-case (single word preferred) | `pages`, `test-data` |
| Page object file | PascalCase + `Page` | `EventsPage.ts` |
| Page object class | PascalCase + `Page` | `class EventsPage` |
| Spec file | feature.spec.ts | `event-creation.spec.ts` |
| Spec `describe` | Feature name | `describe('Event Creation')` |
| Test title | User-facing sentence | `test('shows validation error for empty title')` |
| Locator property | camelCase noun phrase | `submitButton`, `emailInput` |
| Method | camelCase verb phrase | `clickSubmit()`, `getEventRow(name)` |
| Custom fixture | camelCase noun | `loggedInPage` |
| Constant | UPPER_SNAKE_CASE | `BASE_URL` |

---

## 12. Code Quality Checklist (apply before considering a change "done")

- [ ] No locators in `tests/`.
- [ ] No `page.waitForTimeout(...)`.
- [ ] All actions `await`ed.
- [ ] All assertions via `expect()`.
- [ ] Locators use Locator API (no raw XPath/CSS strings unless documented).
- [ ] Page objects are reusable and atomic where appropriate.
- [ ] Failure screenshots will land in `test-results/` (config) — verified.
- [ ] No hard-coded secrets, URLs, or credentials in tests.
- [ ] `tsc --noEmit` passes (strict mode).
- [ ] `npx playwright test` passes locally for the affected spec.

---

## 13. Anti-Patterns (reject immediately)

- Locators inside `test()` blocks.
- `page.locator('#id')` sprinkled through tests.
- `page.waitForTimeout(2000)` instead of waiting on a condition.
- `page.click('button')` — too generic; use role/name.
- Multi-purpose page objects that span unrelated pages.
- Hard-coded sleep/timeout constants in spec files.
- Commented-out tests left in the suite.
- `try/catch` around assertions to "make them pass".

---

## 14. When Unsure

If a task is ambiguous, do **not** invent a pattern. Ask the user to choose between:
- Adding a new page object vs. extending an existing one.
- Adding a fixture vs. composing page objects.
- Persisting state via API (faster setup) vs. via UI (realistic).
- Marking a test `@smoke`, `@regression`, or both.

---

## 15. Quick Reference — Typical Test

```ts
// tests/event-creation.spec.ts
import { test, expect } from '../fixtures/test-fixtures';

test.describe('Event Creation', () => {
  test('admin can publish a new event', { tag: '@smoke' }, async ({ adminHome }) => {
    const eventsPage = await adminHome.goToEvents();
    const createPage = await eventsPage.clickNewEvent();

    await createPage.fillTitle('QA Summit 2026');
    await createPage.fillStartDate('2026-09-15');
    await createPage.fillLocation('Online');
    await createPage.publish();

    await expect(createPage.successToast).toBeVisible();
    await expect(createPage.successToast).toHaveText(/published/i);
  });
});
```

```ts
// pages/CreateEventPage.ts
import { Locator, Page } from '@playwright/test';

export class CreateEventPage {
  private readonly titleInput   = this.page.getByLabel('Event title');
  private readonly dateInput    = this.page.getByLabel('Start date');
  private readonly locationBox  = this.page.getByLabel('Location');
  private readonly publishBtn   = this.page.getByRole('button', { name: 'Publish' });
  private readonly successToast = this.page.getByRole('status');

  constructor(private readonly page: Page) {}

  async fillTitle(t: string): Promise<void> {
    await this.titleInput.fill(t);
  }
  async fillStartDate(d: string): Promise<void> {
    await this.dateInput.fill(d);
  }
  async fillLocation(loc: string): Promise<void> {
    await this.locationBox.fill(loc);
  }
  async publish(): Promise<void> {
    await this.publishBtn.click();
  }
}
```

---

**End of CLAUDE.md** — keep this file in sync with the framework as it evolves.
