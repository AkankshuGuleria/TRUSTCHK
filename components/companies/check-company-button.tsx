"use client";

import { useRouter } from "next/navigation";
import { ScanSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PREFILL_KEY } from "@/components/home/quick-check";

/** Pre-fills the checker with this company's name and official domain. */
export function CheckCompanyButton({ name, domain }: { name: string; domain?: string }) {
  const router = useRouter();
  return (
    <Button
      onClick={() => {
        try {
          sessionStorage.setItem(PREFILL_KEY, JSON.stringify({ category: "company", fields: { company: name, ...(domain ? { domain } : {}) }, auto: true }));
        } catch {
          /* storage unavailable */
        }
        router.push("/verify");
      }}
    >
      <ScanSearch className="size-4" aria-hidden /> Run a check
    </Button>
  );
}
