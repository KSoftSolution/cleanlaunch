"use client";

/** A submit button that asks before a destructive action. */
export function ConfirmButton({ message, children }: { message: string; children: React.ReactNode }) {
  return (
    <button className="btn btn-ghost btn-sm" style={{ color: "var(--danger)" }} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
