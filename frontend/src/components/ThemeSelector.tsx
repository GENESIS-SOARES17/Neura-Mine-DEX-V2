import React from 'react';
import { useThemeStore } from '../store/themeStore';
import { Palette } from 'lucide-react';

export function ThemeSelector() {
  const { theme, setTheme } = useThemeStore();

  const themes = [
    { id: 'dark', label: 'Escuro', icon: '🌙', color: '#020617' },
    { id: 'light', label: 'Claro', icon: '☀️', color: '#f9f9f9' },
    { id: 'gold', label: 'Dourado', icon: '✨', color: '#D4AF37' },
  ] as const;

  return (
    <div className="relative group">
      <button className="flex items-center space-x-2 text-gray-300 hover:text-primary transition">
        <Palette className="w-6 h-6" />
        <span className="text-xl hidden sm:inline">Tema</span>
      </button>

      <div className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
        {themes.map((t) => (
          <button
            key={t.id}
            onClick={() => setTheme(t.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-primary/10 transition ${
              theme === t.id ? 'bg-primary/20 text-primary' : 'text-gray-300'
            }`}
          >
            <span className="text-xl">{t.icon}</span>
            <span className="flex-1 text-lg">{t.label}</span>
            {theme === t.id && <span className="text-primary text-lg">✓</span>}
          </button>
        ))}
      </div>
    </div>
  );
}