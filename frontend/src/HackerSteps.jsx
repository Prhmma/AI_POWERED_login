import React, { useEffect, useState } from "react";

export default function HackerSteps({ steps, open, speed = 700, style }) {
  const [displayed, setDisplayed] = useState([]);
  const [stepIdx, setStepIdx] = useState(0);
  useEffect(() => {
    if (!open || !steps) {
      setDisplayed([]);
      setStepIdx(0);
      return;
    }
    setDisplayed([]);
    setStepIdx(0);
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < steps.length) {
        setDisplayed((prev) => [...prev, steps[idx]]);
        idx++;
        setStepIdx(idx);
      } else {
        clearInterval(interval);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [steps, open, speed]);

  return (
    <div style={{
      background: 'none',
      color: '#39FF14',
      fontFamily: 'monospace',
      padding: 0,
      borderRadius: 0,
      minHeight: 140,
      border: 'none',
      boxShadow: 'none',
      filter: 'none',
      opacity: 1,
      ...style,
    }}>
      {displayed.map((step, i) => (
        <div key={i} style={{ marginBottom: 8, display: 'flex', alignItems: 'center' }}>
          <span style={{ marginRight: 16, color: '#00fff7', textShadow: '0 0 16px #00fff7', fontSize: '1em' }}>{'>'}</span>
          <span style={{ textShadow: '0 0 32px #00fff7, 0 0 8px #39FF14', fontSize: '1em', fontWeight: 700 }}>{step}</span>
          {i === displayed.length - 1 && stepIdx < steps.length && <span className="blinking-cursor">|</span>}
        </div>
      ))}
      <style>{`
        .blinking-cursor {
          display: inline-block;
          width: 18px;
          animation: blink 1s steps(2, start) infinite;
          color: #00fff7;
          text-shadow: 0 0 16px #00fff7;
          font-size: 1em;
        }
        @keyframes blink {
          to { visibility: hidden; }
        }
      `}</style>
    </div>
  );
}
