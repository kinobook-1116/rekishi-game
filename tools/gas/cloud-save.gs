/* 寺子屋クエスト クラウド保存（Apps Script・記録用とは別のプロジェクト）
   - Googleログイン（Google Identity Services の IDトークン）をここで確かめて、
     その人専用の保存ファイル（Driveの「寺子屋クエスト クラウド保存」フォルダ）に、
     ゲームの進み具合（localStorage のキーごとの値と更新時刻）を入れる。
   - デプロイ：ウェブアプリ／次のユーザーとして実行：自分／アクセスできるユーザー：全員
   - 下の CLIENT_ID に、Google Cloud で作った OAuth クライアントID を入れる */
var CLIENT_ID = "ここにクライアントID.apps.googleusercontent.com";
var FOLDER_NAME = "寺子屋クエスト クラウド保存";
var SESSION_DAYS = 180;
var ALLOW = []; // 空なら全員。["@seig-boys.jp", "kino1116@gmail.com"] のように書くとそのドメイン・人だけ

function doGet() { return out({ ok: true, app: "terakoya-cloud" }); }

function doPost(e) {
  var req = {};
  try { req = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, err: "bad json" }); }
  try {
    if (req.op === "login") return out(login(req.idToken));
    var s = session(req.token);
    if (!s) return out({ ok: false, err: "login" });
    if (req.op === "pull") return out({ ok: true, data: load(s.sub).data, user: s });
    if (req.op === "push") return out(push(s, req.items || {}, req.backup));
    if (req.op === "logout") { PropertiesService.getScriptProperties().deleteProperty("s:" + req.token); return out({ ok: true }); }
    return out({ ok: false, err: "op" });
  } catch (x) { return out({ ok: false, err: String(x) }); }
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function login(idToken) {
  if (!idToken) return { ok: false, err: "no token" };
  var r = UrlFetchApp.fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(idToken), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return { ok: false, err: "token" };
  var t = JSON.parse(r.getContentText());
  if (t.aud !== CLIENT_ID) return { ok: false, err: "aud" };
  if (String(t.email_verified) !== "true") return { ok: false, err: "email" };
  if (+t.exp * 1000 < Date.now()) return { ok: false, err: "expired" };
  var email = String(t.email || "").toLowerCase();
  if (ALLOW.length && !ALLOW.some(function (a) { return a.charAt(0) === "@" ? email.slice(-a.length) === a : email === a; }))
    return { ok: false, err: "allow" };
  var user = { sub: t.sub, email: email, name: t.name || t.given_name || email.split("@")[0] };
  var token = Utilities.getUuid() + Utilities.getUuid().slice(0, 8);
  user.exp = Date.now() + SESSION_DAYS * 864e5;
  PropertiesService.getScriptProperties().setProperty("s:" + token, JSON.stringify(user));
  var d = load(user.sub);
  if (!d.email) { d.email = email; d.name = user.name; d.created = new Date().toISOString(); save(user.sub, d); }
  return { ok: true, token: token, user: { email: email, name: user.name }, data: d.data };
}

function session(token) {
  if (!token) return null;
  var p = PropertiesService.getScriptProperties(), v = p.getProperty("s:" + token);
  if (!v) return null;
  var s = JSON.parse(v);
  if (s.exp < Date.now()) { p.deleteProperty("s:" + token); return null; }
  return s;
}

/* items = { key: { v: 文字列 or null(消した), t: 更新時刻ms } }。新しい方を残す */
function push(s, items, backup) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var d = load(s.sub), n = 0;
    Object.keys(items).forEach(function (k) {
      var it = items[k]; if (!it || typeof it.t !== "number") return;
      var cur = d.data[k];
      if (!cur || it.t >= cur.t) { d.data[k] = { v: it.v === undefined ? null : it.v, t: it.t }; n++; }
    });
    if (backup && typeof backup === "object" && Object.keys(backup).length) {
      d.backups = (d.backups || []).concat([{ at: new Date().toISOString(), items: backup }]).slice(-20);
    }
    d.updated = new Date().toISOString();
    save(s.sub, d);
    return { ok: true, n: n };
  } finally { lock.releaseLock(); }
}

function folder() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty("folder");
  if (id) { try { return DriveApp.getFolderById(id); } catch (x) { } }
  var f = DriveApp.createFolder(FOLDER_NAME); p.setProperty("folder", f.getId()); return f;
}
function file(sub, create) {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty("f:" + sub);
  if (id) { try { return DriveApp.getFileById(id); } catch (x) { } }
  if (!create) return null;
  var f = folder().createFile(sub + ".json", "{}", "application/json");
  p.setProperty("f:" + sub, f.getId()); return f;
}
function load(sub) {
  var f = file(sub, false), d = {};
  if (f) { try { d = JSON.parse(f.getBlob().getDataAsString("UTF-8")) || {}; } catch (x) { d = {}; } }
  d.data = d.data || {};
  return d;
}
function save(sub, d) { file(sub, true).setContent(JSON.stringify(d)); }

/* はじめに1回、エディタでこれを実行して権限を許可する */
function setup() { folder(); Logger.log("OK: " + folder().getUrl()); }
