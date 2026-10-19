'use client';

import { type ReactNode, createContext, useContext, useMemo } from 'react';
import { type Locale, type Messages, type MessagesOverride, resolveMessages } from './messages';

interface ConfigContextValue {
  locale: Locale;
  messages: Messages;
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
  const value = useMemo(
    () => ({ locale, messages: resolveMessages(locale, messages) }),
    [locale, messages],
  );
  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useMessages(): Messages {
  return useContext(ConfigContext).messages;
}

export function useLocale(): Locale {
  return useContext(ConfigContext).locale;
}
