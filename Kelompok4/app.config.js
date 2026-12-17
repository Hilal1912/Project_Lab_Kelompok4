const { readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const { join } = require('node:path');

// Periksa header FlatBuffer sebelum menyerahkan model ke runtime native.
function checkForecastModel() {
  const model = readFileSync(join(__dirname, 'assets/ai/model.tflite'));
  const metrics = JSON.parse(readFileSync(join(__dirname, 'assets/ai/metrics.json'), 'utf8'));
  if (model.toString('ascii', 4, 8) !== 'TFL3' || metrics.window !== 4 ||
      createHash('sha256').update(model).digest('hex') !== metrics.sha256) {
    throw new Error('Model TFLite dan metrik tidak cocok. Jalankan kembali scripts/train-weekly.py.');
  }
}

module.exports = ({ config: base }) => {
  checkForecastModel();
  const config = { ...base, extra: { ...base.extra } };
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
