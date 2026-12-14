import { render } from '@solidjs/web';
import { registerSW } from 'virtual:pwa-register';
import { App } from './ui/root/root.tsx';

registerSW({ immediate: true });

const root = document.getElementById('root');
if (root) {
  render(() => <App />, root);
}
