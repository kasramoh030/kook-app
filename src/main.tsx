import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import { AppProvider } from './store';
import { App } from './app';
import './styles.css';

registerSW({ immediate: true });

render(
  <AppProvider>
    <App />
  </AppProvider>,
  document.getElementById('app')!
);
