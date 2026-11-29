"use client";

import { useCallback, useRef, useState } from "react";
import { Check } from "lucide-react";

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((m: string) => {
    setMsg(m);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 1800);
  }, []);

  const node = msg ? (
    <div
      role="status"
      className="no-print fixed bottom-24 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#18181B] px-4 py-2 text-sm text-white shadow-lg"
    >
      <Check size={14} /> {msg}
    </div>
  ) : null;

  return { show, node };
}