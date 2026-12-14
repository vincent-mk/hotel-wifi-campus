const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
const I = (icon, w = 18) =>
  `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${ICON[icon]}</svg>`;
const B = (label, fn, cls = "", title = "") =>
  `<button class="${cls}" onclick="${esc(fn)}" ${title ? 'title="' + esc(title) + '" aria-label="' + esc(title) + '"' : ""}>${label}</button>`;
const ib = (icon, fn, title, cls = "") => B(I(icon), fn, "icon " + cls, title);
const Opt = (opts, value, change, cls = "", label = "") =>
  `<select aria-label="${label}" class="${cls}" onchange="${esc(change)}">${opts.map(([v, l]) => `<option value="${v}" ${String(value) === String(v) ? "selected" : ""}>${l}</option>`).join("")}</select>`;
const dropdown = (icon, opts, value, fn) =>
  `<div class="dropdown">${I(icon, 16)}${Opt(opts, value, fn)}${I("ChevronDown", 14)}</div>`;
const panel = (title, content, extra = "", cls = "") =>
  `<section class="panel ${cls}"><div class="ph"><h3>${title}</h3>${extra}</div>${content}</section>`;
const tag = (txt, c = "") => `<span class="tag ${c}">${txt}</span>`,
  prio = (h) =>
    tag(h.priority ? "P" + h.priority : T("待补证", "N/A"), "p" + h.priority);
const go = (txt, fn) => B(txt + I("ChevronRight", 15), fn, "link");
const empty = () =>
  `<div class="empty">${I("Search", 26)}${T("当前条件下没有匹配数据", "No matching data")}${B(T("重置筛选", "Clear filters"), "resetFilters()", "link")}</div>`;
const icons = [
  "LayoutDashboard",
  "Database",
  "Map",
  "Hotel",
  "Building2",
  "Target",
  "Sparkles",
  "ChartNoAxesCombined",
];
const titles = [
  ["市场机会总览", "Market overview"],
  ["多源数据融合", "Data fusion"],
  ["地理空间洞察", "Geo intelligence"],
  ["酒店深度洞察", "Hotel insights"],
  ["集团市场洞察", "Group insights"],
  ["销售机会中心", "Opportunities"],
  ["AI 营销助手", "AI assistant"],
  ["数字化营销价值", "Marketing value"],
];
const brandmark = `<svg width="36" height="36" viewBox="0 0 40 40" fill="none"><path d="M3 30V13L11 6v17z" fill="#40e6cd"/><path d="M11 6l18 17v11L11 17z" fill="#13bcae"/><path d="M29 34V17l8-7v17z" fill="#42e7ce"/><path d="M20 9l5-5h10L25 14z" fill="#adf8ed"/></svg>`;
const logo = (g) =>
  `<span class="glogo" style="--c:${groups[g][3]}"><svg width="26" height="26" viewBox="0 0 32 32" fill="currentColor">${
    [
      '<path d="M3 26V13L10 6v20zm10 0V9l6-6v23zm9 0V14l6-6v18z"/>',
      '<path d="M2 18C4 18 7 9 12 8c3-1 6 1 7 4-7-1-7 8-17 6m1 4C14 22 14 10 29 14c-9 0-12 16-26 8m10 4c9-2 9-10 18-8-3 1-8 10-18 8"/>',
      '<path fill-rule="evenodd" d="M16 1l14 15-14 15L2 16zm0 6L8 16l8 9 8-9zM16 11l4 5-4 5-4-5z"/>',
      seq(
        8,
        (i) =>
          `<path transform="rotate(${i * 45} 16 16)" d="M16 1L19 9 16 15 13 9Z"/>`,
      ).join(""),
      '<path d="M16 29C-4 20 5 7 3 5c11 4 14 12 13 24m2-10C15 9 23 5 29 3c-1 7 0 11-11 16m0 10c2-7 6-10 12-11-2 6-5 9-12 11"/>',
      '<path d="M2 25L19 2v23zm19 0V9l9 16zM3 27h26l-5 3H8z"/>',
      '<path d="M28 20A13 13 0 1 1 13 3a13 13 0 0 0 15 17"/>',
      '<path d="M2 27 14 5l4 7-8 15zm11 0 8-15 9 15h-7l-2-5-2 5z"/>',
      '<circle cx="16" cy="16" r="12"/>',
    ][g]
  }</svg></span>`;
let page = 0,
  hId = "H0001",
  gid = 0,
  collapsed = false,
  step = -1,
  source = 0,
  layer = 0,
  scenario = 1,
  q = "",
  prior = -1,
  sort = "rank",
  matrix = false,
  brandFilter = -1,
  cityFilter = -1,
  flow = 0,
  flowTimer,
  historyAI = [],
  activeModal = "",
  sparkCache = null;
const current = () => scope().find((h) => h.id === hId) || rank(scope())[0];
function nav() {
  return `<aside><div class="brand">${brandmark}<strong>Nexa<span>IQ</span></strong></div><nav>${titles.map((t, i) => [[0, 5].includes(i) ? `<small>${i ? T("营销应用", "SALES") : T("市场洞察", "INTELLIGENCE")}</small>` : "", B(I(icons[i], 19) + "<span>" + L(t) + "</span>", `navTo(${i})`, page === i ? "active" : "", L(t))].join("")).join("")}</nav><div class="navbottom">${B(I("SlidersHorizontal") + "<span>" + T("评分模型", "Scoring model") + "</span>", "settings()", "", T("评分模型", "Scoring model"))}${B(I("CircleHelp") + "<span>" + T("演示指南", "Demo guide") + "</span>", "guide()", "", T("演示指南", "Demo guide"))}</div><div class="profile"><div class="avatar">LM</div><span>${T("林明", "Ming Lin")}<small>Marketing Lead</small></span></div></aside>`;
}
function header() {
  return `<header>${ib("PanelLeft", "toggleSide()", T("切换导航", "Toggle menu"))}<i></i><strong>Wi-Fi Campus</strong>${I("ChevronRight", 15)}<span>${T("酒店行业", "Hospitality")}</span><div class="push"></div>${B(I("Globe", 17) + (en ? "中文" : "EN"), "en=!en;render()", "plain lang")}<i></i>${ib(document.fullscreenElement ? "Minimize" : "Maximize", "fullscreen()", T("全屏模式", "Fullscreen"))}${B(I(step < 0 ? "Play" : "X", 15) + T(step < 0 ? "演示模式" : "结束演示", step < 0 ? "Start demo" : "End demo"), step < 0 ? "tour(0)" : "tour(-1)", "primary demo")}</header>`;
}
function filters() {
  const regions = [
      [-1, T("全部区域", "All regions")],
      ...countries.flatMap((c, i) => [
        ["c" + i, L(c)],
        ...cities
          .map((ct, j) => (ct[4] === i ? ["x" + j, "　" + L(ct)] : null))
          .filter(Boolean),
      ]),
    ],
    count = ["g", "type", "size"].filter((k) => F[k] >= 0).length;
  return `<div class="filters">${dropdown("MapPin", regions, F.city >= 0 ? "x" + F.city : F.c >= 0 ? "c" + F.c : -1, "region(this.value)")}${dropdown(
    "CalendarDays",
    [90, 60, 30, 14].map((d) => [
      d,
      T("近 " + d + " 天", "Last " + d + " days"),
    ]),
    F.days,
    "F.days=+this.value;changed()",
  )}${B(I("ListFilter", 17) + T("筛选", "Filters") + (count ? " (" + count + ")" : ""), "filterPanel()", count ? "selected" : "")}</div>`;
}
function render() {
  observer?.disconnect();
  drag = null;
  clearInterval(flowTimer);
  closeModal();
  document.documentElement.lang = en ? "en" : "zh-CN";
  document.body.className =
    (collapsed ? "fold " : "") + (en ? "en " : "") + (step >= 0 ? "tour" : "");
  const a = scope(),
    h = current();
  if (h) hId = h.id;
  $("#app").innerHTML =
    `${nav()}<div class="shell">${header()}<main>${step >= 0 ? tourBar() : ""}<div class="pagehead"><h1>${L(titles[page])}${tag("<b></b>" + T("模拟数据", "Demo data"), "demoTag")}</h1>${filters()}</div>${!a.length ? empty() : [overview, fusion, geo, hotel, group, center, assistant, valuePage][page](a, h)}<footer>${T("演示数据截至 2026 年 11 月 30 日 · 酒店及集团均为虚构 · 金额为美元估算", "As of Nov 30, 2026 · Fictional hotels and groups · Estimates in USD")} <span>Synthetic Data</span></footer></main></div>`;
  if ($("#map")) drawMap();
  if ($("#conversation"))
    $("#conversation").scrollTop = $("#conversation").scrollHeight;
}
function navTo(i) {
  if (page !== i) step = -1;
  page = i;
  document.body.classList.remove("show");
  window.scrollTo(0, 0);
  render();
}
function selectHotel(id, target = 3) {
  hId = id;
  source = 0;
  flow = 0;
  navTo(target);
}
function selectGroup(i) {
  gid = i;
  brandFilter = cityFilter = -1;
  if (page === 4) render();
  else navTo(4);
}
function bar(v, color = "var(--teal)") {
  return `<span class="track"><em style="width:${cap(v)}%;background:${color}"></em></span>`;
}
function stats(items) {
  return `<div class="stats">${items.map(([label, v, note]) => `<div><span>${label}</span><strong>${v}</strong>${note ? "<small>" + note + "</small>" : ""}</div>`).join("")}</div>`;
}
function spark(vals, i) {
  let min = Math.min(...vals),
    max = Math.max(...vals),
    pts = vals.map((v, j) => [
      (j * 114) / (vals.length - 1),
      36 - ((v - min) / (max - min || 1)) * 29,
    ]);
  let d = "M" + pts[0].join(" ");
  pts.slice(1).forEach(([x, y], j) => {
    let [x0, y0] = pts[j];
    d += `C${x0 + 4} ${y0} ${x - 4} ${y} ${x} ${y}`;
  });
  return `<svg class="spark" viewBox="0 0 116 46" preserveAspectRatio="none"><title>${T("分段趋势", "Trend by interval")} · ${vals.map((v) => (i === 3 ? money(v) : v)).join(" / ")}</title><defs><linearGradient id="grad${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".23"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${d}V46H0Z" fill="url(#grad${i})"/><path d="${d}" stroke="currentColor" stroke-linecap="round" stroke-width="2" fill="none"/></svg>`;
}
function kpis(a) {
  let v = valid(a),
    p = issues(v),
    hot = high(v);
  if (!sparkCache)
    sparkCache = seq(14, (j) => {
      let start = Math.floor((j * F.days) / 14),
        end = Math.floor(((j + 1) * F.days) / 14);
      let s = valid(a.map((h) => score(h, end - start, start)));
      return [s.length, issues(s).length, high(s).length, potential(s)];
    }).reverse();
  return `<div class="kpis">${[
    [
      "Hotel",
      T("已分析酒店", "Hotels analyzed"),
      num(v.length),
      T("目标酒店", "Target") + " <b>" + a.length + "</b> " + T("家", ""),
      "#397af2",
      "navTo(1)",
    ],
    [
      "WifiOff",
      T("网络体验问题酒店", "Wi-Fi issues"),
      p.length,
      T("占已分析酒店", "Of analyzed") +
        " <b>" +
        pct(p.length, v.length) +
        "%</b>",
      "#f18c37",
      "openProblems()",
    ],
    [
      "Target",
      T("高价值销售机会", "High-value leads"),
      hot.length,
      T("P1 优先跟进", "P1 priority") +
        " <b>" +
        p1(v).length +
        "</b> " +
        T("家", ""),
      "showLeads(5)",
    ],
    [
      "CircleDollarSign",
      T("潜在市场空间", "Market potential"),
      money(potential(a)),
      T("基准情景估算", "Base estimate") + " · USD",
      "#8660e5",
      "estimates()",
    ],
  ]
    .map(([icon, title, value, note, color, fn], i) =>
      B(
        `<div class="row"><span class="tile">${I(icon, 19)}</span>${title}</div><strong>${value}</strong><div class="note">${note}</div>${spark(
          sparkCache.map((v) => v[i]),
          i,
        )}`,
        fn,
        "panel kpi k" + i,
      ).replace(
        'class="panel kpi',
        'style="--c:' + (i === 2 ? "#09ac94" : color) + '" class="panel kpi',
      ),
    )
    .join("")}</div>`;
}
function topGroups(a) {
  let gs = aggregate(a).slice(0, 5);
  return panel(
    T("酒店集团机会排名", "Group ranking"),
    `<div class="rankings">${gs.map((g, j) => B(`<span class="idx">${pad(j + 1)}</span>${logo(g.i)}<div class="groupname"><strong>${L(groups[g.i])}</strong><small>${g.count} ${T("个高价值机会", "high-value leads")}</small></div>${bar(g.score)}<b>${g.score.toFixed(1)}</b>`, `selectGroup(${g.i})`, "ranking", T("前五家优先酒店均分", "Mean of top 5 prioritized hotels"))).join("") || empty()}</div>`,
    go(T("查看全部", "View all"), "navTo(4)"),
    "groupRank",
  );
}
function wave() {
  return `<svg class="wave" viewBox="0 0 420 120" preserveAspectRatio="none" fill="none">${seq(26, (i) => `<path d="M0 ${100 - i * 2} Q100 ${100 + i * 2} 190 ${55 + i * 2} T420 ${82 - i * 4}" stroke="${i % 2 ? "#5acdc5" : "#58aee5"}" opacity=".34" stroke-width=".85"/>`).join("")}</svg>`;
}
function insight(a) {
  let g = aggregate(a).find((g) => g.count > 0),
    h = rank(high(a))[0];
  let count = g?.top.filter((h) => h.problem && h.dims[1] >= 50).length;
  return `<section class="insight">${wave()}<div class="shine">${I("Sparkles", 23)}</div><div><h3>${T("AI 市场洞察", "AI market insight")} ${tag(T("模拟 AI", "Simulated AI"))}</h3><p>${g ? T(`<b>${L(groups[g.i])}</b> 有 <b>${g.count}</b> 家高价值酒店，其中 ${count} 家测速异常且 Wi-Fi 负评占比不低于 50%。建议${count >= 2 ? "优先与集团 IT 团队开展联合网络评估。" : "先核实门店投诉及网络负载。"}`, `<b>${L(groups[g.i])}</b> has ${g.count} high-value leads. ${count} show poor performance and at least 50% negative Wi-Fi reviews. Verify peak load with IT.`) : h ? T("建议优先核查", "Start with ") + nameOf(h) : T("当前范围无高价值机会，建议扩大范围或补充样本。", "No high-value leads. Broaden the scope or gather more samples.")}</p></div>${B(T("深入分析", "Explore") + I("ArrowRight", 16), "openAI()", "outline")}</section>`;
}
function overview(a) {
  let v = valid(a),
    gs = aggregate(a),
    cs = aggregate(a, "city"),
    counts = [1, 2, 3, 4].map((i) => v.filter((h) => h.priority === i).length),
    colors = ["#0ba991", "#4d87ee", "#f5ab54", "#c2cddd"],
    deg = 0;
  return (
    kpis(a) +
    `<div class="mainGrid">${panel(T("市场机会分布", "Opportunity map"), mapBox(), B(I("Maximize2", 15), "navTo(2)", "icon", T("展开地图", "Expand map")), "mapCard")}${topGroups(a)}</div>` +
    insight(a) +
    `<div class="lower">${panel(
      T("城市机会排名", "City ranking"),
      cs
        .slice(0, 5)
        .map((c, j) =>
          B(
            `<span>${L(cities[c.i])}</span>${bar(pct(c.count, cs[0].count), "#5187ec")}<b>${c.count}</b>`,
            `region('x${c.i}');navTo(2)`,
            "citybar",
          ),
        )
        .join(""),
      tag("TOP 5", "neutral"),
    )}
 ${panel(
   T("销售优先级分布", "Priority mix"),
   `<div class="donutWrap"><div class="donut" style="background:conic-gradient(${counts
     .map((n, i) => {
       let s = deg;
       deg += (n * 360) / (v.length || 1);
       return colors[i] + " " + s + "deg " + deg + "deg";
     })
     .join(
       ",",
     )})"><div><strong>${v.length}</strong>${T("家酒店", "Hotels")}</div></div><div class="legend">${counts.map((n, i) => B(`<i style="background:${colors[i]}"></i>P${i + 1} <b>${n}</b> <span>${pct(n, v.length)}%</span>`, `showLeads(${i + 1})`, "plain")).join("")}</div></div>`,
 )}
 ${panel(
   T("数据覆盖", "Data coverage"),
   [
     ["Wifi", T("有效测速样本", "Valid tests"), num(sum(a, (h) => h.n))],
     [
       "MessageSquare",
       T("客户评论", "Guest reviews"),
       num(sum(a, (h) => h.rs.length)),
     ],
     [
       "Router",
       T("AP 设备线索", "AP records"),
       num(sum(a, (h) => h.aps.length)),
     ],
     [
       "Building2",
       T("潜在目标集团", "Target groups"),
       gs.filter((g) => g.count).length,
     ],
   ]
     .map(([i, t, v]) => `<div class="metric">${I(i, 17)}${t}<b>${v}</b></div>`)
     .join(""),
   go(T("数据融合", "Fusion"), "navTo(1)"),
 )}</div>`
  );
}
