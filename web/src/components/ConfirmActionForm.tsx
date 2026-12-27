"use client";
import { useRef, useState } from "react";
import type { FormHTMLAttributes } from "react";
import ConfirmDialog from "./ConfirmDialog";

type ServerAction = Exclude<FormHTMLAttributes<HTMLFormElement>["action"], string | undefined>;

export default function ConfirmActionForm({
  action,
  title,
  description,
  confirmLabel,
  buttonLabel,
  buttonClassName,
  className,
}: {
  action: ServerAction;
  title: string;
  description: string;
  confirmLabel: string;
  buttonLabel: string;
  buttonClassName: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <>
      <form ref={formRef} action={action} className={className}>
        <button type="button" className={buttonClassName} onClick={() => setOpen(true)}>
          {buttonLabel}
        </button>
      </form>
      <ConfirmDialog
        open={open}
        title={title}
        description={description}
        confirmLabel={confirmLabel}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          formRef.current?.requestSubmit();
        }}
      />
    </>
  );
}
