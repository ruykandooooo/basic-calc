export type CalculatorMode = 'standard' | 'scientific';

export type CalculatorTheme =
  | 'dark'
  | 'light'
  | 'tokyo-night'
  | 'catppuccin-mocha'
  | 'catppuccin-latte'
  | 'nord'
  | 'dracula';

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: Date;
}

export interface CalculatorState {
  displayValue: string;
  expression: string;
  memory: number;
  mode: CalculatorMode;
  theme: CalculatorTheme;
  history: HistoryItem[];
  isNewInput: boolean;
  angleMode: 'deg' | 'rad';
}
