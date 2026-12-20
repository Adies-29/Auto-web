# AUTO Mobile frontend

The Vite frontend serves the AUTO Mobile user experience at `/` and the existing admin dashboard at `/admin`.

The user-facing landing page is implemented in `src/userfront/` and mounted by `src/pages/LandingPage.tsx`. Its static automotive images are in `public/assets/`. The admin interface and services remain in `src/admin/`.

## Development

```sh
npm install
npm run dev
```

## Build and checks

```sh
npm run build
npm run lint
```
