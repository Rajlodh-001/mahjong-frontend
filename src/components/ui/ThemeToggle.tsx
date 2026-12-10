import { Moon, Sun } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { resolveTheme, toggleThemeMode } from '@/lib/theme/themeSlice';
import { Button } from './Button';

export function ThemeToggle() {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((state) => state.theme.mode);
  const resolved = resolveTheme(mode);

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => dispatch(toggleThemeMode())}
      aria-label="Toggle color theme"
      title={`Switch to ${resolved === 'dark' ? 'light' : 'dark'} mode`}
    >
      {resolved === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}
