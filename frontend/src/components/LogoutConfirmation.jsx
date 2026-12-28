import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./LogoutConfirmation.css";

export default function LogoutConfirmation({ className, onConfirm, children }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const triggerRef = useRef(null);
  const cancelRef = useRef(null);
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  const close = useCallback(() => {
    if (!busyRef.current) setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const overflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        close();
        return;
      }

      if (event.key !== "Tab") return;
      const buttons = dialogRef.current?.querySelectorAll("button:not(:disabled)");
      if (!buttons?.length) return;

      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", handleKeyDown);
      trigger?.focus();
    };
  }, [open, close]);

  const confirm = async () => {
    busyRef.current = true;
    setBusy(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={className}
        onClick={() => setOpen(true)}
      >
        {children}
      </button>
      {open && createPortal(
        <div
          className="logout-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <section
            ref={dialogRef}
            className="logout-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            aria-busy={busy}
          >
            <h2 id={titleId}>Keluar dari ClockIn?</h2>
            <p id={descriptionId}>Anda yakin ingin keluar dari akun ini?</p>
            <div className="logout-dialog-actions">
              <button
                ref={cancelRef}
                type="button"
                className="logout-dialog-cancel"
                disabled={busy}
                onClick={close}
              >
                Batal
              </button>
              <button
                type="button"
                className="logout-dialog-confirm"
                disabled={busy}
                onClick={confirm}
              >
                {busy ? "Memproses..." : "Ya, Keluar"}
              </button>
            </div>
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
