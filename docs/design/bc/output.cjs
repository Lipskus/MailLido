const fs = require("node:fs");
module.exports = async ({ views, style, chromium }) => {
  const manifest = views.map(({ id, title, w, h }) => ({
    id,
    title,
    w,
    h,
    file: id + ".png",
  }));
  fs.writeFileSync(
    __dirname + "/screens.json",
    JSON.stringify(manifest, null, 2) + "\n",
  );
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  });
  try {
    const page = await browser.newPage();
    await page.goto("file://" + __filename);
    for (const { id, title, html, w, h } of views) {
      if (process.argv[2] && !new RegExp(process.argv[2]).test(id)) continue;
      await page.setViewportSize({ width: w, height: h });
      await page.setContent(
        "<!doctype html><meta charset=utf-8><style>" +
          style +
          '</style><body class="B">' +
          html +
          "</body>",
      );
      await page.evaluate(() => document.fonts.ready);
      const issues = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            "body,main,nav,.panel,.grid,.row,button,.field,img,table,article,.mobile",
          ),
        ]
          .filter(
            (e) =>
              e.scrollWidth > e.clientWidth + 2 ||
              e.getBoundingClientRect().bottom > innerHeight + 1 ||
              (e.tagName === "IMG" && !e.naturalWidth),
          )
          .map((e) => [
            e.tagName,
            e.className,
            e.scrollWidth - e.clientWidth,
            Math.round(e.getBoundingClientRect().bottom),
          ]),
      );
      if (issues.length) {
        console.log(id, JSON.stringify(issues.slice(0, 4)));
        process.exitCode = 1;
      }
      await page.screenshot({ path: __dirname + "/" + id + ".png" });
    }
  } finally {
    await browser.close();
  }
};
