let en = false;
const T = (zh, eng) => (en ? eng : zh),
  L = (p) => p[+en],
  round = Math.round,
  cap = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x)),
  fix = (x) => +x.toFixed(1),
  sum = (a, f = (x) => x) => a.reduce((s, x, i) => s + f(x, i), 0),
  mean = (a, f) => sum(a, f) / (a.length || 1),
  pct = (a, b) => (b ? round((100 * a) / b) : 0),
  num = (n) => n.toLocaleString("en-US"),
  money = (x) =>
    x >= 1e6
      ? "$" + (x / 1e6).toFixed(2) + "M"
      : x >= 1000
        ? "$" + (x / 1000).toFixed(1) + "K"
        : "$" + round(x),
  quant = (a, q) =>
    [...a].sort((a, b) => a - b)[Math.floor((a.length - 1) * q)] || 0;
let seed = 37643;
const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
  int = (n) => Math.floor(rand() * n),
  seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)),
  pad = (i, n = 2) => String(i).padStart(n, "0");
const countries = [
  ["泰国", "Thailand"],
  ["马来西亚", "Malaysia"],
  ["新加坡", "Singapore"],
  ["越南", "Vietnam"],
  ["菲律宾", "Philippines"],
  ["缅甸", "Myanmar"],
];
const cities = [
  ["曼谷", "Bangkok", 100.5, 13.75, 0, 42],
  ["新加坡", "Singapore", 103.83, 1.32, 2, 36],
  ["吉隆坡", "Kuala Lumpur", 101.69, 3.14, 1, 32],
  ["胡志明市", "Ho Chi Minh", 106.7, 10.78, 3, 30],
  ["马尼拉", "Manila", 120.98, 14.6, 4, 26],
  ["普吉岛", "Phuket", 98.35, 7.9, 0, 20],
  ["岘港", "Da Nang", 108.21, 16.05, 3, 16],
  ["宿务", "Cebu", 123.89, 10.32, 4, 14],
  ["亚庇", "Kota Kinabalu", 116.07, 5.98, 1, 13],
  ["仰光", "Yangon", 96.16, 16.82, 5, 11],
];
const groups = [
  ["澜庭国际", "Lantier", 1, "#0b9895"],
  ["云栖旅业", "Cloudmere", 0, "#5472d6"],
  ["铂岸酒店集团", "Orevista", 2, "#c49349"],
  ["星屿酒店集团", "Aster Isles", 4, "#7963c6"],
  ["森屿旅居", "Sylvara", 3, "#369467"],
  ["远帆国际", "Velant", 0, "#3078ac"],
  ["珀悦酒店集团", "Amberlune", 2, "#bb6574"],
  ["岚桥酒店集团", "Avenbridge", 3, "#7287ab"],
  ["独立运营", "Independent", 0, "#7d8995"],
];
const brands = [
  ["澜庭", "Lantier"],
  ["云栖", "Cloudmere"],
  ["铂岸", "Orevista"],
  ["星屿", "Aster"],
  ["森屿", "Sylvara"],
  ["远帆", "Velant"],
  ["珀悦", "Amberlune"],
  ["岚桥", "Avenbridge"],
  ["独立", "Indie"],
];
const types = [
  ["商务酒店", "Business"],
  ["度假酒店", "Resort"],
  ["精品酒店", "Boutique"],
  ["经济型酒店", "Economy"],
];
const issueNames = [
  ["连接不稳", "Disconnects"],
  ["速率偏低", "Slow speeds"],
  ["房间信号弱", "Weak in rooms"],
  ["视频会议卡顿", "Call freezes"],
  ["晚间拥塞", "Evening congestion"],
  ["视频缓冲", "Buffering"],
];
const phrases = [
  ["I kept getting kicked off the network.", "上网时反复断开连接。"],
  [
    "Very slow Wi-Fi, sending a document took forever.",
    "Wi-Fi 很慢，发文件等了半天。",
  ],
  [
    "No signal by the bed, had to work in the lobby.",
    "床边没信号，只能到大堂办公。",
  ],
  [
    "My video call froze three times during a client meeting.",
    "和客户开视频会议时画面卡了三次。",
  ],
  ["Internet barely worked after dinner.", "晚饭后几乎连不上网。"],
  [
    "Every movie stopped to buffer every minute.",
    "看电影时每分钟都要停下来缓冲。",
  ],
  ["Fast Wi-Fi even during meetings.", "开会时网速也很快。"],
  ["Wi-Fi was included in the stay.", "住宿含 Wi-Fi。"],
  ["Great breakfast and helpful staff.", "早餐很棒，服务周到。"],
  ["The room was clean and quiet.", "房间干净安静。"],
];
function classify(txt) {
  let issue = [
    /kicked off|unstable|disconnect/i,
    /very slow|sending a document/i,
    /no signal|weak wi-fi/i,
    /video call froze|unable to make video/i,
    /after dinner/i,
    /buffer/i,
  ].findIndex((r) => r.test(txt));
  return {
    issue,
    tone:
      issue >= 0
        ? -1
        : /fast wi-fi/i.test(txt)
          ? 1
          : /wi-fi/i.test(txt)
            ? 0
            : null,
  };
}
const day = (d) =>
  new Date(Date.UTC(2026, 10, 30 - d)).toISOString().slice(0, 10);
const defaultModel = {
  weights: [30, 25, 20, 15, 10],
  low: 15,
  benchmark: 50,
  lat: 80,
  match: 70,
  valuable: 70,
  credible: 75,
};
let model = structuredClone(defaultModel);
const vendors = ["AeroLink Labs", "Novaray Networks", "Vela Systems"];
const geoScore = (t) =>
  round(
    cap(
      (t.distance <= 55 ? 35 : t.distance < 90 ? 18 : 2) +
        Math.max(0, 20 - t.accuracy * 0.5) +
        (t.cluster ? 25 : 0) +
        (t.repeat ? 20 : 0) -
        (t.nearby ? 20 : 0),
    ),
  );
function generate() {
  let db = [],
    testId = 0,
    reviewId = 0;
  cities.forEach(([zh, eng, x, y, c, n], city) =>
    seq(n, (i) => {
      const k = db.length,
        g = i < 8 ? i : i % 12 === 0 ? 8 : Math.floor(rand() ** 1.3 * 8),
        b = i < 8 ? city % 2 : int(2),
        type = i === 0 ? 0 : int(4),
        rooms =
          (type === 3 ? 60 : type === 2 ? 90 : 170) + int(type > 1 ? 120 : 340),
        id = "H" + pad(k + 1, 4),
        poor =
          k === 0
            ? 0.98
            : cap(
                rand() * 0.94 + (g === 0 ? 0.17 : g === 1 ? 0.1 : 0),
                0.03,
                0.99,
              ),
        missing = i === n - 1 || k % 37 === 31,
        thin = k !== 0 && (k % 7 === 0 || k % 17 === 0),
        unknown = k % 6 === 4 || thin;
      let hotel = {
        id,
        city,
        c,
        g,
        b,
        type,
        rooms,
        floors: Math.ceil(rooms / 28) + 2,
        area: round(rooms * (type === 1 ? 6 : 3.4)),
        stars: type === 3 ? 3 : 4 + int(2),
        lng: +(x + (0.018 + i * 0.00079) * Math.cos(i * 2.4)).toFixed(3),
        lat: +(y + (0.012 + i * 0.00065) * Math.sin(i * 2.4)).toFixed(3),
        poi: "POI-" + (4200 + k),
        code: pad(i + 1),
        year: 1998 + int(21),
        aps: [],
        tests: [],
        reviews: [],
      };
      const v = int(3),
        old = poor + 0.42 * rand() > 0.94;
      hotel.aps = seq(5 + int(12), (a) => {
        const known = !unknown && int(7) !== 0,
          age = old ? 5 + int(5) : 1 + int(5),
          gen = age > 5 ? 5 : age > 1 ? 6 : 7;
        return {
          id: id + "-AP" + pad(a + 1),
          vendor: vendors[v],
          model: known ? "NX-" + gen + "20" : null,
          gen: known ? gen : null,
          year: known ? 2026 - age : null,
          eos: known ? (gen === 5 ? 2023 : gen === 6 ? 2028 : 2031) : null,
          eol: known ? (gen === 5 ? 2026 : gen === 6 ? 2031 : 2034) : null,
        };
      });
      let count = missing ? 0 : thin ? 13 + int(15) : 105 + int(150);
      for (let j = 0; j < count; j++) {
        const d = int(90),
          hr = int(24),
          peak = hr >= 18 && hr < 23,
          idx = int(hotel.aps.length),
          out = rand() < 0.085,
          dist = out ? 61 + int(102) : int(58),
          angle = rand() * 6.28;
        const strain = cap(
          (k === 0 ? 0.8 - 0.002 * d + 0.12 * Math.sin(d / 8) : poor) +
            (peak ? 0.12 : 0.0) +
            (0.22 * rand() - 0.11) +
            (idx === 1 ? 0.09 : 0) +
            (k % 5 === 2 && d > 40 ? -0.26 : 0),
          0.01,
          1,
        );
        const down = fix(
            (3 + 103 * (1 - strain) ** 1.46) * (0.64 + 0.75 * rand()),
          ),
          up = fix(down * (0.32 + 0.48 * rand()));
        let t = {
          id: "T" + ++testId,
          d,
          hr,
          peak,
          ap: hotel.aps[idx].id,
          distance: dist,
          dx: round(dist * Math.sin(angle)),
          dy: round(dist * Math.cos(angle)),
          accuracy: out ? 39 + int(60) : 3 + int(27),
          cluster: !out && rand() > 0.08,
          repeat: rand() > 0.08,
          nearby: rand() < 0.08,
          down,
          up,
          ms: round(8 + strain ** 2 * 111 + rand() * 18),
          jitter: round(1 + rand() * strain * 38),
          loss: fix(rand() * strain ** 3 * 5),
        };
        t.match = geoScore(t);
        hotel.tests.push(t);
        if (j % 67 === 22) hotel.tests.push({ ...t });
      }
      for (let j = 0, nr = missing ? 0 : thin ? 5 : 22 + int(36); j < nr; j++) {
        let d = int(90),
          p = poor - (k % 5 === 2 && d > 40 ? 0.26 : 0),
          phrase =
            rand() > 0.68
              ? 8 + int(2)
              : rand() < p * 0.96
                ? int(6)
                : 6 + int(2);
        const r = {
          id: "R" + ++reviewId,
          d,
          site: j % 2 ? "Agoda" : "Booking.com",
          rate: phrase < 6 ? 4 + int(4) : 7 + int(4),
          phrase,
          ...classify(phrases[phrase][0]),
        };
        hotel.reviews.push(r);
        if (j === 14) hotel.reviews.push({ ...r });
      }
      db.push(hotel);
    }),
  );
  // Platform-specific synthetic records are normalized and resolved before analysis.
  const normalize = (s) =>
    s
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  const key = (h, alias) => h.city + "|" + normalize(alias);
  const canonical = (h) =>
    cities[h.city][1] + " " + brands[h.g][1] + " " + h.code;
  const byName = new Map(db.map((h) => [key(h, canonical(h)), h.id]));
  const byAP = new Map(db.flatMap((h) => h.aps.map((ap) => [ap.id, h.id])));
  const byId = new Map(db.map((h) => [h.id, h]));
  const platformReviews = db.flatMap((h) =>
    h.reviews.map((r) => ({
      ...r,
      alias: canonical(h)
        .toUpperCase()
        .replaceAll(" ", r.site === "Agoda" ? "-" : "  "),
      city: h.city,
    })),
  );
  const observations = db.flatMap((h) => h.tests);
  for (let h of db) {
    h.tests = [];
    h.reviews = [];
  }
  for (let r of platformReviews) {
    const id = byName.get(key(r, r.alias));
    if (!id) continue;
    // Vary the case hotel's sentiment over the observation window without changing other cohorts.
    if (id === "H0001" && r.tone !== null) {
      const j = Number(r.id.slice(1));
      if (j % 4 === 0 || (r.d > 45 && j % 3 === 0)) {
        r.phrase = 6 + (j % 2);
        r.rate = 8;
        Object.assign(r, classify(phrases[r.phrase][0]));
      }
    }
    byId.get(id).reviews.push(r);
  }
  for (let t of observations) {
    const hotel = byId.get(byAP.get(t.ap));
    if (!hotel) continue;
    t.lng = hotel.lng + t.dx / (111000 * Math.cos((hotel.lat * Math.PI) / 180));
    t.lat = hotel.lat + t.dy / 111000;
    t.distance = round(
      Math.hypot(
        (t.lng - hotel.lng) * 111000 * Math.cos((hotel.lat * Math.PI) / 180),
        (t.lat - hotel.lat) * 111000,
      ),
    );
    t.match = geoScore(t);
    hotel.tests.push(t);
  }
  return db;
}
let DB = generate();
const cityName = (h) => L(cities[h.city]),
  brand = (h) =>
    h.g === 8
      ? "H-" + h.id.slice(1)
      : L(brands[h.g]) + (h.b ? T("臻选", " Select") : T("悦享", " Plus")),
  nameOf = (h) =>
    en
      ? brand(h) + " " + cityName(h) + " " + h.code
      : cityName(h) + brand(h) + "酒店 " + h.code,
  grp = (h) => L(groups[h.g]);
const uniq = (a) => [...new Map(a.map((r) => [r.id, r])).values()];
function quote(h, mode = 1) {
  const factor = [0.45, 0.65, 0.86][mode],
    ap = Math.ceil(h.rooms * factor + h.area / 95 + h.floors * 0.9),
    sw = Math.ceil(ap / 21),
    ac = ap > 220 ? 2 : 1,
    manager = ap * 22,
    gear = ap * 310 + sw * 960 + ac * 2200 + manager,
    service = round(gear * 0.22);
  return { ap, sw, ac, manager, service, total: gear + service };
}
function score(h, days, offset = 0) {
  const inRange = (r) => r.d >= offset && r.d < days + offset,
    raw = h.tests.filter(inRange),
    rawR = h.reviews.filter(inRange),
    ts = uniq(raw).filter(
      (t) => t.match >= model.match && t.down > 0 && t.down < 2000,
    ),
    rs = uniq(rawR),
    wifi = rs.filter((r) => r.tone !== null),
    neg = wifi.filter((r) => r.tone < 0),
    known = h.aps.filter((a) => a.model),
    old = known.filter((a) => a.eos <= 2026);
  const down = quant(
      ts.map((t) => t.down),
      0.5,
    ),
    up = quant(
      ts.map((t) => t.up),
      0.5,
    ),
    ms = round(mean(ts, (t) => t.ms)),
    low = pct(ts.filter((t) => t.down < model.low).length, ts.length),
    peak = ts.filter((t) => t.peak),
    off = ts.filter((t) => !t.peak),
    peakVal = quant(
      peak.map((t) => t.down),
      0.5,
    ),
    offVal = quant(
      off.map((t) => t.down),
      0.5,
    ),
    drop = peak.length && off.length ? pct(offVal - peakVal, offVal) : 0;
  const n = ts.length,
    problem =
      n > 0 &&
      (down < model.benchmark * 0.5 ||
        low >= 30 ||
        ms > model.lat ||
        (drop >= 45 && peak.length >= 5));
  const weeks = seq(Math.ceil(days / 7), (i) =>
      ts.filter((t) => Math.floor((t.d - offset) / 7) === i),
    ).filter((a) => a.length >= 2),
    bad = weeks.filter(
      (a) =>
        quant(
          a.map((t) => t.down),
          0.5,
        ) <
          model.benchmark * 0.5 ||
        mean(a, (t) => t.ms) > model.lat ||
        pct(a.filter((t) => t.down < model.low).length, a.length) >= 30,
    ).length;
  const net = n
      ? round(
          cap(
            54 * (1 - down / model.benchmark) +
              0.25 * low +
              16 * Math.min(1.2, ms / model.lat),
          ),
        )
      : null,
    pain = wifi.length ? pct(neg.length, wifi.length) : null,
    device = known.length
      ? round(
          mean(known, (a) =>
            a.eol <= 2026 ? 100 : a.eos <= 2026 ? 80 : (2026 - a.year) * 10,
          ),
        )
      : null,
    value = round(cap((h.rooms / 5.5) * 80 + h.stars * 4)),
    urgency = weeks.length ? pct(bad, weeks.length) : null;
  const dims = [net, pain, device, value, urgency],
    weights = model.weights.map((w, i) => (dims[i] === null ? 0 : w));
  let score = sum(weights)
    ? fix(sum(dims, (v, i) => v * weights[i]) / sum(weights))
    : null;
  const match = round(mean(ts, (t) => t.match)),
    confidenceParts = [
      pct(dims.filter((d) => d !== null).length, 5),
      n ? cap(100 - 3 * Math.min(...ts.map((t) => t.d))) : 0,
      cap(n * 1.5),
      match,
      net !== null && pain !== null ? 100 - Math.abs(net - pain) : 0,
      round((known.length / h.aps.length) * 50 + Math.min(50, wifi.length * 3)),
    ];
  const confidence = round(mean(confidenceParts)),
    valid = n > 0 && score !== null,
    priority = !valid
      ? 0
      : score >= model.valuable
        ? confidence >= model.credible
          ? 1
          : 2
        : score >= 45
          ? 3
          : 4;
  return {
    ...h,
    raw,
    rawR,
    ts,
    rs,
    wifi,
    neg,
    known,
    old,
    down,
    up,
    ms,
    low,
    peakVal,
    offVal,
    drop,
    n,
    problem,
    bad,
    weeks: weeks.length,
    dims,
    score,
    confidenceParts,
    confidence,
    match,
    priority,
    valid,
    high: priority === 1 || priority === 2,
    refresh: device >= 60,
    amount: quote(h).total,
  };
}
let all = [];
const initial = { c: -1, city: -1, g: -1, type: -1, size: -1, days: 90 },
  F = { ...initial };
function recalc() {
  all = DB.map((h) => score(h, F.days));
}
function scope() {
  return all.filter(
    (h) =>
      ["c", "city", "g", "type"].every((k) => F[k] < 0 || h[k] === F[k]) &&
      (F.size < 0 || (h.rooms < 150 ? 0 : h.rooms < 300 ? 1 : 2) === F.size),
  );
}
function rank(a) {
  return [...a].sort(
    (x, y) =>
      (x.priority || 5) - (y.priority || 5) ||
      y.score - x.score ||
      y.confidence - x.confidence,
  );
}
const valid = (a) => a.filter((h) => h.valid),
  high = (a) => a.filter((h) => h.high),
  p1 = (a) => a.filter((h) => h.priority === 1),
  issues = (a) => a.filter((h) => h.problem),
  potential = (a, m = 1) => sum(high(a), (h) => quote(h, m).total);
function aggregate(a, key = "g") {
  return [...new Set(a.map((h) => h[key]))]
    .filter((i) => key !== "g" || i !== 8)
    .map((i) => {
      let rows = rank(a.filter((h) => h[key] === i)),
        v = valid(rows),
        top = high(v),
        score = fix(mean(v.slice(0, 5), (h) => h.score));
      return {
        i,
        rows,
        v,
        top,
        score,
        amount: potential(rows),
        count: top.length,
      };
    })
    .sort(
      (x, y) => y.count - x.count || y.score - x.score || y.amount - x.amount,
    );
}
recalc();
