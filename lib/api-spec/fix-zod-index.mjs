import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const indexPath = path.resolve(__dirname, "..", "api-zod", "src", "index.ts");

writeFileSync(
  indexPath,
  `export * from "./generated/api";\n`,
);
