"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import s from "./Popover.module.css";

/** A button with a small panel under it that closes on Escape or an outside click. */
export function Popover({
  label,
  button,
  className,
  align = "end",
  panelClassName,
  children,
}: {
  label: string;
  button: ReactNode;
  className?: string;
  align?: "start" | "end";
  /** Extra class for the panel, for a menu that sizes itself differently. */
  panelClassName?: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div className={s.wrap} ref={wrap}>
      <button className={className} aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((v) => !v)}>
        {button}
      </button>
      {open && (
        <div className={panelClassName ? `${s.panel} ${panelClassName}` : s.panel} data-align={align} role="dialog" aria-label={label}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
