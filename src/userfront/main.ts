import './styles.css';
import { AutoMobileApp } from './app/AutoMobileApp.tsx';

const app = new AutoMobileApp();
app.init();

// Expose cleanup on hot module replacement during Vite development.
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    app.destroy();
  });
}
