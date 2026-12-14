"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { buttonClass, cn, iconButtonClass } from "./ui";

/** Sheet on phones, centered window from `sm` up. */
export function Dialog({
  children,
  onClose,
  open,
  title,
}: {
  children: ReactNode;
  onClose: () => void;
  open: boolean;
  title: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;

    if (open && !dialog?.open) {
      dialog?.showModal();
    } else if (!open && dialog?.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      aria-label={title}
      className={cn(
        "app-dialog fixed inset-x-0 top-auto bottom-0 m-0 max-h-[88dvh] w-full max-w-none overflow-y-auto rounded-t-hero bg-surface text-chalk",
        "sm:inset-0 sm:m-auto sm:h-fit sm:max-w-[460px] sm:rounded-hero",
      )}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      onClose={onClose}
      ref={ref}
    >
      {open ? (
        <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="type-heading">{title}</h2>
            <button
              aria-label="Fechar"
              className={iconButtonClass()}
              onClick={onClose}
              type="button"
            >
              <X strokeWidth={1.75} />
            </button>
          </div>
          <div className="mt-4">{children}</div>
        </div>
      ) : null}
    </dialog>
  );
}

export function ConfirmDialog({
  cancelLabel = "Voltar",
  children,
  confirmLabel,
  isPending = false,
  onClose,
  onConfirm,
  open,
  title,
  tone = "danger",
}: {
  cancelLabel?: string;
  children: ReactNode;
  confirmLabel: string;
  isPending?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  open: boolean;
  title: string;
  tone?: "danger" | "primary";
}) {
  return (
    <Dialog onClose={onClose} open={open} title={title}>
      <div className="text-chalk-2">{children}</div>
      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <button
          className={buttonClass({
            className: "sm:order-2",
            size: "lg",
            variant: tone,
          })}
          disabled={isPending}
          onClick={onConfirm}
          type="button"
        >
          {confirmLabel}
        </button>
        <button
          className={buttonClass({ size: "lg", variant: "ghost" })}
          disabled={isPending}
          onClick={onClose}
          type="button"
        >
          {cancelLabel}
        </button>
      </div>
    </Dialog>
  );
}
