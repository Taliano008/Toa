"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Two-step button for actions that are hard to undo. The first click swaps the button for an
 * inline "Sure?" prompt; focus moves to "Back" so a stray Enter can't confirm by accident.
 */
export function ConfirmButton({
  children, question, confirmLabel, onConfirm, className, confirmClassName, disabled,
}: {
  children: React.ReactNode; question: string; confirmLabel: string;
  onConfirm: () => void | Promise<void>; className: string; confirmClassName: string; disabled?: boolean;
}) {
  const [asking, setAsking] = useState(false);
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (asking) back.current?.focus(); }, [asking]);

  if (!asking) {
    return <button type="button" className={className} disabled={disabled} onClick={() => setAsking(true)}>{children}</button>;
  }
  return (
    <span role="group" aria-label={question} className="flex w-full flex-wrap items-center gap-2 rounded-[18px] bg-surface-container p-2"
      onKeyDown={(e) => { if (e.key === "Escape") setAsking(false); }}>
      <span className="px-2 text-sm font-semibold">{question}</span>
      <button ref={back} type="button" className="inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold surface" onClick={() => setAsking(false)}>Back</button>
      <button type="button" className={confirmClassName} disabled={disabled}
        onClick={async () => { await onConfirm(); setAsking(false); }}>{confirmLabel}</button>
    </span>
  );
}
