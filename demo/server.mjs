import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const port = Number(process.env.PORT ?? 4321);
const files = { "/": ["index.html", "text/html"], "/shop.js": ["shop.js", "text/javascript"] };

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (req.method === "POST") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const status = pathname === "/api/subscribe" ? 500 : pathname === "/api/orders" ? 201 : 404;
    res.writeHead(status, { "content-type": "application/json" });
    return res.end(status === 201 ? '{"ok":true}' : '{"error":"Something went wrong"}');
  }
  const file = files[pathname];
  if (!file) { res.writeHead(404); return res.end("Not found"); }
  res.writeHead(200, { "content-type": `${file[1]}; charset=utf-8` });
  res.end(await readFile(new URL(file[0], import.meta.url)));
}).listen(port, "127.0.0.1", () => console.log(`Broken shop: http://localhost:${server.address().port}`));
