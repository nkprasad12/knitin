import styles from './root.module.css';

export function Header() {
  return (
    <header>
      <h1 class={styles.title}>
        knitin{' '}
        <img src="/icon.svg" alt="knitin logo" width="64" height="64" class={styles.headerIcon} />
      </h1>
    </header>
  );
}
