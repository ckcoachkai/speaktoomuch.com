// Expression Mirror • one local MediaPipe graph per practice session.
import { FaceLandmarker, FilesetResolver } from './vision_bundle.js';

const wasmRoot = new URL('./wasm', import.meta.url).href;
const modelURL = new URL('./face_landmarker.task', import.meta.url);

// The classic SIMD and non-SIMD loaders share a global ModuleFactory during
// initialization. Serialize this short phase when Start follows Cancel quickly.
let initializing = Promise.resolve();

export async function createTracker({ signal } = {}) {
  const response = await fetch(modelURL, {
    mode: 'same-origin', credentials: 'omit', redirect: 'error', signal,
  });
  if (!response.ok) throw new Error('Could not load the local face model.');
  const model = new Uint8Array(await response.arrayBuffer());
  const files = await FilesetResolver.forVisionTasks(wasmRoot);
  const ready = initializing.then(() => initialize(files, model, signal));
  initializing = ready.then(() => {}, () => {});
  return ready;
}

async function initialize(files, model, signal) {
  signal?.throwIfAborted();
  // CPU inference still uses a private WebGL canvas for the image transfer.
  const canvas = document.createElement('canvas');
  let task;
  try {
    task = await FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetBuffer: model, delegate: 'CPU' },
      canvas,
      runningMode: 'VIDEO',
      numFaces: 1,
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: false,
    });
    signal?.throwIfAborted();
  } catch (error) {
    task?.close();
    throw error;
  } finally {
    // MediaPipe injects a new script for each createFromOptions call.
    for (const script of Array.from(document.scripts)) {
      if (script.src === files.wasmLoaderPath) script.remove();
    }
  }

  let last = -1;
  return {
    detect(frame, timestampMs) {
      if (!task) throw new Error('Face tracker is closed.');
      if (!Number.isFinite(timestampMs)) throw new TypeError('Expected a timestamp in milliseconds.');
      // Browser clocks may have reduced precision. MediaPipe needs strictly
      // increasing timestamps even if two decoded frames share a time bucket.
      last = Math.max(last + 1, Math.round(timestampMs));
      return task.detectForVideo(frame, last);
    },
    close() {
      if (!task) return;
      const current = task;
      task = null;
      try {
        current.close();
      } finally {
        if (last >= 0) {
          const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
          gl?.getExtension('WEBGL_lose_context')?.loseContext();
        }
        canvas.width = canvas.height = 1;
      }
    },
  };
}
