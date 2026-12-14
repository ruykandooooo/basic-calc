import React from 'react';
import type { CalculatorMode, CalculatorTheme } from '../types/calculator';

interface NavbarProps {
  mode: CalculatorMode;
  setMode: (mode: CalculatorMode) => void;
  theme: CalculatorTheme;
  setTheme: (theme: CalculatorTheme) => void;
  onToggleHistory: () => void;
  historyCount: number;
}

const THEME_OPTIONS: Array<{ value: CalculatorTheme; label: string }> = [
  { value: 'dark', label: 'Dark' },
  { value: 'tokyo-night', label: 'Tokyo Night' },
  { value: 'catppuccin-mocha', label: 'Catppuccin Mocha' },
  { value: 'catppuccin-latte', label: 'Catppuccin Latte' },
  { value: 'nord', label: 'Nord' },
  { value: 'dracula', label: 'Dracula' },
  { value: 'light', label: 'Light' },
];

export const Navbar: React.FC<NavbarProps> = ({
  mode,
  setMode,
  theme,
  setTheme,
  onToggleHistory,
  historyCount,
}) => {
  return (
    <header className="calculator-navbar">
      <div className="navbar-brand">
        <span className="brand-icon">⚡</span>
        <h1>Basic Calc</h1>
      </div>
      <div className="navbar-controls">
        <div className="mode-switch">
          <button
            className={`mode-btn ${mode === 'standard' ? 'active' : ''}`}
            onClick={() => setMode('standard')}
          >
            Standard
          </button>
          <button
            className={`mode-btn ${mode === 'scientific' ? 'active' : ''}`}
            onClick={() => setMode('scientific')}
          >
            Scientific
          </button>
        </div>
        <select
          className="theme-select"
          value={theme}
          onChange={(e) => setTheme(e.target.value as CalculatorTheme)}
          title="Theme"
        >
          {THEME_OPTIONS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <button
          className="icon-btn history-toggle-btn"
          onClick={onToggleHistory}
          title="Toggle History"
        >
          🕒 <span className="badge">{historyCount}</span>
        </button>
      </div>
    </header>
  );
};
