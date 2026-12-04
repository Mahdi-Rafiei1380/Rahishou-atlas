# درخت فرصت‌های فناورانه (اطلس راهی‌شو)

وب‌اپلیکیشن تعاملی، مدرن و راست‌به‌چپ (RTL) برای کاوش ساختاریافته **۸ کلان‌محور**، **۹ حوزه تخصصی**، **۵۱ محور اصلی** و **۲۱۰ ریزمحور فناورانه و صنعتی** توسعه‌یافته با **React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion** همراه با صفحه اختصاصی **ثبت ایده فناورانه** و اتصال مستقیم به **Google Sheets**.

---

## ویژگی‌های کلیدی

- **هسته فوق‌سریع و پایدار (React 18 + TypeScript + Vite):** کد کاملاً تایپ‌سیف و ماژولار با کلاس‌های کارآمد Tailwind CSS.
- **طراحی بهینه‌شده شیشه‌ای (Balanced Glassmorphism):** رعایت دقیق قانون رنگی ۶۰-۳۰-۱۰، سازگاری کامل با استانداردهای خوانایی WCAG در هر دو حالت روشن و تاریک.
- **انیمیشن‌های نرم و فیزیکی (Framer Motion):** جابجایی شناور نشانگر تب‌ها (`layoutId`)، باز و بسته شدن آکاردئونی شاخه‌های درخت و تغییر صفحات بدون پرش.
- **موتور جستجوی فازی درون‌مرورگری (MiniSearch):** امکان جستجوی هوشمند و مقاوم در برابر غلط‌های املایی، تفاوت ی/ک و مدیریت نیم‌فاصله‌های فارسی با وزن‌دهی به فیلدها.
- **صفحه اختصاصی «ثبت ایده» (فرم‌ساز JSON):** فرم استاندارد ۱۰بندی معرفی ایده فناورانه با تعریف فیلدها در `src/data/idea-form-schema.json`، انتخاب آبشاری کلان‌محور/حوزه/ریزمحور از اطلس، ذخیره خودکار پیش‌نویس در مرورگر و ثبت مستقیم در تب مجزای Google Sheets.
- **استقلال کامل از CDNهای بیرونی (Zero-CDN):** بارگذاری مستقیم فونت متغیر **دستخط (`Dastkhat-Variable.woff2`)** و آیکون‌های SVG بدون وابستگی به اینترنت خارجی.
- **منوهای کشویی مدرن و دسترسی‌پذیر (`@ui-sdk/react`):** انتخابگرهای جستجوپذیر برای کلان‌محور، حوزه و ۲۱۰ ریزمحور همراه با سوییچ انیمیشنی روز و شب در هدر.
- **محافظت چندلایه ضداسپم و اعتبارسنجی ورودی‌ها:** تله ربات مخفی (Honeypot)، حداقل زمان پر کردن فرم، محدودیت نرخ ارسال (Rate Limiting)، جلوگیری از تکرار حروف و تزریق فرمول در شیت.
- **کارت جزئیات جامع:** همراه با دکمه‌های ثبت ایده برای همان محور، کپی لینک مستقیم، کپی مشخصات، چاپ/PDF اختصاصی فقط برای محتوای موضوع، و پیمایش سریع بین ریزمحورهای قبلی و بعدی.
- **ماتریس تطبیق هوشمند:** جدول تقاطع ۸ کلان‌محور در ۹ حوزه همراه با نمودارهای میله‌ای توزیع فرصت‌ها و امکان پرش مستقیم به تقاطع انتخابی.

---

## توسعه و اجرای محلی (Local Development)

### پیش‌نیازها
- **Node.js**: نسخه ۲۰ یا بالاتر
- **npm** یا **pnpm**

### گام‌های راه‌اندازی

۱. دریافت وابستگی‌ها:
```bash
npm install
```

۲. اجرای سرور توسعه محلی:
```bash
npm run dev
```
سپس آدرس `http://localhost:5173` را در مرورگر باز کنید.

۳. کامپایل و بیلد نسخه نهایی تولید (Production Build):
```bash
npm run build
```
خروجی بهینه‌سازی‌شده در پوشه `dist/` قرار می‌گیرد.

۴. پیش‌نمایش بیلد نهایی:
```bash
npm run preview
```

---

## تنظیمات ارتباط با ما و اتصال به Google Sheets

تنظیمات لینک‌های بله، تلگرام و وب‌هوک گوگل شیت در فایل `src/lib/constants.ts` قرار دارند:

```typescript
export const CONTACT_CONFIG = {
  googleSheetWebhookUrl: 'https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec',
  // اختیاری: اگر برای ایده‌ها فایل گوگل‌شیت کاملاً جداگانه دارید آدرس آن را اینجا بگذارید
  googleSheetIdeasWebhookUrl: '',
  baleUrl: 'https://ble.ir/YOUR_BALE_ID',
  telegramUrl: 'https://t.me/YOUR_TELEGRAM_ID',
};
```

### کد Google Apps Script (ساخت خودکار دو شیت مجزای `Ideas` و `Feedback`)

در فایل Google Sheets خود وارد **Extensions → Apps Script** شوید، کد زیر را جایگزین کنید، **Save** بزنید و از بخش **Deploy → Manage deployments → Edit → New version** آن را منتشر کنید:

```javascript
function safeCell(val, maxLen) {
  var limit = maxLen || 5000;
  var str = String(val == null ? "" : val).trim();
  if (str.length > limit) {
    str = str.substring(0, limit);
  }
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function isDuplicateOrBurst(data) {
  var cache = CacheService.getScriptCache();
  // ۱. جلوگیری از ثبت تکراری دقیقاً همان ایده/پیام در ۱۰ دقیقه
  var sigSource = (data.recordType || "fb") + "|" + (data.contactPhone || data.phone || "") + "|" + (data.ideaTitle || data.message || "");
  var sigBytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sigSource);
  var sigKey = "dup_" + Utilities.base64EncodeWebSafe(sigBytes).substring(0, 32);
  if (cache.get(sigKey)) {
    return true;
  }
  cache.put(sigKey, "1", 600); // 10 minutes

  // ۲. محدودیت نرخ سراسری برای جلوگیری از حمله اسپم (حداکثر ۳۰ ثبت در ۵ دقیقه)
  var burstCount = Number(cache.get("burst_count") || "0");
  if (burstCount >= 30) {
    return true;
  }
  cache.put("burst_count", String(burstCount + 1), 300); // 5 minutes
  return false;
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : "";
  if (action === "stats") {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var ideaSheet = ss.getSheetByName("Ideas");
    var feedbackSheet = ss.getSheetByName("Feedback");

    var ideasCount = ideaSheet ? Math.max(0, ideaSheet.getLastRow() - 1) : 0;
    var feedbackCount = feedbackSheet ? Math.max(0, feedbackSheet.getLastRow() - 1) : 0;
    var byMacro = {};
    var byDomain = {};

    if (ideaSheet && ideasCount > 0) {
      var rows = ideaSheet.getRange(2, 9, ideasCount, 2).getValues();
      for (var i = 0; i < rows.length; i++) {
        var m = rows[i][0];
        var d = rows[i][1];
        if (m) byMacro[m] = (byMacro[m] || 0) + 1;
        if (d) byDomain[d] = (byDomain[d] || 0) + 1;
      }
    }

    return ContentService.createTextOutput(
      JSON.stringify({
        status: "ok",
        ideasCount: ideasCount,
        feedbackCount: feedbackCount,
        byMacro: byMacro,
        byDomain: byDomain,
        updatedAt: new Date().toISOString()
      })
    ).setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService.createTextOutput(
    JSON.stringify({ status: "ok", message: "Rahishou Atlas Webhook is active" })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var raw = (e && e.postData && e.postData.contents)
    ? e.postData.contents
    : (e && e.parameter && e.parameter.payload ? e.parameter.payload : "{}");

  // سقف حجم کل پی‌لود (۴۵ کیلوبایت)
  if (!raw || raw.length > 45000) {
    return ContentService.createTextOutput(JSON.stringify({ status: "rejected" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var data = JSON.parse(raw);

  // تله ربات (Honeypot)
  if (data.hp && String(data.hp).trim() !== "") {
    return ContentService.createTextOutput(JSON.stringify({ status: "ok" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // جلوگیری از ارسال تکراری و اسپم
  if (isDuplicateOrBurst(data)) {
    return ContentService.createTextOutput(JSON.stringify({ status: "rate_limited" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();

  if (data.recordType === "idea") {
    var ideaSheet = ss.getSheetByName("Ideas");
    if (!ideaSheet) {
      ideaSheet = ss.insertSheet("Ideas");
      ideaSheet.appendRow([
        "تاریخ ثبت", "نام متقاضی", "نام تیم", "شماره تماس", "ایمیل",
        "عنوان ایده", "کد ریزمحور", "عنوان ریزمحور منتخب", "کلان‌محور", "حوزه تخصصی", "محور اصلی",
        "۱. مسئله و نیاز", "۲. راهکار پیشنهادی", "۳. نمونه‌های مشابه", "۴. مزیت رقابتی",
        "۵. بازار و مشتریان", "۶. مسیر درآمدزایی", "۷. امکانات و زیرساخت", "۸. مجوزها و استانداردها",
        "۹. وضعیت فعلی ایده", "تخصص و تجربه تیم", "۱۰. خروجی و نیازهای توسعه", "توضیحات تکمیلی تیم", "آدرس صفحه"
      ]);
    }
    ideaSheet.appendRow([
      new Date(),
      safeCell(data.applicantName, 150),
      safeCell(data.teamName, 150),
      safeCell(data.contactPhone, 30),
      safeCell(data.contactEmail, 150),
      safeCell(data.ideaTitle, 300),
      safeCell(data.subaxisId, 30),
      safeCell(data.subaxisTitle, 300),
      safeCell(data.macro, 150),
      safeCell(data.domain, 150),
      safeCell(data.axis, 200),
      safeCell(data.problemAndNeed, 5000),
      safeCell(data.proposedSolution, 5000),
      safeCell(data.similarExamples, 5000),
      safeCell(data.competitiveAdvantage, 5000),
      safeCell(data.marketAndCustomers, 5000),
      safeCell(data.revenueModel, 5000),
      safeCell(data.facilitiesAndInfra, 5000),
      safeCell(data.licensesAndStandards, 5000),
      safeCell(data.currentStage, 100),
      safeCell(data.teamExpertise, 5000),
      safeCell(data.expectedOutcome, 5000),
      safeCell(data.additionalNotes, 5000),
      safeCell(data.pageUrl, 500)
    ]);
  } else {
    var feedbackSheet = ss.getSheetByName("Feedback");
    if (!feedbackSheet) {
      feedbackSheet = ss.insertSheet("Feedback");
      feedbackSheet.appendRow([
        "تاریخ ثبت", "نام", "راه ارتباطی", "موضوع", "پیام",
        "کد ریزمحور", "عنوان ریزمحور", "کلان‌محور", "حوزه تخصصی", "آدرس صفحه"
      ]);
    }
    feedbackSheet.appendRow([
      new Date(),
      safeCell(data.name, 150),
      safeCell(data.contact, 200),
      safeCell(data.type, 150),
      safeCell(data.message, 5000),
      safeCell(data.subaxisId, 30),
      safeCell(data.subaxisTitle, 300),
      safeCell(data.macro, 150),
      safeCell(data.domain, 150),
      safeCell(data.pageUrl, 500)
    ]);
  }

  return ContentService.createTextOutput(JSON.stringify({ status: "ok" }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

---

## استقرار روی GitHub Pages

یک ورک‌فلو خودکار در مسیر `.github/workflows/deploy.yml` تعبیه شده است. با فعال‌سازی گزینه GitHub Actions در تنظیمات ریپازیتوری (**Settings → Pages → Source: GitHub Actions**)، با هر کامیت روی شاخه `main`، پروژه به صورت خودکار کامپایل و روی دامنه اختصاصی `rahishou-atlas.ir` مستقر می‌شود.

---

## مجوز (License)

این پروژه تحت مجوز **MIT** منتشر شده است ([LICENSE](LICENSE)).
