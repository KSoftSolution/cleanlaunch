"use client";

import { useId } from "react";
import { characterCount } from "@/lib/tools/text";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  /** Recommended length, shown as a counter. It guides; it never blocks typing. */
  ideal?: number;
  rows?: number;
  placeholder?: string;
  inputMode?: "text" | "url";
};

/** Labelled input or textarea in the site's form style. */
export function TextField({ label, value, onChange, hint, ideal, rows, placeholder, inputMode }: Props) {
  const id = useId();
  const length = characterCount(value);
  const over = ideal !== undefined && length > ideal;
  const note = ideal ? `${length} / ${ideal} characters${over ? ": may be cut off" : ""}` : hint;
  const shared = {
    id,
    className: "input",
    value,
    placeholder,
    maxLength: 5000,
    "aria-describedby": note ? `${id}-hint` : undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {rows ? <textarea {...shared} rows={rows} /> : <input {...shared} inputMode={inputMode} />}
      {note && <small id={`${id}-hint`} style={over ? { color: "var(--danger)" } : undefined}>{note}</small>}
    </div>
  );
}
