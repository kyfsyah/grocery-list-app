import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';

export const AppTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#A8E063',
    primaryContainer: '#2D5016',
    onPrimaryContainer: '#D4F5A0',
    secondary: '#F9A826',
    secondaryContainer: '#4A3000',
    onSecondaryContainer: '#FFDEA0',
    tertiary: '#64B5F6',
    tertiaryContainer: '#0D3558',
    background: '#0F1117',
    surface: '#1A1D27',
    surfaceVariant: '#242736',
    onSurface: '#E8EAF0',
    onSurfaceVariant: '#9BA1B5',
    outline: '#3A3F52',
    error: '#FF6B6B',
    errorContainer: '#5C1A1A',
  },
};

export const CATEGORY_COLORS: Record<string, string> = {
  'Fruits & Veggies': '#A8E063',
  'Dairy': '#64B5F6',
  'Meat & Seafood': '#FF8A80',
  'Bakery': '#FFCC80',
  'Beverages': '#80DEEA',
  'Snacks': '#CE93D8',
  'Frozen': '#81D4FA',
  'Household': '#FFD54F',
  'Personal Care': '#F48FB1',
  'Other': '#B0BEC5',
};

export const CATEGORY_ICONS: Record<string, string> = {
  'Fruits & Veggies': '🥦',
  'Dairy': '🥛',
  'Meat & Seafood': '🥩',
  'Bakery': '🍞',
  'Beverages': '🧃',
  'Snacks': '🍿',
  'Frozen': '🧊',
  'Household': '🧹',
  'Personal Care': '🧴',
  'Other': '🛒',
};

export const DEFAULT_CATEGORIES = Object.keys(CATEGORY_COLORS);
