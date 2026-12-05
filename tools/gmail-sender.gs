/**
 * Pixelift Studio — purchase email sender (Google Apps Script)
 *
 * Sends emails from YOUR Gmail when the website asks (purchase links and
 * personal offers) and saves every "Get the code" form entry to a Google
 * Sheet called "Pixelift leads" in your Drive.
 *
 * Setup (about 5 minutes):
 *  1. Go to https://script.google.com → New project. Delete the sample code and paste this file.
 *  2. Replace CHANGE_ME below with a long random password (the same value goes into the
 *     Cloudflare secret EMAIL_SCRIPT_TOKEN). Never commit the real password to GitHub.
 *  3. Deploy → New deployment → type "Web app"
 *       Execute as: Me      Who has access: Anyone
 *     Click Deploy and allow access (Advanced → Go to project → Allow).
 *  4. Copy the Web app URL (ends in /exec) into the Cloudflare secret EMAIL_SCRIPT_URL.
 *  5. Run setupLeadsSheet once from the editor to create the leads sheet and allow access.
 *  6. Run setupReminders once: every hour it emails people whose offer is about to
 *     expire and who haven't bought yet (one reminder per person).
 *
 * Updating an existing deployment: paste the new code, Save, then
 * Deploy → Manage deployments → ✏️ → Version: New version → Deploy (the URL stays the same).
 *
 * Gmail limits: about 100 emails/day on a free account, 1,500/day on Google Workspace.
 */

var TOKEN = "CHANGE_ME";
// Where to send "new form entry" and "new sale" alerts. Set it to your own email in
// your copy of this script only — never commit your real address.
var NOTIFY_EMAIL = "you@example.com";

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (!TOKEN || TOKEN === "CHANGE_ME" || d.token !== TOKEN) return out({ ok: false, error: "unauthorised" });
    if (!d.to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.to)) return out({ ok: false, error: "bad recipient" });

    var opts = { to: d.to, subject: String(d.subject || "Your download"), htmlBody: String(d.html || ""), body: String(d.text || ""), name: d.name || "Pixelift Studio" };
    if (d.replyTo) opts.replyTo = d.replyTo;
    MailApp.sendEmail(opts);
    if (d.lead) { try { logLead(d.lead); } catch (err) {} try { notifyLead(d.lead); } catch (err) {} }
    if (d.sale) { try { logSale(d.sale); } catch (err) {} try { notifySale(d.sale); } catch (err) {} }
    return out({ ok: true, remaining: MailApp.getRemainingDailyQuota() });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function doGet() {
  return out({ ok: true, service: "pixelift-mailer" });
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

var LEAD_HEADERS = ["Date", "Name", "Email", "Source", "Offer link", "Offer expires", "Reminder sent"];

/** Adds a row to the "Pixelift leads" sheet (created on first use). */
function logLead(l) {
  var sheet = leadsSheet();
  sheet.appendRow([new Date(), String(l.name || ""), String(l.email || ""), String(l.src || ""),
    String(l.link || ""), l.expires ? new Date(l.expires) : "", ""]);
}

function leadsSheet() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty("LEADS_SHEET_ID"), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) {} }
  if (!ss) {
    ss = SpreadsheetApp.create("Pixelift leads");
    props.setProperty("LEADS_SHEET_ID", ss.getId());
    var sh = ss.getSheets()[0];
    sh.appendRow(LEAD_HEADERS);
    sh.setFrozenRows(1);
  }
  var first = ss.getSheets()[0];
  // Older sheets only had 4 columns: add the new headers once.
  if (first.getRange(1, 5).getValue() === "") first.getRange(1, 1, 1, LEAD_HEADERS.length).setValues([LEAD_HEADERS]);
  return first;
}

/**
 * Runs every hour (see setupReminders). Emails each lead once, 24 hours after the form,
 * if their offer hasn't expired and their email isn't in the Sales tab.
 */
function sendReminders() {
  var sheet = leadsSheet(), ss = sheet.getParent();
  var rows = sheet.getDataRange().getValues();
  var bought = {};
  var sales = ss.getSheetByName("Sales");
  if (sales) sales.getDataRange().getValues().slice(1).forEach(function (r) { bought[String(r[2]).toLowerCase()] = true; });
  var now = Date.now(), DAY = 24 * 3600 * 1000;
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i], when = r[0], name = r[1], email = String(r[2] || "").toLowerCase(), link = r[4], expires = r[5], done = r[6];
    if (done || !link || !email || !(when instanceof Date) || !(expires instanceof Date)) continue;
    if (now - when.getTime() < DAY || now > expires.getTime() - 30 * 60 * 1000) continue; // too early, or about to expire
    if (bought[email]) { sheet.getRange(i + 1, 7).setValue("bought — skipped"); continue; }
    if (MailApp.getRemainingDailyQuota() < 5) break;
    var hours = Math.max(1, Math.round((expires.getTime() - now) / 3600000));
    sendReminderEmail(email, name, link, hours);
    sheet.getRange(i + 1, 7).setValue(new Date());
  }
}

function sendReminderEmail(to, name, link, hours) {
  var first = String(name || "").split(" ")[0] || "there";
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var html = '<div style="max-width:560px;margin:0 auto;padding:24px 16px;font-family:Arial,Helvetica,sans-serif;color:#222;font-size:15px;line-height:1.6">' +
    "<p>Hi " + esc(first) + ",</p>" +
    "<p>Just a quick reminder: your personal price of <b>₹1,000</b> for the <b>Motion Dashboard</b> source code (15 animations, HTML, CSS &amp; JS) expires in about <b>" + hours + " hours</b>.</p>" +
    '<p><a href="' + esc(link) + '" style="color:#5b3fd6;font-weight:bold">Get Motion Dashboard for ₹1,000</a></p>' +
    '<p style="font-size:13px;color:#555">After that the price goes back to ₹2,500. Use this same email address at checkout.</p>' +
    "<p>If you have any questions, just reply to this email.</p><p>Thanks,<br>Pixelift Studio</p>" +
    '<p style="font-size:12px;color:#888">You\'re receiving this because you asked for the Motion Dashboard code on pixeliftstudio.uk. This is the only reminder.</p></div>';
  var text = "Hi " + first + ",\n\nJust a quick reminder: your personal price of ₹1,000 for the Motion Dashboard source code expires in about " + hours +
    " hours.\n\n" + link + "\n\nAfter that the price goes back to ₹2,500. Use this same email address at checkout.\n\nThanks,\nPixelift Studio";
  MailApp.sendEmail({ to: to, subject: "Your ₹1,000 offer expires in " + hours + " hours", htmlBody: html, body: text, name: "Pixelift Studio" });
}

/** Run once from the editor: checks for reminders every hour. Safe to run again. */
function setupReminders() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "sendReminders") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("sendReminders").timeBased().everyHours(1).create();
  leadsSheet();
  Logger.log("Reminders are on: checked every hour.");
}

/** Adds a row to the "Sales" tab of the same sheet. */
function logSale(x) {
  var ss = leadsSheet().getParent();
  var sh = ss.getSheetByName("Sales");
  if (!sh) { sh = ss.insertSheet("Sales"); sh.appendRow(["Date", "Name", "Email", "Product", "Amount (₹)", "Payment ID", "Source", "Price type"]); sh.setFrozenRows(1); }
  sh.appendRow([new Date(), x.name || "", x.email || "", x.product || "", x.amount || "", x.payment_id || "", x.src || "", x.offer || ""]);
}

function notifyLead(l) {
  if (!NOTIFY_EMAIL || NOTIFY_EMAIL === "you@example.com") return;
  MailApp.sendEmail(NOTIFY_EMAIL, "New form entry: " + (l.name || "someone") + " (" + (l.src || "direct") + ")",
    "Someone asked for the code on pixeliftstudio.uk\n\nName: " + (l.name || "") + "\nEmail: " + (l.email || "") + "\nFrom: " + (l.src || "direct") +
    "\n\nThey've been sent a personal ₹1,000 offer link (valid 48 hours).");
}

function notifySale(x) {
  if (!NOTIFY_EMAIL || NOTIFY_EMAIL === "you@example.com") return;
  MailApp.sendEmail(NOTIFY_EMAIL, "New sale: ₹" + x.amount + " — " + (x.name || x.email || "buyer"),
    "New purchase on pixeliftstudio.uk\n\nProduct: " + (x.product || "") + "\nAmount: ₹" + x.amount + " (" + (x.offer || "") + ")\nName: " + (x.name || "") +
    "\nEmail: " + (x.email || "") + "\nFrom: " + (x.src || "direct") + "\nPayment ID: " + (x.payment_id || "") + "\n\nThe buyer has been emailed their download link.");
}

/** Run once from the editor: creates the leads sheet and asks for Sheets permission. */
function setupLeadsSheet() {
  var sheet = leadsSheet();
  Logger.log("Leads sheet: " + sheet.getParent().getUrl());
}

/** Run this once from the editor to grant Gmail permission and send yourself a test email. */
function testSend() {
  MailApp.sendEmail(Session.getActiveUser().getEmail(), "Pixelift mailer test", "It works!");
}
