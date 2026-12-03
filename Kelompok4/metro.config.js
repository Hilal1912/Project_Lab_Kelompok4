const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// TFLite: izinkan Metro membundel file .tflite sebagai aset aplikasi.
// Tanpa baris ini, require('../../../assets/ai/model.tflite') gagal dengan
// "Unable to resolve module" karena Metro tidak mengenal ekstensi .tflite.
config.resolver.assetExts.push('tflite');

module.exports = withNativeWind(config, { input: './src/global.css' });
