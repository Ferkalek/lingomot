"use client";

import { useSyncExternalStore } from "react";
import { WifiOffIcon } from "@/components/icons";
import { Badge } from "@/components/ui/Badge";
import { useT } from "@/lib/i18n/react";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}
const getSnapshot = () => navigator.onLine;
const getServerSnapshot = () => true;

export function OfflineBadge() {
  const t = useT();
  const online = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (online) return null;
  return (
    <Badge role="status" icon={<WifiOffIcon className="size-4" />}>
      {t.header.offline}
    </Badge>
  );
}