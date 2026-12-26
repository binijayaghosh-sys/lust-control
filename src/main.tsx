import { Component, StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import '@fontsource-variable/sora';
import './index.css';
import App from './App';
import { StoreProvider } from './lib/store';

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="p-8 text-center">
        <p className="mb-4">Something went wrong. Your saved data is safe.</p>
        <button className="btn-main" onClick={() => location.reload()}>Reload</button>
      </div>
    );
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><Boundary><StoreProvider><App /></StoreProvider></Boundary></StrictMode>,
);
