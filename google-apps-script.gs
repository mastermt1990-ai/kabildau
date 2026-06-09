/**
 * ҚҰЛАН АГРОТЕХНИКАЛЫҚ ЖОҒАРЫ КОЛЛЕДЖІ — Қабылдау өтінімдері
 *
 * Бұл код Google Sheets кестесінің ішінде орнатылады:
 * Кестені ашыңыз → Extensions (Кеңейтімдер) → Apps Script →
 * барлық кодты өшіріп, осыны қойыңыз → Deploy → New deployment →
 * Web app → Execute as: Me, Who has access: Anyone → Deploy.
 * Шыққан URL-ды сайттағы js/main.js ішіндегі SCRIPT_URL-ға қойыңыз.
 */

var SHEET_NAME = "Өтінімдер"; // парақ атауы (автоматты түрде құрылады)

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME);

    // Парақ жоқ болса — құрып, тақырып жолын жазамыз
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(["Уақыты", "Аты-жөні", "Телефон", "Сынып негізі", "Мамандық", "Хабарлама"]);
      sheet.getRange("A1:F1").setFontWeight("bold").setBackground("#2d6a3e").setFontColor("#ffffff");
      sheet.setFrozenRows(1);
    }

    var data = JSON.parse(e.postData.contents);

    sheet.appendRow([
      new Date(),
      data.name || "",
      "'" + (data.phone || ""), // апостроф — телефонды мәтін ретінде сақтау үшін
      data.grade || "",
      data.major || "",
      data.note || ""
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ result: "success" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: "error", message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/** Браузерден URL-ды тексеру үшін (GET сұранысы) */
function doGet() {
  return ContentService.createTextOutput("Қабылдау формасының сервері жұмыс істеп тұр ✅");
}
