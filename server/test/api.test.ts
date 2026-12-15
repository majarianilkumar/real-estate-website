import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import type { Server } from "node:http";
import { createApp } from "../src/app.js";

let server: Server;
let base: string;

before(async () => {
  server = createApp({ webDist: "/nonexistent" }).listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

const getJson = async (p: string) => {
  const res = await fetch(base + p);
  return { status: res.status, body: await res.json() };
};

describe("GET /api/properties", () => {
  it("returns summaries sorted by progress", async () => {
    const { status, body } = await getJson("/api/properties");
    assert.equal(status, 200);
    assert.ok(body.length >= 5);
    const progress = body.map((p: { progress: number }) => p.progress);
    assert.deepEqual(progress, [...progress].sort((a, b) => b - a));
    assert.ok(body[0].coverUrl.startsWith("images/"));
  });

  it("filters by status and search text", async () => {
    const byStatus = await getJson("/api/properties?status=Foundation");
    assert.ok(byStatus.body.every((p: { status: string }) => p.status === "Foundation"));
    const search = await getJson("/api/properties?q=hamburg");
    assert.equal(search.body.length, 1);
    assert.equal(search.body[0].slug, "harbor-tower");
  });

  it("rejects an invalid sort value", async () => {
    const { status } = await getJson("/api/properties?sort=banana");
    assert.equal(status, 400);
  });
});

describe("GET /api/properties/:slug", () => {
  it("returns full details with photos, renders and costs", async () => {
    const { status, body } = await getJson("/api/properties/lakeview-villas");
    assert.equal(status, 200);
    assert.ok(body.photos.length > 1);
    assert.ok(body.renders.length >= 1);
    assert.ok(body.costs.forecast >= body.costs.budget);
    assert.ok(body.model.volumes.length >= 1);
  });

  it("returns 404 for unknown slug", async () => {
    const { status } = await getJson("/api/properties/nope");
    assert.equal(status, 404);
  });
});

describe("static images and stats", () => {
  it("serves sample images", async () => {
    const res = await fetch(`${base}/images/lakeview-villas/photo-1.svg`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") ?? "", /svg/);
  });

  it("reports portfolio stats", async () => {
    const { body } = await getJson("/api/stats");
    assert.equal(body.projects, 5);
    assert.ok(body.totalBudget > body.totalSpent);
  });
});
