function groupPlan(g) {
  let repeats = g.v.filter((h) => h.problem && h.bad >= 2),
    d = aggregate(repeats, "city").length,
    ok = repeats.length >= 2;
  return T(
    `${L(groups[g.i])} 的 ${repeats.length} 家样本酒店在至少两个观测周内出现异常，涉及 ${d} 个城市。${ok ? "建议由集团数字化负责人牵头，邀请区域 IT 和门店运营方复核高峰容量与投诉。选择两家代表门店开展 Wi-Fi Campus 试点，验收后再评估统一云管与分批推广。" : "共性证据不足，优先开展单店核查并扩大抽样。"}`,
    `${repeats.length} sampled hotels at ${L(groups[g.i])} in ${d} cities show issues in at least two measured weeks. ${ok ? "Ask group IT and local operators to review capacity and complaints. Pilot Wi-Fi Campus at two sites before a managed rollout." : "Verify single sites and gather more evidence before assuming group demand."}`,
  );
}
function group(a) {
  let gs = aggregate(a),
    g = gs.find((o) => o.i === gid) || gs[0];
  if (!g) return empty();
  gid = g.i;
  let brandsIn = [...new Set(g.rows.map((h) => h.b))],
    citiesIn = aggregate(g.rows, "city");
  if (!brandsIn.includes(brandFilter)) brandFilter = -1;
  if (!citiesIn.some((x) => x.i === cityFilter)) cityFilter = -1;
  let sub = g.rows.filter(
      (h) =>
        (brandFilter < 0 || h.b === brandFilter) &&
        (cityFilter < 0 || h.city === cityFilter),
    ),
    v = valid(sub),
    top = high(sub),
    total = DB.filter((o) => o.g === gid).length,
    ap = sum(top, (h) => quote(h).ap);

  return (
    `<div class="toolbar spaced">${logo(gid)}${Opt(
      gs.map((t) => [t.i, L(groups[t.i])]),
      gid,
      "selectGroup(+this.value)",
      "picker",
    )}${tag(T("总部 · ", "HQ · ") + L(cities[groups[gid][2]]), "neutral")}<span class="push"></span>${B(I("CircleDollarSign", 16) + T("三情景测算", "Scenarios"), "estimates(groupRows().filter(h=>h.high))", "primary")}</div>` +
    stats([
      [T("集团总酒店", "Group total"), total],
      [
        T("已分析 / 范围内", "Analyzed / in scope"),
        g.v.length + " / " + g.rows.length,
        T("集团覆盖率 ", "Group coverage ") + pct(g.v.length, total) + "%",
      ],
      [
        T("网络体验问题", "Network issues"),
        issues(g.v).length,
        pct(issues(g.v).length, g.v.length) +
          "% " +
          T("已分析酒店", "of analyzed"),
      ],
      [T("高价值机会", "High-value"), g.count, "P1 · " + p1(g.v).length],
      [
        T("潜在更新酒店", "Refresh candidates"),
        g.v.filter((h) => h.refresh).length,
      ],
      [T("高价值样本估算", "Sample potential"), money(g.amount)],
    ]) +
    `<div class="grid2">${panel(T("集团组织关系", "Group structure"), `<div class="tree">${B(L(groups[gid]), "brandFilter=-1;render()", brandFilter === -1 ? "primary" : "")}<div>${brandsIn.map((i) => B(brand(g.rows.find((o) => o.b === i)) + " · " + g.rows.filter((o) => o.b === i).length, "brandFilter=" + i + ";render()", i === brandFilter ? "selected" : "")).join("")}</div></div>` + `<p class="note">${T("选择品牌或城市，查看下方门店列表。", "Select a brand or city to filter the site list.")}</p>`)}
 ${panel(T("各城市高价值机会", "High-value leads by city"), `<div class="cityList">${citiesIn.map((c) => B(`<span>${L(cities[c.i])}</span>${bar(pct(c.count, citiesIn[0].count))}<b>${c.count}</b>`, "cityFilter=" + c.i + ";render()", "citybar " + (cityFilter === c.i ? "selected" : ""))).join("")}</div>`, go(T("全部城市", "All cities"), "cityFilter=-1;render()"))}</div>` +
    panel(
      T("门店机会与网络排名", "Hotel pipeline and network ranking"),
      `<div class="toolbar tabs">${tag(T("高价值 ", "High-value ") + top.length)}${tag(T("基准估算 ", "Base ") + money(potential(top)) + " · " + ap + " AP", "blue")}${tag(T("体验分越高越好", "Higher experience is better"), "neutral")}${B(T("清除下钻", "Clear drill-down"), "brandFilter=cityFilter=-1;render()", "link")}</div>` +
        table(
          [
            T("酒店", "Hotel"),
            T("城市", "City"),
            T("网络体验分 / 排名", "Experience / Rank"),
            T("机会分", "Score"),
            T("可信度", "Confidence"),
            T("优先级", "Priority"),
            T("潜在金额", "Potential"),
          ],
          sub.map((h) => [
            go(nameOf(h), `selectHotel('${h.id}')`),
            cityName(h),
            h.n
              ? 100 -
                h.dims[0] +
                " / #" +
                ([...v]
                  .sort((a, b) => a.dims[0] - b.dims[0])
                  .findIndex((o) => o.id === h.id) +
                  1)
              : "—",
            h.valid ? h.score : "—",
            h.confidence + "%",
            prio(h),
            h.valid ? money(h.amount) : "—",
          ]),
        ),
      B(I("Download", 16) + " CSV", "exportCSV(groupRows())"),
    ) +
    `<div class="spaced">${panel(T("集团客户拓展策略 · 模拟 AI", "Account strategy · Simulated AI"), `<p>${groupPlan(g)}</p><div class="callout">${T("金额只覆盖已分析的高价值样本。若其余门店的需求比例和规模相同，集团外推情景约为 ", "Only high-value samples are counted. Assuming the same rate and size across remaining sites, the extrapolated group scenario is ")}${g.v.length ? money((g.amount * total) / g.v.length) : "—"}。${T("样本可能偏倚，未确认采购意向。", "Selection bias is possible. Demand is unconfirmed.")}</div>`)}</div>`
  );
}
function groupRows() {
  return rank(
    scope().filter(
      (h) =>
        h.g === gid &&
        (brandFilter < 0 || h.b === brandFilter) &&
        (cityFilter < 0 || h.city === cityFilter),
    ),
  );
}
function showLeads(i) {
  prior = i;
  sort = "rank";
  q = "";
  matrix = false;
  navTo(5);
}
function openProblems() {
  showLeads(6);
}
function leads() {
  let a = rank(valid(scope())).filter(
    (h) =>
      (prior < 0 ||
        (prior === 5 && h.high) ||
        (prior === 6 && h.problem) ||
        prior === h.priority) &&
      [
        nameOf(h),
        grp(h),
        h.id,
        cityName(h),
        L(countries[h.c]),
        diagnose(h),
        "OP-" + h.id,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  if (sort !== "rank") a.sort((a, b) => b[sort] - a[sort]);
  return a;
}
function matrixChart(a) {
  let xx = model.valuable,
    yy = model.credible;
  return `<div class="matrix"><div class="quad" style="width:${100 - xx}%;height:${100 - yy}%">P1</div><div class="quad q2" style="width:${100 - xx}%;height:${yy}%">P2</div><div class="quad q3" style="right:${100 - xx}%;width:${xx - 45}%">P3</div><div class="quad q4">P4</div><span class="yaxis">${T("可信度", "Confidence")} ↑ 100%</span><span class="xaxis">0　${T("机会价值", "Opportunity")} → 100</span>${a.map((h) => `<button class="point" title="${nameOf(h)} · ${h.score} / ${h.confidence}%" style="left:${h.score}%;bottom:${h.confidence}%;background:${palette[h.priority - 1]}" onclick="selectHotel('${h.id}')"></button>`).join("")}</div>`;
}
function leadHead() {
  return [
    T("机会 ID", "Opportunity ID"),
    T("酒店", "Hotel"),
    T("所属集团", "Group"),
    T("国家 / 城市", "Country / City"),
    T("网络问题", "Issues"),
    T("投诉分", "Pain"),
    T("更新分", "Refresh"),
    T("机会分", "Score"),
    T("可信度", "Confidence"),
    T("金额估算", "Estimate"),
    T("优先级", "Priority"),
    T("下一步", "Next step"),
  ];
}
function leadRow(h) {
  return [
    "OP-" + h.id,
    nameOf(h),
    grp(h),
    L(countries[h.c]) + " / " + cityName(h),
    diagnose(h),
    fmt(h.dims[1]),
    fmt(h.dims[2]),
    h.valid ? h.score : "—",
    h.confidence + "%",
    h.valid ? h.amount : "—",
    h.priority ? "P" + h.priority : "—",
    advice(h),
  ];
}
function result() {
  let a = leads();
  return (
    `<div class="toolbar tabs"><strong>${a.length} ${T("个机会", "opportunities")}</strong>${tag(T("高价值估算 ", "High-value ") + money(potential(a)), "blue")}<span class="push"></span>${B(T("评分模型", "Model"), "settings()", "link")}</div>` +
    (a.length
      ? matrix
        ? matrixChart(a)
        : table(
            [
              T("酒店 / 机会 ID", "Hotel / ID"),
              T("优先级", "Priority"),
              T("机会分", "Score"),
              T("可信度", "Confidence"),
              T("金额估算", "Estimate"),
              T("网络问题", "Issues"),
              T("下一步", "Next step"),
              T("所属集团", "Group"),
              T("国家 / 城市", "Country / city"),
              T("投诉分", "Pain"),
              T("更新分", "Refresh"),
            ],
            a.map((h) => [
              go(nameOf(h), `selectHotel('${h.id}')`) +
                "<small>OP-" +
                h.id +
                "</small>",
              prio(h),
              "<b>" + h.score.toFixed(1) + "</b>",
              h.confidence + "%",
              money(h.amount),
              diagnose(h),
              advice(h),
              grp(h),
              L(countries[h.c]) + " · " + cityName(h),
              fmt(h.dims[1]),
              fmt(h.dims[2]),
            ]),
            "tall",
          )
      : empty())
  );
}
function center() {
  return `<section class="panel"><div class="toolbar tabs"><input type="search" placeholder="${T("搜索酒店、集团或机会 ID", "Hotel, group or ID")}" value="${esc(q)}" oninput="q=this.value;$('#results').innerHTML=result()">${Opt(
    [
      [-1, T("全部优先级", "All priorities")],
      [5, "P1 + P2"],
      [1, "P1"],
      [2, "P2"],
      [3, "P3"],
      [4, "P4"],
      [6, T("网络异常", "Wi-Fi issues")],
    ],
    prior,
    "prior=+this.value;render()",
  )}${Opt(
    [
      ["rank", T("按优先级", "By priority")],
      ["score", T("机会分 ↓", "Score ↓")],
      ["confidence", T("可信度 ↓", "Confidence ↓")],
      ["amount", T("金额 ↓", "Amount ↓")],
    ],
    sort,
    "sort=this.value;render()",
  )}${B(I(matrix ? "ClipboardList" : "ChartScatter", 16) + (matrix ? T("列表", "List") : T("价值矩阵", "Matrix")), "matrix=!matrix;render()", "selected")}<span class="push"></span>${B(I("Download", 15) + "CSV", "exportCSV(leads())")}${B(I("FileText", 15) + T("导出报告", "Report"), "report(leads())", "primary")}</div><div id="results">${result()}</div></section>`;
}
const questions = [
  ["哪些酒店集团最值得优先拓展？", "Which hotel groups should we prioritize?"],
  [
    "哪些酒店存在持续性 Wi-Fi 问题？",
    "Which hotels show persistent Wi-Fi issues?",
  ],
  ["哪些酒店可能需要更新 AP？", "Which hotels need an AP refresh?"],
  [
    "哪些酒店的测速与客户投诉高度一致？",
    "Where do tests and complaints agree?",
  ],
  ["该集团有统一升级的机会吗？", "Is there a group upgrade opportunity?"],
  ["为什么该酒店获得这个机会评分？", "Why this opportunity score?"],
  [
    "如何向该集团推介 Wi-Fi Campus？",
    "How do we pitch Wi-Fi Campus to the group?",
  ],
];
function reply({ txt, id, kind }) {
  let a = scope(),
    h = a.find((o) => o.id === id) || current(),
    gs = aggregate(a),
    g = gs.find((o) => o.i === h.g),
    list = rank(valid(a)),
    res = "",
    links = [];
  if (kind === 0) {
    res = T(
      "按高价值样本数量排序，建议优先核查以下集团。",
      "Prioritize by high-value sample count.",
    );
    links = gs
      .filter((g) => g.count)
      .slice(0, 3)
      .map((g) =>
        go(
          L(groups[g.i]) +
            " · " +
            g.count +
            "/" +
            g.v.length +
            " · " +
            money(g.amount),
          "selectGroup(" + g.i + ")",
        ),
      );
  } else if (kind === 4 || kind === 6) {
    res = g
      ? groupPlan(g)
      : T(
          "该酒店独立运营，请核实业主的采购流程。",
          "Independent hotel. Verify the owner’s buying process.",
        );
    if (g)
      links.push(
        go(
          L(groups[g.i]) + " · " + g.v.length + " " + T("家已分析", "analyzed"),
          "selectGroup(" + g.i + ")",
        ),
      );
    if (kind === 6)
      res += T(
        " 提案先讲住客体验，展示同店测速和负评，再由采购团队确认预算与验收指标。",
        " Lead with guest experience. Show tests and reviews, then verify budget and acceptance metrics with procurement.",
      );
  } else if (kind === 5) {
    res =
      nameOf(h) +
      " · " +
      T("机会分 ", "Opportunity ") +
      (h.valid ? h.score : "—") +
      " / " +
      T("可信度 ", "Confidence ") +
      h.confidence +
      "%。" +
      dimensions()
        .map(
          (t, i) => t + " " + fmt(h.dims[i]) + " × " + model.weights[i] + "%",
        )
        .join("，") +
      "。" +
      strategy(h);
    links = [go(h.id + " · " + nameOf(h), `selectHotel('${h.id}')`)];
  } else if (kind >= 1 && kind <= 3) {
    let matched = list.filter((o) =>
      kind === 1
        ? o.problem && o.bad >= 2 && o.dims[4] >= 60
        : kind === 2
          ? o.refresh
          : o.problem && o.dims[1] >= 50 && o.confidenceParts[4] >= 75,
    );
    res =
      matched.length +
      " " +
      [
        null,
        T(
          "家酒店至少两周异常，且异常周占比 ≥ 60%。",
          "hotels have issues in ≥2 weeks and ≥60% of measured weeks.",
        ),
        T(
          "家酒店台账更新分 ≥ 60，需现场验证实际设备。",
          "hotels score ≥60 for refresh. Verify on site.",
        ),
        T(
          "家酒店测速异常、负评率 ≥ 50%，且两项严重度相差不超过 25 分。",
          "hotels have poor tests, ≥50% negative Wi-Fi feedback and a severity gap ≤25.",
        ),
      ][kind];
    links = matched
      .slice(0, 5)
      .map((o) =>
        go(
          nameOf(o) +
            " · " +
            [
              null,
              o.bad + "/" + o.weeks + T(" 周", " weeks"),
              "AP " + o.dims[2],
              o.down + " Mbps / " + o.dims[1] + "%",
            ][kind],
          `selectHotel('${o.id}')`,
        ),
      );
  } else
    return T(
      "本地规则只支持下方七类分析。请选择一个问题，或输入酒店 ID 与评分、持续问题或设备更新等关键词。",
      "This local demo supports the seven suggested analyses. Select one or ask about scores, persistent issues or AP refresh.",
    );
  return (
    res +
    `<div class="evidenceLinks">${links.join("") || T("无足够匹配证据", "Insufficient matching evidence")}</div>`
  );
}
function ask(text, kind = -1) {
  let txt = text.trim();
  if (!txt) return;
  let o =
    scope().find(
      (h) =>
        txt.toLowerCase().includes(nameOf(h).toLowerCase()) ||
        txt.toUpperCase().includes(h.id),
    ) ||
    scope().find((h) => txt.toLowerCase().includes(grp(h).toLowerCase())) ||
    current();
  if (kind < 0)
    kind = [
      /优先|值得|排名|prioriti|rank/i,
      /持续|长期|persist/i,
      /设备|换代|更新|\bAP\b|refresh/i,
      /一致|投诉|负评|agree|complaint/i,
      /集团.*升级|group.*upgrade/i,
      /为什么|评分|高价值|分数|why|score/i,
      /推介|方案|行动|拜访|建议|pitch|strategy/i,
    ].findIndex((r) => r.test(txt));
  historyAI.push({ txt, id: o.id, kind });
  render();
}
function openAI() {
  historyAI = [];
  page = 6;
  step = -1;
  window.scrollTo(0, 0);
  ask(L(questions[0]), 0);
}
function assistant(a, h) {
  return `<div class="chat"><section class="panel bot"><div class="ph"><h3>${I("Sparkles")} NexaIQ</h3>${tag(T("本地规则 · 模拟 AI", "Local rules · Simulated AI"))}${ib("Trash2", "historyAI=[];render()", T("清空", "Clear"))}</div><div id="conversation"><div class="answer">${T("我可以根据当前筛选范围分析酒店机会，点击回答下方的证据可查看来源。", "Ask about hotels in the current selection. Open the evidence links to verify answers.")}</div>${historyAI.map((e) => `<div class="question">${esc(e.txt)}</div><div class="answer">${reply(e)}</div>`).join("")}</div><form onsubmit="event.preventDefault();ask(this.elements.prompt.value)"><input name="prompt" autocomplete="off" required placeholder="${T("输入问题，或选择推荐问题…", "Ask or choose a suggested question…")}"><button class="primary" aria-label="Send">${I("Send")}</button></form></section>
 ${panel(T("推荐问题", "Suggested questions"), hotelPicker(a, h) + `<p class="spaced muted">${grp(h)} · ${h.id}</p><div class="stack">${questions.map((t, i) => B(L(t), "ask(L(questions[" + i + "])," + i + ")")).join("")}</div>`)}</div>`;
}
function valuePage(a) {
  let labels = en
    ? [
        "Discovery",
        "Reach",
        "Verification",
        "Accounts",
        "Priority",
        "Opportunity",
        "Decisions",
      ]
    : [
        "需求发现",
        "市场覆盖",
        "机会验证",
        "客户识别",
        "营销优先级",
        "商业机会",
        "营销决策",
      ];
  let old = en
    ? [
        "Inbound requests",
        "Field experience",
        "Manual visits",
        "Personal network",
        "Judgment",
        "Individual projects",
        "Experience",
      ]
    : [
        "等待客户提出需求",
        "依赖人员经验",
        "人工拜访调研",
        "依赖已有关系",
        "主观判断",
        "单客户、单项目",
        "依赖历史经验",
      ];
  let next = en
    ? [
        "Detect weak signals",
        "Analyze matched entities",
        "Cross-check independent records",
        "Connect sites with owners",
        "Separate value from confidence",
        "Aggregate by group and region",
        "Quantitative rules and cited evidence",
      ]
    : [
        "主动识别体验异常与设备更新线索",
        "在有效数据范围内批量分析",
        "交叉验证测速、舆情和台账",
        "关联品牌、运营方和集团总部",
        "机会价值与证据可信度分开评估",
        "按集团、区域聚合",
        "量化规则与可追溯的分析建议",
      ];
  return (
    stats([
      [T("数据 · 有效测速", "Data · tests"), num(sum(a, (h) => h.n))],
      [T("洞察 · 问题酒店", "Insights · issues"), issues(a).length],
      [T("机会 · 高价值", "Leads · high value"), high(a).length],
      [T("行动 · 优先跟进", "Action · P1"), p1(a).length],
    ]) +
    panel(
      T("从经验驱动到数据驱动", "From experience to evidence"),
      table(
        [
          T("环节", "Stage"),
          T("传统营销", "Traditional"),
          T("数据驱动营销", "Data-driven"),
        ],
        labels.map((t, i) => [t, old[i], next[i]]),
      ),
      go(T("查看销售机会", "Review leads"), "showLeads(5)"),
    ) +
    `<div class="spaced">${panel(
      T("行业扩展路径", "Industry extensions"),
      `<div class="grid3">${[
        [
          "Hotel",
          "酒店",
          "Hotels",
          "住客负评与测速异常 → Wi-Fi Campus",
          "Reviews and tests → Wi-Fi Campus",
        ],
        [
          "Store",
          "商场",
          "Retail",
          "客流与商户接入 → 高密无线网络",
          "Footfall → High-density WLAN",
        ],
        [
          "Trophy",
          "体育场馆",
          "Stadiums",
          "活动高峰拥塞 → 高容量无线网络",
          "Event congestion → Capacity upgrade",
        ],
        [
          "School",
          "学校",
          "Schools",
          "课堂终端密度 → 智慧校园网络",
          "Devices per class → Smart campus",
        ],
        [
          "Building",
          "企业园区",
          "Enterprise",
          "办公体验与设备年限 → 园区升级",
          "Asset age → Campus upgrade",
        ],
        [
          "Factory",
          "工厂",
          "Factories",
          "生产链路稳定性 → 工业专网",
          "Link stability → Private network",
        ],
      ]
        .map(
          ([i, z, e, zz, ee]) =>
            `<div class="callout"><h3>${I(i)} ${T(z, e)}</h3>${T(zz, ee)}</div>`,
        )
        .join(
          "",
        )}</div><p>${T("数据接入 → 数据治理 → 业务实体 → 分析推理 → 机会识别 → 营销应用。扩展时需重新验证数据授权、实体关联、需求规则和评分权重。", "Sources → Governance → Entities → Analytics → Opportunities → Marketing. Revalidate licenses, joins, rules and weights for each industry.")}</p>`,
    )}</div>`
  );
}
