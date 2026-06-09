import * as THREE from 'three';
import { MindARThree } from 'mind-ar/dist/mindar-image-three.prod.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * Build an AR session: open the camera, track the compiled target image, and
 * anchor a piece of content (image / video / 3D model) onto it.
 *
 * Coordinate convention for the anchor group (MindAR):
 *   - the target image spans 1 unit in width, (1 / aspect) units in height
 *   - origin is the center of the image, +Z points out toward the viewer
 *
 * @param {object}   opts
 * @param {HTMLElement} opts.container  element to render the camera + canvas into
 * @param {string}   opts.mindUrl       blob URL of the compiled `.mind` target
 * @param {number}   opts.aspect        target image width / height
 * @param {object}   opts.content       { type: 'image'|'video'|'model', src }
 * @param {(found:boolean)=>void} [opts.onTrackingChange]  fired on found/lost
 */
export function createARSession({ container, mindUrl, aspect, content, onTrackingChange }) {
  const mindarThree = new MindARThree({
    container,
    imageTargetSrc: mindUrl,
    // MindAR draws its own "point your camera at the target" scanning overlay.
    uiScanning: 'yes',
    uiLoading: 'no',
    uiError: 'no',
  });

  const { renderer, scene, camera } = mindarThree;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const anchor = mindarThree.addAnchor(0);

  // Lighting (only really matters for 3D models, harmless otherwise).
  scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.2));
  const dir = new THREE.DirectionalLight(0xffffff, 1.5);
  dir.position.set(0.5, 1, 1);
  scene.add(dir);

  const planeHeight = 1 / aspect; // image height in anchor units when width = 1

  let videoEl = null;
  let mixer = null;
  const clock = new THREE.Clock();
  const disposables = [];

  if (content.type === 'image') {
    const texture = new THREE.TextureLoader().load(content.src);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, planeHeight),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true })
    );
    anchor.group.add(mesh);
    disposables.push(mesh.geometry, mesh.material, texture);

  } else if (content.type === 'video') {
    videoEl = document.createElement('video');
    videoEl.src = content.src;
    videoEl.loop = true;
    videoEl.muted = true;          // required for programmatic autoplay
    videoEl.playsInline = true;
    videoEl.setAttribute('playsinline', '');
    videoEl.setAttribute('webkit-playsinline', '');
    videoEl.crossOrigin = 'anonymous';

    const texture = new THREE.VideoTexture(videoEl);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, planeHeight),
      new THREE.MeshBasicMaterial({ map: texture })
    );
    anchor.group.add(mesh);
    disposables.push(mesh.geometry, mesh.material, texture);

  } else if (content.type === 'model') {
    const loader = new GLTFLoader();
    loader.load(
      content.src,
      (gltf) => {
        const model = gltf.scene;

        // Normalize the model so its largest dimension is ~0.8 units, then
        // center it on the image and lift it so it rests on the surface.
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 0.8 / maxDim;
        model.scale.setScalar(scale);
        model.position.set(
          -center.x * scale,
          -center.y * scale + (size.y * scale) / 2, // sit on the image
          -center.z * scale
        );

        anchor.group.add(model);

        if (gltf.animations?.length) {
          mixer = new THREE.AnimationMixer(model);
          mixer.clipAction(gltf.animations[0]).play();
        }
      },
      undefined,
      (err) => console.error('Failed to load 3D model:', err)
    );
  }

  // Play/pause video with tracking; report tracking state to the UI.
  anchor.onTargetFound = () => {
    onTrackingChange?.(true);
    videoEl?.play().catch(() => {});
  };
  anchor.onTargetLost = () => {
    onTrackingChange?.(false);
    videoEl?.pause();
  };

  let running = false;

  async function start() {
    await mindarThree.start(); // prompts for camera permission
    running = true;
    renderer.setAnimationLoop(() => {
      if (!running) return;
      if (mixer) mixer.update(clock.getDelta());
      renderer.render(scene, camera);
    });
  }

  function stop() {
    running = false;
    renderer.setAnimationLoop(null);
    try {
      mindarThree.stop();
    } catch (_) { /* already stopped */ }
    if (videoEl) {
      videoEl.pause();
      videoEl.removeAttribute('src');
      videoEl.load();
    }
    disposables.forEach((d) => d?.dispose?.());
    try {
      renderer.dispose();
    } catch (_) { /* noop */ }
  }

  return { start, stop };
}
