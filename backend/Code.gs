/**
 * Ananda Maithreya Central College — Google Sheets + Google Drive Live Backend
 * ---------------------------------------------------------------------------
 * 1. Create a new Google Sheet (e.g., "AMCC Website Database").
 * 2. Click Extensions -> Apps Script.
 * 3. Paste this entire file into Code.gs and click Save.
 * 4. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 5. Copy the Web App URL (https://script.google.com/macros/s/.../exec)
 *    and paste it into Admin Panel -> Google Sheets & Sync -> Save Settings!
 */

const DATA_SHEET_NAME = "SiteData";
const GALLERY_SHEET_NAME = "GalleryPhotos";
const DRIVE_FOLDER_NAME = "AMCC_Website_Gallery_Uploads";

function getOrCreateSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

function getOrCreatePhotoFolder() {
  const folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  if (folders.hasNext()) return folders.next();
  const folder = DriveApp.createFolder(DRIVE_FOLDER_NAME);
  folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return folder;
}

function uploadBase64ToDrive(dataUrl, fileName) {
  if (!dataUrl || !dataUrl.startsWith("data:image")) return dataUrl;
  const parts = dataUrl.split(",");
  const mimeMatch = parts[0].match(/data:(.*?);base64/);
  const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const ext = mime.includes("png") ? "png" : "jpg";
  const bytes = Utilities.base64Decode(parts[1]);
  const blob = Utilities.newBlob(bytes, mime, (fileName || "photo") + "." + ext);
  const folder = getOrCreatePhotoFolder();
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return "https://lh3.googleusercontent.com/d/" + file.getId() + "=w1200";
}

function doGet(e) {
  try {
    const sheet = getOrCreateSheet(DATA_SHEET_NAME);
    const jsonText = sheet.getRange("A1").getValue();
    const gallerySheet = getOrCreateSheet(GALLERY_SHEET_NAME);
    const data = jsonText ? JSON.parse(jsonText) : {};

    const lastRow = gallerySheet.getLastRow();
    if (lastRow > 1) {
      const rows = gallerySheet.getRange(2, 1, lastRow - 1, 6).getValues();
      data.gallery = rows.map(r => ({
        id: r[0], title: r[1], batch: r[2], category: r[3], date: r[4], image: r[5]
      }));
    }

    return ContentService.createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const payload = body.payload || {};
    const sheet = getOrCreateSheet(DATA_SHEET_NAME);
    const gallerySheet = getOrCreateSheet(GALLERY_SHEET_NAME);

    // Upload any new base64 logo/hero images to Google Drive
    if (payload.school) {
      if (payload.school.logoUrl && payload.school.logoUrl.startsWith("data:image")) {
        payload.school.logoUrl = uploadBase64ToDrive(payload.school.logoUrl, "amcc-logo-" + Date.now());
      }
      if (payload.school.heroUrl && payload.school.heroUrl.startsWith("data:image")) {
        payload.school.heroUrl = uploadBase64ToDrive(payload.school.heroUrl, "amcc-hero-" + Date.now());
      }
    }

    // Upload any new gallery base64 photos to Google Drive & store URLs in GalleryPhotos sheet
    const gallery = Array.isArray(payload.gallery) ? payload.gallery : [];
    const processedGallery = gallery.map(g => {
      let imgUrl = g.image || "";
      if (imgUrl.startsWith("data:image")) {
        imgUrl = uploadBase64ToDrive(imgUrl, g.id || ("photo_" + Date.now()));
      }
      return { ...g, image: imgUrl };
    });

    gallerySheet.clear();
    gallerySheet.appendRow(["ID", "Title", "Batch", "Category", "Date", "ImageURL"]);
    if (processedGallery.length > 0) {
      const rows = processedGallery.map(g => [g.id, g.title, g.batch, g.category, g.date, g.image]);
      gallerySheet.getRange(2, 1, rows.length, 6).setValues(rows);
    }

    // Save main JSON (without duplicating gallery rows)
    const mainData = { ...payload, gallery: [] };
    sheet.getRange("A1").setValue(JSON.stringify(mainData));
    sheet.getRange("B1").setValue("Last Updated: " + new Date().toISOString());

    return ContentService.createTextOutput(JSON.stringify({ status: "ok", galleryCount: processedGallery.length }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
