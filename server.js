
require("dotenv").config();

const express = require("express");
const multer = require("multer");
const crypto = require("crypto");
const path = require("path");

const app = express();

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 3000);

const OWNER = process.env.GITHUB_OWNER;
const REPO = process.env.GITHUB_REPO;
const BRANCH = process.env.GITHUB_BRANCH || "main";

const TOKEN = process.env.GITHUB_TOKEN;
const PASSWORD = process.env.ADMIN_PASSWORD;

const PRODUCTS_PATH = "data/products.json";

const sessions = new Set();
const attempts = new Map();

if (
  !OWNER ||
  !REPO ||
  !TOKEN ||
  !PASSWORD ||
  TOKEN.includes("COLE_SEU") ||
  PASSWORD.includes("ESCOLHA_")
) {
  console.error(
    "Preencha GITHUB_OWNER, GITHUB_REPO, GITHUB_TOKEN e ADMIN_PASSWORD no .env"
  );

  process.exit(1);
}

app.use(express.json({ limit: "1mb" }));

app.use(express.static(path.join(__dirname, "public")));

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024
  },

  fileFilter: (_req, file, cb) => {
    const ok = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif"
    ].includes(file.mimetype);

    cb(
      ok ? null : new Error("Use JPG, PNG, WEBP ou GIF."),
      ok
    );
  }
});

const apiHeaders = () => ({
  Authorization: `Bearer ${TOKEN}`,
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28"
});

const fileUrl = (p) =>
  `https://api.github.com/repos/${OWNER}/${REPO}/contents/${p
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;

async function gh(url, options = {}) {
  const r = await fetch(url, {
    ...options,

    headers: {
      ...apiHeaders(),
      ...(options.headers || {})
    }
  });

  const data = await r.json().catch(() => ({}));

  if (!r.ok) {
    throw new Error(
      data.message || `GitHub HTTP ${r.status}`
    );
  }

  return data;
}

async function getFile(p) {
  try {
    return await gh(
      `${fileUrl(p)}?ref=${encodeURIComponent(BRANCH)}`
    );
  } catch (e) {
    if (String(e.message).includes("Not Found")) {
      return null;
    }

    throw e;
  }
}

async function putFile(p, buffer, message) {
  const old = await getFile(p);

  const body = {
    message,
    content: buffer.toString("base64"),
    branch: BRANCH
  };

  if (old?.sha) {
    body.sha = old.sha;
  }

  return gh(fileUrl(p), {
    method: "PUT",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify(body)
  });
}

async function readProducts() {
  const f = await getFile(PRODUCTS_PATH);

  if (!f) {
    return [];
  }

  const value = JSON.parse(
    Buffer.from(
      f.content.replace(/\n/g, ""),
      "base64"
    ).toString("utf8")
  );

  return Array.isArray(value) ? value : [];
}

function auth(req, res, next) {
  const m = (req.headers.cookie || "").match(
    /(?:^|;\s*)belystore_session=([a-f0-9]+)/
  );

  if (!m || !sessions.has(m[1])) {
    return res.status(401).json({
      error: "Sessão encerrada. Entre novamente."
    });
  }

  next();
}

function validate(name, url) {
  if (!name || !url) {
    throw new Error("Informe nome e link do produto.");
  }

  const u = new URL(url);

  if (!["http:", "https:"].includes(u.protocol)) {
    throw new Error(
      "O link precisa usar HTTP ou HTTPS."
    );
  }
}

app.get("/api/config", (_req, res) => {
  res.json({
    owner: OWNER,
    repo: REPO,
    branch: BRANCH
  });
});

app.post("/api/login", (req, res) => {
  const ip = req.ip || "local";

  const a = attempts.get(ip) || {
    count: 0,
    until: 0
  };

  if (Date.now() < a.until) {
    return res.status(429).json({
      error: "Muitas tentativas. Aguarde cinco minutos."
    });
  }

  const got = Buffer.from(
    String(req.body.password || "")
  );

  const expected = Buffer.from(PASSWORD);

  const valid =
    got.length === expected.length &&
    crypto.timingSafeEqual(got, expected);

  if (!valid) {
    a.count++;

    if (a.count >= 5) {
      a.count = 0;
      a.until = Date.now() + 300000;
    }

    attempts.set(ip, a);

    return res.status(401).json({
      error: "Senha incorreta."
    });
  }

  attempts.delete(ip);

  const id = crypto.randomBytes(32).toString("hex");

  sessions.add(id);

  res.setHeader(
    "Set-Cookie",
    `belystore_session=${id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`
  );

  res.json({ ok: true });
});

app.post("/api/logout", auth, (req, res) => {
  const m = (req.headers.cookie || "").match(
    /(?:^|;\s*)belystore_session=([a-f0-9]+)/
  );

  if (m) {
    sessions.delete(m[1]);
  }

  res.setHeader(
    "Set-Cookie",
    "belystore_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0"
  );

  res.json({ ok: true });
});

app.get("/api/products", auth, async (_req, res) => {
  try {
    res.json(await readProducts());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post(
  "/api/products",
  auth,
  upload.single("image"),
  async (req, res) => {
    try {
      const name = String(req.body.name || "").trim();
      const url = String(req.body.url || "").trim();

      validate(name, url);

      const products = await readProducts();

      const id = crypto.randomUUID();

      let imagem = "";

      if (req.file) {
        const ext = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
          "image/gif": "gif"
        }[req.file.mimetype];

        imagem =
          `imagens/produtos/${Date.now()}-${id}.${ext}`;

        await putFile(
          imagem,
          req.file.buffer,
          `Adiciona foto: ${name}`
        );
      }

      products.push({
        id,
        nome: name,
        imagem,
        link: url
      });

      await putFile(
        PRODUCTS_PATH,
        Buffer.from(JSON.stringify(products, null, 2)),
        `Adiciona produto: ${name}`
      );

      res.json({
        ok: true,
        products
      });

    } catch (e) {
      res.status(400).json({
        error: e.message
      });
    }
  }
);

app.put(
  "/api/products/:id",
  auth,
  upload.single("image"),
  async (req, res) => {
    try {
      const products = await readProducts();

      const p = products.find(
        x => x.id === req.params.id
      );

      if (!p) {
        return res.status(404).json({
          error: "Produto não encontrado."
        });
      }

      const name = String(req.body.name || "").trim();
      const url = String(req.body.url || "").trim();

      validate(name, url);

      p.nome = name;
      p.link = url;

      if (req.file) {
        const ext = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
          "image/gif": "gif"
        }[req.file.mimetype];

        p.imagem =
          `imagens/produtos/${Date.now()}-${p.id}.${ext}`;

        await putFile(
          p.imagem,
          req.file.buffer,
          `Atualiza foto: ${name}`
        );
      }

      await putFile(
        PRODUCTS_PATH,
        Buffer.from(JSON.stringify(products, null, 2)),
        `Atualiza produto: ${name}`
      );

      res.json({
        ok: true,
        products
      });

    } catch (e) {
      res.status(400).json({
        error: e.message
      });
    }
  }
);

app.delete(
  "/api/products/:id",
  auth,
  async (req, res) => {
    try {
      const products = await readProducts();

      const next = products.filter(
        x => x.id !== req.params.id
      );

      if (next.length === products.length) {
        return res.status(404).json({
          error: "Produto não encontrado."
        });
      }

      await putFile(
        PRODUCTS_PATH,
        Buffer.from(JSON.stringify(next, null, 2)),
        "Remove produto da BelyStore"
      );

      res.json({
        ok: true,
        products: next
      });

    } catch (e) {
      res.status(500).json({
        error: e.message
      });
    }
  }
);

app.use((e, _req, res, _next) => {
  res.status(400).json({
    error: e.message || "Erro na solicitação."
  });
});

app.listen(PORT, HOST, () => {
  console.log(
    `BelyStore Admin: http://${HOST}:${PORT} (somente neste computador)`
  );
});
