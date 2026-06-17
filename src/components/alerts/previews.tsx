"use client";

import type { ReactNode } from "react";
import { CheckCheck, Phone, Video, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

/** Render WhatsApp-style *bold* markers as actual bold text. */
function renderWhatsApp(text: string): ReactNode {
  return text.split("\n").map((line, i) => (
    <span key={i} className="block">
      {line.split("*").map((seg, j) => (j % 2 === 1 ? <strong key={j}>{seg}</strong> : <span key={j}>{seg}</span>))}
    </span>
  ));
}

export function PhoneMockup({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[300px] rounded-[2rem] border-[7px] border-neutral-900 bg-neutral-900 shadow-xl">
      <div className="overflow-hidden rounded-[1.5rem] bg-[#ECE5DD]">
        <div className="flex items-center gap-2 bg-[#075E54] px-3 py-2.5 text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-xs font-bold">W</span>
          <div className="flex-1 leading-tight">
            <div className="text-sm font-medium">Wajib</div>
            <div className="text-[10px] opacity-80">business account</div>
          </div>
          <Phone className="h-4 w-4 opacity-90" />
          <Video className="h-4 w-4 opacity-90" />
        </div>
        <div className="min-h-[260px] space-y-2 p-3">{children}</div>
      </div>
    </div>
  );
}

export function WhatsAppBubble({ text, time }: { text: string; time: string }) {
  return (
    <div className="ml-auto max-w-[88%] rounded-lg rounded-tr-none bg-[#DCF8C6] px-2.5 py-1.5 text-[12px] leading-snug text-neutral-800 shadow-sm">
      {renderWhatsApp(text)}
      <div className="mt-0.5 flex items-center justify-end gap-1 text-[9px] text-neutral-500 nums">
        {time}
        <CheckCheck className="h-3 w-3 text-[#34B7F1]" />
      </div>
    </div>
  );
}

export function EmailPreview({ to, subject, body }: { to: string; subject: string; body: string }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-card">
      <div className="flex items-center gap-2 border-b bg-muted/40 px-4 py-2.5">
        <Mail className="h-4 w-4 text-primary" />
        <span className="text-xs font-medium text-muted-foreground">Email preview</span>
      </div>
      <div className="space-y-2 p-4">
        <div className="text-sm">
          <span className="text-muted-foreground">To: </span>
          <span className="nums">{to}</span>
        </div>
        <div className={cn("font-semibold leading-snug")}>{subject}</div>
        <pre className="whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-foreground/90">
          {body}
        </pre>
      </div>
    </div>
  );
}
