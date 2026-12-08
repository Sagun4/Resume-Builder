"use client";

import { useState, type ReactNode } from "react";
import { createRealtimeClient } from "@neon/realtime/client";
import { drizzleParsers } from "@neon/realtime-drizzle/client";
import { RealtimeProvider } from "@neon/realtime-react";

interface RealtimeRootProps {
  realtimeUrl: string;
  children: ReactNode;
}

export function RealtimeRoot({ realtimeUrl, children }: RealtimeRootProps) {
  // Created once inside React state (not module scope) for safe Next.js SSR hydration
  const [client] = useState(() =>
    createRealtimeClient({
      url: realtimeUrl,
      parsers: { ...drizzleParsers },
    })
  );

  return <RealtimeProvider client={client}>{children}</RealtimeProvider>;
}
