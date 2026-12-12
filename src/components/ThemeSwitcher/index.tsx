'use client';

import { useEffect, useState } from 'react';
import styles from './ThemeSwitcher.module.css';

export function ThemeSwitcher() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === 'dark');
  }, []);

  function toggle() {
    const theme = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try {
      localStorage.setItem('theme', theme);
    } catch {
      /* Storage is optional. */
    }
  }

  return (
    <label className={styles.TogglerWrapper}>
      <span className={styles.Toggler}>
        <input
          aria-label="Тёмная тема"
          className={styles.Checkbox}
          type="checkbox"
          checked={dark}
          onChange={toggle}
        />
      </span>
      <span className={styles.TogglerEmotion} aria-hidden="true">
        {dark ? '🌚' : '🌞'}
      </span>
    </label>
  );
}
