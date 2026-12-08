"use client";

import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

interface AuthAwareLinkProps extends Omit<ComponentProps<typeof Link>, "href"> {
  href: string;
  authedHref: string;
  authedChildren?: ReactNode;
}

export function AuthAwareLink({
  href,
  authedHref,
  authedChildren,
  children,
  prefetch,
  ...rest
}: AuthAwareLinkProps) {
  const { data: session } = authClient.useSession();
  const isSignedIn = Boolean(session?.user);
  const resolvedHref = isSignedIn ? authedHref : href;

  return (
    <Link
      href={resolvedHref}
      prefetch={isSignedIn ? prefetch : false}
      {...rest}
    >
      {isSignedIn && authedChildren !== undefined ? authedChildren : children}
    </Link>
  );
}
