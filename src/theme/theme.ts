import { DefaultTheme } from 'react-native-paper';

export const colors = {
  primary: {
    50: '#FFE5F1',
    100: '#FFB3D1',
    200: '#FF80B0',
    300: '#FF4D8F',
    400: '#FF1A6E',
    500: '#E6004D',
    600: '#B3003A',
    700: '#800028',
    800: '#4D0015',
    900: '#1A0002',
  },
  secondary: {
    50: '#E5F3FF',
    100: '#B3DBFF',
    200: '#80C4FF',
    300: '#4DACFF',
    400: '#1A94FF',
    500: '#007CE6',
    600: '#0061B3',
    700: '#004580',
    800: '#002A4D',
    900: '#000E1A',
  },
  accent: {
    50: '#FFF9E5',
    100: '#FFECB3',
    200: '#FFDE80',
    300: '#FFD14D',
    400: '#FFC31A',
    500: '#E6B000',
    600: '#B38900',
    700: '#806200',
    800: '#4D3B00',
    900: '#1A1400',
  },
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',
  background: {
    primary: '#FFFFFF',
    secondary: '#F8F9FA',
    card: '#FFFFFF',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },
  text: {
    primary: '#212529',
    secondary: '#6C757D',
    light: '#ADB5BD',
    white: '#FFFFFF',
  },
  border: {
    light: '#E9ECEF',
    medium: '#DEE2E6',
    dark: '#ADB5BD',
  },
  gradients: {
    primary: ['#FFE5F1', '#FF80B0'],
    secondary: ['#E5F3FF', '#80C4FF'],
    accent: ['#FFF9E5', '#FFD14D'],
  },
  // New gradient card colors inspired by the screenshot
  cardGradients: {
    green: {
      start: '#A7F3D0', // Light mint green
      end: '#6EE7B7',   // Slightly darker mint
      icon: '#059669',  // Dark green for icon
      text: '#064E3B',  // Very dark green for text
    },
    blue: {
      start: '#BFDBFE', // Light sky blue
      end: '#93C5FD',   // Medium sky blue
      icon: '#2563EB',  // Blue for icon
      text: '#1E3A8A',  // Dark blue for text
    },
    purple: {
      start: '#E9D5FF', // Light lavender
      end: '#C4B5FD',   // Medium lavender
      icon: '#7C3AED',  // Purple for icon
      text: '#581C87',  // Dark purple for text
    },
    orange: {
      start: '#FED7AA', // Light peach
      end: '#FDBA74',   // Medium peach
      icon: '#EA580C',  // Orange for icon
      text: '#9A3412',  // Dark orange for text
    },
    pink: {
      start: '#FBCFE8', // Light pink
      end: '#F9A8D4',   // Medium pink
      icon: '#EC4899',  // Pink for icon
      text: '#BE185D',  // Dark pink for text
    },
  },
};

export const typography = {
  fontFamily: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
  },
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 28,
    display: 32,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary[500],
    accent: colors.accent[500],
    background: colors.background.primary,
    surface: colors.background.card,
    text: colors.text.primary,
    placeholder: colors.text.secondary,
    backdrop: colors.background.overlay,
  },
  roundness: borderRadius.md,
};