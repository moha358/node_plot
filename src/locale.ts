// Each extension host and webview has its own module instance. Initialize once,
// before importing the metadata tables that contain translated labels.
export let language: 'ja' | 'en' = 'ja';

export function initializeLocale(displayLanguage: string): void {
  language = /^ja(?:-|$)/i.test(displayLanguage) ? 'ja' : 'en';
}

export function localize(english: string, japanese: string, ...values: unknown[]): string {
  const message = language === 'ja' ? japanese : english;
  return values.length ? message.replace(/\{(\d+)\}/g, (_, index) => String(values[index])) : message;
}
