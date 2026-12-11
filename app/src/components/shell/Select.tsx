"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

import s from "./Select.module.css";

export type SelectOption<T extends string | number> = {
  value: T;
  label: string;
  /** A second, quieter line under the label. */
  hint?: string;
  /** Shown before the label, such as a thumbnail. */
  lead?: ReactNode;
  disabled?: boolean;
};

const GAP = 6;
const MAX_HEIGHT = 320;

/**
 * The site's own dropdown. The browser's native list ignores every style the
 * rest of the page uses, so this draws one that matches, keeps the native
 * keys (arrows, Home, End, Enter, Escape, typing a letter) and floats above
 * cards and dialogs instead of being clipped by them.
 */
export function Select<T extends string | number>({
  value,
  options,
  onChange,
  label,
  size = "md",
  disabled = false,
  className,
  placeholder = "Choose",
}: {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  /** Read out to screen readers; the trigger shows the chosen option. */
  label: string;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [place, setPlace] = useState<{ left: number; top: number; width: number; up: boolean } | null>(null);
  const [host, setHost] = useState<Element | null>(null);
  const typed = useRef({ text: "", at: 0 });

  const selected = options.findIndex((o) => o.value === value);
  const current = options[selected];

  const measure = useCallback(() => {
    const el = trigger.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const want = Math.min(MAX_HEIGHT, options.length * 44 + 12);
    const below = window.innerHeight - r.bottom;
    const up = below < want + GAP && r.top > below;
    setPlace({ left: r.left, top: up ? r.top - GAP : r.bottom + GAP, width: r.width, up });
  }, [options.length]);

  const show = (at = selected) => {
    if (disabled) return;
    // Inside a modal dialog the list has to live in the dialog, or it would sit under it.
    setHost(trigger.current?.closest("dialog[open]") ?? document.body);
    measure();
    setActive(at >= 0 ? at : options.findIndex((o) => !o.disabled));
    setOpen(true);
  };

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };

  const choose = (i: number) => {
    const o = options[i];
    if (!o || o.disabled) return;
    if (o.value !== value) onChange(o.value);
    close();
  };

  // Follow the trigger while the page scrolls under an open list; close on a click anywhere else.
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!trigger.current?.contains(t) && !list.current?.contains(t)) setOpen(false);
    };
    const follow = (e: Event) => {
      if (list.current?.contains(e.target as Node)) return;
      measure();
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  }, [open, measure]);

  useLayoutEffect(() => {
    if (!open || active < 0) return;
    list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const step = (from: number, dir: 1 | -1) => {
    for (let i = 1; i <= options.length; i++) {
      const next = (from + dir * i + options.length) % options.length;
      if (!options[next].disabled) return next;
    }
    return from;
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      close(e.key === "Escape");
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => step(a, e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setActive(e.key === "Home" ? step(-1, 1) : step(options.length, -1));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(active);
    } else if (e.key.length === 1) {
      // Typing jumps to the next option that starts with what was typed.
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const hit = options.findIndex((o, i) => !o.disabled && i !== active && o.label.toLowerCase().startsWith(typed.current.text));
      if (hit >= 0) setActive(hit);
    }
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        role="combobox"
        className={className ? `${s.trigger} ${className}` : s.trigger}
        data-size={size}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : show())}
        onKeyDown={onKey}
      >
        {current?.lead && <span className={s.lead}>{current.lead}</span>}
        <span className={current ? s.value : `${s.value} ${s.placeholder}`}>{current?.label ?? placeholder}</span>
        <svg className={s.chevron} width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path d="M3.5 5.25 7 8.75l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open &&
        place &&
        host &&
        createPortal(
          <ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            className={s.list}
            data-up={place.up || undefined}
            style={{
              left: Math.min(place.left, window.innerWidth - Math.max(place.width, 200) - 8),
              minWidth: place.width,
              ...(place.up ? { bottom: window.innerHeight - place.top } : { top: place.top }),
            }}
          >
            {options.map((o, i) => (
              <li
                key={String(o.value)}
                id={`${id}-${i}`}
                role="option"
                data-index={i}
                aria-selected={i === selected}
                aria-disabled={o.disabled || undefined}
                data-active={i === active || undefined}
                onPointerEnter={() => !o.disabled && setActive(i)}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(i)}
              >
                {o.lead && <span className={s.lead}>{o.lead}</span>}
                <span className={s.text}>
                  {o.label}
                  {o.hint && <small>{o.hint}</small>}
                </span>
                {i === selected && (
                  <svg className={s.check} width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                    <path d="m3 7.5 2.5 2.5L11 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </li>
            ))}
          </ul>,
          host,
        )}
    </>
  );
}
