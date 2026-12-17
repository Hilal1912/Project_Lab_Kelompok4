const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const { copyFileSync, mkdirSync, statSync } = require('node:fs');
const { dirname, join } = require('node:path');

const config = getDefaultConfig(__dirname);

// TFLite: izinkan Metro membundel file .tflite sebagai aset aplikasi.
// Tanpa baris ini, require('../../../assets/ai/model.tflite') gagal dengan
// "Unable to resolve module" karena Metro tidak mengenal ekstensi .tflite.
config.resolver.assetExts.push('tflite');

// Sajikan runtime WASM lokal untuk Expo web, termasuk ekspor statis.
// EAS Android/iOS sudah memakai interpreter native.
if (!process.env.EAS_BUILD_PLATFORM) {
  try {
    const wasm = join(dirname(require.resolve('@litertjs/core/package.json')), 'wasm');
    const dest = join(__dirname, 'public/litert');
    mkdirSync(dest, { recursive: true });
    for (const variant of ['internal', 'compat_internal']) {
      for (const ext of ['js', 'wasm']) {
        const name = `litert_wasm_${variant}.${ext}`;
        const src = join(wasm, name);
        const out = join(dest, name);
        if (statSync(src).mtimeMs > (statSync(out, { throwIfNoEntry: false })?.mtimeMs ?? 0)) {
          copyFileSync(src, out);
        }
      }
    }
  } catch {
    // @litertjs/core tidak terinstall — web WASM tidak tersedia, Android/iOS tidak terpengaruh.
  }
}

module.exports = withNativeWind(config, { input: './src/global.css' });
