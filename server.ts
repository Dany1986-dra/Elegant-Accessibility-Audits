import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import * as cheerio from "cheerio";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route to fetch website content for accessibility analysis
  app.post("/api/analyze-url", async (req, res) => {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    try {
      // Fetch the HTML content
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        timeout: 10000
      });

      const html = response.data;
      const $ = cheerio.load(html);

      // Extract relevant data for accessibility analysis
      const images = $("img").map((i, el) => {
        const alt = $(el).attr("alt");
        return {
          src: $(el).attr("src"),
          alt: alt === undefined ? "MISSING" : (alt === "" ? "EMPTY" : alt),
          className: $(el).attr("class"),
        };
      }).get();

      const headers = $("h1, h2, h3, h4, h5, h6").map((i, el) => ({
        tag: el.name,
        text: $(el).text().trim(),
        fontSize: $(el).css("font-size"),
      })).get();

      const sampleTexts = $("p, span, li").map((i, el) => {
          const $el = $(el);
          const text = $el.text().trim();
          if (text.length > 30 && text.length < 500) {
              return {
                  tag: el.name,
                  text: text,
                  style: $el.attr("style") || "",
              };
          }
          return null;
      }).get().slice(0, 15);

      const links = $("a").map((i, el) => ({
        text: $(el).text().trim(),
        href: $(el).attr("href"),
        ariaLabel: $(el).attr("aria-label"),
      })).get();

      const buttons = $("button").map((i, el) => ({
        text: $(el).text().trim(),
        ariaLabel: $(el).attr("aria-label"),
      })).get();

      const metadata = {
          title: $("title").text(),
          lang: $("html").attr("lang"),
          description: $("meta[name='description']").attr("content")
      };

      res.json({
        metadata,
        images: images.slice(0, 50),
        headers: headers.slice(0, 50),
        links: links.slice(0, 50),
        buttons: buttons.slice(0, 50),
        sampleTexts,
      });

    } catch (error: any) {
      console.error("Error fetching URL:", error.message);
      res.status(500).json({ error: "Failed to fetch website content. Ensure the URL is correct and public." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
