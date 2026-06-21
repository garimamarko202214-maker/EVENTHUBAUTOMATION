# EventHub Automation

Production-ready Playwright + TypeScript suite for https://eventhub.rahulshettyacademy.com/events.

Built on:

- **Playwright** (test runner + browser automation)
- **TypeScript** (strict mode)
- **Page Object Model** (no locators in tests, all interaction via page objects)
- **Locator API** priority: `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText` → `getByTestId` → CSS → XPath
- **`expect()` for every assertion** — auto-retrying, no `assert`, no `if (...) throw`

Project-wide rules live in [`CLAUDE.md`](./CLAUDE.md).

---

## Folder structure

```
EventHubAutomation/
├── .claude/
│   └── agents/                       # Specialist agents (framework, test, locator, review)
├── pages/                            # Page Object classes
│   ├── BasePage.ts                   # Abstract base — helpers + step() wrapper
│   ├── HomePage.ts
│   ├── EventsPage.ts
│   ├── EventDetailsPage.ts
│   ├── LoginPage.ts
│   ├── SignupPage.ts
│   ├── DashboardPage.ts
│   ├── CreateEventPage.ts
│   └── ProfilePage.ts
├── tests/                            # Test specs (*.spec.ts) — no locators here
├── utils/                            # Pure helpers (env, date, string, log, api)
├── fixtures/
│   └── test-fixtures.ts              # Custom Playwright fixtures; re-exports test + expect
├── test-data/                        # JSON / TS data sets with typed index
├── reports/                          # JSON test results
├── screenshots/                      # Manual screenshots; failure screenshots land in test-results/
├── resources/                        # Static assets (images, fixtures for upload)
├── playwright.config.ts              # Single source of truth for runner config
├── tsconfig.json                     # Strict mode
├── package.json
└── README.md
```

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Install the Playwright browsers
npx playwright install

# 3. Copy the env template and fill in real values
cp .env.example .env
```

The `.env` file is read by `utils/env.ts` via `process.env`. No `dotenv` dependency is required — populate the environment through your shell or CI runner.

---

## Running tests

```bash
# Full suite
npx playwright test

# Filter by tag
npx playwright test --grep @smoke
npx playwright test --grep @regression
npx playwright test --grep @critical

# Single spec
npx playwright test tests/login.spec.ts

# Interactive UI mode
npx playwright test --ui

# Debug a single test
npx playwright test --debug tests/login.spec.ts

# Open the HTML report from the most recent run
npx playwright show-report
```

---

## Tags

| Tag | When to apply |
|---|---|
| `@smoke` | Critical-path coverage — runs on every PR. |
| `@regression` | Full coverage — runs nightly. |
| `@critical` | Blocking-bug guards — pinned to a specific behaviour. |

Apply via the second argument:

```ts
test('user can register for an event', { tag: '@smoke' }, async ({ eventsPage }) => { ... });
```

---

## Screenshots and reports

- **Failure screenshots** — auto-captured by `playwright.config.ts` (`screenshot: 'only-on-failure'`). Land in `test-results/`.
- **Manual screenshots** — call `await page.screenshot({ path: 'screenshots/<feature>/<scenario>-<step>.png' })` or use `BasePage.takeScreenshot(name)`.
- **HTML report** — `playwright-report/` (git-ignored).
- **JSON results** — `reports/results.json` (git-ignored).

---

## Conventions (summary)

- **No locators in tests.** A `tests/*.spec.ts` file must contain zero `page.locator(...)`, zero CSS/XPath strings, and zero `getByXxx` selectors. All interaction goes through page objects.
- **No `waitForTimeout`.** Wait on conditions: `expect(locator).toBeVisible()`, `page.waitForURL(...)`, `locator.waitFor({ state: 'visible' })`.
- **Async/await everywhere.** No `.then()` chains.
- **`expect()` for assertions.** Use `expect.soft(...)` only when a failure should not abort the test.
- **Data-driven tests** load from `test-data/` — never hard-code credentials or large payloads in a spec.
- **Test independence** — every test sets up its own state; no `test.describe.serial` to mask setup leaks.

The full ruleset is in [`CLAUDE.md`](./CLAUDE.md).

---

## Adding a new page object

1. Create `pages/<Name>Page.ts`.
2. Extend `BasePage`. Locators are `private readonly` and **lazy** (expressions, not resolved `ElementHandle`s).
3. Use the **Locator API priority order** above. Never `page.locator('xpath=...')` without a written justification.
4. Atomic methods (`fillX`, `clickX`) and composite flow methods (`loginAs`) only when they encode a real, reusable user flow.
5. Navigation methods return the next page object: `async clickLogin(): Promise<DashboardPage>`.
6. **No `expect()` inside page object action methods.** Assertions live in tests.

## Adding a new test

1. Confirm the page object(s) and fixture(s) you need already exist. If not, build them first (or use the `playwright-framework-agent`).
2. Create `tests/<feature>.spec.ts`.
3. Import `test` and `expect` from `../fixtures/test-fixtures` (not directly from `@playwright/test`).
4. Use `test.describe` and `test.step` to make phases visible. Apply a tag.
5. Use AAA — `arrange` / `act` / `assert` — and keep the test to one logical scenario.

## Adding a new fixture

1. Open `fixtures/test-fixtures.ts`.
2. Add the fixture to the `Fixtures` type and to the `test.extend({...})` object.
3. Compose existing page objects inside the fixture body.
4. Let Playwright's `page` lifecycle handle teardown — do not re-implement it.

---

## Agent definitions

The `.claude/agents/` directory contains four specialist agent definitions used to extend the framework or work inside it:

- **`playwright-framework-agent.md`** — builds page objects, fixtures, utilities, and config. Enforces POM and `CLAUDE.md` rules.
- **`playwright-test-agent.md`** — writes `tests/*.spec.ts` against existing page objects. Consumes fixtures; never creates them.
- **`locator-agent.md`** — chooses the most resilient locator, audits existing ones, rescues failing ones.
- **`review-agent.md`** — reviews code, reports findings (does not modify files).

---

## Project status

- **Framework:** scaffolded ✅
- **Tests:** to be generated (`playwright-test-agent`)
- **Known TODOs:** see comments in `utils/api.ts` (unverified endpoints) and `test-data/users.json` (placeholder credentials).
