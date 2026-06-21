// utils/api.ts
// Lightweight API helpers around Playwright's APIRequestContext. Used by fixtures
// for fast setup/teardown (creating events, logging in, deleting data).
//
// IMPORTANT: The exact REST surface of the EventHub application is not
// confirmed from the public marketing site. The endpoints below are
// reasonable guesses the user must validate before relying on them in CI.
// Each call logs the unverified endpoint and throws a clear error if it fails,
// so the suite never silently passes against the wrong URL.

import type { APIRequestContext } from '@playwright/test';
import { getAdminEmail, getAdminPassword, getBaseUrl } from './env';
import { logger } from './log';

export interface AuthToken {
  token: string;
}

export interface CreatedEvent {
  id: string;
}

/**
 * POST /api/auth/login — issues a session token.
 * TODO: confirm the real auth endpoint and request shape.
 */
export async function loginAsAdminViaApi(request: APIRequestContext): Promise<AuthToken> {
  const url = `${getBaseUrl()}/api/auth/login`;
  logger.warn('api.loginAsAdminViaApi: endpoint not verified by user', { url });
  const res = await request.post(url, {
    data: { email: getAdminEmail(), password: getAdminPassword() },
    headers: { 'content-type': 'application/json' },
  });
  if (!res.ok()) {
    throw new Error(`loginAsAdminViaApi failed: ${res.status()} ${await res.text()}`);
  }
  const body = (await res.json()) as { token?: string };
  if (!body.token) {
    throw new Error('loginAsAdminViaApi: response did not include a token');
  }
  return { token: body.token };
}

/**
 * POST /api/events — creates an event and returns its id.
 * TODO: confirm payload shape and endpoint.
 */
export async function createEventViaApi(
  request: APIRequestContext,
  payload: Record<string, unknown>,
  auth?: AuthToken,
): Promise<CreatedEvent> {
  const url = `${getBaseUrl()}/api/events`;
  logger.warn('api.createEventViaApi: endpoint not verified by user', { url });
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (auth) headers.authorization = `Bearer ${auth.token}`;
  const res = await request.post(url, { data: payload, headers });
  if (!res.ok()) {
    throw new Error(`createEventViaApi failed: ${res.status()} ${await res.text()}`);
  }
  const body = (await res.json()) as { id?: string };
  if (!body.id) {
    throw new Error('createEventViaApi: response did not include an id');
  }
  return { id: body.id };
}

/**
 * DELETE /api/events/:id — removes an event.
 * TODO: confirm endpoint.
 */
export async function deleteEventViaApi(
  request: APIRequestContext,
  id: string,
  auth?: AuthToken,
): Promise<void> {
  const url = `${getBaseUrl()}/api/events/${encodeURIComponent(id)}`;
  logger.warn('api.deleteEventViaApi: endpoint not verified by user', { url });
  const headers: Record<string, string> = {};
  if (auth) headers.authorization = `Bearer ${auth.token}`;
  const res = await request.delete(url, { headers });
  if (!res.ok()) {
    throw new Error(`deleteEventViaApi failed: ${res.status()} ${await res.text()}`);
  }
}
