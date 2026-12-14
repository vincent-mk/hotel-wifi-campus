let view = null,
  drag = null,
  observer = null;
const layers = [
  ["销售机会", "Sales leads"],
  ["测速点", "Speed tests"],
  ["性能热力", "Performance heat"],
  ["酒店 POI", "Hotel POIs"],
  ["集团分布", "Hotel groups"],
  ["客户投诉", "Complaints"],
  ["设备更新", "AP refresh"],
];
const palette = ["#009b88", "#3885e9", "#e6a149", "#91a4b8"];
function mapBox(big = false) {
  return `<div id="map" class="${big ? "big" : ""}"><canvas></canvas><div id="pins"></div><div class="maptools">${ib("Plus", "zoom(1.55)", T("放大", "Zoom in"))}${ib("Minus", "zoom(.645)", T("缩小", "Zoom out"))}${ib("LocateFixed", "view=null;drawMap()", T("适应范围", "Fit"))}</div><div class="mapkey" id="key"></div>${big ? "" : B(I("Layers", 16) + L(layers[layer]) + I("ChevronDown", 13), "chooseLayers()", "layerBtn")}<span class="credit">Natural Earth</span></div>`;
}
function chooseLayers() {
  modal(
    T("地图图层", "Map layers"),
    `<div class="stack">${layers.map((l, i) => B(L(l), `layer=${i};closeModal();render()`, i === layer ? "selected" : "")).join("")}</div>`,
  );
}
function zoom(z, px = 0, py = 0) {
  let prev = view.s,
    next = cap(prev * z, view.min, 48000);
  view.x += px * (1 / prev - 1 / next);
  view.y -= py * (1 / prev - 1 / next);
  view.s = next;
  drawMap();
}
function mapCity(i) {
  F.city = i;
  F.c = cities[i][4];
  view = null;
  sparkCache = null;
  hId = rank(scope())[0].id;
  navTo(2);
}
function pickPin(id) {
  hId = id;
  if (page === 2) {
    render();
  } else selectHotel(id);
}
function measure(a) {
  return [
    () => high(a).length,
    () => sum(a, (h) => h.n),
    () => round(mean(valid(a), (h) => h.dims[0])),
    () => a.length,
    () => new Set(a.map((h) => h.g).filter((x) => x < 8)).size,
    () => sum(a, (h) => h.neg.length),
    () => a.filter((h) => h.refresh).length,
  ][layer]();
}
function drawMap() {
  const box = $("#map");
  if (!box) return;
  const canvas = box.querySelector("canvas"),
    w = box.clientWidth,
    h = box.clientHeight,
    dpr = Math.min(2, devicePixelRatio),
    ctx = canvas.getContext("2d");
  if (w < 10 || !h) return;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  let a = scope(),
    cs = aggregate(a, "city"),
    single = cs.length === 1;
  if (!view || view.w !== w || view.h !== h) {
    let minX = Math.min(...cs.map((g) => cities[g.i][2])),
      maxX = Math.max(...cs.map((g) => cities[g.i][2])),
      minY = Math.min(...cs.map((g) => cities[g.i][3])),
      maxY = Math.max(...cs.map((g) => cities[g.i][3]));
    let s = Math.min(
      (w - 132) / Math.max(1, maxX - minX),
      (h - 126) / Math.max(1, maxY - minY),
    );
    view = {
      x: (maxX + minX) / 2 + 12 / s,
      y: (maxY + minY) / 2 - 5 / s,
      s: single ? Math.min(w, h) * 8.4 : s,
      min: Math.min(w / 46, h / 26),
      w,
      h,
    };
  }
  let { x, y, s } = view;
  let X = (lng) => w / 2 + (lng - x) * s,
    Y = (lat) => h / 2 - (lat - y) * s;
  ctx.fillStyle = "#dcecf6";
  ctx.fillRect(0, 0, w, h);
  function path(lines, stroke, width, fill) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    for (let l of lines) {
      let u = X(l[0][0] / 1000),
        v = Y(l[0][1] / 1000);
      if (
        l.length < 30 &&
        (u < -s * 3 || v < -s * 3 || u > w + s * 3 || v > h + s * 3)
      )
        continue;
      ctx.beginPath();
      ctx.moveTo(u, v);
      for (let i = 1; i < l.length; i++)
        ctx.lineTo(X(l[i][0] / 1000), Y(l[i][1] / 1000));
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      ctx.stroke();
    }
  }
  path(GEO[0], "#b6cbd2", 1, "#f8faf5");
  path(GEO[1], "#d6dfdc", 0.62);
  path(GEO[2], "#c3dfef", 0.8);
  if (s > 450) {
    ctx.save();
    ctx.translate(X(x), Y(y));
    ctx.rotate(-0.28);
    for (let i = -50; i <= 50; i++) {
      ctx.strokeStyle = i % 5 ? "#ffffffbf" : "#f1dfb1";
      ctx.lineWidth = i % 5 ? 2 : 4;
      for (let j = 0; j < 2; j++) {
        ctx.beginPath();
        ctx.moveTo(i * 38, -1700);
        ctx.lineTo(i * 38, 1700);
        ctx.stroke();
        ctx.rotate(Math.PI / 2);
      }
      ctx.rotate(-Math.PI);
    }
    ctx.restore();
  }
  const label = (str, u, v, c, size = 12) => {
    ctx.font = `500 ${size}px Arial,"Noto Sans CJK SC"`;
    ctx.textAlign = "center";
    ctx.fillStyle = c;
    ctx.fillText(str, u, v);
  };
  if (s < 180 && w > 480) {
    [
      [99, 16, "泰国", "THAILAND"],
      [104, 19.5, "老挝", "LAOS"],
      [104.15, 12.3, "柬埔寨", "CAMBODIA"],
      [108.2, 13.4, "越南", "VIETNAM"],
      [94.9, 20, "缅甸", "MYANMAR"],
      [113.3, 3, "马来西亚", "MALAYSIA"],
      [114, -0.9, "印度尼西亚", "INDONESIA"],
      [124, 12.5, "菲律宾", "PHILIPPINES"],
      [101.6, 0.15, "苏门答腊", "SUMATRA"],
      [114.2, 11, "南 海", "SOUTH CHINA SEA"],
      [118.3, 8.8, "苏禄海", "SULU SEA"],
      [94.7, 9.8, "安达曼海", "ANDAMAN SEA"],
      [109.5, 19.3, "海南", "HAINAN"],
      [114.5, 23, "中国", "CHINA"],
      [128, 16.5, "菲律宾海", "PHILIPPINE SEA"],
    ].forEach(([lng, lat, zh, eng], i) =>
      label(
        T(zh, eng),
        X(lng),
        Y(lat),
        i >= 9 ? "#8aadc3" : "#929fa3",
        en ? 10 : 12,
      ),
    );
  }
  let html = "",
    detail = s > 440;
  const marker = (u, v, d, color, txt, fn, title, cls = "", style = "") => {
    if (u < -20 || u > w + 20 || v < -20 || v > h + 20) return;
    html += `<button class="marker ${cls}" style="left:${u}px;top:${v}px;--d:${d}px;--pin:${color};${style}" onclick="${fn}" title="${title}" aria-label="${title}">${txt}</button>`;
  };
  function heat(u, v, r, strength) {
    const grad = ctx.createRadialGradient(u, v, 0, u, v, r);
    grad.addColorStop(
      0,
      strength > 62 ? "#e94a3ecf" : strength > 32 ? "#fdad29c2" : "#16b4a8b3",
    );
    grad.addColorStop(0.54, "#ffd85c77");
    grad.addColorStop(1, "#8cdd8e00");
    ctx.fillStyle = grad;
    ctx.fillRect(u - r, v - r, 2 * r, 2 * r);
  }
  if (!detail)
    for (let c of cs) {
      let [zh, eng, lng, lat] = cities[c.i],
        v = measure(c.rows),
        u = X(lng),
        k = Y(lat),
        t = T(zh, eng),
        d = layer === 0 ? cap(20 + Math.sqrt(v) * 6, 24, 47) : 36;
      if (c.i === 1 && s < 14) {
        u += 4;
        k += 5;
      }
      if (c.i === 2 && s < 14) {
        u -= 3;
        k -= 4;
      }
      let left = [2, 5, 4, 7, 0, 9, 6].includes(c.i),
        position = [2, 1, 9, 4, 7, 8, 5, 0, 6, 3].includes(c.i)
          ? left
            ? "left"
            : "right"
          : "";
      if (u < 50 && left) position = "right";
      if (u > w - 65 && !left) position = "left";
      if (layer === 2)
        c.rows.forEach((o, j) =>
          heat(u + Math.cos(j * 1.2) * j, vv(k, j), 24, o.dims[0]),
        );
      if (layer === 1)
        for (let j = 0; j < Math.min(200, v); j++) {
          ctx.fillStyle = j % 4 ? "#3285eca1" : "#0eb29a9c";
          ctx.fillRect(
            u + Math.sin(j * 2.4) * Math.sqrt(j) * 2,
            k + Math.cos(j * 2.4) * Math.sqrt(j) * 2,
            2,
            2,
          );
        }
      let color =
        layer === 0
          ? v >= 10
            ? "#008e80"
            : v >= 5
              ? "#18ac9b"
              : v
                ? "#42bdb2"
                : "#9aaab3"
          : [
              "",
              "#3c83dc",
              "#334966",
              "#4589d2",
              "#8263cd",
              "#e57944",
              "#8a62ce",
            ][layer];
      marker(
        u,
        k,
        d,
        color,
        `${v >= 1000 ? (v / 1000).toFixed(1) + "k" : v}<span>${t}</span>`,
        `mapCity(${c.i})`,
        t + " · " + L(layers[layer]) + " " + v,
        position,
      );
    }
  else
    for (let o of a) {
      let u = X(o.lng),
        k = Y(o.lat),
        v = measure([o]),
        color = [
          palette[o.priority - 1] || "#8595a7",
          "#397ae9",
          "#314761",
          "#3489cf",
          groups[o.g][3],
          "#f68b50",
          "#895ecd",
        ][layer];
      if (layer === 2 && o.n) heat(u, k, 44, o.dims[0]);
      if (layer === 1)
        o.ts.forEach((t) => {
          ctx.fillStyle = t.down < model.low ? "#eb8233b0" : "#397be791";
          ctx.beginPath();
          ctx.arc(
            u + (t.dx * s) / 109000,
            k + (t.dy * s) / 111000,
            1.5,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        });
      if ((layer === 6 || layer === 5 || layer === 1) && !v) continue;
      marker(
        u,
        k,
        o.id === hId ? 27 : 21,
        color,
        layer === 0
          ? o.priority
            ? "P" + o.priority
            : "–"
          : layer === 5
            ? v
            : o.code,
        `pickPin('${o.id}')`,
        nameOf(o) + " · " + grp(o),
        "tiny " + (o.id === hId ? "chosen" : ""),
      );
    }
  $("#pins").innerHTML = html;
  $("#key").innerHTML = detail
    ? (layer === 0
        ? palette
            .map(
              (c, i) => `<i class="dot" style="background:${c}"></i>P${i + 1}`,
            )
            .join("")
        : L(layers[layer])) +
      " · " +
      T("街区示意", "Schematic")
    : layer === 0
      ? `<i class="dot" style="background:#009888"></i>${T("高价值机会数", "High-value leads")}`
      : [
          null,
          T("有效测速数", "Valid tests"),
          T("网络问题均分 · 红色较差", "Severity · red is worse"),
          T("酒店数", "Hotels"),
          T("集团数", "Groups"),
          T("Wi-Fi 负评数", "Negative reviews"),
          T("待更新酒店数", "Refresh candidates"),
        ][layer];
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY, x, y];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag) {
      view.x = cap(drag[2] - (e.clientX - drag[0]) / s, 90, 132);
      view.y = cap(drag[3] + (e.clientY - drag[1]) / s, -5, 25);
      drawMap();
    }
  };
  canvas.onpointerup = canvas.onpointercancel = () => (drag = null);
  canvas.onwheel = (e) => {
    if (page !== 2 && !e.ctrlKey) return;
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.2 : 0.833, e.offsetX - w / 2, e.offsetY - h / 2);
  };
  if (observer) observer.disconnect();
  observer = new ResizeObserver(() => {
    if (box.clientWidth !== w || box.clientHeight !== h) drawMap();
  });
  observer.observe(box);
}
function vv(k, j) {
  return k + Math.sin(j * 1.2) * j;
}
function geo(a, h) {
  return `<div class="toolbar tabs">${layers.map((l, i) => B(L(l), "layer=" + i + ";render()", i === layer ? "selected" : "")).join("")}</div><div class="geoLayout">${panel(L(layers[layer]), mapBox(true), B(T("全部区域", "All regions"), "region('-1')"), "geoMap")}
 ${panel(
   T("酒店速览", "Hotel snapshot"),
   hotelPicker(a, h) +
     `<div class="spaced">${prio(h)} ${grp(h)} · ${cityName(h)}</div>` +
     miniHotel(h) +
     `<p class="spaced">${diagnose(h)}</p>` +
     B(
       T("查看酒店证据", "Inspect evidence") + I("ArrowRight", 16),
       "navTo(3)",
       "primary",
     ) +
     `<hr><small>${T("点击城市进入酒店分布，点击酒店查看详情。城市街区及点位为模拟示意。", "Click a city, then a hotel. Street grids and positions are illustrative.")}</small>` +
     (layer === 4
       ? aggregate(a)
           .map(
             (g) =>
               `<div class="metric"><i class="dot" style="background:${groups[g.i][3]}"></i>${L(groups[g.i])}<b>${g.rows.length}</b></div>`,
           )
           .join("")
       : ""),
 )}</div>`;
}
