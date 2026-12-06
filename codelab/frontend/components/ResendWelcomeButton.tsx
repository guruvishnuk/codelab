"use client";

import { useState, useTransition } from "react";
import { resendWelcomeEmailAction } from "@/app/actions";

export default function ResendWelcomeButton() {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleResend = () => {
    setStatus(null);
    startTransition(async () => {
      const res = await resendWelcomeEmailAction();
      if (res?.sent) {
        setStatus({
          type: "success",
          text:
            res.mode === "console"
              ? "Queued (console preview mode)"
              : "Welcome email sent!",
        });
      } else {
        setStatus({
          type: "error",
          text: res?.message || "Could not send welcome email.",
        });
      }
    });
  };

  return (
    <div className="flex flex-col items-end gap-1.5">
      <button
        type="button"
        onClick={handleResend}
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-brand/60 hover:text-brand transition-colors disabled:opacity-50"
      >
        <span>📧</span>
        <span>{isPending ? "Sending..." : "Resend Welcome Email"}</span>
      </button>
      {status && (
        <span
          className={`text-[11px] font-medium ${
            status.type === "success" ? "text-emerald-400" : "text-rose-400"
          }`}
        >
          {status.text}
        </span>
      )}
    </div>
  );
}
