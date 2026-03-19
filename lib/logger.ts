type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogData {
  level: LogLevel;
  message: string;
  timestamp?: string;
  data?: unknown;
}

class Logger {
  private sendLog(level: LogLevel, message: string, data?: unknown) {
    const logData: LogData = {
      level,
      message,
      timestamp: new Date().toISOString(),
      data
    };

    console.log(
      `[${level.toUpperCase()}]`,
      message,
      data || ''
    );

    if (typeof window !== 'undefined') {
      fetch('/api/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logData),
      }).catch(() => {});
    }
  }

  info(message: string, data?: unknown) {
    this.sendLog('info', message, data);
  }

  warn(message: string, data?: unknown) {
    this.sendLog('warn', message, data);
  }

  error(message: string, data?: unknown) {
    this.sendLog('error', message, data);
  }

  debug(message: string, data?: unknown) {
    this.sendLog('debug', message, data);
  }
}

export const logger = new Logger();
