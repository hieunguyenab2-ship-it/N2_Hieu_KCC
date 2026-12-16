// =========================================================================
// N2 NGỮ PHÁP — LOCK SCREEN & HOME SCREEN WIDGET CHO IPHONE (SCRIPTABLE)
// =========================================================================
// 1. Đổi đường link bên dưới thành link GitHub Pages chứa web Ngữ pháp của bạn:
const WEB_APP_URL = "https://<TEN-GITHUB-CUA-BAN>.github.io/<TEN-REPO>/n2-nguphap-all-1-21-cloud.html";
const JSON_URL    = "https://<TEN-GITHUB-CUA-BAN>.github.io/<TEN-REPO>/grammar-n2.json";

// 2. Bộ lọc bài học (tùy chọn):
// - Để trống "" để lấy ngẫu nhiên cả 21 bài (144 mẫu ngữ pháp)
// - Hoặc điền ở mục "Parameter" khi cấu hình Widget trên iPhone:
//   Ví dụ: "5" (chỉ Bài 5) hoặc "1-10" (từ Bài 1 đến Bài 10)
const DEFAULT_FILTER = "";
// =========================================================================

const CACHE_FILE = "n2_nguphap_cache.json";
const fm = FileManager.local();
const cachePath = fm.joinPath(fm.documentsDirectory(), CACHE_FILE);

async function loadGrammar() {
  let data = null;
  let needRefresh = true;

  if (fm.fileExists(cachePath)) {
    try {
      data = JSON.parse(fm.readString(cachePath));
      const modDate = fm.modificationDate(cachePath);
      if (modDate && (Date.now() - modDate.getTime() < 24 * 60 * 60 * 1000)) {
        needRefresh = false;
      }
    } catch (e) {}
  }

  if (needRefresh || !data) {
    try {
      const req = new Request(JSON_URL);
      req.timeoutInterval = 8;
      const fresh = await req.loadJSON();
      if (Array.isArray(fresh) && fresh.length > 0) {
        data = fresh;
        fm.writeString(cachePath, JSON.stringify(fresh));
      }
    } catch (e) {}
  }

  if (!data || !data.length) {
    return [{
      id: 1, b: 1, part: "Bài 1.1",
      g: "〜一方だ", r: "〜いっぽうだ",
      vi: "Càng ngày càng...",
      conn: "Vる ＋ 一方だ",
      ex: "留学生の数は増える一方だ。",
      ex_vi: "Số du học sinh ngày càng tăng (Hãy sửa link JSON_URL)"
    }];
  }
  return data;
}

function filterByParam(list, param) {
  const p = (param || DEFAULT_FILTER || "").trim();
  if (!p) return list;
  if (p.includes("-")) {
    const [a, b] = p.split("-").map(Number);
    if (!isNaN(a) && !isNaN(b)) {
      const res = list.filter(x => x.b >= a && x.b <= b);
      return res.length ? res : list;
    }
  }
  const single = Number(p);
  if (!isNaN(single)) {
    const res = list.filter(x => x.b === single);
    return res.length ? res : list;
  }
  return list;
}

function pickGrammar(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function createWidget(item) {
  const w = new ListWidget();
  w.url = WEB_APP_URL;
  w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);

  const family = config.widgetFamily || "accessoryRectangular";

  if (family === "accessoryInline") {
    const line = w.addText(`${item.g} : ${item.vi}`);
    line.font = Font.semiboldSystemFont(13);
    return w;
  }

  if (family === "accessoryRectangular") {
    w.setPadding(2, 2, 2, 2);

    const row1 = w.addText(`${item.g}  •  ${item.vi}`);
    row1.font = Font.boldSystemFont(14);
    row1.lineLimit = 1;
    row1.minimumScaleFactor = 0.72;

    w.addSpacer(2);

    const row2 = w.addText(`接続: ${item.conn}`);
    row2.font = Font.mediumSystemFont(11.5);
    row2.lineLimit = 1;
    row2.minimumScaleFactor = 0.75;

    w.addSpacer(2);

    const row3 = w.addText(`N2 Ngữ pháp • Bài ${item.b} • ${item.ex}`);
    row3.font = Font.regularSystemFont(10.5);
    row3.textOpacity = 0.8;
    row3.lineLimit = 1;

    return w;
  }

  // Home Screen Widget (Small / Medium / Large)
  const bg = new LinearGradient();
  bg.locations = [0, 1];
  bg.colors = [new Color("#131b2e"), new Color("#3b0764")];
  w.backgroundGradient = bg;
  w.setPadding(14, 15, 14, 15);

  const badge = w.addText(`N2 NGỮ PHÁP • BÀI ${item.b} (${item.part})`);
  badge.font = Font.boldSystemFont(10);
  badge.textColor = new Color("#c084fc");
  badge.lineLimit = 1;

  w.addSpacer(5);

  const gText = w.addText(item.g);
  gText.font = Font.blackSystemFont(family === "small" ? 20 : 24);
  gText.textColor = Color.white();
  gText.lineLimit = 1;
  gText.minimumScaleFactor = 0.7;

  w.addSpacer(3);

  const viText = w.addText(item.vi);
  viText.font = Font.boldSystemFont(14);
  viText.textColor = new Color("#34d399");
  viText.lineLimit = 1;
  viText.minimumScaleFactor = 0.75;

  w.addSpacer(5);

  const connText = w.addText(`🔗 ${item.conn}`);
  connText.font = Font.mediumSystemFont(11.5);
  connText.textColor = new Color("#ddd6fe");
  connText.lineLimit = 1;
  connText.minimumScaleFactor = 0.75;

  if (family !== "small" && item.ex) {
    w.addSpacer(8);
    const exText = w.addText(`例: ${item.ex} — ${item.ex_vi}`);
    exText.font = Font.regularSystemFont(12);
    exText.textColor = new Color("#e2e8f0");
    exText.lineLimit = 2;
    exText.minimumScaleFactor = 0.85;
  }

  return w;
}

const allGrammar = await loadGrammar();
const filtered = filterByParam(allGrammar, args.widgetParameter);
const picked = pickGrammar(filtered);
const widget = createWidget(picked);

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentAccessoryRectangular();
}
Script.complete();
