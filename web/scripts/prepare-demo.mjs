// Copies the sample data and images next to the static demo build so it can be hosted anywhere
// (GitHub Pages, S3, any static host) without the API.
import { cpSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const out = resolve(root, "web/dist-demo");
mkdirSync(resolve(out, "data"), { recursive: true });
cpSync(resolve(root, "server/data/properties.json"), resolve(out, "data/properties.json"));
cpSync(resolve(root, "server/public/images"), resolve(out, "images"), { recursive: true });
console.log("Demo build ready in web/dist-demo");
