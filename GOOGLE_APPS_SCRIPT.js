/**
 * George Digital — Multi-Video Google Sheets Lead Capture + Auto-Email + 1-Click Dashboard
 *
 * Automatically sends the RIGHT prompt pack email based on ?source=...
 * - pos-video      -> Phase 0–10 Offline POS & Inventory Prompt Pack
 * - hospital-video -> Phase 0–8 Hospital Management System Prompt Pack
 *
 * HOW TO UPDATE & BUILD THE DASHBOARD:
 * 1. Paste this entire file into Google Sheets -> Extensions -> Apps Script.
 * 2. Press Ctrl+S to save.
 * 3. To create the modern Dashboard tab: select "buildDashboard" in the toolbar dropdown
 *    at the top of Apps Script and click "Run" (only needs to be run once!).
 * 4. To update the live webhook: click Deploy -> Manage deployments -> Edit (pencil)
 *    -> Version: New version -> Deploy.
 */

var CONTACT_LINK = 'https://wa.me/2348110454293';

var PACKS = {
  'pos-video': {
    subject: 'Your Free Phase 0–10 Offline POS Prompt Pack (George Digital)',
    name: 'Phase 0–10 Offline-First POS & Inventory Master Prompt Pack',
    link: 'https://docs.google.com/document/d/1xHhDyI8A_tDwDR9voMdUS9QJ5EH0-fuc9sfmFFKAcHU/edit?tab=t.0#heading=h.d7yr35b59fvq',
  },
  'hospital-video': {
    subject: 'Your Free Phase 0–8 Hospital Management System Prompt Pack (George Digital)',
    name: 'Phase 0–8 Hospital & Clinic Management System (ClinicOS) Prompt Pack',
    link: 'https://docs.google.com/document/d/19obzwJAsYDl9-flo_ZrJnySzJYk6m8RFSqJYRBDRlrk/edit?usp=sharing',
  },
};

function getLeadsSheet_(ss) {
  var sheets = ss.getSheets();
  for (var i = 0; i < sheets.length; i++) {
    if (sheets[i].getName() !== 'Dashboard') {
      return sheets[i];
    }
  }
  return sheets[0];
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

    var pack = PACKS[source] || PACKS['pos-video'];
    var emailed = false;

    if (email) {
      try {
        var body =
          'Hi ' + firstName + ',\n\n' +
          'Thanks for watching the video! Here is your ' + pack.name + ':\n\n' +
          pack.link + '\n\n' +
          'Quick tip: Paste one phase at a time, inspect what the AI builds after every phase, and direct it like a product lead.\n\n' +
          'Want a custom POS, Hospital, Hotel, or School system built for your business — or want to learn AI app building step-by-step?\n' +
          'Reach out here: ' + CONTACT_LINK + '\n\n' +
          'Best,\nGeorge Digital';

        MailApp.sendEmail({
          to: email,
          subject: pack.subject,
          body: body,
        });
        emailed = true;
      } catch (mailErr) {
        // Still succeed if Gmail's 100/day free quota is hit — user gets instant link on screen!
        emailed = false;
      }
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, emailed: emailed })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 1-CLICK MODERN DASHBOARD BUILDER
 * Select "buildDashboard" from the function dropdown in Apps Script and click Run.
 */
function buildDashboard() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var leadsSheet = getLeadsSheet_(ss);
  var rawName = leadsSheet.getName();
  var safeRef = "'" + rawName.replace(/'/g, "''") + "'";

  // Style the raw leads header row cleanly
  leadsSheet.getRange('A1:E1')
    .setBackground('#0F172A')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');
  leadsSheet.setFrozenRows(1);

  // Create or reset the Dashboard tab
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

  // Top Banner
  dash.getRange('A1:F1').merge()
    .setValue('GEORGE DIGITAL  ·  YOUTUBE LEADS & CLIENT DASHBOARD')
    .setBackground('#0B0D0E')
    .setFontColor('#F7F4EE')
    .setFontSize(14)
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  dash.setRowHeight(1, 46);

  dash.getRange('A2:F2').merge()
    .setValue('Auto-updates live from "' + rawName + '" whenever a viewer requests a prompt pack.')
    .setBackground('#14181A')
    .setFontColor('#94A3B8')
    .setFontSize(9)
    .setVerticalAlignment('middle');
  dash.setRowHeight(2, 24);
  dash.setRowHeight(3, 14);

  // KPI Cards (Rows 4 & 5)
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

  // Section 1: Leads by YouTube Video
  dash.getRange('A7:B7').merge()
    .setValue('LEADS BY YOUTUBE VIDEO')
    .setBackground('#0F172A')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');
  dash.getRange('A8').setFormula(
    '=IFERROR(QUERY(' + safeRef + '!A2:E,"SELECT E, COUNT(C) WHERE C IS NOT NULL GROUP BY E ORDER BY COUNT(C) DESC LABEL E \'Video Source\', COUNT(C) \'Total Leads\'"),"No leads yet")'
  );

  // Section 2: Students vs. Clients Per Video
  dash.getRange('D7:F7').merge()
    .setValue('STUDENTS VS. CLIENTS BY VIDEO')
    .setBackground('#0F172A')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');
  dash.getRange('D8').setFormula(
    '=IFERROR(QUERY(' + safeRef + '!A2:E,"SELECT E, COUNT(C) WHERE C IS NOT NULL GROUP BY E PIVOT D LABEL E \'Video Source\'"),"No leads yet")'
  );

  // Clean table borders
  dash.getRange('A8:B18').setFontSize(10);
  dash.getRange('D8:F18').setFontSize(10);

  // Helper mini-table for Role Donut Chart (Columns A20:B22)
  dash.getRange('A20:B20').merge()
    .setValue('AUDIENCE SPLIT')
    .setBackground('#0F172A')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');
  dash.getRange('A21').setValue('Students');
  dash.getRange('B21').setFormula('=B5');
  dash.getRange('A22').setValue('Business Clients');
  dash.getRange('B22').setFormula('=C5');

  // Chart 1: Bar Chart — Leads by Video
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

  // Chart 2: Donut Chart — Students vs. Business Clients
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
