import express, { type ErrorRequestHandler } from "express";
import fs from "node:fs";
import path from "node:path";
import { PACKS } from "./packs.js";

const PORT = Number(process.env.PORT) || 3001;
const app = express();

app.disable("x-powered-by");

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/packs", (_req, res) => {
  res.set("Cache-Control", "public, max-age=300");
  res.json(PACKS);
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// In production, serve the built React app.
const clientDir = path.resolve(process.cwd(), "dist");
if (fs.existsSync(path.join(clientDir, "index.html"))) {
  app.use(express.static(clientDir, { maxAge: "1h" }));
  app.get(/.*/, (_req, res) => {
    res.sendFile(path.join(clientDir, "index.html"));
  });
}

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
};
app.use(onError);

app.listen(PORT, () => {
  console.log(`Soapbox server listening on http://localhost:${PORT}`);
});
