import { chromium } from "@playwright/test";

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body {
    position: relative;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    color: #e9fff3;
    background:
      radial-gradient(circle at 8% 8%, rgba(177,255,8,.20), transparent 36%),
      radial-gradient(circle at 95% 15%, rgba(139,92,246,.24), transparent 42%),
      linear-gradient(135deg, #050908, #0a120d 60%, #0c140f);
  }
  .grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(177,255,8,.055) 1px, transparent 1px),
      linear-gradient(90deg, rgba(177,255,8,.055) 1px, transparent 1px);
    background-size: 48px 48px; opacity: .35;
  }
  .scan {
    position: absolute; inset: 0; opacity: .3; mix-blend-mode: multiply;
    background: repeating-linear-gradient(0deg, rgba(0,0,0,.2) 0px, rgba(0,0,0,.2) 1px, transparent 1px, transparent 3px);
  }
  .wrap {
    position: relative; z-index: 2; height: 100%; padding: 58px 72px 46px;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .brand {
    display: flex; align-items: center; gap: 16px;
    font-family: Menlo, monospace; font-size: 40px; font-weight: 700;
    color: #b1ff08; text-shadow: 0 0 28px rgba(177,255,8,.55);
  }
  .heart { font-size: 50px; line-height: 1; }
  h1 {
    margin: 0; max-width: 730px; font-size: 68px; line-height: 1.03;
    letter-spacing: -1px; font-weight: 800;
  }
  h1 span { color: #b1ff08; text-shadow: 0 0 24px rgba(177,255,8,.42); }
  p {
    margin: 20px 0 0; max-width: 680px; color: #9fd6b2;
    font-size: 26px; line-height: 1.4;
  }
  .pills { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
  .pill {
    padding: 9px 17px; border-radius: 999px; border: 1px solid rgba(177,255,8,.35);
    background: rgba(177,255,8,.06); color: #d8ffd7;
    font-family: Menlo, monospace; font-size: 16px;
  }
  .footer {
    display: flex; justify-content: space-between; align-items: flex-end;
    color: #7fb494; font-family: Menlo, monospace; font-size: 17px;
  }
  .footer b { color: #b1ff08; font-weight: 600; }
  .card {
    position: absolute; z-index: 3; right: 58px; top: 118px; width: 342px;
    padding: 26px 24px; border-radius: 26px;
    border: 1px solid rgba(177,255,8,.32);
    background: linear-gradient(160deg, rgba(12,20,15,.97), rgba(19,32,26,.92));
    box-shadow: 0 34px 90px rgba(0,0,0,.55), inset 0 0 42px rgba(177,255,8,.06);
    transform: rotate(4deg);
  }
  .card .label {
    color: #7fb494; font-family: Menlo, monospace; font-size: 12px;
    letter-spacing: 2px; text-transform: uppercase;
  }
  .card .value {
    margin-top: 10px; color: #b1ff08; font-family: Menlo, monospace;
    font-size: 23px; font-weight: 700; line-height: 1.3;
    text-shadow: 0 0 18px rgba(177,255,8,.4);
  }
  .card .row {
    height: 10px; width: 82%; margin-top: 20px; border-radius: 99px;
    background: linear-gradient(90deg, rgba(177,255,8,.62), rgba(139,92,246,.55));
  }
  .card .row.small { width: 52%; margin-top: 10px; opacity: .45; }
  .card .tag {
    display: inline-block; margin-top: 22px; padding: 5px 11px;
    border-radius: 999px; background: #b1ff08; color: #081008;
    font-family: Menlo, monospace; font-size: 12px; font-weight: 700;
  }
</style>
</head>
<body>
  <div class="grid"></div>
  <div class="scan"></div>
  <div class="card">
    <div class="label">Collection</div>
    <div class="value">ISO · WTT · WTS</div>
    <div class="row"></div>
    <div class="row small"></div>
    <div class="tag">Always in your Notion</div>
  </div>
  <div class="wrap">
    <div class="brand"><span class="heart">♡</span> K-Claims</div>
    <div>
      <h1>Your K-pop tracker, <span>without scattered sheets.</span></h1>
      <p>Claims, albums, photocards and payments in one app. Your data stays in your Notion.</p>
      <div class="pills">
        <span class="pill">Claims</span>
        <span class="pill">Collection</span>
        <span class="pill">Stats</span>
        <span class="pill">PWA</span>
      </div>
    </div>
    <div class="footer">
      <span><b>K-Claims</b> · album · POB · merch</span>
      <span>Notion · mobile · no account</span>
    </div>
  </div>
</body>
</html>`;

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "load" });
await page.waitForTimeout(300);
await page.screenshot({ path: "public/og-image.png" });
await browser.close();
console.log("public/og-image.png");
