import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("../dist", import.meta.url)));
const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};
const port = process.env.DEMIDKO_PORT ?? 4173;
const host = "127.0.0.1";

function reply(response, code, message) {
  response.writeHead(code, { "Content-Type": types[".txt"] });
  response.end(message);
}

createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    reply(response, 405, "Method not allowed");
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, `http://${host}`).pathname);
  } catch {
    reply(response, 400, "Invalid URL");
    return;
  }
  const filename = resolve(root, `.${pathname.endsWith("/") ? `${pathname}index.html` : pathname}`);
  if (!filename.startsWith(`${root}${sep}`)) {
    reply(response, 404, "Not found");
    return;
  }
  try {
    const result = await stat(filename);
    if (!result.isFile()) {
      reply(response, 404, "Not found");
      return;
    }
    response.writeHead(200, {
      "Content-Type": types[extname(filename)] ?? "application/octet-stream",
      "Content-Length": result.size,
    });
    if (request.method === "HEAD") response.end();
    else createReadStream(filename).on("error", () => response.destroy()).pipe(response);
  } catch {
    reply(response, 404, "Not found");
  }
}).listen(Number(port), host, () => {
  console.log(`Preview at http://${host}:${port}/`);
});
