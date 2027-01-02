import { createContext } from 'react';

/** Makes everything inside it dark or light, whatever the phone is set to. The lock screen is always black. */
export const SchemeContext = createContext<'light' | 'dark' | null>(null);
