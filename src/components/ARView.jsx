import { useEffect, useRef, useState } from 'react';
import { createARSession } from '../ar/arScene.js';

// Step 3: full-screen camera + tracking. Mounts MindAR on a container ref and
// tears it down on unmount.
export default function ARView({ target, content, onExit }) {
  const containerRef = useRef(null);
  const [tracking, setTracking] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let session;
    let cancelled = false;

    (async () => {
      try {
        session = createARSession({
          container: containerRef.current,
          mindUrl: target.mindUrl,
          aspect: target.aspect,
          content,
          onTrackingChange: (found) => !cancelled && setTracking(found),
        });
        await session.start();
      } catch (e) {
        if (!cancelled) {
          setError(
            e?.name === 'NotAllowedError'
              ? 'Camera permission was denied. Allow camera access and try again.'
              : e?.message ?? 'Could not start the camera.'
          );
        }
      }
    })();

    return () => {
      cancelled = true;
      session?.stop();
    };
  }, [target, content]);

  return (
    <div className="ar">
      <div ref={containerRef} className="ar__container" />

      <div className="ar__overlay">
        <button className="btn btn--ghost ar__exit" onClick={onExit}>
          ← Exit
        </button>

        {!error && (
          <div className={'ar__status' + (tracking ? ' is-tracking' : '')}>
            {tracking ? '● Tracking' : 'Point your camera at the target image'}
          </div>
        )}

        {error && <div className="ar__error">{error}</div>}
      </div>
    </div>
  );
}
