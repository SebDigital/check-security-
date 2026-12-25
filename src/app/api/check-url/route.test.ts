import { describe, expect, it } from "vitest";
import { POST } from "./route";

const post = (body: string) =>
  POST(new Request("http://test/api/check-url", { method: "POST", body }));

describe("POST /api/check-url", () => {
  it.each(["", "pas du json", "null", "{}", '{"url":42}'])("400 pour le corps %j", async (body) => {
    expect((await post(body)).status).toBe(400);
  });

  it("422 avec un message en français pour une adresse interne", async () => {
    const response = await post(JSON.stringify({ url: "http://localhost" }));
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({
      code: "internal_host",
      error: expect.stringContaining("réseau interne"),
    });
  });
});
