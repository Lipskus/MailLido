const fs = require("node:fs");
const { chromium } = require("../../../frontend/node_modules/playwright");
const views = require("./screens.json");
const groups = [
  "CRM i kampanie",
  "Rozmowy, sprzedaż i raporty",
  "Administracja i dostęp",
  "Organizacja pracy",
  "Korespondencja i konta",
  "Bezpieczeństwo i utrzymanie",
  "Rezygnacja i pierwsze kroki",
];
const ends = [0, 9, 18, 27, 34, 42, 50, 60];
let md =
  "# MailLido · B + C\n\nSelected direction: emerald horizontal navigation and right-hand context from B, compact records and local navigation from C. Full screen review pending. Static design proposals only. [Experience contract](../../restart/experience.md) · [Earlier studies](../r1/README.md)\n\n01–34 map to the original inventory; 35–60 cover additional flows. Open any numbered link at full resolution. The public pages have no private navigation. The phone keyboard is illustrated, not a device test.\n\n";
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  });
  try {
    const page = await browser.newPage();
    await page.goto("file://" + __filename);
    for (const [i, g] of groups.entries()) {
      const subset = views.slice(ends[i], ends[i + 1]);
      const file = "preview-" + (i + 1) + ".png";
      md +=
        "## " +
        g +
        "\n\n![Overview](" +
        file +
        ")\n\n" +
        subset
          .map((x) => "[" + x.id + " " + x.title + "](" + x.file + ")")
          .join(" · ") +
        "\n\n";
      await page.setViewportSize({
        width: 1600,
        height: 100 + Math.ceil(subset.length / 3) * 380,
      });
      await page.setContent(
        "<style>body{font:18px Arial;background:#e8efec;color:#12352d;margin:26px}header{display:flex;justify-content:space-between;align-items:center;height:64px;font:bold 27px Arial}main{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}img{display:block;background:white;width:100%;height:315px;object-fit:contain}b{display:block;margin:12px 0;color:#075b48}</style><header>" +
          g +
          "<small>MailLido　/　B + C　　0" +
          (i + 1) +
          "</small></header><main>" +
          subset
            .map(
              (x) =>
                '<section><img src="' +
                x.file +
                '"><b>' +
                x.id +
                "　" +
                x.title +
                "</b></section>",
            )
            .join("") +
          "</main>",
      );
      if (
        !(await page.evaluate(() =>
          [...document.images].every((x) => x.naturalWidth > 0),
        ))
      )
        throw Error(g);
      await page.screenshot({ path: __dirname + "/" + file });
    }
    fs.writeFileSync(
      __dirname + "/README.md",
      md +
        "## Reproduction\n\nInstall the existing frontend dependencies with npm ci in frontend. From this directory run `node render.cjs` then `node gallery.cjs` with CHROMIUM set to the browser executable. Rendering uses the common R1 helpers, the brand assets and harbour.png. Browser and system font versions can affect geometry. The size checks do not replace design review.\n",
    );
  } finally {
    await browser.close();
  }
})();
