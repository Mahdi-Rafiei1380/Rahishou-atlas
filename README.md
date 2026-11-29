# درخت فرصت‌های فناورانه (اطلس راهی‌شو)

وب‌اپلیکیشن تعاملی، فارسی و راست‌به‌چپ برای کاوش ساختاریافته **۸ کلان‌محور دانشمند**، **۹ حوزه تخصصی**، **۵۱ محور اصلی** و **۱۴۹ ریزمحور فناورانه و صنعتی** با طراحی **Glassmorphism** (حالت روشن و تاریک)، انیمیشن‌های نرم (`Lenis` + `GSAP`) و فرم ثبت پیشنهاد متصل به **Google Sheets**.

---

## ویژگی‌های کلیدی

- **صفحه خانه (Home View):** معرفی کوتاه اطلس، آمار کلیدی، کادر جست‌وجوی سریع مرکزی، کارت‌های دسترسی مستقیم به ۸ کلان‌محور دانشمند و ورود آنی به کاوشگر درختی و ماتریس تطبیق.
- **طراحی یکپارچه Glassmorphism (روشن و تاریک):** رعایت قانون رنگی ۶۰-۳۰-۱۰ و کنتراست خوانا (WCAG) با ذخیره خودکار حالت انتخابی در `localStorage`.
- **چیدمان همسان در هر دو لایه دسته‌بندی:** گرید `۴×۲` برای ۸ کلان‌محور دانشمند و گرید `۳×۳` با همان الگوی کارت برای ۹ حوزه تخصصی.
- **کارت جزئیات مینیمال:** بدون نمایش کد ریزمحور در صفحه، همراه با ۴ دکمه آیکونی (پیشنهاد برای این ریزمحور، کپی لینک مستقیم، کپی مشخصات و چاپ PDF).
- **انیمیشن‌های آرام و روان:** اسکرول نرم با `Lenis` و انتقال‌های هدفمند با `GSAP + ScrollTrigger` و رعایت `prefers-reduced-motion`.
- **نمای موبایل حرفه‌ای:** منوی کشویی شیشه‌ای (`Slide-over Drawer`) برای درختواره در صفحات زیر ۹۰۰ پیکسل بدون اسکرول تو در تو.
- **فوتر ارتباط با ما و اتصال به Google Sheets:** آیکون‌های بله، تلگرام و مودال ثبت نظر و پیشنهاد (هم عمومی و هم اختصاصی برای هر ریزمحور).

---

## تنظیم لینک‌های بله، تلگرام و اتصال فرم به Google Sheets

### ۱. تنظیم لینک‌های بله و تلگرام
در ابتدای فایل `js/app.js`، بخش `CONTACT_CONFIG` را باز کنید و آدرس‌های خود را جایگزین کنید:

```js
const CONTACT_CONFIG = {
  googleSheetWebhookUrl: "https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec",
  baleUrl: "https://ble.ir/YOUR_BALE_ID",
  telegramUrl: "https://t.me/YOUR_TELEGRAM_ID"
};
```

### ۲. اتصال فرم نظرات به Google Sheets (در کمتر از ۵ دقیقه)
1. یک فایل **Google Sheets** جدید بسازید و در ردیف اول ستون‌های زیر را بنویسید:
   `تاریخ | نام | راه ارتباطی | موضوع | پیام | کد ریزمحور | عنوان ریزمحور | کلان‌محور | حوزه | آدرس صفحه`
2. از منوی بالای شیت وارد **Extensions → Apps Script** شوید.
3. کد پیش‌فرض را پاک کرده و کد زیر را جایگزین کنید:

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date(),
    data.name || "",
    data.contact || "",
    data.type || "",
    data.message || "",
    data.subaxisId || "",
    data.subaxisTitle || "",
    data.macro || "",
    data.domain || "",
    data.pageUrl || ""
  ]);

  // اختیاری: اگر می‌خواهید هم‌زمان ایمیل هم دریافت کنید، خط زیر را از کامنت خارج کنید:
  // MailApp.sendEmail("YOUR_EMAIL@gmail.com", "پیشنهاد جدید در اطلس فناورانه: " + (data.subaxisTitle || data.type), data.message);

  return ContentService.createTextOutput(JSON.stringify({ status: "ok" }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

4. روی دکمه **Deploy → New deployment** کلیک کنید، نوع آن را روی **Web app** بگذارید:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
5. پس از **Deploy**، لینک **Web app URL** را کپی کرده و داخل `googleSheetWebhookUrl` در فایل `js/app.js` قرار دهید.

---

## اجرای محلی (Local Development)

```bash
python3 -m http.server 8080
```

سپس آدرس `http://localhost:8080` را در مرورگر باز کنید.

---

## مجوز (License)

این پروژه تحت مجوز **MIT** منتشر شده است ([LICENSE](LICENSE)).
