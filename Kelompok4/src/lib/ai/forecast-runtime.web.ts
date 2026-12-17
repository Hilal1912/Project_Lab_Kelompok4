import modelFile from '../../../assets/ai/model.tflite';
import { Asset } from 'expo-asset';
import { WINDOW } from './forecast-preprocess';

export async function loadForecastModel() {
  const { getGlobalLiteRtPromise, loadLiteRt, loadAndCompile, Tensor } = await import('@litertjs/core');
  await (getGlobalLiteRtPromise() ?? loadLiteRt(new URL('/litert/', window.location.origin).href));
  const asset = Asset.fromModule(modelFile);
  const model = await loadAndCompile(asset.uri, { accelerator: 'wasm' });
  return async (quantities: number[]) => {
    const input = new Tensor(new Float32Array(quantities), [1, WINDOW]);
    try {
      const outputs = await model.run([input]);
      try {
        const values = await outputs[0].data();
        if (outputs.length !== 1 || !(values instanceof Float32Array) || values.length !== 1) {
          throw new Error('Output TFLite tidak valid.');
        }
        return values[0];
      } finally {
        outputs.forEach(tensor => tensor.delete());
      }
    } finally {
      input.delete();
    }
  };
}
