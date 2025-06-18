'use client';

import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { createCustomTheme } from './theme';

interface ThemeProviderProps {
  children: React.ReactNode;
}

export default function MaterialThemeProvider({ children }: ThemeProviderProps) {
  const theme = createCustomTheme();
  
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
