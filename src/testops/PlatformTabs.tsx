

// WAI-ARIA tabs for the #platform studios: arrow keys / Home / End move between
// tabs (automatic activation), only the active panel is shown. Panels are server
// components passed in as props; hidden panels stay mounted so their render
// players simply pause (not on screen).
import { useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

export default function PlatformTabs({ label, tabs }: { label: string; tabs: { key: string; label: ReactNode; panel: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(-1);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const select = (i: number, focus: boolean) => {
    setActive(i);
    setEntered(i);
    if (focus) refs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = tabs.length;
    const next = { ArrowRight: (i + 1) % n, ArrowDown: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(next, true);
  };
  return (
    <div>
      <div className="tablist" role="tablist" aria-label={label}>
        {tabs.map((t, i) => (
          <button
            key={t.key}
            ref={(el) => { refs.current[i] = el; }}
            className="tab"
            role="tab"
            type="button"
            id={`t-${t.key}`}
            aria-controls={`p-${t.key}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i, false)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.key}
          className={i === entered ? 'tabpanel enter' : 'tabpanel'}
          role="tabpanel"
          id={`p-${t.key}`}
          aria-labelledby={`t-${t.key}`}
          tabIndex={0}
          hidden={i !== active}
        >
          {t.panel}
        </div>
      ))}
    </div>
  );
}
