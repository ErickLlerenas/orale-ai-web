import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

// Mismo truco que test-mexico-only: transpilar lib/ a CommonJS y probarlo sin
// levantar Next.
const dir = mkdtempSync(join(tmpdir(), "orale-seo-"));
for (const [target, source] of [["pricing", "lib/pricing.ts"], ["seo", "lib/seo.ts"], ["landing-pages", "lib/landing-pages.ts"]]) {
  writeFileSync(join(dir, target + ".js"), ts.transpileModule(readFileSync(new URL("../" + source, import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText);
}
const require = createRequire(import.meta.url);
const { pricingNow } = require(join(dir, "pricing.js"));
const { pageMetadata, softwareJsonLd, shareImage, siteTitle } = require(join(dir, "seo.js"));
const { landingPages } = require(join(dir, "landing-pages.js"));
rmSync(dir, { recursive: true, force: true });

test("cada página trae su canonical y un openGraph completo con imagen", () => {
  const meta = pageMetadata({ path: "/corte-de-caja", title: "T", description: "D" });
  assert.equal(meta.alternates.canonical, "/corte-de-caja");
  assert.equal(meta.openGraph.url, "/corte-de-caja");
  assert.equal(meta.openGraph.title, "T");
  assert.equal(meta.openGraph.locale, "es_MX");
  assert.deepEqual(meta.openGraph.images, [shareImage]);
  assert.equal(meta.twitter.card, "summary_large_image");
  assert.deepEqual(meta.twitter.images, [shareImage.url]);
});

test("el título de la portada dice lo que se busca y no anuncia países", () => {
  assert.match(siteTitle, /^Punto de venta para restaurantes y taquerías/);
  assert.ok(!/México/i.test(siteTitle));
});

test("JSON-LD: sitio, organización y precios de pricingNow()", () => {
  const graph = softwareJsonLd()["@graph"];
  const node = (type) => graph.find((n) => n["@type"] === type);
  const org = node("Organization");
  const app = node("SoftwareApplication");
  const site = node("WebSite");
  assert.ok(org["@id"].endsWith("/#org"));
  assert.ok(site["@id"].endsWith("/#website"));
  assert.equal(site.inLanguage, "es-MX");
  assert.deepEqual(app.publisher, { "@id": org["@id"] });
  assert.equal(org.sameAs.length, 3);
  assert.match(org.contactPoint.url, /^https:\/\/wa\.me\//);
  const { prices } = pricingNow();
  assert.deepEqual(app.offers.map((o) => o.price), [prices.base.monthly, prices.pro.monthly]);
  assert.equal(app.aggregateRating, undefined);
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(softwareJsonLd())));
});

test("las páginas por tipo de negocio tienen fecha fija y ruta propia", () => {
  assert.equal(new Set(landingPages.map((p) => p.path)).size, landingPages.length);
  for (const page of landingPages) {
    assert.match(page.path, /^\/[a-z-]+$/);
    assert.match(page.updated, /^\d{4}-\d{2}-\d{2}$/);
  }
});
