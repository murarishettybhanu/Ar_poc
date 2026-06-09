import { useRef, useState } from 'react';
import { compileTargetImage } from '../ar/compileTarget.js';

// Step 1: upload an image and compile it into a trackable MindAR target.
export default function TargetStep({ target, onCompiled }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState(target?.previewUrl ?? null);

  async function handleFile(file) {
    if (!file) return;
    setError(null);
    setPreview(URL.createObjectURL(file));
    setBusy(true);
    setProgress(0);
    try {
      const result = await compileTargetImage(file, setProgress);
      onCompiled(result);
    } catch (e) {
      setError(e.message ?? 'Failed to compile that image.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2>Choose a target image</h2>
      <p className="muted">
        Pick a flat, detail-rich image (a poster, book cover, photo). Avoid
        blank or highly repetitive images — the tracker needs distinct features.
      </p>

      <button
        className="dropzone"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
      >
        {preview ? (
          <img className="dropzone__preview" src={preview} alt="target preview" />
        ) : (
          <span>Click to choose an image…</span>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {busy && (
        <div className="progress">
          <div className="progress__bar" style={{ width: `${progress}%` }} />
          <span className="progress__label">Compiling target… {progress}%</span>
        </div>
      )}

      {error && <p className="error">{error}</p>}

      <p className="muted small">
        Compilation runs entirely in your browser — the image is never uploaded
        to a server.
      </p>
    </section>
  );
}
