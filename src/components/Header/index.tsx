import Link from 'next/link';
import { ThemeSwitcher } from '../ThemeSwitcher';
import styles from './Header.module.css';

const links = [
  ['/', 'Main'],
  ['/posts', 'Посты'],
  ['/notes', 'Заметки'],
  ['/now', 'Я сейчас'],
];

export function Header() {
  return (
    <header>
      <div className={`container ${styles.innerHeader}`}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoType}>BLOG</span>.yepstepz.io
        </Link>
        <div className={styles.secondaryLine}>
          <nav aria-label="Основное меню">
            <ul className={styles.topMenu}>
              {links.map(([href, label]) => (
                <li className={styles.topMenuItem} key={href}>
                  <Link href={href} prefetch={false}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
}
