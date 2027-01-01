import { createContext } from 'react';

/** Makes everything inside it dark, whatever the phone is set to. The lock screen is always black. */
export const SchemeContext = createContext<'dark' | null>(null);
