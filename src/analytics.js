const fmt = (v, s = "") => (v == null ? "—" : v + s);
const thresholds = () => [
  T("低速阈值 (Mbps)", "Slow threshold (Mbps)"),
  T("下行基准 (Mbps)", "Benchmark (Mbps)"),
  T("时延阈值 (ms)", "Latency (ms)"),
  T("匹配门槛 (%)", "Spatial cutoff (%)"),
  T("高价值门槛", "High-value cutoff"),
  T("高可信门槛 (%)", "Confidence cutoff (%)"),
];
const dimensions = () => [
  T("网络问题", "Network severity"),
  T("客户投诉", "Pain points"),
  T("设备更新", "AP refresh"),
  T("商业价值", "Business value"),
  T("问题持续性", "Persistence"),
];
const confNames = () => [
  T("完整性", "Coverage"),
  T("时效性", "Recency"),
  T("样本量", "Sample size"),
  T("空间匹配", "Location"),
  T("证据一致性", "Agreement"),
  T("来源可靠性", "Reliability"),
];
const sources = () => [
  "Ookla Speedtest",
  "Google Maps POI",
  "Hospitality Net",
  "Agoda / Booking.com",
  T("AP 资产台账", "AP inventory"),
];
function diagnose(h) {
  if (!h.n)
    return T(
      "无有效测速，需补充采样",
      "No matched tests. Collect more samples.",
    );
  let out = [];
  if (h.low >= 30 || h.down < model.benchmark * 0.5)
    out.push(T("下行速率偏低", "Low throughput"));
  if (h.ms > model.lat) out.push(T("时延偏高", "High latency"));
  if (h.drop >= 45 && h.ts.filter((t) => t.peak).length >= 5)
    out.push(T("高峰期降速", "Peak slowdown"));
  return out.join(" · ") || T("暂无明显异常", "No major issues");
}
function advice(h) {
  return [
    T("补充现场测速", "Collect on-site tests"),
    T("预约 IT 需求访谈", "Meet with IT"),
    T("核实现场证据", "Verify evidence"),
    T("持续培育", "Nurture"),
    T("定期观察", "Monitor"),
  ][h.priority];
}
function hotelPicker(a, h) {
  return Opt(
    rank(a).map((o) => [o.id, nameOf(o)]),
    h.id,
    "hId=this.value;flow=0;render()",
    "picker",
    T("选择酒店", "Select hotel"),
  );
}
function miniHotel(h) {
  return [
    [T("机会评分", "Opportunity"), h.valid ? h.score.toFixed(1) : "—"],
    [T("证据可信度", "Confidence"), h.confidence + "%"],
    [T("下行中位数", "Median down"), h.n ? h.down + " Mbps" : "—"],
    [T("Wi-Fi 负评率", "Negative Wi-Fi"), fmt(h.dims[1], "%")],
    [T("设备更新分", "Refresh score"), fmt(h.dims[2])],
    [T("基准估算", "Base estimate"), money(h.amount)],
  ]
    .map(([t, v]) => `<div class="metric">${t}<b>${v}</b></div>`)
    .join("");
}
function table(head, rows, cls = "") {
  return `<div class="tablebox ${cls}"><table><thead><tr>${head.map((v) => "<th>" + v + "</th>").join("")}</tr></thead><tbody>${rows.map((row) => "<tr>" + row.map((v) => "<td>" + v + "</td>").join("") + "</tr>").join("")}</tbody></table>${rows.length ? "" : empty()}</div>`;
}
function dataTable(h, i, limit = Infinity) {
  const d = h.id;
  switch (i) {
    case 0:
      return table(
        [
          "Test ID",
          T("日期 / 本地时", "Date / Local"),
          T("接入", "Link"),
          "AP ID",
          T("距离 / 精度", "Distance / accuracy"),
          T("匹配", "Match"),
          T("下行 / 上行 Mbps", "Down / Up Mbps"),
          T("时延 / 抖动 ms", "Latency / jitter ms"),
          T("丢包", "Loss"),
          T("处理结果", "Result"),
        ],
        h.raw
          .slice(0, limit)
          .map((t, j) => [
            t.id,
            day(t.d) + " " + pad(t.hr) + ":00",
            "Wi-Fi",
            t.ap,
            t.distance + " / ±" + t.accuracy + " m",
            t.match + "%",
            t.down + " / " + t.up,
            t.ms + " / " + t.jitter,
            t.loss + "%",
            h.raw[j - 1]?.id === t.id
              ? tag(T("重复", "Duplicate"), "neutral")
              : t.match < model.match
                ? tag(T("低匹配", "Low match"), "orange")
                : tag(T("采纳", "Included")),
          ]),
      );
    case 1:
      return table(
        [
          "POI ID",
          "Hotel ID",
          T("名称", "Name"),
          T("国家 / 城市", "Country / City"),
          T("地址（模拟）", "Fictional address"),
          T("经纬度（约）", "Approx. lon / lat"),
          T("围栏", "Geofence"),
          T("类型", "Type"),
        ],
        [
          [
            h.poi,
            d,
            nameOf(h),
            L(countries[h.c]) + " / " + cityName(h),
            cityName(h) + " · " + T("示例路", "Demo Rd ") + h.code,
            h.lng.toFixed(2) + ", " + h.lat.toFixed(2),
            "55 m",
            L(types[h.type]) + " · " + h.stars + "★",
          ],
        ],
      );
    case 2:
      return table(
        [
          "Hotel ID",
          T("集团", "Group"),
          T("品牌", "Brand"),
          T("运营主体", "Operator"),
          T("总部", "HQ"),
          T("集团门店", "Group sites"),
          T("业主", "Owner"),
          T("开业", "Opening"),
          T("客房", "Rooms"),
        ],
        [
          [
            d,
            grp(h),
            brand(h),
            brand(h) + T("管理公司", " Management"),
            L(cities[h.g === 8 ? h.city : groups[h.g][2]]),
            h.g === 8 ? 1 : DB.filter((o) => o.g === h.g).length,
            T("待确认", "Unknown"),
            h.year,
            h.rooms,
          ],
        ],
      );
    case 3:
      return table(
        [
          "ID",
          T("平台 / 门店 ID", "Site / Hotel ID"),
          T("平台名称", "Listing name"),
          T("日期", "Date"),
          T("评分", "Rating"),
          T("评论原文", "Review"),
          T("情感 / 问题", "Sentiment / topic"),
        ],
        h.rawR
          .slice(0, limit)
          .map((r, j) => [
            r.id,
            r.site + " · " + r.site[0] + d,
            r.alias,
            day(r.d),
            r.rate + "/10",
            phrases[r.phrase][0],
            h.rawR[j - 1]?.id === r.id
              ? T("重复", "Duplicate")
              : r.tone === null
                ? "—"
                : r.tone < 0
                  ? tag(L(issueNames[r.issue]), "orange")
                  : r.tone
                    ? T("正面", "Positive")
                    : T("中性", "Neutral"),
          ]),
      );
    case 4:
      return table(
        [
          "AP ID",
          T("厂商", "Vendor"),
          T("型号", "Model"),
          "Wi-Fi",
          T("部署年", "Install"),
          "EOS",
          "EOL",
          T("依据 / 可信度", "Source / confidence"),
          T("测速", "Tests"),
          T("下行 P50", "Down P50"),
        ],
        h.aps.slice(0, limit).map((a) => {
          let values = h.ts.filter((t) => t.ap === a.id).map((t) => t.down);
          return [
            a.id,
            a.vendor,
            a.model || T("未知", "Unknown"),
            fmt(a.gen),
            fmt(a.year),
            fmt(a.eos),
            fmt(a.eol),
            a.model
              ? T("资产台账 · 高", "Inventory · High")
              : T("仅 OUI · 低", "OUI only · Low"),
            values.length,
            values.length ? quant(values, 0.5) + " Mbps" : "—",
          ];
        }),
      );
  }
}
function evidence(i = 0, id = hId) {
  const h = all.find((o) => o.id === id);
  modal(
    nameOf(h) + " · " + h.id,
    `<div class="toolbar tabs">${sources()
      .map((t, j) => B(t, `evidence(${j},'${id}')`, j === i ? "selected" : ""))
      .join(
        "",
      )}</div>${dataTable(h, i)}<p class="note spaced">${T("模拟原始记录 · 已隐去 AP 地址及精细位置。重复或低匹配记录不计入分析。", "Synthetic records · AP addresses and precise positions withheld. Duplicates and low matches are excluded.")}</p>`,
    true,
  );
}
function pipeline(h) {
  let clean = uniq(h.raw).length,
    stages = [
      T("数据接入", "Ingest"),
      T("清洗去重", "Clean"),
      T("实体对齐", "Resolve"),
      T("空间匹配", "Match"),
      T("数据融合", "Fuse"),
      T("机会识别", "Score"),
    ];
  let desc = [
    T(
      `接入 ${h.raw.length} 条测速、${h.rawR.length} 条评论及 ${h.aps.length} 条设备记录。`,
      `Ingest ${h.raw.length} tests, ${h.rawR.length} reviews and ${h.aps.length} APs.`,
    ),
    T(
      `按记录 ID 去重，剔除 ${h.raw.length - clean} 条重复测速及 ${h.rawR.length - h.rs.length} 条重复评论。时间统一为当地日期。`,
      `Remove ${h.raw.length - clean} repeated tests and ${h.rawR.length - h.rs.length} reviews by ID. Normalize local dates.`,
    ),
    T(
      `用城市和标准化门店名称对齐平台别名，${h.poi} → ${h.id} → ${brand(h)} → ${grp(h)}。`,
      `Resolve aliases by city and normalized name. ${h.poi} → ${h.id} → ${brand(h)} → ${grp(h)}.`,
    ),
    T(
      `综合 55 m 围栏、定位误差、AP 聚类、重复定位和相邻 POI 干扰。匹配分 ≥ ${model.match}%，保留 ${h.n} 条，排除 ${clean - h.n} 条。`,
      `55 m fence, accuracy, AP clustering, repeated locations and POI conflicts. ${h.n} pass the ${model.match}% cutoff, ${clean - h.n} excluded.`,
    ),
    T(
      `按 ${h.id} 关联 ${h.wifi.length} 条 Wi-Fi 评论，${h.known.length} 台 AP 有资产台账。无型号的设备不判定为老旧。`,
      `Join ${h.wifi.length} Wi-Fi reviews and ${h.known.length} documented APs on ${h.id}. Unknown APs remain unclassified.`,
    ),
    T(
      `机会评分 ${h.valid ? h.score : "—"}，证据可信度 ${h.confidence}%。建议${advice(h)}。`,
      `Opportunity ${h.valid ? h.score : "—"} · Confidence ${h.confidence}%. ${advice(h)}.`,
    ),
  ];
  return `<div class="flow">${stages.map((t, i) => B(I(["Database", "Filter", "Link2", "MapPin", "Boxes", "Target"][i], 21) + t, `flow=${i};render()`, i === flow ? "selected" : i < flow ? "done" : "")).join(I("ChevronRight", 16))}</div><div class="callout"><b>0${flow + 1} / 06</b>　${desc[flow]}</div>`;
}
function playFlow() {
  clearInterval(flowTimer);
  flow = 0;
  $("#pipeline").innerHTML = pipeline(current());
  flowTimer = setInterval(() => {
    flow++;
    $("#pipeline").innerHTML = pipeline(current());
    if (flow === 5) clearInterval(flowTimer);
  }, 1550);
}
function fusion(a, h) {
  let clean = sum(a, (h) => uniq(h.raw).length);
  return (
    `<div class="toolbar spaced">${hotelPicker(a, h)}${tag(h.id, "neutral")}<div class="push"></div>${go(T("查看酒店画像", "Hotel profile"), "navTo(3)")}</div>` +
    stats([
      [T("原始测速", "Raw tests"), num(sum(a, (h) => h.raw.length))],
      [
        T("有效测速", "Matched tests"),
        num(sum(a, (h) => h.n)),
        T("去重后匹配率 ", "Match rate ") +
          pct(
            sum(a, (h) => h.n),
            clean,
          ) +
          "%",
      ],
      [T("去重评论", "Unique reviews"), num(sum(a, (h) => h.rs.length))],
      [
        T("设备型号已知", "Identified APs"),
        pct(
          sum(a, (h) => h.known.length),
          sum(a, (h) => h.aps.length),
        ) + "%",
      ],
      [T("酒店覆盖率", "Hotel coverage"), pct(valid(a).length, a.length) + "%"],
    ]) +
    panel(
      T("数据关联流程", "Fusion pipeline"),
      `<div id="pipeline">${pipeline(h)}</div>`,
      B(
        I("Play", 15) + T("播放融合过程", "Play sequence"),
        "playFlow()",
        "primary",
      ),
    ) +
    `<div class="gridWide spaced">${panel(T("多源数据流向", "Record flow"), sankey(h))}${panel(T("统一酒店实体", "Unified hotel entity"), `<h3>${nameOf(h)}</h3><p>${h.poi} → ${h.id} · ${L(countries[h.c])} / ${cityName(h)}</p><hr><p>${grp(h)} → ${brand(h)} → ${h.id}<br>${h.id} → Wi-Fi → ${h.aps.length} AP → ${h.n} Speedtests<br>${h.id} → ${h.rs.length} Reviews → ${h.neg.length} ${T("条 Wi-Fi 负评", "negative Wi-Fi reviews")}</p>`)}</div>` +
    panel(
      T("原始数据样例", "Source samples"),
      `<div class="toolbar tabs">${sources()
        .map((s, i) =>
          B(s, `source=${i};render()`, source === i ? "selected" : ""),
        )
        .join("")}</div>${dataTable(h, source, 5)}`,
      go(T("查看全部记录", "All records"), `evidence(${source})`),
    )
  );
}
function sankey(h) {
  let rows = [
      [T("测速", "Tests"), h.n, "#568dee"],
      [T("评论", "Reviews"), h.rs.length, "#02b39a"],
      ["AP", h.aps.length, "#977be1"],
    ],
    total = sum(rows, (r) => r[1]),
    start = 36;
  return `<svg viewBox="0 0 520 175" width="100%" style="max-height:196px">${rows
    .map(([t, n, c], j) => {
      let size = (n * 88) / total,
        y = j * 51 + 44,
        sy = start + size / 2;
      start += size;
      return `<text x="5" y="${y + 4}">${t} · ${n}</text><path d="M100 ${y}C205 ${y} 189 ${sy} 308 ${sy}" stroke="${c}" stroke-width="${size}" opacity=".32" fill="none"/><rect x="95" y="${y - size / 2}" width="8" height="${size}" fill="${c}"/>`;
    })
    .join(
      "",
    )}<rect x="308" y="36" width="8" height="88" rx="2" fill="#0c9c8d"/><text x="340" y="80" font-weight="bold">${h.id}</text><text x="340" y="104">${total} ${T("条有效记录", "valid records")}</text></svg>`;
}
function radar(h) {
  let point = (i, r) => [
    150 + Math.sin(i * 1.256637) * r,
    116 - Math.cos(i * 1.256637) * r,
  ];
  let poly = (r) => seq(5, (i) => point(i, r)).join(" ");
  return `<svg width="100%" viewBox="0 0 300 222" style="max-height:235px">${[20, 40, 60, 80].map((r) => `<polygon points="${poly(r)}" stroke="#dfe8ee" fill="none"/>`).join("")}<polygon points="${h.dims.map((v, i) => point(i, v * 0.8)).join(" ")}" fill="#0ab19a29" stroke="#07a995" stroke-width="2"/>${dimensions()
    .map((t, i) => {
      let [x, y] = point(i, 107);
      return `<text x="${x}" y="${y + 5}" font-size="11" text-anchor="middle">${t}</text>`;
    })
    .join("")}</svg>`;
}
function trend(h) {
  let intervals = Math.min(10, Math.floor(F.days / 3)),
    pts = seq(intervals, (j) => {
      let f = (r) =>
          Math.floor((r.d * intervals) / F.days) === intervals - j - 1,
        ts = h.ts.filter(f),
        rs = h.wifi.filter(f);
      return [
        day(Math.floor(((intervals - j - 1) * F.days) / intervals)).slice(5),
        ts.length
          ? quant(
              ts.map((t) => t.down),
              0.5,
            )
          : null,
        rs.length ? pct(rs.filter((r) => r.tone < 0).length, rs.length) : null,
      ];
    });
  let max = Math.max(
      10,
      Math.ceil(Math.max(...pts.map((p) => p[1])) / 10) * 10,
    ),
    x = (i) => 52 + (i * 503) / (intervals - 1);
  return `<div class="row note"><i class="dot" style="background:var(--teal)"></i>${T("下行中位数 Mbps", "Median down Mbps")}<i class="dot" style="background:#f6ad63"></i>${T("Wi-Fi 负评率 %", "Negative Wi-Fi %")}</div><svg viewBox="0 0 610 205" width="100%">${seq(5, (i) => `<path d="M40 ${20 + i * 38}H568" stroke="#e4eaf1" stroke-dasharray="4 3"/><text x="3" y="${24 + i * 38}">${round((max * (4 - i)) / 4)}</text><text x="579" y="${24 + i * 38}">${100 - i * 25}</text>`).join("")}${pts.map(([date, v, n], i) => `<text x="${x(i)}" y="196" text-anchor="middle">${date}</text>${n === null ? "" : `<rect x="${x(i) - 11}" y="${172 - n * 1.52}" width="22" height="${n * 1.52}" fill="#ffcf98" rx="4"><title>${date} · ${n}%</title></rect>`}`).join("")}<path d="${pts.map((p, i) => (p[1] == null ? "" : `${i && pts[i - 1][1] != null ? "L" : "M"}${x(i)} ${172 - (p[1] / max) * 152}`)).join(" ")}" stroke="#00a38f" stroke-width="3" fill="none"/>${pts.map(([date, v], i) => (v === null ? "" : `<circle cx="${x(i)}" cy="${172 - (v / max) * 152}" r="4.5" fill="#04a18f" stroke="#fff"><title>${date} · ${v} Mbps</title></circle>`)).join("")}</svg>`;
}
function bars(labels, values) {
  return labels
    .map(
      (t, i) =>
        `<div class="scorebar"><span>${t}</span>${bar(values[i] || 0)}<b>${fmt(values[i])}</b></div>`,
    )
    .join("");
}
function strategy(h) {
  const topic = h.neg.filter((r) => r.issue === 3 || r.issue === 2).length,
    ap = h.refresh,
    check = h.confidence < model.credible;
  return T(
    `${diagnose(h)}，${h.neg.length}/${h.wifi.length} 条 Wi-Fi 评论为负面。${topic ? "优先核实客房办公及视频会议体验。" : ""}建议${advice(h)}，先与${h.g === 8 ? "业主和门店经理" : "酒店 IT 经理和运营方"}核对晚间并发量、出口带宽与漫游日志。${check ? "当前证据不足，补测后再评估方案。" : h.problem ? "选取客房和会议区试点 Wi-Fi Campus，比较试点前后的时延和投诉率。" : "建立周期性体验基线。"}${ap ? "核查停服设备清单及预算窗口，再讨论分批替换。" : "按台账确认设备年限。"}`,
    `${diagnose(h)}. ${h.neg.length}/${h.wifi.length} Wi-Fi reviews are negative. ${advice(h)}. Check peak demand, uplink capacity and roaming logs with hotel IT and operations. ${check ? "Gather more samples first." : h.problem ? "Pilot Wi-Fi Campus in rooms and meeting spaces. Compare latency and complaint rates." : "Track a baseline."} ${ap ? "Verify support dates and budget for a phased refresh." : "Verify asset age."}`,
  );
}
function hotel(a, h) {
  let peers = valid(all)
      .filter((o) => o.city === h.city && o.type === h.type)
      .sort((a, b) => a.dims[0] - b.dims[0]),
    negative = h.neg.slice().sort((a, b) => a.d - b.d),
    issueCounts = issueNames
      .map((n, i) => [L(n), negative.filter((r) => r.issue === i).length])
      .filter((t) => t[1])
      .sort((a, b) => b[1] - a[1]);
  return (
    `<div class="toolbar spaced">${hotelPicker(a, h)}${prio(h)}${h.g === 8 ? grp(h) : go(grp(h), "selectGroup(" + h.g + ")")}<div class="push"></div>${B(I("SlidersHorizontal", 16) + T("调整评分", "Scoring"), "settings()")}${B(I("Download", 16) + T("导出报告", "Export report"), "report([current()])", "primary")}</div><p class="spaced muted">${h.id}　·　${L(countries[h.c])} / ${cityName(h)}　·　${brand(h)}　·　${L(types[h.type])} ${h.stars}★　·　${h.rooms} ${T("间客房", "rooms")}　·　${h.year} ${T("年开业", "opened")}</p>` +
    stats([
      [
        T("机会评分", "Opportunity"),
        h.valid ? h.score + " / 100" : "—",
        advice(h),
      ],
      [
        T("证据可信度", "Confidence"),
        h.confidence + "%",
        h.confidence >= model.credible
          ? T("高可信", "High")
          : h.confidence >= 60
            ? T("中可信", "Medium")
            : T("需补证", "Insufficient"),
      ],
      [
        T("网络体验分", "Experience"),
        h.n ? 100 - h.dims[0] : "—",
        T("越高越好", "Higher is better"),
      ],
      [T("客户痛点分", "Pain points"), fmt(h.dims[1])],
      [T("设备更新分", "Refresh"), fmt(h.dims[2])],
      [
        T("潜在金额", "Potential"),
        money(h.amount),
        T("基准估算", "Base estimate"),
      ],
    ]) +
    `<div class="gridWide">${panel(T("网络体验与客户反馈", "Performance and sentiment"), trend(h) + `<p class="note">${diagnose(h)} · ${T("趋势相关不能证明根因，缺少样本的时段留空。", "Correlation does not prove a cause. Gaps mean no samples.")}</p>`, go(T("测速记录", "Tests"), "evidence(0)"))}
 ${panel(T("销售机会评分", "Opportunity score"), radar(h), go(T("查看权重", "Weights"), "settings()"))}</div>
 <div class="grid2">${panel(
   T("网络质量分析", "Network quality"),
   h.n
     ? table(
         [T("指标", "Metric"), T("结果", "Value")],
         [
           ["P50 ↓ / ↑", h.down + " / " + h.up + " Mbps"],
           [
             "P10 ↓ / ↑",
             quant(
               h.ts.map((t) => t.down),
               0.1,
             ) +
               " / " +
               quant(
                 h.ts.map((t) => t.up),
                 0.1,
               ) +
               " Mbps",
           ],
           [
             T("高峰 / 其他时段", "Peak / off-peak"),
             (h.peakVal || "—") + " / " + (h.offVal || "—") + " Mbps",
           ],
           [
             T("低速占比 / 平均时延", "Slow / latency"),
             h.low + "% / " + h.ms + " ms",
           ],
           [
             T("平均抖动 / 丢包", "Jitter / loss"),
             fix(mean(h.ts, (t) => t.jitter)) +
               " ms / " +
               fix(mean(h.ts, (t) => t.loss)) +
               "%",
           ],
           [
             T("同城同类体验排名", "City & type rank"),
             peers.findIndex((o) => o.id === h.id) + 1 + " / " + peers.length,
           ],
         ],
       )
     : diagnose(h),
   tag(h.n + " " + T("条测速", "tests")),
 )}
 ${panel(
   T("评论情感与问题分类", "Sentiment and issues"),
   `<div class="row">${[1, 0, -1].map((v, i) => tag([T("正面", "Positive"), T("中性", "Neutral"), T("负面", "Negative")][i] + " " + h.wifi.filter((r) => r.tone === v).length, ["", "neutral", "orange"][i])).join("")}</div><div class="toolbar spaced">${issueCounts.map(([s, n]) => tag(s + " " + n, "neutral")).join("")}</div>${
     negative
       .slice(0, 2)
       .map(
         (r) =>
           `<blockquote>“${phrases[r.phrase][en ? 0 : 1]}”<small>${r.site} · ${r.id} · ${day(r.d)}</small></blockquote>`,
       )
       .join("") || T("暂无 Wi-Fi 负评", "No negative Wi-Fi reviews")
   }`,
   go(T("评论原文", "Reviews"), "evidence(3)"),
 )}</div>
 <div class="grid2">${panel(T("设备生命周期", "AP lifecycle"), `<h3>${h.aps[0].vendor}</h3><p class="spaced">${T("台账已识别", "Documented")} ${h.known.length} / ${h.aps.length} AP · EOS ${h.old.length} · EOL ${h.known.filter((a) => a.eol <= 2026).length}</p><div class="row">${[5, 6, 7].map((i) => tag("Wi-Fi " + i + " × " + h.known.filter((a) => a.gen === i).length, "neutral")).join("")}</div><p class="note spaced">${T("未知型号不参与设备评分。OUI 仅辅助识别厂商，不能推断设备的部署年限。", "Unknown models are excluded. OUI indicates a vendor only, never installation age.")}</p>`, go(T("资产及 AP 表现", "AP records"), "evidence(4)"))}
 ${panel(T("可信度拆解", "Confidence factors"), bars(confNames(), h.confidenceParts), tag(h.confidence + "%"))}</div>
 ${panel(T("多源证据链", "Evidence chain"), `<div class="chain">${[h.n + " " + T("次测速", "tests"), h.match + "% " + T("匹配", "match"), h.neg.length + " " + T("条负评", "negatives"), h.known.length + " " + T("台已识别", "known APs"), h.rooms + " " + T("间客房", "rooms"), h.bad + "/" + h.weeks + " " + T("周异常", "bad weeks")].map((t, i) => B(I(["Wifi", "MapPin", "MessageSquare", "Router", "Hotel", "Clock3"][i]) + t, "evidence(" + [0, 1, 3, 4, 2, 0][i] + ")")).join("")}</div>`)}
 <div class="spaced">${panel(I("Sparkles") + " " + T("销售行动建议 · 模拟 AI", "Sales plan · Simulated AI"), "<p>" + strategy(h) + "</p>", go(T("市场测算", "Sizing"), "estimates([current()])"))}</div>`
  );
}
