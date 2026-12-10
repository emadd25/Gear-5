import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = false, className = '' }) => {
  const { theme, setTheme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div
      role="group"
      aria-label="Color theme"
      className={`inline-flex items-center p-1 bg-surface border border-hairline shrink-0 ${className}`}
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-pressed={isLight}
        className={`relative inline-flex items-center gap-1.5 px-3 min-h-[34px] text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
          isLight ? 'text-obsidian font-semibold' : 'text-muted hover:text-ink'
        }`}
      >
        {isLight && (
          <motion.span
            layoutId={compact ? 'theme-thumb-compact' : 'theme-thumb-main'}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 bg-gold"
            aria-hidden="true"
          />
        )}
        <motion.span
          className="relative z-10 inline-flex items-center gap-1.5"
          animate={{ rotate: isLight ? 0 : -15, scale: isLight ? 1 : 0.94 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          <Sun className="w-3.5 h-3.5" />
          {!compact && <span>Light</span>}
        </motion.span>
      </button>

      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-pressed={!isLight}
        className={`relative inline-flex items-center gap-1.5 px-3 min-h-[34px] text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
          !isLight ? 'text-obsidian font-semibold' : 'text-muted hover:text-ink'
        }`}
      >
        {!isLight && (
          <motion.span
            layoutId={compact ? 'theme-thumb-compact' : 'theme-thumb-main'}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 bg-gold"
            aria-hidden="true"
          />
        )}
        <motion.span
          className="relative z-10 inline-flex items-center gap-1.5"
          animate={{ rotate: !isLight ? 0 : 15, scale: !isLight ? 1 : 0.94 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          <Moon className="w-3.5 h-3.5" />
          {!compact && <span>Dark</span>}
        </motion.span>
      </button>
    </div>
  );
};
