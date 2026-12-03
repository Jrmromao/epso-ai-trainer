"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

// A small draggable window that floats above the page (the exam calculator and scratchpad).
// Drag it by the title bar; it stays inside the viewport, also after a resize.
// When `open` is false it is hidden with CSS, not unmounted, so its content
// (calculator history) and its position are kept.

const MARGIN = 8;
let topZ = 50; // shared, so the panel you touched last sits in front


export default function FloatingPanel({
  title,
  open,
  onClose,
  children,
  width = 256,
  offsetFromRight = 0,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Panel width in px. */
  width?: number;
  /** Shifts the first-open position left, so two panels do not start on top of each other. */
  offsetFromRight?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [z, setZ] = useState(50);
  const raise = () => setZ(++topZ);

  const clamp = useCallback((x: number, y: number) => {
    const el = ref.current;
    const w = el?.offsetWidth ?? width;
    const h = el?.offsetHeight ?? 400;
    return {
      x: Math.min(Math.max(MARGIN, x), Math.max(MARGIN, window.innerWidth - w - MARGIN)),
      y: Math.min(Math.max(MARGIN, y), Math.max(MARGIN, window.innerHeight - h - MARGIN)),
    };
  }, []);

  // First open: place it at the right edge, below the top of the page.
  useEffect(() => {
    if (open && pos === null) setPos(clamp(window.innerWidth - width - 24 - offsetFromRight, 96));
    if (open) raise();
  }, [open, pos, clamp, width, offsetFromRight]);

  // Focus the content when the panel opens so the keyboard works straight away.
  useEffect(() => {
    if (open && pos) ref.current?.querySelector<HTMLElement>('textarea, [tabindex="0"]')?.focus();
  }, [open, pos]);

  useEffect(() => {
    const onResize = () => setPos((p) => (p ? clamp(p.x, p.y) : p));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clamp]);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("button")) return; // let the close button work
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    drag.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    setPos(clamp(e.clientX - drag.current.dx, e.clientY - drag.current.dy));
  }
  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={title}
      style={{ left: pos?.x ?? 0, top: pos?.y ?? 0, width, zIndex: z }}
      onPointerDownCapture={raise}
      className={`fixed rounded-lg border border-neutral-400 bg-white shadow-2xl ${open && pos ? "" : "hidden"}`}
    >
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="flex cursor-move touch-none select-none items-center justify-between rounded-t-lg bg-black px-3 py-2 text-xs font-semibold tracking-wide text-white"
      >
        <span>{title}</span>
        <button onClick={onClose} aria-label={`Close ${title}`} className="px-1 text-base leading-none text-neutral-300 hover:text-white">
          ×
        </button>
      </div>
      {children}
    </div>
  );
}
