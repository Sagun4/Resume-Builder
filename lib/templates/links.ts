export type InlineSegment =
  | { type: "text"; text: string }
  | { type: "link"; label: string; href: string };

const EMAIL_RE = /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]+$/;
const EXPLICIT_SCHEME_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
const BARE_DOMAIN_RE =
  /^(?:www\.)?[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+(?:[/?#][^\s]*)?$/;

/**
 * Validates and normalizes a URL or email into a safe href (http, https, or mailto).
 * Blocks dangerous schemes like javascript:, data:, vbscript:, etc.
 */
export function normalizeSafeHref(
  raw: string,
  kind: "url" | "email" = "url"
): string | null {
  const trimmed = raw.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return null;

  if (kind === "email") {
    const clean = trimmed.replace(/^mailto:/i, "").trim();
    if (!EMAIL_RE.test(clean)) return null;
    return `mailto:${clean}`;
  }

  if (EXPLICIT_SCHEME_RE.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (
        parsed.protocol === "https:" ||
        parsed.protocol === "http:" ||
        parsed.protocol === "mailto:"
      ) {
        return parsed.href;
      }
      return null;
    } catch {
      return null;
    }
  }

  if (EMAIL_RE.test(trimmed)) {
    return `mailto:${trimmed}`;
  }

  if (!BARE_DOMAIN_RE.test(trimmed)) {
    return null;
  }

  try {
    const parsed = new URL(`https://${trimmed}`);
    if (!parsed.hostname.includes(".")) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

const SINGLE_MARKDOWN_LINK_RE = /^\[([^\]]+)\]\(((?:[^()\s]+|\([^()\s]*\))+)\)$/;

/**
 * Parses a dedicated URL or email field (such as LinkedIn, Website, Email, or Project URL).
 * Supports both raw values (`github.com/user/repo`) and markdown links (`[GitHub](https://github.com/user/repo)`).
 */
export function parseSingleFieldLink(
  raw: string,
  kind: "url" | "email" = "url"
): { label: string; href: string | null } {
  const trimmed = raw.trim();
  const mdMatch = trimmed.match(SINGLE_MARKDOWN_LINK_RE);
  if (mdMatch) {
    const label = mdMatch[1].trim();
    const target = mdMatch[2].trim();
    const href = normalizeSafeHref(target, kind);
    return {
      label: label || trimmed,
      href,
    };
  }

  const href = normalizeSafeHref(trimmed, kind);
  return {
    label: trimmed,
    href,
  };
}

// Matches either markdown `[Label](url)` (supporting balanced parens in URLs) or bare `https://...` / `http://...` / `www....`
const INLINE_LINK_TOKEN_RE =
  /\[([^\]]+)\]\(((?:[^()\s]+|\([^()\s]*\))+)\)|(?:https?:\/\/|www\.)[^\s<>]+/gi;

function trimTrailingPunctuation(rawUrl: string): {
  cleanUrl: string;
  trailing: string;
} {
  let cleanUrl = rawUrl;
  let trailing = "";

  while (cleanUrl.length > 0) {
    const last = cleanUrl[cleanUrl.length - 1];
    if (/[.,;:!?]/.test(last)) {
      trailing = last + trailing;
      cleanUrl = cleanUrl.slice(0, -1);
      continue;
    }
    if (last === ")") {
      const opens = (cleanUrl.match(/\(/g) ?? []).length;
      const closes = (cleanUrl.match(/\)/g) ?? []).length;
      if (closes > opens) {
        trailing = last + trailing;
        cleanUrl = cleanUrl.slice(0, -1);
        continue;
      }
    }
    break;
  }

  return { cleanUrl, trailing };
}

/**
 * Splits free text into plain text and safe clickable link segments.
 * Supports `[Label](https://...)` markdown links and bare `https://` / `www.` URLs.
 */
export function parseInlineLinks(text: string): InlineSegment[] {
  if (!text) return [];
  const segments: InlineSegment[] = [];
  let lastIndex = 0;

  INLINE_LINK_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = INLINE_LINK_TOKEN_RE.exec(text)) !== null) {
    const start = match.index;
    const fullMatch = match[0];

    if (start > lastIndex) {
      segments.push({ type: "text", text: text.slice(lastIndex, start) });
    }

    if (match[1] !== undefined && match[2] !== undefined) {
      const label = match[1];
      const href = normalizeSafeHref(match[2], "url");
      if (href) {
        segments.push({ type: "link", label, href });
      } else {
        segments.push({ type: "text", text: fullMatch });
      }
    } else {
      const { cleanUrl, trailing } = trimTrailingPunctuation(fullMatch);
      const href = normalizeSafeHref(cleanUrl, "url");
      if (href) {
        segments.push({ type: "link", label: cleanUrl, href });
        if (trailing) {
          segments.push({ type: "text", text: trailing });
        }
      } else {
        segments.push({ type: "text", text: fullMatch });
      }
    }

    lastIndex = start + fullMatch.length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", text: text.slice(lastIndex) });
  }

  return segments;
}

/**
 * Strips `[Label](url)` markdown link syntax down to visible `Label` for ATS word counts & scoring.
 */
export function stripMarkdownLinks(text: string): string {
  return text.replace(/\[([^\]]+)\]\(((?:[^()\s]+|\([^()\s]*\))+)\)/g, "$1");
}
