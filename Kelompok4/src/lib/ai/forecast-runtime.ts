import { Asset } from 'expo-asset';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import modelFile from '../../../assets/ai/model.tflite';
import { WINDOW } from './forecast-preprocess';

export async function loadForecastModel() {
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    throw new Error('Expo Go tidak memuat TFLite. Buka APK NasbakPintar atau versi web.');
  }

  // Nitro hanya tersedia di binary native. Asset mengubah resource Android
  // res/raw menjadi URL file yang dapat dibuka oleh HybridAssetLoader.
  const { loadTensorflowModel } = await import('react-native-fast-tflite');
  const [asset] = await Asset.loadAsync(modelFile);
  if (!asset.localUri) throw new Error('File model TFLite belum tersedia di perangkat.');
  const model = await loadTensorflowModel({ url: asset.localUri }, []);
  const { inputs, outputs } = model;
  if (inputs.length !== 1 || inputs[0].dataType !== 'float32' || inputs[0].shape.join() !== `1,${WINDOW}`
    || outputs.length !== 1 || outputs[0].dataType !== 'float32' || outputs[0].shape.join() !== '1,1') {
    throw new Error('Bentuk input atau output model TFLite tidak sesuai.');
  }
  return (quantities: number[]) => {
    // Hanya empat perkalian. Jalankan sinkron agar interpreter tidak dipakai bersamaan.
    const output = model.runSync([new Float32Array(quantities).buffer]);
    if (output.length !== 1 || output[0].byteLength !== 4) throw new Error('Output TFLite tidak valid.');
    return new Float32Array(output[0])[0];
  };
}
