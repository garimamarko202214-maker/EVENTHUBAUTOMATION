// utils/env.ts
// Typed accessors for environment variables used across the framework.
// Reads from process.env with sensible defaults. Never throws when missing —
// logs a warning via the logger when a default is used in CI.

import { logger } from './log';

const DEFAULT_BASE_URL = 'https://eventhub.rahulshettyacademy.com';

function read(key: string, fallback?: string): string | undefined {
  const v = process.env[key];
  return v && v.length > 0 ? v : fallback;
}

function readOrWarn(key: string, fallback: string): string {
  const v = process.env[key];
  if (v && v.length > 0) return v;
  if (isCi()) {
    logger.warn(`Env var ${key} is not set; using default.`, { key, fallback });
  }
  return fallback;
}

export const isCi = (): boolean =>
  process.env.CI === 'true' || process.env.CI === '1';

export const isDebug = (): boolean => process.env.DEBUG === 'true' || process.env.DEBUG === '1';

export const getBaseUrl = (): string => readOrWarn('BASE_URL', DEFAULT_BASE_URL);

export const getAdminEmail = (): string =>
  readOrWarn('ADMIN_EMAIL', 'admin@example.com');

export const getAdminPassword = (): string =>
  readOrWarn('ADMIN_PASSWORD', 'change-me-in-env');

export const getUserEmail = (): string =>
  readOrWarn('USER_EMAIL', 'user@example.com');

export const getUserPassword = (): string =>
  readOrWarn('USER_PASSWORD', 'change-me-in-env');

/** Returns the env value only if explicitly set, otherwise undefined. Use for optional config. */
export const getOptional = (key: string): string | undefined => read(key);
