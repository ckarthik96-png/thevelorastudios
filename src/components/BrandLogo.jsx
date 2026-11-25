import React from 'react';
import logoWhite from '../assets/logo.png';
import logoDark from '../assets/logo-dark.png';
import { useTheme } from '../context/ThemeContext';

/**
 * The Velora Studios Official Brand Logo
 * Displays the futuristic geometric VELORA STUDIOS wordmark logo with the iconic orange crossbar accent.
 * Automatically adapts between dark theme (crisp white on transparent) and light theme (dark obsidian on transparent).
 */
export default function BrandLogo({
  theme = 'auto', // 'dark' | 'light' | 'auto'
  size = 'md',    // 'sm' | 'md' | 'lg' | 'hero'
  className = ''
}) {
  const themeCtx = useTheme();
  const contextTheme = themeCtx?.theme || 'dark';
  const effectiveTheme = theme === 'auto' ? contextTheme : theme;
  const isDark = effectiveTheme === 'dark';

  return (
    <div className={`brand-logo-container size-${size} theme-${effectiveTheme} ${className}`}>
      <img
        src={isDark ? logoWhite : logoDark}
        alt="The Velora Studios"
        className="brand-official-logo-img"
        loading="eager"
      />
    </div>
  );
}
