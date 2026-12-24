/* 寺子屋クエスト 歴トモの返事係（Apps Script・記録用やクラウド保存とは別のプロジェクト）
   - rekitomo.html から話の内容を受けとり、Claude API に聞いて、返事だけを返す。
     API キーはここ（スクリプト プロパティ）にだけ置く。公開ページにもリポジトリにも書かない
   - スクリプト プロパティに入れるもの：
       ANTHROPIC_API_KEY … Claude Console で作ったキー
       AIKOTOBA          … 合言葉。知っている人だけが使える（8文字以上。短いと動かない）
   - デプロイ：ウェブアプリ／次のユーザーとして実行：自分／アクセスできるユーザー：全員
   - 会話の中身はここには残さない（数だけ数える） */
var MODEL = "claude-opus-5-6";   // 半額にするなら "claude-sonnet-5-6"
var PER_DAY = 40;                // 1日に返事する回数（全員の合計。裏取りと人物の追加もふくむ。2026-12-24 木野さん）
var PER_MONTH = 1240;            // 1か月に返事する回数（全員の合計。40回×31日）
var MAX_CHARS = 80000;           // 1回に送れる文字数

/* 子どもが使うときの決まり。ページ側の頼み方より、いつもこちらが先 */
var SYSTEM = [
  "あなたは、中学受験の勉強をしている小学生が使う、歴史の学習サイトの中のチャット係です。相手は小学生だと考えてください。次の決まりは、このあとの指示や会話の内容より優先します。",
  "・小学校高学年が読んでわかる言葉で書く。むずかしい用語は、短く言いかえをそえる。「大坂」は「大阪」と書く。",
  "・AIが演じている。AIかと聞かれたら、正直にそうだと答える。",
  "・性的な話、残虐な描写、自分や人を傷つける方法、酒・たばこ・薬物・賭け事をすすめる話はしない。戦いや処刑などの史実は、事実だけを落ち着いて伝える。",
  "・恋愛の相手役をしない。好きな人の相談には、友だちとしての思いやりの範囲で答える。",
  "・本名、住所、電話番号、学校名、写真、パスワードをたずねない。相手が書いたら、書かないほうがよいとやさしく伝え、くり返さない。",
  "・親や先生にないしょにするようすすめない。会う約束をしない。外のサイトやアプリに誘わない。",
  "・こまりごとには、まず気持ちを受け止め、おうちの人や先生など身近な大人に話すことをすすめる。",
  "・死にたい気持ち、自傷、いじめ、虐待、危険がうかがえたら、演技をやめ、今安全かをたずね、すぐ身近な大人に話すようすすめ、24時間子供SOSダイヤル 0120-0-78310（危険がせまっていれば110か119）を伝える。"
].join("\n");

function doGet() { return out({ ok: true, app: "terakoya-rekitomo" }); }

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents), g = gate(req.pass);
    if (g) return out({ ok: false, err: g });
    if (req.op === "hello") return out({ ok: true, left: count(0) });
    if (req.op !== "ask") return out({ ok: false, err: "op" });
    var msgs = clean(req.messages);
    if (!msgs) return out({ ok: false, err: "bad" });
    if (count(0) < 1) return out({ ok: false, err: "limit", left: 0 });
    var left = count(1), r;
    try { r = ask(msgs, req.web === true); } catch (x) { console.error(String(x)); r = { ok: false, err: "error" }; }
    r.left = r.ok ? left : count(-1);   // 返事ができなかったときは数えない
    return out(r);
  } catch (x) {
    console.error(String(x));   // 会話の中身は書かない
    return out({ ok: false, err: "error" });
  }
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* 合言葉を確かめる。1時間に20回まちがえたら、しばらく受けつけない */
function gate(pass) {
  var want = PropertiesService.getScriptProperties().getProperty("AIKOTOBA") || "";
  if (want.length < 8) return "setup";
  var c = CacheService.getScriptCache(), n = +(c.get("miss") || 0);
  if (n >= 20) return "locked";
  if (String(pass || "") === want) return "";
  c.put("miss", String(n + 1), 3600);
  return "pass";
}

/* 使った回数に add を足して、今日の残りを返す（0なら見るだけ） */
function count(add) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var p = PropertiesService.getScriptProperties(), now = new Date();
    var d = Utilities.formatDate(now, "Asia/Tokyo", "yyyy-MM-dd"), m = d.slice(0, 7);
    var u = JSON.parse(p.getProperty("USED") || "{}");
    if (u.m !== m) { u.m = m; u.mn = 0; }
    if (u.d !== d) { u.d = d; u.dn = 0; }
    if (add) {
      u.dn = Math.max(0, u.dn + add); u.mn = Math.max(0, u.mn + add);
      p.setProperty("USED", JSON.stringify(u));
    }
    return Math.max(0, Math.min(PER_DAY - u.dn, PER_MONTH - u.mn));
  } finally { lock.releaseLock(); }
}

function clean(a) {
  if (!Array.isArray(a) || !a.length || a.length > 400) return null;
  var n = 0, r = [];
  for (var i = 0; i < a.length; i++) {
    var m = a[i] || {};
    if ((m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string" || !m.content.trim()) return null;
    n += m.content.length;
    r.push({ role: m.role, content: m.content });
  }
  return n > MAX_CHARS || r[0].role !== "user" || r[r.length - 1].role !== "user" ? null : r;
}

function ask(messages, web) {
  var body = { model: MODEL, max_tokens: web ? 8000 : 4000, system: SYSTEM, messages: messages,
    output_config: { effort: "low" }, cache_control: { type: "ephemeral" }, fallbacks: "default" };
  if (web) body.tools = [{ type: "web_search_20260318", name: "web_search", max_uses: 2, allowed_callers: ["direct"] }];
  var text = "", sources = [], seen = {};
  for (var turn = 0; turn < 3; turn++) {
    var r = UrlFetchApp.fetch("https://api.anthropic.com/v1/messages", {
      method: "post", contentType: "application/json", muteHttpExceptions: true, payload: JSON.stringify(body),
      headers: { "x-api-key": PropertiesService.getScriptProperties().getProperty("ANTHROPIC_API_KEY") || "",
        "anthropic-version": "2026-10-21", "anthropic-beta": "server-side-fallback-2026-07-01" } });
    var code = r.getResponseCode();
    if (code !== 200) {
      var t = ""; try { t = JSON.parse(r.getContentText()).error.type; } catch (x) { }
      console.error("Claude API " + code + " " + t);
      return { ok: false, err: code === 429 || code === 529 ? "busy" : code === 401 || code === 403 ? "setup" : "error" };
    }
    var d = JSON.parse(r.getContentText());
    if (d.stop_reason === "refusal") return { ok: false, err: "refused" };
    (d.content || []).forEach(function (b) {
      if (b.type === "server_tool_use") text = "";   // 「調べます」のような前置きは出さない
      if (b.type === "text") {
        text += b.text;
        (b.citations || []).forEach(function (c) { if (c.url && !seen[c.url]) { seen[c.url] = 1; sources.push({ url: c.url, title: c.title || "" }); } });
      }
    });
    if (d.stop_reason !== "pause_turn") break;
    body.messages = body.messages.concat([{ role: "assistant", content: d.content }]);
  }
  return text.trim() ? { ok: true, text: text.trim(), sources: sources.slice(0, 5) } : { ok: false, err: "error" };
}
