import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './Navbar';
import { Display } from './Display';
import { Keypad } from './Keypad';
import { HistorySidebar } from './HistorySidebar';
import type { CalculatorMode, CalculatorTheme, HistoryItem } from '../types/calculator';
import { evaluateExpression } from '../utils/calculatorEngine';

const THEME_STORAGE_KEY = 'calc-theme';

const isValidTheme = (value: string): value is CalculatorTheme => {
  return (
    value === 'dark' ||
    value === 'light' ||
    value === 'tokyo-night' ||
    value === 'catppuccin-mocha' ||
    value === 'catppuccin-latte' ||
    value === 'nord' ||
    value === 'dracula'
  );
};

export const Calculator: React.FC = () => {
  const [mode, setMode] = useState<CalculatorMode>('standard');
  const [theme, setTheme] = useState<CalculatorTheme>('dark');
  const [expression, setExpression] = useState<string>('');
  const [displayValue, setDisplayValue] = useState<string>('0');
  const [memory, setMemory] = useState<number>(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [angleMode, setAngleMode] = useState<'deg' | 'rad'>('deg');
  const [isNewInput, setIsNewInput] = useState<boolean>(false);
  const [themeReady, setThemeReady] = useState<boolean>(false);

  // Load persisted theme on mount, then apply it to <html>
  useEffect(() => {
    let saved: CalculatorTheme | null = null;
    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(THEME_STORAGE_KEY);
        if (raw && isValidTheme(raw)) {
          saved = raw;
        }
      } catch {
        // ignore storage errors
      }
    }
    const initial = saved ?? 'dark';
    document.documentElement.setAttribute('data-theme', initial);
    setTheme(initial);
    setThemeReady(true);
  }, []);

  // Persist theme whenever it changes
  useEffect(() => {
    if (!themeReady) return;
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {
        // ignore storage errors
      }
    }
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme, themeReady]);

  const handleButtonClick = useCallback((val: string) => {
    if (val === 'AC') {
      setExpression('');
      setDisplayValue('0');
      setIsNewInput(false);
      return;
    }

    if (val === 'DEL') {
      if (isNewInput) {
        setExpression('');
        setDisplayValue('0');
        setIsNewInput(false);
      } else if (expression.length > 0) {
        const newExpr = expression.slice(0, -1);
        setExpression(newExpr);
        setDisplayValue(newExpr === '' ? '0' : newExpr);
      }
      return;
    }

    if (val === '=') {
      if (!expression) return;
      const res = evaluateExpression(expression, angleMode);
      setDisplayValue(res);
      if (res !== 'Error') {
        const newItem: HistoryItem = {
          id: Math.random().toString(36).substring(2, 9),
          expression,
          result: res,
          timestamp: new Date(),
        };
        setHistory((prev) => [newItem, ...prev]);
        setExpression(res);
        setIsNewInput(true);
      }
      return;
    }

    // Memory functions
    if (val === 'MC') {
      setMemory(0);
      return;
    }
    if (val === 'MR') {
      setExpression((prev) => prev + memory.toString());
      setDisplayValue((prev) => (prev === '0' ? memory.toString() : prev + memory.toString()));
      return;
    }
    if (val === 'M+') {
      const currentRes = parseFloat(displayValue);
      if (!isNaN(currentRes)) {
        setMemory((m) => m + currentRes);
      }
      return;
    }
    if (val === 'M-') {
      const currentRes = parseFloat(displayValue);
      if (!isNaN(currentRes)) {
        setMemory((m) => m - currentRes);
      }
      return;
    }

    // Angle mode toggle
    if (val === 'ANGLE') {
      setAngleMode((a) => (a === 'deg' ? 'rad' : 'deg'));
      return;
    }

    // Standard / Scientific inputs
    if (isNewInput && ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '(', 'sin(', 'cos(', 'tan(', 'log(', 'ln(', 'sqrt(', 'π', 'e'].includes(val)) {
      setExpression(val);
      setDisplayValue(val);
      setIsNewInput(false);
      return;
    }

    setExpression((prev) => {
      const updated = prev + val;
      setDisplayValue(updated);
      return updated;
    });
    setIsNewInput(false);
  }, [expression, isNewInput, angleMode, displayValue]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      if ((key >= '0' && key <= '9') || key === '.' || key === '+' || key === '-' || key === '*' || key === '/' || key === '(' || key === ')') {
        let mappedKey = key;
        if (key === '*') mappedKey = '×';
        if (key === '/') mappedKey = '÷';
        if (key === '-') mappedKey = '−';
        handleButtonClick(mappedKey);
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleButtonClick('=');
      } else if (key === 'Backspace') {
        handleButtonClick('DEL');
      } else if (key === 'Escape') {
        handleButtonClick('AC');
      } else if (key === '%') {
        handleButtonClick('%');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleButtonClick]);

  // Guard render until theme is resolved (prevents flash of wrong theme)
  if (!themeReady) {
    return null;
  }

  return (
    <div className={`calculator-wrapper ${theme}`}>
      <div className="calculator-container">
        <Navbar
          mode={mode}
          setMode={setMode}
          theme={theme}
          setTheme={setTheme}
          onToggleHistory={() => setIsHistoryOpen(!isHistoryOpen)}
          historyCount={history.length}
        />
        <div className="calculator-main-content">
          <div className="calculator-body">
            <Display
              expression={expression}
              displayValue={displayValue}
              memory={memory}
              angleMode={angleMode}
              onToggleAngleMode={() => setAngleMode((a) => (a === 'deg' ? 'rad' : 'deg'))}
            />
            <Keypad mode={mode} onButtonClick={handleButtonClick} />
          </div>
          <HistorySidebar
            isOpen={isHistoryOpen}
            onClose={() => setIsHistoryOpen(false)}
            history={history}
            onSelectHistory={(item) => {
              setExpression(item.result);
              setDisplayValue(item.result);
              setIsNewInput(true);
            }}
            onClearHistory={() => setHistory([])}
          />
        </div>
      </div>
    </div>
  );
};
