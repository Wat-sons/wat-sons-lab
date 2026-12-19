import { useCustomCursor } from '../hooks/useCustomCursor';

/**
 * Thin renderer for the site-wide cursor. All detection, state and pointer logic
 * live in useCustomCursor; this component only paints the ring, dot and label.
 */
export function Cursor() {
  const { enabled, cursorState, pressed, reduced, positionRef, labelRef } = useCustomCursor();

  if (!enabled) return null;

  return (
    <div
      className="cursor"
      data-cursor-state={cursorState}
      data-cursor-pressed={pressed ? 'true' : 'false'}
      data-reduced={reduced ? 'true' : 'false'}
      aria-hidden="true"
    >
      <div ref={positionRef} className="cursor__positioner">
        <div className="cursor__ring">
          <div className="cursor__ring-visual">
            <span ref={labelRef} className="cursor__label" />
          </div>
        </div>
        <div className="cursor__dot" />
      </div>
    </div>
  );
}
