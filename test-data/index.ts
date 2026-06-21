// test-data/index.ts
// Typed entry point for test data. Specs and fixtures import from here, not
// directly from the JSON files, so we get type safety and lookup helpers.

import usersJson from './users.json';
import eventsJson from './events.json';

export type UserRole = 'admin' | 'user';

export interface User {
  role: UserRole;
  email: string;
  password: string;
  displayName: string;
}

export interface EventPayload {
  title: string;
  description: string;
  location: string;
  /** ISO date string, YYYY-MM-DD. */
  startDate: string;
  /** ISO date string, YYYY-MM-DD. */
  endDate: string;
  category: string;
  capacity: number;
}

export const users: ReadonlyArray<User> = usersJson as ReadonlyArray<User>;
export const events: ReadonlyArray<EventPayload> = eventsJson as ReadonlyArray<EventPayload>;

export function getUserByRole(role: UserRole): User {
  const found = users.find((u) => u.role === role);
  if (!found) throw new Error(`test-data: no user with role "${role}"`);
  return found;
}

export function getEventByTitle(title: string): EventPayload {
  const found = events.find((e) => e.title === title);
  if (!found) throw new Error(`test-data: no event with title "${title}"`);
  return found;
}
