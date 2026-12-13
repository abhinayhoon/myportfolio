// Keep the existing public PDF on the portfolio host, outside the Git repository.
import { access, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const name = "AbhinayPratapSingh_Resume.pdf";
const path = new URL("../public/" + name, import.meta.url);
try {
  await access(path);
} catch (error) {
  if (error.code !== "ENOENT") throw error;
  const response = await fetch("https://abhinayps.me/" + name, {
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error("Résumé unavailable: HTTP " + response.status);
  const pdf = Buffer.from(await response.arrayBuffer());
  const checksum = "dc7f5eb3c71fd21951af3685772ba7efc592b7408fdbc069659def259f1def26";
  if (createHash("sha256").update(pdf).digest("hex") !== checksum)
    throw new Error("Public résumé changed. Check the PDF before updating its checksum.");
  await writeFile(path, pdf, { flag: "wx" });
}
