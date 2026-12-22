/**
 * George Digital — Zero-Code Multi-Video Lead Capture + Auto-Email + Dashboard + Prompts CMS
 *
 * HOW IT WORKS:
 * - "Leads" (Sheet1): Stores every signup (Timestamp | First Name | Email | Role | Source)
 * - "Dashboard": Live auto-updating KPIs & charts per YouTube video
 * - "Prompts": Your zero-code CMS! Add 1 row for any future YouTube video and BOTH
 *              your Vercel landing page AND automated email update instantly!
 *
 * ONE-TIME SETUP:
 * 1. Paste this entire file into Google Sheets -> Extensions -> Apps Script.
 * 2. Press Ctrl+S to save.
 * 3. Select "buildDashboard" in the top toolbar dropdown and click Run (creates Dashboard + Prompts tabs).
 * 4. Click Deploy -> Manage deployments -> Edit (pencil) -> Version: New version -> Deploy.
 */

var CONTACT_LINK = 'https://wa.me/2348110454293';

var DEFAULT_PROMPTS = [
  [
    'pos-video',
    'Build a Real Offline POS & Inventory App',
    'Get the exact step-by-step Phase 0 to Phase 10 Master Prompt Pack used on George Digital to build a white-label POS system that sells, prints receipts, and auto-syncs with zero internet.',
    'Complete Phase 0–10 Prompts: Copy and direct your AI step-by-step|Offline-First + Idempotent Sync: Zero duplicate sales & append-only stock ledger|Production Retail Features: Roles, 58mm/80mm receipts, barcodes & reports|Instant Access: Open immediately on screen + backup copy in your inbox',
    'Your Free Phase 0–10 Offline POS Prompt Pack (George Digital)',
    'https://docs.google.com/document/d/1xHhDyI8A_tDwDR9voMdUS9QJ5EH0-fuc9sfmFFKAcHU/edit?tab=t.0#heading=h.d7yr35b59fvq',
  ],
  [
    '100vs1000-video',
    'Go From $100 Toy Apps to $10,000 Production Software',
    'Get the exact Phase 0 to Phase 10 Master Prompt Pack behind the $10,000 Offline-First POS & Inventory system from the video.',
    'Complete Phase 0–10 Architecture Prompts: No broken 1-prompt toys|Offline-First + Idempotent Sync: Survives Wi-Fi loss & refreshes|Strict Server RBAC & Append-Only Ledger: Built for real businesses|Instant Access: Open immediately on screen + backup copy in your inbox',
    'Your Free $10,000 Offline POS Prompt Pack (George Digital)',
    'https://docs.google.com/document/d/1xHhDyI8A_tDwDR9voMdUS9QJ5EH0-fuc9sfmFFKAcHU/edit?tab=t.0#heading=h.d7yr35b59fvq',
  ],
  [
    'hospital-video',
    'Build a Real Hospital Management System',
    'Get the exact step-by-step Phase 0 to Phase 8 Master Prompt Pack used on George Digital to build ClinicOS — a white-label hospital system with allergy safety guards, triage, pharmacy stock, and billing.',
    'Complete Phase 0–8 Prompts: Direct your AI phase-by-phase for real clinics|Strict 5-Role Clinical RBAC: Admin, Doctor, Nurse, Pharmacist & Receptionist|Patient Safety & Allergy Guard: 2-second lookup & red allergy conflict warnings|Pharmacy Ledger & Billing: Append-only drug stock, expiry alerts & receipts',
    'Your Free Phase 0–8 Hospital Management System Prompt Pack (George Digital)',
    'https://docs.google.com/document/d/19obzwJAsYDl9-flo_ZrJnySzJYk6m8RFSqJYRBDRlrk/edit?usp=sharing',
  ],
];

function getLeadsSheet_(ss) {
  var sheets = ss.getSheets();
  for (var i = 0; i < sheets.length; i++) {
    var name = sheets[i].getName();
    if (name !== 'Dashboard' && name !== 'Prompts') {
      return sheets[i];
    }
  }
  return sheets[0];
}

function ensurePromptsSheet_(ss) {
  var sheet = ss.getSheetByName('Prompts');
  if (!sheet) {
    sheet = ss.insertSheet('Prompts');
    sheet.getRange('A1:F1')
      .setValues([['Source', 'Headline', 'Subtitle', 'Bullets (separated by |)', 'Email Subject', 'Google Docs Link']])
      .setBackground('#0F172A')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.getRange(2, 1, DEFAULT_PROMPTS.length, 6).setValues(DEFAULT_PROMPTS);
    sheet.setColumnWidth(1, 150);
    sheet.setColumnWidth(2, 260);
    sheet.setColumnWidth(3, 320);
    sheet.setColumnWidth(4, 340);
    sheet.setColumnWidth(5, 260);
    sheet.setColumnWidth(6, 300);
  }
  return sheet;
}

function findPromptBySource_(ss, source) {
  var sheet = ensurePromptsSheet_(ss);
  var rows = sheet.getDataRange().getValues();
  var target = String(source || 'pos-video').trim().toLowerCase();
  var fallback = null;

  for (var i = 1; i < rows.length; i++) {
    var rowSource = String(rows[i][0] || '').trim().toLowerCase();
    if (!rowSource) continue;
    var entry = {
      source: rowSource,
      headline: String(rows[i][1] || '').trim(),
      subtitle: String(rows[i][2] || '').trim(),
      bullets: String(rows[i][3] || '')
        .split('|')
        .map(function (b) { return b.trim(); })
        .filter(Boolean),
      emailSubject: String(rows[i][4] || '').trim(),
      docUrl: String(rows[i][5] || '').trim(),
    };
    if (!fallback) fallback = entry;
    if (rowSource === target) return entry;
  }

  return fallback || {
    source: 'pos-video',
    headline: DEFAULT_PROMPTS[0][1],
    subtitle: DEFAULT_PROMPTS[0][2],
    bullets: DEFAULT_PROMPTS[0][3].split('|'),
    emailSubject: DEFAULT_PROMPTS[0][4],
    docUrl: DEFAULT_PROMPTS[0][5],
  };
}

/**
 * Dynamic CMS endpoint: Vercel calls GET ?source=hotel-video to load the live writeup & doc link.
 */
function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var source = (e && e.parameter && e.parameter.source) ? e.parameter.source : 'pos-video';
    var prompt = findPromptBySource_(ss, source);
    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, prompt: prompt })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var firstName = String(data.firstName || '').trim();
    var email = String(data.email || '').trim().toLowerCase();
    var role = String(data.role || 'Student').trim();
    var source = String(data.source || 'pos-video').trim().toLowerCase();
    var timestamp = data.submittedAt || new Date().toISOString();

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = getLeadsSheet_(ss);
    sheet.appendRow([timestamp, firstName, email, role, source]);

    var prompt = findPromptBySource_(ss, source);
    var emailed = false;

    if (email && prompt.docUrl) {
      try {
        var subject = prompt.emailSubject || ('Your Free Prompt Pack: ' + prompt.headline + ' (George Digital)');
        var body =
          'Hi ' + firstName + ',\n\n' +
          'Thanks for watching the video! Here is your ' + (prompt.headline || 'Master Prompt Pack') + ':\n\n' +
          prompt.docUrl + '\n\n' +
          'Quick tip: Paste one phase at a time, inspect what the AI builds after every phase, and direct it like a product lead.\n\n' +
          'Want a custom POS, Hospital, Hotel, or School system built for your business — or want to learn AI app building step-by-step?\n' +
          'Reach out here: ' + CONTACT_LINK + '\n\n' +
          'Best,\nGeorge Digital';

        MailApp.sendEmail({
          to: email,
          subject: subject,
          body: body,
        });
        emailed = true;
      } catch (mailErr) {
        emailed = false;
      }
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, emailed: emailed, docUrl: prompt.docUrl })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 1-CLICK MODERN DASHBOARD + PROMPTS CMS BUILDER
 */
function buildDashboard() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ensurePromptsSheet_(ss);

  var leadsSheet = getLeadsSheet_(ss);
  var rawName = leadsSheet.getName();
  var safeRef = "'" + rawName.replace(/'/g, "''") + "'";

  leadsSheet.getRange('A1:E1')
    .setBackground('#0F172A')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');
  leadsSheet.setFrozenRows(1);

  var dash = ss.getSheetByName('Dashboard');
  if (dash) {
    var existingCharts = dash.getCharts();
    for (var c = 0; c < existingCharts.length; c++) {
      dash.removeChart(existingCharts[c]);
    }
    dash.clear();
  } else {
    dash = ss.insertSheet('Dashboard', 0);
  }

  dash.setHiddenGridlines(true);
  dash.setColumnWidth(1, 220);
  dash.setColumnWidth(2, 160);
  dash.setColumnWidth(3, 180);
  dash.setColumnWidth(4, 180);
  dash.setColumnWidth(5, 180);
  dash.setColumnWidth(6, 180);

  dash.getRange('A1:F1').merge()
    .setValue('GEORGE DIGITAL  ·  YOUTUBE LEADS & CLIENT DASHBOARD')
    .setBackground('#0B0D0E')
    .setFontColor('#F7F4EE')
    .setFontSize(14)
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  dash.setRowHeight(1, 46);

  dash.getRange('A2:F2').merge()
    .setValue('Auto-updates live from "' + rawName + '" whenever a viewer requests a prompt pack. Add new videos in the "Prompts" tab!')
    .setBackground('#14181A')
    .setFontColor('#94A3B8')
    .setFontSize(9)
    .setVerticalAlignment('middle');
  dash.setRowHeight(2, 24);
  dash.setRowHeight(3, 14);

  var kpis = [
    { col: 1, label: 'TOTAL LEADS', formula: '=COUNTA(' + safeRef + '!C2:C)', bg: '#1E4D3B', fg: '#FFFFFF', fmt: '#,##0' },
    { col: 2, label: 'STUDENTS', formula: '=COUNTIF(' + safeRef + '!D2:D,"*Student*")', bg: '#1D4ED8', fg: '#FFFFFF', fmt: '#,##0' },
    { col: 3, label: 'BUSINESS CLIENTS', formula: '=COUNTIF(' + safeRef + '!D2:D,"*Client*")', bg: '#D9531E', fg: '#FFFFFF', fmt: '#,##0' },
    { col: 4, label: 'LEADS TODAY', formula: '=COUNTIF(' + safeRef + '!A2:A,TEXT(TODAY(),"yyyy-mm-dd")&"*")', bg: '#0F766E', fg: '#FFFFFF', fmt: '#,##0' },
    { col: 5, label: 'CLIENT SHARE %', formula: '=IFERROR(COUNTIF(' + safeRef + '!D2:D,"*Client*")/COUNTA(' + safeRef + '!C2:C),0)', bg: '#334155', fg: '#FFFFFF', fmt: '0.0%' },
  ];

  dash.setRowHeight(4, 24);
  dash.setRowHeight(5, 42);
  for (var k = 0; k < kpis.length; k++) {
    var card = kpis[k];
    dash.getRange(4, card.col)
      .setValue(card.label)
      .setBackground(card.bg)
      .setFontColor('#E2E8F0')
      .setFontSize(9)
      .setFontWeight('bold')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('bottom');
    dash.getRange(5, card.col)
      .setFormula(card.formula)
      .setNumberFormat(card.fmt)
      .setBackground(card.bg)
      .setFontColor(card.fg)
      .setFontSize(20)
      .setFontWeight('bold')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle');
  }

  dash.setRowHeight(6, 18);

  dash.getRange('A7:B7').merge()
    .setValue('LEADS BY YOUTUBE VIDEO')
    .setBackground('#0F172A')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');
  dash.getRange('A8').setFormula(
    '=IFERROR(QUERY(' + safeRef + '!A2:E,"SELECT E, COUNT(C) WHERE C IS NOT NULL GROUP BY E ORDER BY COUNT(C) DESC LABEL E \'Video Source\', COUNT(C) \'Total Leads\'"),"No leads yet")'
  );

  dash.getRange('D7:F7').merge()
    .setValue('STUDENTS VS. CLIENTS BY VIDEO')
    .setBackground('#0F172A')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');
  dash.getRange('D8').setFormula(
    '=IFERROR(QUERY(' + safeRef + '!A2:E,"SELECT E, COUNT(C) WHERE C IS NOT NULL GROUP BY E PIVOT D LABEL E \'Video Source\'"),"No leads yet")'
  );

  dash.getRange('A8:B18').setFontSize(10);
  dash.getRange('D8:F18').setFontSize(10);

  dash.getRange('A20:B20').merge()
    .setValue('AUDIENCE SPLIT')
    .setBackground('#0F172A')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');
  dash.getRange('A21').setValue('Students');
  dash.getRange('B21').setFormula('=B5');
  dash.getRange('A22').setValue('Business Clients');
  dash.getRange('B22').setFormula('=C5');

  var barChart = dash.newChart()
    .setChartType(Charts.ChartType.BAR)
    .addRange(dash.getRange('A8:B18'))
    .setPosition(20, 4, 0, 0)
    .setOption('title', 'Leads by YouTube Video')
    .setOption('legend', { position: 'none' })
    .setOption('colors', ['#D9531E'])
    .setOption('width', 520)
    .setOption('height', 260)
    .build();
  dash.insertChart(barChart);

  var pieChart = dash.newChart()
    .setChartType(Charts.ChartType.PIE)
    .addRange(dash.getRange('A21:B22'))
    .setPosition(24, 1, 0, 0)
    .setOption('title', 'Students vs. Business Clients')
    .setOption('pieHole', 0.5)
    .setOption('colors', ['#1D4ED8', '#D9531E'])
    .setOption('width', 380)
    .setOption('height', 240)
    .build();
  dash.insertChart(pieChart);
}
