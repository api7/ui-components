export function formatFieldErrors(errors: readonly unknown[]): string[] {
  const messages: string[] = [];
  for (const error of errors) {
    const message =
      typeof error === 'string'
        ? error
        : typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string'
          ? error.message
          : '';
    if (message && !messages.includes(message)) messages.push(message);
  }
  return messages;
}
