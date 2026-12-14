const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
(async () => {
  let b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  try {
    let context = await b.newContext({
      viewport: { width: 1440, height: 900 },
    });
    let p = await context.newPage();
    let errors = [];
    p.setDefaultTimeout(5500);
    p.on("pageerror", (e) => {
      console.log(e);
      errors.push(e.message);
    });
    const evalUI = (expr) => p.evaluate(expr),
      click = (t) =>
        p.getByRole("button", { name: t, exact: true }).first().click(),
      check = async (x) => assert(await evalUI(x), x);
    await p.goto(process.env.DEMO_URL || "http://localhost:3000/");
    await check(
      "all.length===240 && sum(all,h=>h.n)>10000 && sum(all,h=>h.rs.length)>2000 && sum(all,h=>h.aps.length)>500",
    );
    await check(
      "all.every(h=>h.ts.every(t=>t.match>=model.match&&h.aps.find(a=>a.id===t.ap))&&new Set(h.ts.map(t=>t.id)).size===h.n&&h.rs.length===uniq(h.rs).length&&(!h.valid||h.score>=0&&h.score<=100)&&h.confidence<=100&&h.confidence>=0&&(!h.known.length?h.dims[2]===null:true))",
    );
    await check(
      'all.filter(h=>h.priority===2).length>0 && [1,2,3,4].every(i=>all.some(h=>h.priority===i)) && potential(all)===sum(aggregate(all,"city"),g=>g.amount)',
    );
    await check(
      "all.every(h=>quote(h,0).total<=h.amount&&quote(h,2).total>=h.amount)",
    );
    console.log(
      "data",
      await evalUI(
        "[all.length,valid(all).length,sum(all,h=>h.n),sum(all,h=>h.rs.length),sum(all,h=>h.aps.length),issues(all).length,high(all).length,p1(all).length,potential(all),all[0].score,all[0].confidence,all[0].dims]",
      ),
    );
    for (let [w, h] of [
      [1920, 1080],
      [1280, 800],
      [390, 844],
      [1024, 768],
    ]) {
      await p.setViewportSize({ width: w, height: h });
      for (let lang of [false, true]) {
        for (let i = 0; i < 8; i++) {
          let info = await evalUI(
            "en=" +
              lang +
              ";navTo(" +
              i +
              ');[document.documentElement.scrollWidth,document.querySelector("main").innerText.includes("NaN"),document.querySelector("main").innerText.includes("undefined")]',
          );
          if (info[0] > w || info[1] || info[2])
            throw Error("Layout " + [w, i, lang, info]);
          if (
            process.env.CAPTURE &&
            ((w === 1280 && lang === false) ||
              (w === 390 && lang === false && i === 0))
          )
            await p.screenshot({ path: "view" + w + "-" + i + ".png" });
        }
      }
    }
    console.log("layout done");
    await p.setViewportSize({ width: 1366, height: 860 });
    await evalUI("en=false;navTo(0)");
    await click("筛选");
    await p.locator("[name=c]").selectOption("0");
    await p.locator("[name=city]").selectOption("0");
    await click("应用筛选");
    await check("scope().length===42&&F.c===0");
    await evalUI("resetFilters()");
    await p.locator(".marker").first().click();
    await check("F.city===0&&page===2");
    await p.locator(".marker").first().click();
    await click("查看酒店证据");
    await check("page===3");
    await click("测速记录");
    await check('document.querySelector(".dialog tbody")!==null');
    await click("关闭");
    await evalUI("selectHotel('H0001')");
    await click("调整评分");
    let prev = await evalUI("[current().score,current().confidence]");
    await p.locator("input[type=range]").first().fill("0");
    await click("应用并重算");
    await check(
      "current().score!==" + prev[0] + "&&current().confidence===" + prev[1],
    );
    await evalUI("settings(true);applyModel();resetFilters()");
    await evalUI("F.days=30;changed()");
    await check("all.every(h=>h.ts.every(t=>t.d<30)&&h.rs.every(r=>r.d<30))");
    await evalUI("resetFilters();selectGroup(0);brandFilter=1;render()");
    await check("groupRows().length>0&&groupRows().every(h=>h.g===0&&h.b===1)");
    await evalUI("navTo(2)");
    for (let i = 0; i < 7; i++) {
      await evalUI("layer=" + i + ";render()");
      await check('document.querySelectorAll(".marker").length===10');
    }
    await evalUI("navTo(0)");
    console.log("interactions done");
    for (let i = 0; i < 10; i++) {
      await evalUI("tour(" + i + ")");
      await check("document.querySelector('.tourbar')!==null");
    }
    await evalUI("tour(-1);navTo(5)");
    await p.locator("input[type=search]").fill("H0001");
    await check("leads().length===1");
    await click("价值矩阵");
    await check('document.querySelectorAll(".point").length===1');
    async function download(title) {
      let [d] = await Promise.all([p.waitForEvent("download"), click(title)]);
      return fs.readFileSync(await d.path(), "utf8");
    }
    let csv = await download("CSV");
    assert(csv.includes("OP-H0001") && csv.trim().split("\n").length === 2);
    let report = await download("导出报告");
    assert(report.includes("OP-H0001") && report.includes("Synthetic Data"));
    await evalUI("navTo(6)");
    for (let i = 0; i < 7; i++) {
      await p.locator(".stack button").nth(i).click();
    }
    await check(
      "document.querySelectorAll('.answer').length===8&&document.querySelectorAll('.evidenceLinks').length===7",
    );
    await evalUI("guide()");
    let saved = await download("下载离线 HTML");
    await p.context().setOffline(true);
    let offline = await p.context().newPage();
    offline.on("pageerror", (e) => errors.push(e.message));
    await offline.setContent(saved);
    assert.equal(await offline.locator(".kpi").count(), 4);
    await offline.locator(".demo").click();
    assert.equal(await offline.locator(".tourbar").count(), 1);
    assert.deepEqual(errors, []);
    console.log(
      "PASS 8 pages · 2 languages · 4 viewport sizes · tours · model · filters · drilldown · exports · assistant · offline",
    );
  } finally {
    await b.close();
  }
})();
