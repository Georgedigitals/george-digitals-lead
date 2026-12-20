/**
 * George Digital — Multi-Video Google Sheets Lead Capture + Auto-Email Webhook
 *
 * Automatically sends the RIGHT prompt pack email based on ?source=...
 * - pos-video      -> Phase 0–10 Offline POS & Inventory Prompt Pack
 * - hospital-video -> Phase 0–8 Hospital Management System Prompt Pack
 *
 * HOW TO UPDATE:
 * 1. Paste this into Google Sheets -> Extensions -> Apps Script.
 * 2. Press Ctrl+S to save.
 * 3. Click Deploy -> Manage deployments -> Edit (pencil) -> Version: New version -> Deploy.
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

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var firstName = String(data.firstName || '').trim();
    var email = String(data.email || '').trim().toLowerCase();
    var role = String(data.role || 'Student').trim();
    var source = String(data.source || 'pos-video').trim().toLowerCase();
    var timestamp = data.submittedAt || new Date().toISOString();

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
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
