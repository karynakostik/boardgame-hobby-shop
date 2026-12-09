'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Navbar.module.css';

export function Navbar() {
  const pathname = usePathname();

  const isCatalogActive = pathname === '/' || pathname.startsWith('/products');
  const isCategoriesActive = pathname.startsWith('/categories');

  return (
    <header className={styles.navbar}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          <span>Світ ігор і хобі</span>
        </Link>

        <nav className={styles.navLinks} aria-label="Головна навігація">
          <Link
            href="/"
            className={`${styles.navLink} ${isCatalogActive ? styles.navLinkActive : ''}`}
          >
            Каталог товарів
          </Link>
          <Link
            href="/categories"
            className={`${styles.navLink} ${isCategoriesActive ? styles.navLinkActive : ''}`}
          >
            Категорії
          </Link>
        </nav>
      </div>
    </header>
  );
}