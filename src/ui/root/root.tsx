import { Loading } from 'solid-js';
import styles from './root.module.css';
import { Header } from './header';
import { Router } from '../router/router';

export function App() {
  return (
    <Router>
      {(props) => (
        <div class={styles.page}>
          <Header />
          <Loading fallback={<p>Loading...</p>}>{props.children}</Loading>
        </div>
      )}
    </Router>
  );
}
