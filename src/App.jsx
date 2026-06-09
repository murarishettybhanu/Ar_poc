import { useState } from 'react';
import TargetStep from './components/TargetStep.jsx';
import ContentStep from './components/ContentStep.jsx';
import ARView from './components/ARView.jsx';

// Three-step wizard:
//   target  -> upload an image, compile it into a trackable AR target
//   content -> choose what to place on it (image / video / 3D model)
//   ar      -> open the camera and track
export default function App() {
  const [step, setStep] = useState('target');
  const [target, setTarget] = useState(null);   // { mindUrl, aspect, previewUrl }
  const [content, setContent] = useState(null);  // { type, src, name }

  if (step === 'ar' && target && content) {
    return (
      <ARView
        target={target}
        content={content}
        onExit={() => setStep('content')}
      />
    );
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>Web Image AR</h1>
        <p>Track an image with your camera and pin AR content onto it.</p>
        <Steps current={step} hasTarget={!!target} />
      </header>

      <main className="app__main">
        {step === 'target' && (
          <TargetStep
            target={target}
            onCompiled={(t) => {
              setTarget(t);
              setStep('content');
            }}
          />
        )}

        {step === 'content' && (
          <ContentStep
            target={target}
            content={content}
            onBack={() => setStep('target')}
            onReady={(c) => {
              setContent(c);
              setStep('ar');
            }}
          />
        )}
      </main>
    </div>
  );
}

function Steps({ current, hasTarget }) {
  const items = [
    { key: 'target', label: '1 · Target image' },
    { key: 'content', label: '2 · AR content' },
    { key: 'ar', label: '3 · Launch AR' },
  ];
  return (
    <ol className="steps">
      {items.map((it) => (
        <li
          key={it.key}
          className={
            'steps__item' +
            (current === it.key ? ' steps__item--active' : '') +
            (it.key === 'target' && hasTarget ? ' steps__item--done' : '')
          }
        >
          {it.label}
        </li>
      ))}
    </ol>
  );
}
