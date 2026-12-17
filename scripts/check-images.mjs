import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PRODUCTS_PATH = path.resolve(__dirname, "../data/products.ts");

async function extractImageUrls(filePath) {
  const source = await readFile(filePath, "utf8");
  const matches = [...source.matchAll(/imageUrl:\s*\n?\s*"([^"]+)"/g)].map(
    (match) => match[1]
  );
  return matches;
}

async function verifyUrl(url) {
  let response = await fetch(url, {
    method: "HEAD",
    signal: AbortSignal.timeout(10000),
  });

  if (response.status === 405 || response.status === 501) {
    response = await fetch(url, {
      method: "GET",
      signal: AbortSignal.timeout(10000),
    });
  }

  return response.status;
}

async function main() {
  const urls = await extractImageUrls(PRODUCTS_PATH);
  if (urls.length === 0) {
    console.error("No imageUrl entries found in data/products.ts");
    process.exit(1);
  }

  const results = await Promise.all(
    urls.map(async (url, index) => {
      try {
        const status = await verifyUrl(url);
        return { index: index + 1, url, status, ok: status === 200 };
      } catch (error) {
        return {
          index: index + 1,
          url,
          status: error instanceof Error ? error.message : String(error),
          ok: false,
        };
      }
    })
  );

  let failures = 0;
  for (const result of results) {
    const label = result.ok ? "OK" : "FAIL";
    console.log(
      `[${result.index}/${urls.length}] ${label} (${result.status}) ${result.url}`
    );
    if (!result.ok) {
      failures += 1;
    }
  }

  if (failures > 0) {
    console.error(`\n${failures} of ${urls.length} product image URLs failed.`);
    process.exit(1);
  }

  console.log(`\nAll ${urls.length} product image URLs returned HTTP 200.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
