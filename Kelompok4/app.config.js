const { readFileSync } = require('node:fs');
const { join } = require('node:path');

// Periksa header FlatBuffer sebelum menyerahkan model ke runtime native.
function hasModelTable() {
  const model = readFileSync(join(__dirname, 'assets/ai/model.tflite'));
  if (model.length < 12 || model.toString('ascii', 4, 8) !== 'TFL3') return false;
  const root = model.readUInt32LE(0);
  if (root < 8 || root + 4 > model.length) return false;
  const table = root - model.readInt32LE(root);
  return table >= 8 && table + 4 <= model.length &&
    table + model.readUInt16LE(table) <= model.length;
}

module.exports = ({ config: base }) => {
  const config = { ...base, extra: { ...base.extra, forecastModelAvailable: hasModelTable() } };
  if (process.env.NASBAK_DEMO_APP !== '1') return config;

  return {
    ...config,
    name: 'NasbakPintar Demo',
    slug: 'nasbakpintar-demo',
    owner: 'pasyanurrizki',
    scheme: 'nasbakpintardemo',
    android: {
      ...config.android,
      package: 'com.nasbakpintar.demo',
    },
    extra: {
      ...config.extra,
      eas: { projectId: 'cf48c0c2-c8ea-440f-bb4f-a9a86ceb0965' },
    },
  };
};
