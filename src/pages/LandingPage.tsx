import { useEffect } from 'react';
import { AutoMobileApp } from '../userfront/app/AutoMobileApp';
import '../userfront/styles.css';

export default function LandingPage() {
  useEffect(() => {
    const app = new AutoMobileApp();
    app.init();

    return () => {
      app.destroy();
      document.querySelector<HTMLElement>('#app')?.replaceChildren();
    };
  }, []);

  return (
    <main
      id="app"
      className="min-h-screen w-full overflow-x-clip bg-background text-foreground font-sans p-2 sm:p-3"
      data-app="auto-mobile"
    />
  );
}
