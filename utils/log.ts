// utils/log.ts
// Tiny logger. Pure Node, no dependencies.
// Auto-suppresses `info` when NODE_ENV === 'production'.

const LEVELS = { info: 'INFO', warn: 'WARN', error: 'ERROR' } as const;

type Level = keyof typeof LEVELS;

const isProd = (): boolean => process.env.NODE_ENV === 'production';

const timestamp = (): string => new Date().toISOString();

function emit(level: Level, message: string, meta?: Record<string, unknown>): void {
  if (level === 'info' && isProd()) return;
  const head = `[${timestamp()}] [${LEVELS[level]}]`;
  const tail = meta ? ` ${JSON.stringify(meta)}` : '';
  const line = `${head} ${message}${tail}`;
  if (level === 'error') {
    // eslint-disable-next-line no-console
    console.error(line);
  } else if (level === 'warn') {
    // eslint-disable-next-line no-console
    console.warn(line);
  } else {
    // eslint-disable-next-line no-console
    console.log(line);
  }
}

export const logger = {
  info: (message: string, meta?: Record<string, unknown>): void => emit('info', message, meta),
  warn: (message: string, meta?: Record<string, unknown>): void => emit('warn', message, meta),
  error: (message: string, meta?: Record<string, unknown>): void => emit('error', message, meta),
};

export default logger;
