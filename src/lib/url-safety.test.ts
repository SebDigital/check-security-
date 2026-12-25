import { describe, expect, it, vi } from "vitest";
import {
  isPublicAddress,
  parseTargetUrl,
  resolveSafeTarget,
  UrlSafetyError,
  type Resolver,
} from "./url-safety";

function codeOf(input: string) {
  try {
    parseTargetUrl(input);
  } catch (e) {
    if (e instanceof UrlSafetyError) return e.code;
    throw e;
  }
  return "ok";
}

describe("parseTargetUrl", () => {
  it.each([
    ["sebdigital.io", "https://sebdigital.io/"],
    ["  SebDigital.io  ", "https://sebdigital.io/"],
    ["http://gensai.ai", "http://gensai.ai/"],
    ["sebdigital.io:443", "https://sebdigital.io/"],
    ["sebdigital.io./contact#equipe", "https://sebdigital.io/contact"],
    ["https://café.example", "https://xn--caf-dma.example/"],
  ])("accepte %s", (input, expected) => {
    expect(parseTargetUrl(input).href).toBe(expected);
  });

  it.each([
    ["", "empty"],
    ["   ", "empty"],
    ["pas une url", "invalid"],
    ["monsite", "invalid"],
    ["a..fr", "invalid"],
    [`${"a".repeat(3000)}.fr`, "invalid"],
    ["ftp://example.com", "scheme"],
    ["file:///etc/passwd", "scheme"],
    ["javascript:alert(1)", "scheme"],
    ["gopher://example.com", "scheme"],
    ["https://user:pass@example.com", "credentials"],
    ["https://example.com@127.0.0.1", "credentials"],
    ["example.com:8080", "port"],
    ["http://example.com:22", "port"],
    ["localhost", "internal_host"],
    ["http://localhost:80", "internal_host"],
    ["http://LOCALHOST./", "internal_host"],
    ["app.localhost", "internal_host"],
    ["imprimante.local", "internal_host"],
    ["metadata.google.internal", "internal_host"],
    ["8.8.8.8", "ip_literal"],
    ["127.0.0.1", "ip_literal"],
    ["http://169.254.169.254/latest/meta-data/", "ip_literal"],
    ["http://2130706433/", "ip_literal"],
    ["http://0x7f.1/", "ip_literal"],
    ["http://0177.0.0.1/", "ip_literal"],
    ["http://127.0.0.1./", "ip_literal"],
    ["http://①②⑦.⓪.⓪.①/", "ip_literal"],
    ["http://[::1]/", "ip_literal"],
    ["http://[::ffff:127.0.0.1]/", "ip_literal"],
  ])("refuse %s (%s)", (input, code) => {
    expect(codeOf(input)).toBe(code);
  });
});

describe("isPublicAddress", () => {
  it.each(["8.8.8.8", "172.15.0.1", "172.32.0.1", "100.128.0.1", "2606:4700::1111", "2a00:1450::1"])(
    "publique : %s",
    (ip) => expect(isPublicAddress(ip)).toBe(true),
  );

  it.each([
    "0.0.0.0",
    "10.1.2.3",
    "100.100.100.200",
    "127.0.0.1",
    "168.63.129.16",
    "169.254.169.254",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.1.1",
    "198.18.0.1",
    "224.0.0.1",
    "255.255.255.255",
    "::",
    "::1",
    "::ffff:127.0.0.1",
    "::ffff:8.8.8.8",
    "64:ff9b::7f00:1",
    "fc00::1",
    "fd00:ec2::254",
    "fe80::1",
    "fe80::1%eth0",
    "ff02::1",
    "2001::1",
    "2001:db8::1",
    "2002:7f00:1::",
    "pas-une-ip",
  ])("non publique : %s", (ip) => expect(isPublicAddress(ip)).toBe(false));
});

describe("resolveSafeTarget", () => {
  const answers =
    (...ips: string[]): Resolver =>
    async () =>
      ips.map((address) => ({ address, family: address.includes(":") ? 6 : 4 }));

  it("renvoie les adresses validées, à réutiliser pour la connexion", async () => {
    const target = await resolveSafeTarget("sebdigital.io", answers("8.8.8.8", "2606:4700::1111"));
    expect(target.url.href).toBe("https://sebdigital.io/");
    expect(target.addresses.map((a) => a.address)).toEqual(["8.8.8.8", "2606:4700::1111"]);
  });

  it.each([[["127.0.0.1"]], [["169.254.169.254"]], [["8.8.8.8", "10.0.0.1"]], [["8.8.8.8", "::1"]]])(
    "refuse un domaine qui pointe vers %j",
    async (ips) => {
      await expect(resolveSafeTarget("piege.example", answers(...ips))).rejects.toMatchObject({
        code: "private_address",
      });
    },
  );

  it("signale un domaine introuvable", async () => {
    const failing: Resolver = async () => {
      throw new Error("ENOTFOUND");
    };
    await expect(resolveSafeTarget("inconnu.example", failing)).rejects.toMatchObject({ code: "dns" });
    await expect(resolveSafeTarget("vide.example", answers())).rejects.toMatchObject({ code: "dns" });
  });

  it("abandonne si le DNS ne répond pas", async () => {
    vi.useFakeTimers();
    try {
      const result = expect(
        resolveSafeTarget("lent.example", () => new Promise(() => {})),
      ).rejects.toMatchObject({ code: "dns" });
      await vi.advanceTimersByTimeAsync(5000);
      await result;
    } finally {
      vi.useRealTimers();
    }
  });

  it("n'interroge pas le DNS pour une adresse déjà refusée", async () => {
    const resolver = vi.fn(answers("8.8.8.8"));
    await expect(resolveSafeTarget("localhost", resolver)).rejects.toThrow(UrlSafetyError);
    expect(resolver).not.toHaveBeenCalled();
  });
});
