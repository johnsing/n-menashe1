"use client";

import type { ReactNode } from "react";

interface ConfirmFormProps {
  action: (formData: FormData) => void | Promise<void>;
  message: string;
  className?: string;
  children: ReactNode;
}

// A server-action form with a native confirmation step. The action is only
// submitted when the visitor accepts the browser prompt.
export default function ConfirmForm({
  action,
  message,
  className,
  children,
}: ConfirmFormProps) {
  return (
    <form
      action={action}
      className={className}
      onSubmit={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </form>
  );
}
