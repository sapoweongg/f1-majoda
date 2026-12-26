import { describe, expect, it } from "vitest";
import { isBlockedBot } from "./bots";

describe("isBlockedBot", () => {
  it("bloquea el rastreador de IA de Meta aunque se presente como Chrome", () => {
    expect(
      isBlockedBot(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 (compatible; meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler))",
      ),
    ).toBe(true);
  });

  it("deja pasar la vista previa de enlaces, a Google y a las personas", () => {
    expect(isBlockedBot("facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)")).toBe(false);
    expect(isBlockedBot("WhatsApp/2.23.20.0")).toBe(false);
    expect(isBlockedBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).toBe(false);
    expect(isBlockedBot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/159.0.0.0 Safari/537.36")).toBe(false);
    expect(isBlockedBot(null)).toBe(false);
  });
});
