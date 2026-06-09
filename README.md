# Web Image AR

Browser-based **image-tracking augmented reality**: point your camera at a
target image and an AR object — an image, a video, or a 3D model — is pinned
onto it and tracked as the image moves.

Built with [MindAR](https://github.com/hiukim/mind-ar-js) (natural feature
tracking, in-browser) + [Three.js](https://threejs.org/) + React/Vite.

## Features

- **Upload your own target** — any image is compiled into a trackable target
  entirely in the browser (nothing is uploaded to a server).
- **Three content types** through one pipeline:
  - Image → textured plane
  - Video → plays when the target is in view, pauses when it leaves
  - 3D model → `.glb`, auto-scaled and centered, with animation playback

## Run locally

```bash
npm install
npm run dev
```

Open the **Local** URL on your computer — the webcam works on `localhost`.

### Testing on a phone

The camera API needs a secure context. `localhost` is fine on a laptop, but a
LAN IP is not — to test on a phone over Wi-Fi, run over HTTPS:

```bash
# one-time: create a self-signed cert
mkdir -p certs
openssl req -x509 -newkey rsa:2048 -nodes -keyout certs/key.pem \
  -out certs/cert.pem -days 365 -subj "/CN=localhost"

HTTPS=1 npm run dev
```

Then open the **Network** HTTPS URL on your phone and accept the certificate
warning. (The deployed GitHub Pages site is already HTTPS, so no cert is needed
there.)

## Tips

- Use a **detail-rich, non-repetitive** target image — blank or uniform images
  won't track well.
- For 3D, use a **self-contained `.glb`** (a separate `.gltf` + `.bin` +
  textures won't load from a single file picker).

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds with the
`/Ar_poc/` base path and publishes to GitHub Pages.

Live: https://murarishettybhanu.github.io/Ar_poc/
