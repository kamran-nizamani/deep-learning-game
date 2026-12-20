import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
const server = createServer(async (req, res) => {
  const p = req.url.split("?")[0];
  if (/^\/(index|tidewright|practice|reef|relay|forge)\.html$/.test(p)) {
    res.writeHead(307, { Location: "/" + req.url.slice(p.length), "Cache-Control": "no-store" });
    return res.end();
  }
  const file = p === "/" ? "/index.html" : p;
  try {
    if (
      !/^\/(index\.html|coast\.svg|licenses\.txt|foundry\/[\w-]+\.js|engine\/(LICENSE|three\.(core|module)\.min\.js))$/.test(
        file,
      )
    )
      throw Error();
    const bytes = await readFile((process.argv[2] || "dist") + file);
    res.writeHead(200, {
      "Content-Type":
        {
          "": "text/plain",
          ".html": "text/html",
          ".js": "text/javascript",
          ".css": "text/css",
          ".svg": "image/svg+xml",
        }[extname(file)] + "; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
const port = Number(process.env.PORT || 4173);
server.listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port));
