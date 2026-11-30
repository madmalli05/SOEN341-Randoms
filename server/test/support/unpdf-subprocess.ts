// Test-only stand-in for "unpdf" (mapped in jest.config.mjs).
// unpdf loads its PDF.js bundle with a dynamic import(), which Jest's CommonJS sandbox rejects without
// --experimental-vm-modules. Production Node has no such limit. To keep testing the real parser, this shim runs
// the genuine unpdf in a child Node process and returns its result, so only the process boundary is different.
// #114: TypeScript instead of CommonJS, so ts-jest compiles it like the tests and ESLint has no require/module globals.
import { spawn } from "node:child_process";
import { Buffer } from "node:buffer";
import { execPath } from "node:process";

const CHILD = `
const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
const { extractText, getDocumentProxy } = await import("unpdf");
const pdf = await getDocumentProxy(new Uint8Array(Buffer.concat(chunks)));
process.stdout.write(JSON.stringify(await extractText(pdf, JSON.parse(process.argv[1]))));
`;

type DocumentProxy = { bytes: Buffer };

export const getDocumentProxy = async (bytes: Uint8Array): Promise<DocumentProxy> => ({ bytes: Buffer.from(bytes) });

export const extractText = (proxy: DocumentProxy, options: Record<string, unknown> = {}): Promise<unknown> => new Promise((resolve, reject) => {
  const child = spawn(execPath, ["--input-type=module", "-e", CHILD, JSON.stringify(options)], { stdio: ["pipe", "pipe", "pipe"] });
  let out = ""; let err = "";
  child.stdout.on("data", (chunk: Buffer) => { out += chunk; });
  child.stderr.on("data", (chunk: Buffer) => { err += chunk; });
  child.on("error", reject);
  child.on("close", (code: number | null) => code === 0 ? resolve(JSON.parse(out)) : reject(new Error(err.split("\n").find(Boolean) || `unpdf exited with ${code}`)));
  child.stdin.end(proxy.bytes);
});
