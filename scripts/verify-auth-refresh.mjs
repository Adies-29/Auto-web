/**
 * Unit verification harness for web/src/admin/services/{api,tokenStorage,authService}.ts
 * Bundles the real TypeScript modules with Vite (SSR mode, zero extra deps) into a temp dir,
 * then executes scenarios with Node's built-in assert/test runner.
 */
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { build } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = resolve(__dirname, '..');

function createMemoryLocalStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => {
      store.set(key, String(value));
    },
    removeItem: (key) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    _dump: () => Object.fromEntries(store.entries()),
  };
}

function createBrowserMocks({ withLocks = true } = {}) {
  const storage = createMemoryLocalStorage();
  const redirects = [];
  const lockCalls = [];
  let lockChain = Promise.resolve();

  const location = {
    pathname: '/admin/users',
    replace(url) {
      redirects.push(url);
      this.pathname = url;
    },
  };

  Object.defineProperty(globalThis, 'localStorage', {
    value: storage,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'window', {
    value: { location },
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'navigator', {
    value: withLocks
      ? {
          locks: {
            request(name, cb) {
              lockCalls.push(name);
              const run = lockChain.then(() => cb());
              lockChain = run.catch(() => {});
              return run;
            },
          },
        }
      : {},
    configurable: true,
    writable: true,
  });

  return { storage, redirects, lockCalls, location };
}

function makeAxiosResponse(config, status, data) {
  return {
    data,
    status,
    statusText: String(status),
    headers: {},
    config,
  };
}

function makeAxiosError(axiosMod, config, status, data = { message: 'err' }) {
  return new axiosMod.AxiosError(
    `Request failed with status code ${status}`,
    String(status),
    config,
    {},
    makeAxiosResponse(config, status, data),
  );
}

const ADMIN_USER = {
  id: 'u-admin-1',
  name: 'Admin Test',
  email: 'admin@test.local',
  phone: null,
  role: 'ADMIN',
  roles: ['admin'],
  permissions: ['admin.view', 'user.view'],
  isActive: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const DRIVER_USER = {
  ...ADMIN_USER,
  id: 'u-driver-1',
  role: 'DRIVER',
  roles: ['driver'],
  permissions: ['vehicle.view.own'],
};

async function bundleAuthModules() {
  const outDir = await mkdtemp(join(WEB_ROOT, 'node_modules/.auth-test-'));
  const entryPath = join(outDir, 'entry.ts');
  await writeFile(
    entryPath,
    [
      `export { default as axios } from 'axios';`,
      `export { queryClient } from ${JSON.stringify(resolve(WEB_ROOT, 'src/lib/queryClient.ts'))};`,
      `export * as apiMod from ${JSON.stringify(resolve(WEB_ROOT, 'src/admin/services/api.ts'))};`,
      `export * as storageMod from ${JSON.stringify(resolve(WEB_ROOT, 'src/admin/services/tokenStorage.ts'))};`,
      `export * as authMod from ${JSON.stringify(resolve(WEB_ROOT, 'src/admin/services/authService.ts'))};`,
    ].join('\n'),
    'utf8',
  );

  try {
    await build({
      root: WEB_ROOT,
      logLevel: 'silent',
      define: {
        'import.meta.env.VITE_API_URL': JSON.stringify('http://test.local/api/v1'),
      },
      resolve: {
        alias: {
          '@': resolve(WEB_ROOT, 'src'),
        },
      },
      build: {
        ssr: entryPath,
        outDir,
        emptyOutDir: false,
        rollupOptions: {
          output: {
            format: 'es',
            entryFileNames: 'bundle.mjs',
          },
        },
      },
    });
  } catch (err) {
    await rm(outDir, { recursive: true, force: true });
    throw err;
  }

  const mod = await import(`${pathToFileURL(join(outDir, 'bundle.mjs')).href}?t=${Date.now()}`);
  return { mod, outDir };
}

const { mod, outDir } = await bundleAuthModules();

import { after } from 'node:test';
after(async () => {
  await rm(outDir, { recursive: true, force: true });
});

function getAuthHeader(config) {
  if (!config.headers) return undefined;
  if (typeof config.headers.get === 'function') {
    return config.headers.get('Authorization');
  }
  return config.headers.Authorization ?? config.headers.authorization;
}

function resetModuleState(mocks) {
  mod.apiMod.resetForceLogoutState();
  mod.queryClient.clear();
  mocks.storage.clear();
  mocks.redirects.length = 0;
  mocks.lockCalls.length = 0;
  mocks.location.pathname = '/admin/users';
}

test('1. Concurrent 401 single-flight: 5 parallel requests trigger exactly 1 refresh', async () => {
  const mocks = createBrowserMocks({ withLocks: true });
  resetModuleState(mocks);
  mod.storageMod.setAuthSession({
    accessToken: 'T1',
    refreshToken: 'R1',
    user: ADMIN_USER,
  });

  let refreshCalls = 0;
  const retriedAuthHeaders = [];
  const updatedUser = { ...ADMIN_USER, permissions: ['admin.view', 'user.view', 'role.view'] };

  mod.apiMod.rawAuthApi.defaults.adapter = async (config) => {
    assert.equal(config.url, '/auth/refresh');
    assert.deepEqual(JSON.parse(config.data), { refreshToken: 'R1' });
    refreshCalls += 1;
    await new Promise((r) => setTimeout(r, 30));
    return makeAxiosResponse(config, 200, {
      accessToken: 'T2',
      refreshToken: 'R2',
      user: updatedUser,
    });
  };

  mod.apiMod.api.defaults.adapter = async (config) => {
    const auth = getAuthHeader(config);
    if (auth === 'Bearer T1') {
      throw makeAxiosError(mod.axios, config, 401, { message: 'expired' });
    }
    retriedAuthHeaders.push(auth);
    return makeAxiosResponse(config, 200, { ok: true, url: config.url });
  };

  const results = await Promise.all([
    mod.apiMod.api.get('/admin/overview'),
    mod.apiMod.api.get('/admin/fleet-live'),
    mod.apiMod.api.get('/users'),
    mod.apiMod.api.get('/roles'),
    mod.apiMod.api.get('/permissions'),
  ]);

  assert.equal(results.length, 5);
  assert.ok(results.every((r) => r.status === 200 && r.data.ok === true));
  assert.equal(refreshCalls, 1, 'HARUS tepat 1 kali POST /auth/refresh');
  assert.deepEqual(retriedAuthHeaders, Array(5).fill('Bearer T2'));
  assert.equal(mod.storageMod.getAccessToken(), 'T2');
  assert.equal(mod.storageMod.getRefreshToken(), 'R2');
  assert.deepEqual(mod.queryClient.getQueryData(['auth', 'me']), updatedUser);
  assert.deepEqual(mocks.lockCalls, ['auto-admin-token-refresh']);
  assert.equal(mocks.redirects.length, 0);
});

test('2. Anti-loop: retried request returning 401 does not refresh twice and clears session', async () => {
  const mocks = createBrowserMocks({ withLocks: true });
  resetModuleState(mocks);
  mod.storageMod.setAuthSession({
    accessToken: 'T1',
    refreshToken: 'R1',
    user: ADMIN_USER,
  });
  mod.queryClient.setQueryData(['auth', 'me'], ADMIN_USER);

  let refreshCalls = 0;
  let apiCalls = 0;

  mod.apiMod.rawAuthApi.defaults.adapter = async (config) => {
    refreshCalls += 1;
    return makeAxiosResponse(config, 200, {
      accessToken: 'T2',
      refreshToken: 'R2',
      user: ADMIN_USER,
    });
  };

  mod.apiMod.api.defaults.adapter = async (config) => {
    apiCalls += 1;
    throw makeAxiosError(mod.axios, config, 401, { message: 'still unauthorized' });
  };

  await assert.rejects(() => mod.apiMod.api.get('/users'));

  assert.equal(refreshCalls, 1);
  assert.equal(apiCalls, 2); // initial + 1 retry
  assert.equal(mod.storageMod.getAccessToken(), null);
  assert.equal(mod.storageMod.getRefreshToken(), null);
  assert.equal(mod.storageMod.getStoredAdminUser(), null);
  assert.equal(mod.queryClient.getQueryData(['auth', 'me']), undefined);
  assert.deepEqual(mocks.redirects, ['/admin/login']);
});

test('3a. Backward compatibility: missing refreshToken clears session without calling /auth/refresh', async () => {
  const mocks = createBrowserMocks({ withLocks: true });
  resetModuleState(mocks);
  mocks.storage.setItem('accessToken', 'LEGACY_T1');
  mocks.storage.setItem('adminUser', JSON.stringify(ADMIN_USER));

  let refreshCalls = 0;
  mod.apiMod.rawAuthApi.defaults.adapter = async () => {
    refreshCalls += 1;
    throw new Error('Should not be called');
  };
  mod.apiMod.api.defaults.adapter = async (config) => {
    throw makeAxiosError(mod.axios, config, 401);
  };

  await assert.rejects(() => mod.apiMod.api.get('/admin/overview'));

  assert.equal(refreshCalls, 0);
  assert.equal(mod.storageMod.getAccessToken(), null);
  assert.equal(mod.storageMod.getStoredAdminUser(), null);
  assert.deepEqual(mocks.redirects, ['/admin/login']);
});

test('3b. Refresh failure across concurrent 401s clears session and redirects once', async () => {
  const mocks = createBrowserMocks({ withLocks: false }); // also verify fallback without navigator.locks
  resetModuleState(mocks);
  mod.storageMod.setAuthSession({
    accessToken: 'T1',
    refreshToken: 'R_REVOKED',
    user: ADMIN_USER,
  });

  let refreshCalls = 0;
  mod.apiMod.rawAuthApi.defaults.adapter = async (config) => {
    refreshCalls += 1;
    await new Promise((r) => setTimeout(r, 20));
    throw makeAxiosError(mod.axios, config, 401, { message: 'Refresh revoked' });
  };
  mod.apiMod.api.defaults.adapter = async (config) => {
    throw makeAxiosError(mod.axios, config, 401);
  };

  const results = await Promise.allSettled([
    mod.apiMod.api.get('/a'),
    mod.apiMod.api.get('/b'),
    mod.apiMod.api.get('/c'),
  ]);

  assert.ok(results.every((r) => r.status === 'rejected'));
  assert.equal(refreshCalls, 1);
  assert.equal(mod.storageMod.getAccessToken(), null);
  assert.equal(mod.storageMod.getRefreshToken(), null);
  assert.deepEqual(mocks.redirects, ['/admin/login']);
});

test('3c. Refresh returning inactive or non-admin user clears session and rejects', async () => {
  const mocks = createBrowserMocks({ withLocks: true });
  resetModuleState(mocks);
  mod.storageMod.setAuthSession({
    accessToken: 'T1',
    refreshToken: 'R1',
    user: ADMIN_USER,
  });

  mod.apiMod.rawAuthApi.defaults.adapter = async (config) =>
    makeAxiosResponse(config, 200, {
      accessToken: 'T2',
      refreshToken: 'R2',
      user: { ...ADMIN_USER, isActive: false },
    });
  mod.apiMod.api.defaults.adapter = async (config) => {
    throw makeAxiosError(mod.axios, config, 401);
  };

  await assert.rejects(() => mod.apiMod.api.get('/users'));
  assert.equal(mod.storageMod.getAccessToken(), null);
  assert.equal(mod.storageMod.getRefreshToken(), null);
  assert.deepEqual(mocks.redirects, ['/admin/login']);
});

test('4. Stale token check (multi-tab): uses rotated token without calling /auth/refresh', async () => {
  const mocks = createBrowserMocks({ withLocks: true });
  resetModuleState(mocks);
  // Simulate Tab A having already rotated token from T1 -> T_TAB_A in localStorage
  mod.storageMod.setAuthSession({
    accessToken: 'T_TAB_A',
    refreshToken: 'R_TAB_A',
    user: ADMIN_USER,
  });

  let refreshCalls = 0;
  mod.apiMod.rawAuthApi.defaults.adapter = async () => {
    refreshCalls += 1;
    throw new Error('Should NOT refresh when token already rotated by another tab');
  };

  const token = await mod.apiMod.refreshAccessTokenSingleFlight('T1');
  assert.equal(token, 'T_TAB_A');
  assert.equal(refreshCalls, 0);
  assert.deepEqual(mocks.lockCalls, ['auto-admin-token-refresh']);
});

test('5. 403 Forbidden and auth endpoint 401s never trigger silent refresh or logout', async () => {
  const mocks = createBrowserMocks({ withLocks: true });
  resetModuleState(mocks);
  mod.storageMod.setAuthSession({
    accessToken: 'T1',
    refreshToken: 'R1',
    user: ADMIN_USER,
  });

  let refreshCalls = 0;
  mod.apiMod.rawAuthApi.defaults.adapter = async () => {
    refreshCalls += 1;
    throw new Error('Should not be called');
  };

  mod.apiMod.api.defaults.adapter = async (config) => {
    if (config.url === '/forbidden') {
      throw makeAxiosError(mod.axios, config, 403);
    }
    throw makeAxiosError(mod.axios, config, 401);
  };

  await assert.rejects(() => mod.apiMod.api.get('/forbidden'));
  await assert.rejects(() => mod.apiMod.api.post('/auth/login', {}));
  await assert.rejects(() => mod.apiMod.api.post('/auth/refresh', {}));
  await assert.rejects(() => mod.apiMod.api.post('/auth/logout', {}));

  assert.equal(refreshCalls, 0);
  assert.equal(mod.storageMod.getAccessToken(), 'T1');
  assert.equal(mod.storageMod.getRefreshToken(), 'R1');
  assert.equal(mocks.redirects.length, 0);
});

test('6. login validation, logout resilience, and logoutAllSessions', async () => {
  const mocks = createBrowserMocks({ withLocks: true });
  resetModuleState(mocks);

  // Non-admin user rejected before storing tokens
  mod.apiMod.api.defaults.adapter = async (config) =>
    makeAxiosResponse(config, 200, {
      accessToken: 'T_DRV',
      refreshToken: 'R_DRV',
      user: DRIVER_USER,
    });
  await assert.rejects(
    () => mod.authMod.login({ email: 'driver@test.local', password: 'x' }),
    /tidak memiliki izin/,
  );
  assert.equal(mod.storageMod.getAccessToken(), null);
  assert.equal(mod.storageMod.getRefreshToken(), null);

  // Valid admin login saves accessToken, refreshToken, adminUser
  mod.apiMod.api.defaults.adapter = async (config) =>
    makeAxiosResponse(config, 200, {
      accessToken: 'T_ADM',
      refreshToken: 'R_ADM',
      user: ADMIN_USER,
    });
  await mod.authMod.login({ email: 'admin@test.local', password: 'x' });
  assert.equal(mod.storageMod.getAccessToken(), 'T_ADM');
  assert.equal(mod.storageMod.getRefreshToken(), 'R_ADM');
  assert.equal(mod.storageMod.getStoredAdminUser()?.id, ADMIN_USER.id);

  // logout sends /auth/logout and still clears session when network fails
  const authCalls = [];
  mod.apiMod.rawAuthApi.defaults.adapter = async (config) => {
    authCalls.push({ url: config.url, auth: getAuthHeader(config), data: config.data });
    throw new Error('Network down');
  };
  const navPaths = [];
  await mod.authMod.logout((p) => navPaths.push(p));
  assert.equal(authCalls.length, 1);
  assert.equal(authCalls[0].url, '/auth/logout');
  assert.equal(authCalls[0].auth, 'Bearer T_ADM');
  assert.deepEqual(JSON.parse(authCalls[0].data), { refreshToken: 'R_ADM' });
  assert.equal(mod.storageMod.getAccessToken(), null);
  assert.equal(mod.storageMod.getRefreshToken(), null);
  assert.deepEqual(navPaths, ['/admin/login']);

  // logoutAllSessions sends /auth/logout-all and returns remoteRevoked=true
  mod.storageMod.setAuthSession({
    accessToken: 'T_ADM_2',
    refreshToken: 'R_ADM_2',
    user: ADMIN_USER,
  });
  mod.apiMod.rawAuthApi.defaults.adapter = async (config) => {
    authCalls.push({ url: config.url, auth: getAuthHeader(config) });
    return makeAxiosResponse(config, 200, { loggedOut: true, revokedCount: 3 });
  };
  const res = await mod.authMod.logoutAllSessions((p) => navPaths.push(p));
  assert.deepEqual(res, { remoteRevoked: true, revokedCount: 3 });
  assert.equal(authCalls[1].url, '/auth/logout-all');
  assert.equal(authCalls[1].auth, 'Bearer T_ADM_2');
  assert.equal(mod.storageMod.getAccessToken(), null);
  assert.equal(mod.storageMod.getRefreshToken(), null);
  assert.deepEqual(navPaths, ['/admin/login', '/admin/login']);
});
