import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

/**
 * Validation anti-SSRF : le serveur ne doit jamais se connecter à une adresse
 * interne parce qu'un visiteur la lui a donnée (ou l'a cachée derrière un DNS).
 *
 * À appeler avant chaque connexion, y compris sur CHAQUE redirection suivie.
 * La connexion doit ensuite viser les `addresses` renvoyées, sans nouvelle
 * résolution DNS, sinon le nom peut changer d'adresse entre-temps (DNS rebinding).
 */

export type UrlErrorCode =
  | "empty"
  | "invalid"
  | "scheme"
  | "credentials"
  | "port"
  | "ip_literal"
  | "internal_host"
  | "dns"
  | "private_address";

export const URL_ERROR_MESSAGES: Record<UrlErrorCode, string> = {
  empty: "Indiquez l’adresse de votre site, par exemple monentreprise.fr.",
  invalid: "Cette adresse n’est pas valide. Essayez sous la forme monentreprise.fr.",
  scheme: "Seules les adresses de sites web (http ou https) sont acceptées.",
  credentials: "Retirez l’identifiant ou le mot de passe présent dans l’adresse.",
  port: "Seuls les ports web standards (80 et 443) sont acceptés.",
  ip_literal: "Indiquez un nom de domaine (monentreprise.fr), pas une adresse IP.",
  internal_host: "Cette adresse désigne un réseau interne : elle ne peut pas être vérifiée.",
  dns: "Ce nom de domaine est introuvable ou ne répond pas. Vérifiez l’orthographe, puis réessayez.",
  private_address: "Ce domaine pointe vers un réseau interne : il ne peut pas être vérifié.",
};

export class UrlSafetyError extends Error {
  constructor(readonly code: UrlErrorCode) {
    super(URL_ERROR_MESSAGES[code]);
    this.name = "UrlSafetyError";
  }
}

const MAX_URL_LENGTH = 2048;
const DNS_TIMEOUT_MS = 5000;

// Plages IPv4 non publiques (registre IANA « special-purpose »).
const blockedV4 = new BlockList();
for (const [network, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10], // CGNAT, dont metadata Alibaba 100.100.100.200
  ["127.0.0.0", 8],
  ["169.254.0.0", 16], // link-local, dont metadata cloud 169.254.169.254
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // réservé et broadcast
] as const) {
  blockedV4.addSubnet(network, prefix, "ipv4");
}
// Azure expose des services internes à la plateforme sur cette IP publique.
blockedV4.addAddress("168.63.129.16", "ipv4");

// IPv6 : seul 2000::/3 est public. Tout le reste est refusé d'office
// (::1, fc00::/7, fe80::/10, ::ffff:0:0/96, 64:ff9b::/96…).
const globalV6 = new BlockList();
globalV6.addSubnet("2000::", 3, "ipv6");
const blockedV6 = new BlockList();
for (const [network, prefix] of [
  ["2001::", 23], // dont Teredo, qui encapsule de l'IPv4
  ["2001:db8::", 32],
  ["2002::", 16], // 6to4, encapsule de l'IPv4
  ["3fff::", 20],
] as const) {
  blockedV6.addSubnet(network, prefix, "ipv6");
}

export function isPublicAddress(address: string): boolean {
  switch (isIP(address)) {
    case 4:
      return !blockedV4.check(address, "ipv4");
    case 6:
      return globalV6.check(address, "ipv6") && !blockedV6.check(address, "ipv6");
    default:
      return false;
  }
}

const INTERNAL_SUFFIXES = [
  "localhost",
  "local",
  "internal",
  "intranet",
  "lan",
  "home",
  "corp",
  "private",
  "home.arpa",
  "localdomain",
];

/** Contrôles sans réseau : syntaxe, schéma, port, nom d'hôte. */
export function parseTargetUrl(input: string): URL {
  const raw = input.trim();
  if (!raw) throw new UrlSafetyError("empty");
  if (raw.length > MAX_URL_LENGTH) throw new UrlSafetyError("invalid");

  // « monsite.fr:443 » n'est pas un schéma ; « javascript:… » et « mailto:… » en sont un.
  const hasScheme = /^[a-z][a-z0-9+.-]*:(?!\d+(?:[/?#]|$))/i.test(raw);
  let url: URL;
  try {
    url = new URL(hasScheme ? raw : `https://${raw}`);
  } catch {
    throw new UrlSafetyError("invalid");
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") throw new UrlSafetyError("scheme");
  if (url.username || url.password) throw new UrlSafetyError("credentials");
  if (url.port && url.port !== "80" && url.port !== "443") throw new UrlSafetyError("port");

  // URL a déjà normalisé 2130706433, 0x7f.1, 0177.0.0.1… en 127.0.0.1.
  const host = url.hostname.replace(/\.$/, "");
  if (host.startsWith("[") || isIP(host)) throw new UrlSafetyError("ip_literal");
  if (INTERNAL_SUFFIXES.some((s) => host === s || host.endsWith(`.${s}`))) {
    throw new UrlSafetyError("internal_host");
  }
  const labels = host.split(".");
  if (
    host.length > 253 ||
    labels.length < 2 ||
    !labels.every((l) => /^[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?$/.test(l))
  ) {
    throw new UrlSafetyError("invalid");
  }

  url.hostname = host;
  url.hash = "";
  return url;
}

export type ResolvedAddress = { address: string; family: number };
export type Resolver = (hostname: string) => Promise<ResolvedAddress[]>;

const systemResolver: Resolver = (hostname) => lookup(hostname, { all: true });

export type SafeTarget = { url: URL; addresses: ResolvedAddress[] };

/** Contrôle complet : syntaxe puis résolution DNS. Une seule adresse interne suffit à refuser. */
export async function resolveSafeTarget(
  input: string,
  resolver: Resolver = systemResolver,
): Promise<SafeTarget> {
  const url = parseTargetUrl(input);

  let timer: NodeJS.Timeout | undefined;
  let addresses: ResolvedAddress[];
  try {
    addresses = await Promise.race([
      resolver(url.hostname),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("DNS timeout")), DNS_TIMEOUT_MS);
      }),
    ]);
  } catch {
    throw new UrlSafetyError("dns");
  } finally {
    clearTimeout(timer);
  }

  if (addresses.length === 0) throw new UrlSafetyError("dns");
  if (!addresses.every((a) => isPublicAddress(a.address))) {
    throw new UrlSafetyError("private_address");
  }
  return { url, addresses };
}
