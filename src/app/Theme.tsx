import {createContext, type ReactNode, useContext, useEffect, useMemo, useState} from 'react';
import {persist, readStored} from './persistence';

type Theme = 'light' | 'dark';
const ThemeContext = createContext<{ theme: Theme; toggle: () => void } | null>(null);

export function ThemeProvider({children}: { children: ReactNode }) {
    const [theme, setTheme] = useState<Theme>(() => readStored('desk.theme') === 'dark' ? 'dark' : 'light');
    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        persist('desk.theme', theme);
    }, [theme]);
    const value = useMemo(() => ({theme, toggle: () => setTheme(t => t === 'light' ? 'dark' : 'light')}), [theme]);
    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    const value = useContext(ThemeContext);
    if (!value) throw new Error('useTheme must be used inside ThemeProvider.');
    return value;
}
