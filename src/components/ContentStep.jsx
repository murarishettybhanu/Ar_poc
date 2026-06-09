import { useRef, useState } from 'react';

const TYPES = [
  { type: 'image', label: 'Image', accept: 'image/*', hint: 'PNG / JPG. Transparent PNGs work great.' },
  { type: 'video', label: 'Video', accept: 'video/*', hint: 'MP4 (H.264). Plays when the target is in view.' },
  { type: 'model', label: '3D model', accept: '.glb', hint: 'Self-contained .glb file (glTF binary).' },
];

// Step 2: choose the kind of AR content and upload the asset.
export default function ContentStep({ target, content, onBack, onReady }) {
  const inputRef = useRef(null);
  const [type, setType] = useState(content?.type ?? 'image');
  const [asset, setAsset] = useState(content ?? null); // { type, src, name }

  const active = TYPES.find((t) => t.type === type);

  function handleFile(file) {
    if (!file) return;
    setAsset({ type, src: URL.createObjectURL(file), name: file.name });
  }

  return (
    <section className="card">
      <h2>Add AR content</h2>

      {target?.previewUrl && (
        <div className="target-chip">
          <img src={target.previewUrl} alt="target" />
          <span>Target ready</span>
        </div>
      )}

      <div className="segmented">
        {TYPES.map((t) => (
          <button
            key={t.type}
            className={'segmented__btn' + (type === t.type ? ' is-active' : '')}
            onClick={() => {
              setType(t.type);
              setAsset(null);
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <p className="muted small">{active.hint}</p>

      <button className="dropzone dropzone--sm" onClick={() => inputRef.current?.click()}>
        {asset ? <span>✓ {asset.name}</span> : <span>Choose a {active.label.toLowerCase()} file…</span>}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={active.accept}
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      <div className="row">
        <button className="btn btn--ghost" onClick={onBack}>
          ← Back
        </button>
        <button
          className="btn btn--primary"
          disabled={!asset}
          onClick={() => onReady(asset)}
        >
          Launch AR →
        </button>
      </div>
    </section>
  );
}
