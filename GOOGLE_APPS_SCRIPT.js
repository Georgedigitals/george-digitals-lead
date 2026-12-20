/**
 * George Digital — Google Sheets Lead Capture + Auto-Email Webhook
 *
 * SETUP (2 minutes):
 * 1. Open Google Sheets and create a new sheet named "YouTube Leads".
 * 2. Put these headers in Row 1 (columns A to E):
 *    Timestamp | First Name | Email | Role | Source
 * 3. Click Extensions -> Apps Script, delete any starter code, and paste this file.
 * 4. Replace PROMPT_LINK and CONTACT_LINK below with your live Vercel URL / WhatsApp link.
 * 5. Click Deploy -> New deployment -> Select type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Click Deploy, authorize Gmail/Sheets, and copy the Web App URL (ends with /exec).
 * 7. Paste that URL into Vercel as GOOGLE_SHEETS_WEBHOOK_URL.
 */

var PROMPT_LINK = 'https://docs.google.com/document/d/1xHhDyI8A_tDwDR9voMdUS9QJ5EH0-fuc9sfmFFKAcHU/edit?tab=t.0#heading=h.d7yr35b59fvq';
var CONTACT_LINK = 'https://wa.me/YOUR_PHONE_NUMBER';

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var firstName = String(data.firstName || '').trim();
    var email = String(data.email || '').trim().toLowerCase();
    var role = String(data.role || 'Student').trim();
    var source = String(data.source || 'pos-youtube-video').trim();
    var timestamp = data.submittedAt || new Date().toISOString();

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    sheet.appendRow([timestamp, firstName, email, role, source]);

    var emailed = false;
    if (email) {
      try {
        var subject = 'Your Free Phase 0–10 Offline POS Prompt Pack (George Digital)';
        var body =
          'Hi ' + firstName + ',\n\n' +
          'Thanks for watching the video! Here is your Phase 0–10 Offline-First POS & Inventory Master Prompt Pack:\n\n' +
          PROMPT_LINK + '\n\n' +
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
        // Still succeed if Gmail's 100/day free quota is hit — user gets instant download on screen!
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
