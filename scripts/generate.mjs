// Builds the animated, square-based SVGs used by the profile README.
//
//   node scripts/generate.mjs              live data (needs GH_TOKEN or GITHUB_TOKEN)
//   node scripts/generate.mjs --sample     made-up numbers, for a local preview
//   add --static to switch animations off (handy for screenshots)
//   add --avatar path/to/photo.jpg to use a local photo instead of the GitHub avatar

import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import config from "./profile.config.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const OUT = path.join(ROOT, "profile");
const icons = JSON.parse(await fs.readFile(path.join(HERE, "icons.json"), "utf8"));

const argv = process.argv.slice(2);
const SAMPLE = argv.includes("--sample");
const STATIC = argv.includes("--static");
const avatarArg = argv.includes("--avatar") ? argv[argv.indexOf("--avatar") + 1] : null;

const W = 840;
const HALF = 412;
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";

const THEMES = {
  dark: {
    bg: "#0d0d0f",
    border: "#26262c",
    text: "#ededed",
    muted: "#8a8a93",
    empty: "#1d1b1e",
    tile: "#161518",
    ramp: ["#3a0d12", "#6b111a", "#9e1622", "#d21f2c", "#ff4545"],
    portrait: ["#140a0c", "#3d0e14", "#6e121b", "#a3172a", "#d8263a", "#ff5c5c"],
    accent: "#ff4545",
  },
  light: {
    bg: "#fbf8f3",
    border: "#e9e2d7",
    text: "#1c1c1e",
    muted: "#6e6a66",
    empty: "#efe7dc",
    tile: "#f3ede4",
    ramp: ["#f4c3bd", "#e88a82", "#d9483f", "#bb1f24", "#8c1016"],
    portrait: ["#7a0d12", "#a3161d", "#c9302f", "#e0675f", "#efa39b", "#f7d9d3"],
    accent: "#c41d24",
  },
};

// ---------------------------------------------------------------- helpers

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmt = (n) => Number(n).toLocaleString("en-US");
const r2 = (n) => Math.round(n * 100) / 100;
const delay = (s) => (STATIC ? "" : ` style="animation-delay:${r2(s)}s"`);

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function doc(width, height, t, body) {
  const anim = STATIC
    ? `.px,.fade,.draw{opacity:1}`
    : `
    .px{opacity:0;transform-box:fill-box;transform-origin:center;animation:px .45s cubic-bezier(.2,.8,.2,1) forwards}
    .fade{opacity:0;animation:fade .6s ease-out forwards}
    .draw{stroke-dasharray:1000;stroke-dashoffset:1000;animation:draw 1.6s ease-out forwards}
    @keyframes px{0%{opacity:0;transform:scale(.1)}70%{opacity:1;transform:scale(1.15)}100%{opacity:1;transform:scale(1)}}
    @keyframes fade{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
    @keyframes draw{to{stroke-dashoffset:0}}
    @media (prefers-reduced-motion:reduce){.px,.fade{animation:none;opacity:1}.draw{animation:none;stroke-dashoffset:0}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<style>
  text{font-family:${MONO};fill:${t.text}}
  .m{fill:${t.muted}} .a{fill:${t.accent}} .b{font-weight:700}
  ${anim}
</style>
<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${t.bg}" stroke="${t.border}"/>
${body}
</svg>
`;
}

// small red square + label + shell command, like a terminal heading
function heading(t, x, y, label, command) {
  return `<g class="fade"${delay(0)}>
  <rect x="${x}" y="${y - 9}" width="9" height="9" rx="1.5" fill="${t.accent}"/>
  <text x="${x + 17}" y="${y}" font-size="13" class="b">${esc(label)}</text>
  <text x="${x + 17 + label.length * 8.2 + 10}" y="${y}" font-size="12" class="m">${esc(command)}</text>
</g>`;
}

// 5x7 pixel font
const FONT = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10011", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  0: ["01110", "10011", "10101", "10101", "10101", "11001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

// ---------------------------------------------------------------- data

async function gql(token, query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "profile-readme" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub API: ${JSON.stringify(json.errors || json)}`);
  return json.data;
}

async function liveData() {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Set GH_TOKEN (or run with --sample)");
  const login = config.login;

  const base = await gql(
    token,
    `query($login:String!){user(login:$login){createdAt avatarUrl(size:256)
      followers{totalCount}
      contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
    { login },
  );
  const user = base.user;

  // repositories: stars and languages
  let cursor = null;
  let repoCount = 0;
  let stars = 0;
  const langs = new Map();
  do {
    const d = await gql(
      token,
      `query($login:String!,$cursor:String){user(login:$login){repositories(ownerAffiliations:OWNER,isFork:false,first:100,after:$cursor){
        totalCount pageInfo{hasNextPage endCursor}
        nodes{stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}`,
      { login, cursor },
    );
    const r = d.user.repositories;
    repoCount = r.totalCount;
    for (const n of r.nodes) {
      stars += n.stargazerCount;
      for (const e of n.languages.edges) langs.set(e.node.name, (langs.get(e.node.name) || 0) + e.size);
    }
    cursor = r.pageInfo.hasNextPage ? r.pageInfo.endCursor : null;
  } while (cursor);

  // every year since the account was made: commits and all days, for streaks
  const firstYear = new Date(user.createdAt).getUTCFullYear();
  const now = new Date();
  let commits = 0;
  let allTime = 0;
  const days = [];
  for (let y = firstYear; y <= now.getUTCFullYear(); y++) {
    const from = new Date(Date.UTC(y, 0, 1)).toISOString();
    const to = y === now.getUTCFullYear() ? now.toISOString() : new Date(Date.UTC(y, 11, 31, 23, 59, 59)).toISOString();
    const d = await gql(
      token,
      `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){
        totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
      { login, from, to },
    );
    const c = d.user.contributionsCollection;
    commits += c.totalCommitContributions;
    allTime += c.contributionCalendar.totalContributions;
    for (const w of c.contributionCalendar.weeks) days.push(...w.contributionDays);
  }

  return {
    avatarUrl: user.avatarUrl,
    stats: { commits, followers: user.followers.totalCount, lastYear: user.contributionsCollection.contributionCalendar.totalContributions, stars, repos: repoCount },
    languages: [...langs.entries()].sort((a, b) => b[1] - a[1]),
    calendar: user.contributionsCollection.contributionCalendar.weeks.map((w) => w.contributionDays),
    lastYear: user.contributionsCollection.contributionCalendar.totalContributions,
    allTime,
    streaks: streaks(days),
  };
}

function streaks(days) {
  const sorted = [...new Map(days.map((d) => [d.date, d.contributionCount])).entries()].sort((a, b) =>
    a[0] < b[0] ? -1 : 1,
  );
  let longest = 0;
  let run = 0;
  for (const [, c] of sorted) {
    run = c > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // current streak: today may still be empty, so start from yesterday in that case
  let i = sorted.length - 1;
  if (i >= 0 && sorted[i][1] === 0) i--;
  let current = 0;
  while (i >= 0 && sorted[i][1] > 0) {
    current++;
    i--;
  }
  return { current, longest };
}

function sampleData() {
  const rnd = seeded(55);
  const weeks = [];
  const start = new Date();
  start.setUTCDate(start.getUTCDate() - 364 - start.getUTCDay());
  const days = [];
  for (let w = 0; w < 53; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + w * 7 + d);
      if (date > new Date()) break;
      const busy = rnd() < 0.72;
      const day = { date: date.toISOString().slice(0, 10), contributionCount: busy ? Math.floor(rnd() * rnd() * 22) : 0 };
      week.push(day);
      days.push(day);
    }
    weeks.push(week);
  }
  return {
    avatarUrl: null,
    stats: { commits: 2140, followers: 120, lastYear: 1480, stars: 48, repos: 64 },
    languages: [
      ["TypeScript", 52],
      ["JavaScript", 21],
      ["SCSS", 9],
      ["Python", 7],
      ["HTML", 6],
      ["CSS", 3],
      ["Shell", 2],
    ],
    calendar: weeks,
    lastYear: days.reduce((s, d) => s + d.contributionCount, 0),
    allTime: 4380,
    streaks: streaks(days),
  };
}

// ---------------------------------------------------------------- sections

async function portraitCells(data) {
  let input;
  if (avatarArg) input = await fs.readFile(avatarArg);
  else if (data.avatarUrl) input = Buffer.from(await (await fetch(data.avatarUrl)).arrayBuffer());
  else throw new Error("No avatar: pass --avatar <file> in sample mode");

  const N = 40;
  let img = sharp(input);
  const crop = config.portraitCrop;
  if (crop) {
    const meta = await sharp(input).metadata();
    const side = Math.min(meta.width, meta.height);
    img = img.extract({
      left: Math.round(crop.x * side),
      top: Math.round(crop.y * side),
      width: Math.round(crop.size * side),
      height: Math.round(crop.size * side),
    });
  }
  const { data: px } = await img
    .resize(N, N, { fit: "cover" })
    .grayscale()
    .normalise()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const cells = [];
  const c = (N - 1) / 2;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dist = Math.hypot(x - c, y - c) / (N / 2);
      if (dist > 1.02) continue; // round frame, like the avatar
      cells.push({ x, y, lum: px[y * N + x] / 255 });
    }
  }
  return { N, cells };
}

function header(t, portrait) {
  const H = 270;
  const rnd = seeded(7);
  const cell = 6;
  const px0 = 30;
  const py0 = (H - portrait.N * cell) / 2;
  const levels = t.portrait.length;
  let photo = "";
  for (const p of portrait.cells) {
    const lvl = Math.min(levels - 1, Math.floor(p.lum * levels));
    photo += `<rect class="px" x="${px0 + p.x * cell}" y="${r2(py0 + p.y * cell)}" width="${cell - 1}" height="${cell - 1}" rx="1" fill="${t.portrait[lvl]}"${delay(0.15 + rnd() * 1.6)}/>`;
  }

  // the name, lit square by square from left to right
  const nameCell = 12;
  const letters = config.pixelName.toUpperCase().split("");
  const nx0 = 300;
  const ny0 = 62;
  let name = "";
  letters.forEach((ch, li) => {
    const g = FONT[ch] || FONT[" "];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        const x = nx0 + (li * 6 + col) * nameCell;
        const y = ny0 + row * nameCell;
        const on = g[row][col] === "1";
        name += `<rect x="${x}" y="${y}" width="${nameCell - 2}" height="${nameCell - 2}" rx="1.5" fill="${t.empty}"/>`;
        if (on) {
          const order = li * 6 + col;
          name += `<rect class="px" x="${x}" y="${y}" width="${nameCell - 2}" height="${nameCell - 2}" rx="1.5" fill="${t.accent}"${delay(0.4 + order * 0.06 + row * 0.015)}/>`;
        }
      }
    }
  });
  const textY = ny0 + 7 * nameCell + 34;
  const lastName = 0.4 + letters.length * 6 * 0.06;
  const body = `${photo}
${name}
<g class="fade"${delay(lastName + 0.1)}>
  <text x="${nx0}" y="${textY}" font-size="14">${esc(config.tagline)}</text>
</g>
<g class="fade"${delay(lastName + 0.3)}>
  <rect x="${nx0}" y="${textY + 17}" width="8" height="8" rx="1.5" fill="${t.accent}"/>
  <text x="${nx0 + 16}" y="${textY + 25}" font-size="12" class="m">${esc(config.location)}</text>
  <text x="${nx0 + 16 + config.location.length * 7.3 + 18}" y="${textY + 25}" font-size="12" class="m">@${esc(config.login)}</text>
</g>`;
  return doc(W, H, t, body);
}

function about(t) {
  const rows = config.about;
  const top = 74;
  const step = 32;
  const H = top + rows.length * step + 6;
  const gx = 34;
  let body = heading(t, 24, 38, "about", "git log --graph --oneline");
  body += `<line class="draw" x1="${gx}" y1="${top - 4}" x2="${gx}" y2="${top + (rows.length - 1) * step - 4}" stroke="${t.ramp[1]}" stroke-width="2"${delay(0.2)}/>`;
  rows.forEach((r, i) => {
    const y = top + i * step;
    const hash = crypto.createHash("sha1").update(r.message).digest("hex").slice(0, 7);
    const d = 0.3 + i * 0.22;
    let x = 58;
    let line = `<rect class="px" x="${gx - 6}" y="${y - 10}" width="12" height="12" rx="2" fill="${r.head ? t.accent : t.ramp[2]}"${delay(d)}/>`;
    line += `<g class="fade"${delay(d + 0.05)}>`;
    line += `<text x="${x}" y="${y}" font-size="13" class="m">${hash}</text>`;
    x += 8 * 7.8;
    if (r.head) {
      line += `<text x="${x}" y="${y}" font-size="13" class="a b">(HEAD -&gt; main)</text>`;
      x += 16 * 7.8;
    }
    line += `<text x="${x}" y="${y}" font-size="13">${esc(r.message)}</text>`;
    if (r.date) line += `<text x="${W - 24}" y="${y}" font-size="12" class="m" text-anchor="end">${esc(r.date)}</text>`;
    line += `</g>`;
    body += line;
  });
  return doc(W, H, t, body);
}

function luminance(hex) {
  const n = parseInt(hex, 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

function stack(t, theme) {
  const perRow = 7;
  const gap = 8;
  const tw = (W - 48 - (perRow - 1) * gap) / perRow;
  const th = 72;
  const top = 62;
  const rows = Math.ceil(icons.length / perRow);
  const H = top + rows * (th + gap) + 14;
  let body = heading(t, 24, 38, "stack", `ls ~/stack | wc -l  →  ${icons.length}`);
  icons.forEach((ic, i) => {
    const col = i % perRow;
    const row = Math.floor(i / perRow);
    const x = 24 + col * (tw + gap);
    const y = top + row * (th + gap);
    const lum = luminance(ic.hex);
    let color = `#${ic.hex}`;
    if (theme === "dark" && lum < 0.06) color = t.text;
    const d = 0.2 + i * 0.08;
    body += `<g class="px"${delay(d)}>
  <rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="8" fill="${t.tile}" stroke="${t.border}"/>
  <g transform="translate(${x + tw / 2 - 12} ${y + 13})"><path d="${ic.path}" fill="${color}"/></g>
  <text x="${x + tw / 2}" y="${y + th - 13}" font-size="11" text-anchor="middle">${esc(ic.label)}</text>
</g>`;
  });
  return doc(W, H, t, body);
}

function stats(t, s) {
  const items = [
    ["commits", s.commits],
    ["followers", s.followers],
    ["last year", s.lastYear],
    ["stars", s.stars],
    ["repos", s.repos],
  ];
  const H = 232;
  const cell = 9;
  const cols = 6;
  const maxRows = 13;
  const baseY = H - 40;
  const max = Math.max(...items.map((i) => i[1]), 1);
  let body = heading(t, 24, 38, "stats", `gh api users/${config.login}`);
  items.forEach(([label, v], i) => {
    const x0 = 26 + i * 76;
    const rows = v > 0 ? Math.max(1, Math.round((maxRows * Math.log(v + 1)) / Math.log(max + 1))) : 0;
    for (let r = 0; r < rows; r++) {
      const shade = t.ramp[Math.min(t.ramp.length - 1, Math.floor((r / maxRows) * t.ramp.length) + 1)];
      for (let c = 0; c < cols; c++) {
        body += `<rect class="px" x="${x0 + c * cell}" y="${baseY - (r + 1) * cell}" width="${cell - 1.5}" height="${cell - 1.5}" rx="1" fill="${shade}"${delay(0.25 + i * 0.12 + r * 0.06 + c * 0.01)}/>`;
      }
    }
    const topY = baseY - rows * cell - 9;
    body += `<g class="fade"${delay(0.4 + i * 0.12 + rows * 0.06)}><text x="${x0 + (cols * cell) / 2}" y="${topY}" font-size="13" class="b" text-anchor="middle">${fmt(v)}</text></g>`;
    body += `<text x="${x0 + (cols * cell) / 2}" y="${baseY + 20}" font-size="11" class="m" text-anchor="middle">${label}</text>`;
  });
  return doc(HALF, H, t, body);
}

function languages(t, langs) {
  const H = 232;
  const total = langs.reduce((s, l) => s + l[1], 0) || 1;
  const top = langs.slice(0, 5);
  const rest = langs.slice(5).reduce((s, l) => s + l[1], 0);
  const list = rest > 0 ? [...top, ["Other", rest]] : top;
  // 100 squares, shared out by percentage (largest remainder)
  const raw = list.map(([, v]) => (v / total) * 100);
  const counts = raw.map(Math.floor);
  let left = 100 - counts.reduce((a, b) => a + b, 0);
  raw
    .map((v, i) => [v - Math.floor(v), i])
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (left-- > 0) counts[i]++;
    });
  const shades = [t.ramp[4], t.ramp[3], t.ramp[2], t.ramp[1], t.ramp[0], t.muted];
  const cell = 14;
  const gx = 24;
  const gy = 62;
  let body = heading(t, 24, 38, "languages", "gh repo list --json languages");
  let k = 0;
  list.forEach((_, li) => {
    for (let n = 0; n < counts[li]; n++, k++) {
      const x = gx + (k % 10) * cell;
      const y = gy + Math.floor(k / 10) * cell;
      body += `<rect class="px" x="${x}" y="${y}" width="${cell - 2}" height="${cell - 2}" rx="1.5" fill="${shades[li]}"${delay(0.2 + k * 0.012)}/>`;
    }
  });
  list.forEach(([name], li) => {
    const y = gy + 10 + li * 24;
    const pct = ((list[li][1] / total) * 100).toFixed(1);
    body += `<g class="fade"${delay(0.5 + li * 0.12)}>
  <rect x="190" y="${y - 9}" width="10" height="10" rx="1.5" fill="${shades[li]}"/>
  <text x="208" y="${y}" font-size="12">${esc(name)}</text>
  <text x="${HALF - 24}" y="${y}" font-size="12" class="m" text-anchor="end">${pct}%</text>
</g>`;
  });
  return doc(HALF, H, t, body);
}

function streak(t, data) {
  const H = 196;
  const cell = 11;
  const gx = 58;
  const gy = 78;
  const weeks = data.calendar.slice(-53);
  const max = Math.max(1, ...weeks.flat().map((d) => d.contributionCount));
  let body = heading(t, 24, 38, "streak", "git log --since=\"1 year ago\" | wc -l");
  ["Mon", "Wed", "Fri"].forEach((d, i) => {
    body += `<text x="24" y="${gy + (1 + i * 2) * cell + 8}" font-size="9" class="m">${d}</text>`;
  });
  let lastMonth = -1;
  weeks.forEach((week, w) => {
    const first = week[0];
    if (first) {
      const m = new Date(first.date + "T00:00:00Z").getUTCMonth();
      if (m !== lastMonth && w < 51) {
        body += `<text x="${gx + w * cell}" y="${gy - 8}" font-size="9" class="m">${"JanFebMarAprMayJunJulAugSepOctNovDec".slice(m * 3, m * 3 + 3)}</text>`;
        lastMonth = m;
      }
    }
    week.forEach((day) => {
      const dow = new Date(day.date + "T00:00:00Z").getUTCDay();
      const c = day.contributionCount;
      const lvl = c === 0 ? -1 : Math.min(4, Math.floor((Math.sqrt(c) / Math.sqrt(max)) * 4.999));
      const x = gx + w * cell;
      const y = gy + dow * cell;
      if (lvl < 0) body += `<rect x="${x}" y="${y}" width="${cell - 2}" height="${cell - 2}" rx="1.5" fill="${t.empty}"/>`;
      else body += `<rect class="px" x="${x}" y="${y}" width="${cell - 2}" height="${cell - 2}" rx="1.5" fill="${t.ramp[lvl]}"${delay(0.2 + w * 0.035 + dow * 0.01)}/>`;
    });
  });
  const sx = 680;
  const facts = [
    [fmt(data.allTime), "contributions, all time"],
    [`${data.streaks.current} days`, "current streak"],
    [`${data.streaks.longest} days`, "longest streak"],
  ];
  facts.forEach(([big, small], i) => {
    const y = gy + 8 + i * 36;
    body += `<g class="fade"${delay(1.2 + i * 0.2)}>
  <text x="${sx}" y="${y}" font-size="17" class="b ${i === 0 ? "a" : ""}">${esc(big)}</text>
  <text x="${sx}" y="${y + 15}" font-size="10" class="m">${esc(small)}</text>
</g>`;
  });
  body += `<text x="${gx}" y="${H - 18}" font-size="10" class="m">${fmt(data.lastYear)} contributions in the last year</text>`;
  return doc(W, H, t, body);
}

function projectsHead(t) {
  return doc(W, 58, t, heading(t, 24, 36, "projects", `gh repo list --sort stars --limit ${config.projects.length}`));
}

function projectRow(t, p, i) {
  const H = 64;
  const d = 0.15;
  const body = `<g class="px"${delay(d)}><rect x="24" y="22" width="20" height="20" rx="3" fill="${t.accent}"/><rect x="29" y="27" width="10" height="10" rx="1.5" fill="${t.bg}"/></g>
<g class="fade"${delay(d + 0.15)}>
  <text x="60" y="30" font-size="14" class="a b">${esc(p.name)}</text>
  <text x="60" y="49" font-size="12" class="m">${esc(p.description)}</text>
  <text x="${W - 24}" y="30" font-size="11" class="m" text-anchor="end">${esc(p.stack)}</text>
  <text x="${W - 24}" y="49" font-size="11" text-anchor="end">open ↗</text>
</g>`;
  return doc(W, H, t, body);
}

// ---------------------------------------------------------------- main

const data = SAMPLE ? sampleData() : await liveData();
const portrait = await portraitCells(data);
await fs.mkdir(OUT, { recursive: true });

for (const [name, t] of Object.entries(THEMES)) {
  const files = {
    [`header-${name}.svg`]: header(t, portrait),
    [`about-${name}.svg`]: about(t),
    [`stack-${name}.svg`]: stack(t, name),
    [`stats-${name}.svg`]: stats(t, data.stats),
    [`languages-${name}.svg`]: languages(t, data.languages),
    [`streak-${name}.svg`]: streak(t, data),
    [`projects-${name}.svg`]: projectsHead(t),
  };
  config.projects.forEach((p, i) => (files[`project-${p.slug}-${name}.svg`] = projectRow(t, p, i)));
  for (const [file, svg] of Object.entries(files)) await fs.writeFile(path.join(OUT, file), svg);
}
console.log(`Wrote SVGs to ${path.relative(process.cwd(), OUT) || OUT}${SAMPLE ? " (sample data)" : ""}`);
