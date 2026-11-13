// Test-only stand-in for "unpdf" (mapped in jest.config.cjs).
// unpdf loads its PDF.js bundle with a dynamic import(), which Jest's CommonJS sandbox rejects without
// --experimental-vm-modules. Production Node has no such limit. To keep testing the real parser, this shim runs
// the genuine unpdf in a child Node process and returns its result, so only the process boundary is different.
const { spawn } = require("node:child_process");

const CHILD = `
const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
const { extractText, getDocumentProxy } = await import("unpdf");
const pdf = await getDocumentProxy(new Uint8Array(Buffer.concat(chunks)));
process.stdout.write(JSON.stringify(await extractText(pdf, JSON.parse(process.argv[1]))));
`;

const getDocumentProxy = async (bytes) => ({ bytes: Buffer.from(bytes) });

const extractText = (proxy, options = {}) => new Promise((resolve, reject) => {
  const child = spawn(process.execPath, ["--input-type=module", "-e", CHILD, JSON.stringify(options)], { stdio: ["pipe", "pipe", "pipe"] });
  let out = ""; let err = "";
  child.stdout.on("data", chunk => { out += chunk; });
  child.stderr.on("data", chunk => { err += chunk; });
  child.on("error", reject);
  child.on("close", code => code === 0 ? resolve(JSON.parse(out)) : reject(new Error(err.split("\n").find(Boolean) || `unpdf exited with ${code}`)));
  child.stdin.end(proxy.bytes);
});

module.exports = { getDocumentProxy, extractText };
