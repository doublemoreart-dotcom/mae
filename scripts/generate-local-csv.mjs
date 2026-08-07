import { readFile, writeFile } from "node:fs/promises";

const csv = await readFile(new URL("../data/sample-cards.csv", import.meta.url), "utf8");
const moduleSource = `// Generated from data/sample-cards.csv. Run npm run sync:data after editing the CSV.
export default ${JSON.stringify(csv)};
`;

await writeFile(new URL("../src/localCardsCsv.js", import.meta.url), moduleSource);
