import { isIP } from "node:net";

export const MAX_JOB_TEXT_CHARS = 30_000;

function isBlockedIPv4(host: string): boolean {
  const octets = host.split(".").map(Number);
  if (octets.length !== 4 || octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [a, b, c] = octets;
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 0 || b === 168)) ||
    (a === 192 && b === 88 && c === 99) ||
    (a === 198 && (b === 18 || b === 19 || b === 51)) ||
    (a === 203 && b === 0 && c === 113)
  );
}

function isBlockedIPv6(host: string): boolean {
  const normalized = host.toLowerCase();
  if (normalized === "::" || normalized === "::1") return true;
  if (/^(fc|fd)/.test(normalized) || /^fe[89ab]/.test(normalized) || normalized.startsWith("ff")) return true;
  // Documentation and benchmarking prefixes must not be treated as public targets.
  if (/^2001:(?:db8|0*2)(?::|$)/.test(normalized)) return true;
  if (normalized.startsWith("2002:")) return true; // 6to4 can embed an IPv4 destination.
  // Treat every IPv4-mapped IPv6 address as blocked here. The dotted form
  // can be checked directly; hexadecimal forms are intentionally rejected too,
  // so ::ffff:7f00:1 cannot bypass the loopback restriction.
  if (normalized.startsWith("::ffff:")) return true;
  return false;
}

export function validateJobUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Indique um URL válido ou cole a descrição da vaga.");
  }
  if (![ "http:", "https:" ].includes(url.protocol) || url.username || url.password) {
    throw new Error("O URL deve utilizar HTTP/HTTPS e não pode conter credenciais.");
  }
  if (url.port && !["80", "443"].includes(url.port)) {
    throw new Error("Por segurança, só são aceites URLs nas portas Web padrão.");
  }

  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (
    host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") ||
    host === "metadata.google.internal" || host.endsWith(".metadata.google.internal") ||
    (isIP(host) === 4 && isBlockedIPv4(host)) ||
    (isIP(host) === 6 && isBlockedIPv6(host))
  ) {
    throw new Error("Este endereço não pode ser utilizado.");
  }
  return url;
}

export function normalizeJobText(text: string): string {
  const cleaned = text.replace(/\u0000/g, "").trim();
  if (!cleaned) throw new Error("Cole a descrição da vaga para continuar.");
  if (cleaned.length > MAX_JOB_TEXT_CHARS) throw new Error("A descrição da vaga excede o limite de 30.000 caracteres.");
  return cleaned;
}

/** URL fetching stays disabled until DNS/IP and redirect validation is implemented in an isolated fetcher. */
