'use client';

import { type Locale, type MessagesOverride, type ResolvedMessages, resolveMessages } from './messages';
import { type ReactNode, createContext, useContext, useMemo } from 'react';

interface ConfigContextValue {
  locale: Locale;
  messages: ResolvedMessages;
}

const ConfigContext = createContext<ConfigContextValue>({
  locale: 'en-US',
  messages: resolveMessages('en-US'),
});

export interface ConfigProviderProps {
  locale?: Locale;
  /** Memoize this object or define it at module scope; a new object on every render re-renders every useMessages() consumer. */
  messages?: MessagesOverride;
  children: ReactNode;
}

/** Global configuration entry for the library; currently carries the locale and built-in message overrides used by components. */
export function ConfigProvider({ locale = 'en-US', messages, children }: ConfigProviderProps) {
  const value = useMemo(() => ({ locale, messages: resolveMessages(locale, messages) }), [locale, messages]);
  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useMessages(): ResolvedMessages {
  return useContext(ConfigContext).messages;
}

export function useLocale(): Locale {
  return useContext(ConfigContext).locale;
}
