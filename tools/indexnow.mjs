/**
 * Tells Bing and the other IndexNow engines about new pages: node tools/indexnow.mjs [--all] [--dry]
 * Run it after a deploy is live. Takes the live sitemap and sends the addresses that were not sent from this PC before.
 * Several AI assistants look things up through such search engines, so a page has to be in them first.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const HOST = "3ddesigns.codelove.in", KEY = "2c7c5ee4ac3ac04bee95a85d3a1eb7e2", SENT = path.join(os.homedir(), ".cache", "three-d-designs", "indexnow.json");
const sent = new Set(fs.existsSync(SENT) && !process.argv.includes("--all") ? JSON.parse(fs.readFileSync(SENT, "utf8")) : []);
const all = [...(await (await fetch(`https://${HOST}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]), list = all.filter((u) => !sent.has(u));
console.log(`${all.length} pages in the live sitemap, ${list.length} new`);
if (list.length && !process.argv.includes("--dry")) {
  for (let i = 0; i < list.length; i += 5000) {
    const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: list.slice(i, i + 5000) }) });
    if (![200, 202].includes(r.status)) throw new Error(`IndexNow answered ${r.status} ${await r.text()}`);
  }
  fs.writeFileSync(SENT, JSON.stringify(all));
  console.log("sent");
}
