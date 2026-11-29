/**
 * ПРО ДОМ — приём заявок с сайта и отправка в Telegram.
 *
 * Установка:
 * 1. https://script.google.com → Новый проект
 * 2. Вставьте этот код целиком
 * 3. Шестерёнка (настройки проекта) → Свойства скрипта → добавить:
 *      BOT_TOKEN = токен от @BotFather
 *      CHAT_ID   = ваш chat id (или id группы, куда добавлен бот)
 * 4. Развернуть → Новое развёртывание → Тип: веб-приложение
 *      Выполнять от имени: меня
 *      Доступ: все
 * 5. Скопируйте URL вида https://script.google.com/macros/s/.../exec
 *    в config.js → leadWebhookUrl
 *
 * Chat ID: напишите боту @userinfobot или @getidsbot
 */

function doPost(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var token = props.getProperty("BOT_TOKEN");
    var chatId = props.getProperty("CHAT_ID");
    if (!token || !chatId) {
      return json_({ ok: false, error: "BOT_TOKEN or CHAT_ID not set" });
    }

    var data = {};
    if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    }

    var name = String(data.name || "—").slice(0, 120);
    var phone = String(data.phone || "—").slice(0, 40);
    var area = String(data.area || "—").slice(0, 80);
    var comment = String(data.comment || "—").slice(0, 500);
    var source = String(data.source || "site").slice(0, 80);
    var when = Utilities.formatDate(new Date(), "Europe/Moscow", "dd.MM.yyyy HH:mm");

    var text =
      "🏠 Новая заявка ПРО ДОМ\n" +
      "Источник: " + source + "\n" +
      "Имя: " + name + "\n" +
      "Телефон: " + phone + "\n" +
      "Площадь: " + area + "\n" +
      "Комментарий: " + comment + "\n" +
      "Время: " + when + " (МСК)";

    var url = "https://api.telegram.org/bot" + token + "/sendMessage";
    var payload = {
      chat_id: chatId,
      text: text,
      disable_web_page_preview: true
    };

    var resp = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });

    var code = resp.getResponseCode();
    if (code < 200 || code >= 300) {
      return json_({ ok: false, error: "telegram " + code, body: resp.getContentText() });
    }

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet() {
  return json_({ ok: true, service: "prodom-leads" });
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
