function toast(t) {
  $("#toast").textContent = t;
  $("#toast").classList.add("visible");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $("#toast").classList.remove("visible"), 2600);
}
function modal(title, body, wide = false) {
  $("#overlay").innerHTML =
    `<div class="veil" onclick="if(event.target===this)closeModal()"><div class="dialog ${wide ? "wide" : ""}" role="dialog" aria-modal="true"><div class="ph"><h3>${title}</h3>${ib("X", "closeModal()", T("关闭", "Close"))}</div>${body}</div></div>`;
  document.body.style.overflow = "hidden";
}
function closeModal() {
  $("#overlay").innerHTML = "";
  document.body.style.overflow = "";
}
function toggleSide() {
  if (innerWidth < 940) document.body.classList.toggle("show");
  else {
    collapsed = !collapsed;
    render();
  }
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast(
      T(
        "当前浏览器不支持全屏，请使用浏览器全屏功能。",
        "Use your browser’s fullscreen control.",
      ),
    );
  }
}
document.addEventListener("fullscreenchange", () => {
  $("header").outerHTML = header();
});
function changed() {
  sparkCache = null;
  view = null;
  brandFilter = cityFilter = -1;
  historyAI = [];
  recalc();
  render();
}
function resetFilters() {
  Object.assign(F, initial);
  q = "";
  prior = -1;
  brandFilter = cityFilter = -1;
  changed();
}
function region(s) {
  F.c = s[0] === "c" ? +s.slice(1) : s[0] === "x" ? cities[+s.slice(1)][4] : -1;
  F.city = s[0] === "x" ? +s.slice(1) : -1;
  changed();
}
function filterPanel() {
  let opts = [
    countries,
    cities,
    groups,
    types,
    [
      ["150 间以下", "Under 150"],
      ["150–299 间", "150–299"],
      ["300 间及以上", "300+"],
    ],
  ];
  modal(
    T("筛选条件", "Filter selection"),
    `<form class="stack" id="filters" onsubmit="event.preventDefault();applyFilter()">${["c", "city", "g", "type", "size"].map((k, i) => `<label>${[T("国家", "Country"), T("城市", "City"), T("酒店集团", "Hotel group"), T("酒店类型", "Type"), T("客房规模", "Rooms")][i]}${Opt([[-1, T("全部", "All")], ...opts[i].map((o, j) => [j, L(o)])], F[k], i === 0 ? "filterCities(true)" : i === 1 ? "syncCity()" : "").replace("<select ", '<select name="' + k + '" ')}</label>`).join("")}<small>${day(F.days - 1)} — 2026-11-30 · Synthetic Data</small><div class="toolbar"><button type="button" onclick="resetFilters()">${T("重置", "Reset")}</button><button class="primary">${T("应用筛选", "Apply")}</button></div></form>`,
  );
  filterCities(false);
}
function filterCities(clear) {
  let f = $("#filters").elements;
  if (clear) f.city.value = -1;
  [...f.city.options].forEach(
    (o, i) =>
      (o.hidden = i > 0 && f.c.value >= 0 && cities[i - 1][4] != f.c.value),
  );
}
function syncCity() {
  let f = $("#filters").elements;
  if (f.city.value >= 0) f.c.value = cities[f.city.value][4];
}
function applyFilter() {
  for (let [k, v] of new FormData($("#filters"))) F[k] = +v;
  changed();
}
let draft;
const keys = ["low", "benchmark", "lat", "match", "valuable", "credible"];
function settings(reset = false) {
  draft = structuredClone(reset ? defaultModel : model);
  const limits = [
    [1, 35],
    [20, 120],
    [20, 200],
    [40, 95],
    [55, 95],
    [50, 95],
  ];
  modal(
    T("评分模型与体验阈值", "Scoring model and thresholds"),
    `<div class="grid2 controls"><div><h4>${T("评分权重 · 自动归一化", "Weights · normalized")}</h4>${dimensions()
      .map(
        (t, i) =>
          `<label>${t}<input type="range" min="0" max="60" value="${draft.weights[i]}" oninput="draft.weights[${i}]=+this.value;this.nextElementSibling.textContent=this.value+'%';previewScore()"><b>${draft.weights[i]}%</b></label>`,
      )
      .join(
        "",
      )}</div><div><h4>${T("体验与判定规则", "Thresholds")}</h4>${thresholds()
      .map(
        (t, i) =>
          `<label>${t}<input type="number" min="${limits[i][0]}" max="${limits[i][1]}" value="${draft[keys[i]]}" oninput="draft.${keys[i]}=+this.value;previewScore()"></label>`,
      )
      .join("")}</div></div><div id="preview" class="callout"></div>
 <p class="note spaced">${T("缺失维度不按零分处理，按有效权重重新计算。高价值且高可信为 P1，仅高价值为 P2，45 分至高价值门槛以下为 P3，其余 P4。可信度独立计算。", "Missing dimensions are excluded. P1 meets both cutoffs. P2 meets value only. P3 starts at 45. Lower scores are P4. Confidence is independent.")}</p>
 <div class="toolbar">${B(I("RotateCcw", 15) + T("恢复默认", "Defaults"), "settings(true)")}<div class="push"></div>${B(T("应用并重算", "Apply and recalculate"), "applyModel()", "primary")}</div>`,
    true,
  );
  previewScore();
}
function okModel() {
  return (
    sum(draft.weights) > 0 &&
    draft.low < draft.benchmark &&
    [...document.querySelectorAll(".controls input")].every(
      (el) => el.value !== "" && el.checkValidity(),
    )
  );
}
function previewScore() {
  if (!okModel()) {
    $("#preview").textContent = T(
      "请检查范围。权重总和须大于 0，低速阈值须小于下行基准。",
      "Check ranges, nonzero weights and slow threshold below benchmark.",
    );
    return;
  }
  let h = current() || all[0],
    old = model;
  model = draft;
  let n = score(h, F.days);
  model = old;
  $("#preview").innerHTML =
    `${nameOf(h)} · ${T("评分预览", "Score preview")}　<b>${h.valid ? h.score : "—"} → ${n.valid ? n.score : "—"}</b>　${prio(n)}　${T("可信度", "Confidence")} ${n.confidence}%　·　Σ ${sum(draft.weights)}%`;
}
function applyModel() {
  if (!okModel()) return previewScore();
  model = draft;
  changed();
  toast(T("已更新评分与市场估算", "Scores and estimates updated"));
}
function estimates(a = high(scope())) {
  if (!a.length) {
    toast(T("当前没有高价值样本", "No qualifying hotels"));
    return;
  }
  modal(
    T("市场空间测算", "Market sizing") +
      " · " +
      a.length +
      " " +
      T("家酒店", "hotels"),
    table(
      [
        T("情景", "Scenario"),
        "AP",
        T("控制器", "Controllers"),
        T("交换机", "Switches"),
        T("云管 USD", "Cloud USD"),
        T("服务 USD", "Services USD"),
        T("合计 USD", "Total USD"),
      ],
      [T("保守", "Low"), T("基准", "Base"), T("乐观", "High")].map((t, i) => {
        let x = a.map((h) => quote(h, i));
        return [
          t,
          ...["ap", "ac", "sw", "manager", "service", "total"].map((k) =>
            num(sum(x, (o) => o[k])),
          ),
        ];
      }),
    ) +
      `<p class="spaced">${T("各店单独计算后加总。AP 数为客房数 × 0.45 / 0.65 / 0.86，加公共区域面积 ÷ 95 m²，再加楼层数 × 0.9，向上取整。每 21 台 AP 配一台交换机，超过 220 台 AP 时控制器从 1 台增至 2 台。", "Sum individual sites. APs = ceiling of rooms × 0.45 / 0.65 / 0.86 + common area ÷ 95 m² + floors × 0.9. One switch per 21 APs. One controller, two above 220 APs.")}</p><p>${T("每台 AP $310、交换机 $960、控制器 $2,200、云管许可每 AP $22。建设与首年运维按设备及许可的 22% 计。未扣除可复用设备。", "AP $310, switch $960, controller $2,200 and cloud license $22/AP. Implementation and first-year operations add 22%. No deductions for reusable assets.")}</p><div class="callout">${T("示例", "Example")} · ${nameOf(a[0])} · ${a[0].rooms} ${T("间客房", "rooms")} / ${a[0].area} m² / ${a[0].floors} ${T("层", "floors")} → ${quote(a[0]).ap} AP · $${num(a[0].amount)}</div><p class="note spaced">${T("模拟规划参数，受墙体、并发密度和既有设备复用影响。金额不代表订单或收入。", "Illustrative only. Walls, density and reuse affect estimates. No booked revenue.")}</p>`,
    true,
  );
}
function download(data, type, file) {
  let url = URL.createObjectURL(new Blob([data], { type })),
    link = document.createElement("a");
  link.href = url;
  link.download = file;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function exportCSV(a) {
  if (!a.length) return toast(T("无可导出数据", "No data"));
  let data = [
    leadHead().concat([
      "Source",
      "USD Low",
      "USD Base",
      "USD High",
      "Tests",
      "Negative Wi-Fi reviews",
      "Known APs",
    ]),
    ...a.map((h) =>
      leadRow(h).concat([
        "Synthetic Data",
        ...[0, 1, 2].map((i) => (h.valid ? quote(h, i).total : "—")),
        h.n,
        h.neg.length,
        h.known.length,
      ]),
    ),
  ];
  download(
    "\ufeff" +
      data
        .map((r) =>
          r.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","),
        )
        .join("\r\n"),
    "text/csv;charset=utf-8",
    "NexaIQ-" + F.days + "d.csv",
  );
}
function report(a) {
  if (!a.length) return toast(T("无可导出数据", "No data"));
  let out = `<!doctype html><html lang="${en ? "en" : "zh"}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NexaIQ · Wi-Fi Campus</title><style>body{font:15px/1.7 Arial,sans-serif;max-width:950px;margin:auto;padding:30px;color:#203247}h1,h3{color:#008c80}article{break-inside:avoid;border-top:1px solid #dae3ed;margin-top:25px}small{color:#607085}</style><h1>NexaIQ · ${T("销售机会报告", "Sales opportunity report")}</h1><p>Wi-Fi Campus · Synthetic Data · ${day(F.days - 1)} — ${day(0)}</p><p>${a.length} ${T("家酒店", "hotels")} · P1 + P2 · ${high(a).length} · ${T("高价值基准估算", "High-value base estimate")} $${num(potential(a))}</p><p>${T("金额为规划估算，未确认收入。设备复用、覆盖和并发均影响最终规模。各店按客房系数 0.45 / 0.65 / 0.86 + 公区面积 / 95 + 楼层 × 0.9 估算 AP。", "Estimates only. Reuse and concurrency affect scope. AP = rooms × 0.45 / 0.65 / 0.86 + area / 95 + floors × 0.9.")} AP $310 + $22/cloud · $960/21 APs · $2,200/controller (1–2) · +22% services.</p><small>${dimensions()
    .map((t, i) => t + " " + model.weights[i] + "%")
    .join(" · ")}<br>${thresholds()
    .map((t, i) => t + " " + model[keys[i]])
    .join(
      " · ",
    )}</small>${a.map((h) => `<article><h3>OP-${h.id} · ${nameOf(h)} · P${h.priority}</h3><p>${grp(h)} · ${T("机会分", "Score")} ${h.score} · ${T("可信度", "Confidence")} ${h.confidence}% · ${h.n} ${T("条测速", "tests")} · P50 ↓ ${h.down} Mbps · ${h.known.length}/${h.aps.length} AP</p><p>${strategy(h)}</p><small>${T("保守 / 基准 / 乐观", "Low / base / high")} · ${[0, 1, 2].map((i) => "$" + num(quote(h, i).total)).join(" / ")} · ${h.poi} · ${h.ts[0]?.id || "—"} · ${h.neg[0]?.id || "—"}</small></article>`).join("")}</html>`;
  download(out, "text/html;charset=utf-8", "NexaIQ-report.html");
}
function saveHTML() {
  let doc =
    document.implementation.createHTMLDocument("NexaIQ").documentElement;
  doc.lang = "zh-CN";
  doc.querySelector("head").innerHTML = document.head.innerHTML;
  doc.querySelector("body").innerHTML =
    '<div id="app"></div><div id="overlay"></div><div id="toast"></div>';
  doc
    .querySelector("body")
    .appendChild(document.getElementById("nexa-script").cloneNode(true));
  download(
    "<!DOCTYPE html>" + doc.outerHTML + licenseText(),
    "text/html;charset=utf-8",
    "NexaIQ-WiFi-Campus.html",
  );
}
function licenseText() {
  return [...document.childNodes]
    .filter((o) => o.nodeType === 8)
    .map((o) => "<!--" + o.data + "-->")
    .join("");
}
const tourSteps = [
  [
    0,
    "查看东南亚市场，区分目标酒店与已有有效测速的酒店。",
    "Compare targeted and analyzed hotels across Southeast Asia.",
  ],
  [
    1,
    "选择曼谷澜庭悦享酒店 01，播放数据融合流程，核查原始记录。",
    "Play the fusion sequence and inspect the Bangkok sample.",
  ],
  [
    2,
    "从测速点定位酒店。点击点位查看单店速览。",
    "Locate the hotel on the speed test layer. Select any pin.",
  ],
  [
    2,
    "叠加网络表现，定位需要核查的区域。",
    "Review network severity on the heat layer.",
  ],
  [
    3,
    "对照测速和评论，查看设备台账与六类证据。",
    "Compare tests, reviews, AP inventory and six evidence types.",
  ],
  [
    3,
    "打开评分模型，调整权重，观察机会分和可信度。",
    "Adjust weights and compare opportunity with confidence.",
  ],
  [
    4,
    "将单店扩展至澜庭国际，点击品牌下钻，查看三种预算。",
    "Roll up to Lantier. Select a brand and compare scenarios.",
  ],
  [
    5,
    "对比 P1 和 P2，切换价值矩阵，导出机会报告。",
    "Compare P1 with P2. Explore the matrix and export a report.",
  ],
  [
    6,
    "根据证据生成集团拓展建议，并追溯相关门店。",
    "Build an evidence-backed group pitch and follow citations.",
  ],
  [
    7,
    "回顾从数据到商机的路径，讨论跨行业应用。",
    "Review the data-to-sales journey and other industries.",
  ],
];
function tourBar() {
  return `<div class="tourbar"><b>${pad(step + 1)} / 10</b>${tourSteps[step][1 + Number(en)]}<span class="push"></span>${step ? ib("ChevronLeft", "tour(step-1)", T("上一步", "Previous")) : ""}${B(step === 9 ? T("完成", "Finish") : T("下一步", "Next") + I("ChevronRight", 16), "tour(step===9?-1:step+1)", "primary")}</div>`;
}
function tour(i) {
  if (i < 0) {
    step = -1;
    layer = 0;
    page = 0;
    window.scrollTo(0, 0);
    resetFilters();
    return;
  }
  if (i === 0) model = structuredClone(defaultModel);
  step = i;
  page = tourSteps[i][0];
  hId = "H0001";
  gid = 0;
  flow = i === 1 ? 0 : 5;
  source = 0;
  layer = i === 2 ? 1 : i === 3 ? 2 : 0;
  q = "";
  prior = i === 7 ? 5 : -1;
  matrix = false;
  Object.assign(F, initial, i >= 1 && i <= 5 ? { city: 0, c: 0 } : {});
  window.scrollTo(0, 0);
  changed();
  if (i === 1) playFlow();
  if (i === 5) settings();
  if (i === 8) ask(L(questions[6]), 6);
}
function guide() {
  modal(
    T("客户演示指南", "Demo guide"),
    `<div class="toolbar">${B(I("Play", 15) + T("开始演示", "Start demo"), "tour(0)", "primary")}${B(I("Download", 16) + T("下载离线 HTML", "Save offline HTML"), "saveHTML()")}</div><ol>${tourSteps.map((s) => "<li>" + s[1 + Number(en)] + "</li>").join("")}</ol><p class="note">${T("开始演示会恢复默认模型。方向键切换步骤。数据仅为模拟，时间以 2026-11-30 为基准。图卡曲线按所选日期等分为 14 段，分段独立重算。市场空间只加总 P1 和 P2。", "The tour resets the model. Use arrow keys. Synthetic data to Nov 30, 2026. Sparklines use 14 independently scored intervals. Potential includes P1 and P2 only.")}</p>`,
  );
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.body.classList.remove("show");
    closeModal();
  }
  if (
    step < 0 ||
    $("#overlay").innerHTML ||
    /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
  )
    return;
  if (e.key === "ArrowRight" && step < 9) tour(step + 1);
  if (e.key === "ArrowLeft" && step > 0) tour(step - 1);
});
document.addEventListener("click", (e) => {
  if (document.body.classList.contains("show") && e.target.matches(".shell"))
    document.body.classList.remove("show");
});
render();
