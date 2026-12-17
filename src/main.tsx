import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

async function registerServiceWorkerSafely() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
    return;
  }
  try {
    const response = await fetch('/sw.js', {
      method: 'GET',
      redirect: 'manual',
      credentials: 'same-origin',
    });
    if (
      response.type === 'opaqueredirect' ||
      response.redirected ||
      response.status !== 200
    ) {
      return;
    }
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('javascript')) {
      return;
    }
    await navigator.serviceWorker.register('/sw.js', {scope: '/'});
  } catch {
    // Ignore registration errors in restricted preview or offline sandboxes
  }
}

window.addEventListener('load', () => {
  void registerServiceWorkerSafely();
});

createRoot(document.getElementById('root')!).render(<App />);
