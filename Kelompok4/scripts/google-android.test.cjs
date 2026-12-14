// Jalankan dengan node --test scripts/google-android.test.cjs
// Simulasi pemilih akun Android dan Supabase, tanpa akun atau jaringan.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');
const ts = require('typescript');

const hook = readFileSync(join(__dirname, '../src/hooks/useGoogleAuth.ts'), 'utf8');
const { outputText } = ts.transpileModule(hook, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});

for (const scenario of [
  'success', 'cancelled', 'busy', 10, 'DEVELOPER_ERROR', 'embedded',
  'play_unavailable', 'play_disabled', 'no_token', 'rejected', 'offline',
]) {
  test(`Google Android / ${scenario}`, async () => {
    const calls = [];
    const errors = [];
    const browser = () => calls.push('browser');
    const google = {
      configure() {},
      async hasPlayServices(options) {
        calls.push(['play', options.showPlayServicesUpdateDialog]);
        if (scenario === 'play_unavailable') throw { code: scenario };
        return scenario !== 'play_disabled';
      },
      async signIn() {
        calls.push('chooser');
        if (scenario === 'cancelled') return { type: 'cancelled' };
        if (scenario === 'embedded') throw new Error('DEVELOPER_ERROR: check configuration');
        if (scenario === 'no_token') return { type: 'success', data: { idToken: null } };
        if (!['success', 'rejected'].includes(scenario)) throw { code: scenario };
        return { type: 'success', data: { idToken: 'test-token' } };
      },
    };
    const auth = {
      signInWithOAuth: browser,
      async signInWithIdToken({ token, provider }) {
        calls.push([provider, token]);
        if (scenario === 'rejected') return { error: new Error('rejected') };
        return { data: { user: { email: 'Test@example.invalid' } } };
      },
    };
    const modules = {
      'react-native': { Platform: { OS: 'android' }, Linking: { openURL: browser } },
      'expo-linking': { openURL: browser },
      react: {
        useRef: current => ({ current }),
        useState: value => [value, next => {
          if (typeof next === 'string' && next) errors.push(next);
        }],
      },
      '@react-native-google-signin/google-signin': {
        GoogleSignin: google,
        statusCodes: { SIGN_IN_CANCELLED: 'cancelled', IN_PROGRESS: 'busy', PLAY_SERVICES_NOT_AVAILABLE: 'play_unavailable' },
      },
      '@/lib/supabase': { supabase: { auth } },
    };
    const target = {};
    runInNewContext(outputText, {
      exports: target, require: name => modules[name], Error, window: { location: { assign: browser } },
    });
    const { signInWithGoogle } = target.useGoogleAuth();
    const [email] = await Promise.all([signInWithGoogle(), signInWithGoogle()]);
    const expected = [['play', false]];
    if (!['play_unavailable', 'play_disabled'].includes(scenario)) expected.push('chooser');
    if (['success', 'rejected'].includes(scenario)) expected.push(['google', 'test-token']);
    assert.deepEqual(calls, expected);
    assert.equal(email, scenario === 'success' ? 'test@example.invalid' : undefined);
    assert.equal(errors.length, ['success', 'cancelled', 'busy'].includes(scenario) ? 0 : 1);
    if ([10, 'DEVELOPER_ERROR', 'embedded'].includes(scenario)) assert.match(errors[0], /SHA-1/);
  });
}
