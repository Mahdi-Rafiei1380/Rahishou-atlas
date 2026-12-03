# درخت فرصت‌های فناورانه (اطلس راهی‌شو)

وب‌اپلیکیشن تعاملی، مدرن و راست‌به‌چپ (RTL) برای کاوش ساختاریافته **۸ کلان‌محور**، **۹ حوزه تخصصی**، **۵۱ محور اصلی** و **۲۱۰ ریزمحور فناورانه و صنعتی** توسعه‌یافته با **React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion** همراه با صفحه اختصاصی **ثبت ایده فناورانه** و اتصال مستقیم به **Google Sheets**.

---

## ویژگی‌های کلیدی

- **هسته فوق‌سریع و پایدار (React 18 + TypeScript + Vite):** کد کاملاً تایپ‌سیف و ماژولار با کلاس‌های کارآمد Tailwind CSS.
- **طراحی بهینه‌شده شیشه‌ای (Balanced Glassmorphism):** رعایت دقیق قانون رنگی ۶۰-۳۰-۱۰، سازگاری کامل با استانداردهای خوانایی WCAG در هر دو حالت روشن و تاریک.
- **انیمیشن‌های نرم و فیزیکی (Framer Motion):** جابجایی شناور نشانگر تب‌ها (`layoutId`)، باز و بسته شدن آکاردئونی شاخه‌های درخت و تغییر صفحات بدون پرش.
- **موتور جستجوی فازی درون‌مرورگری (MiniSearch):** امکان جستجوی هوشمند و مقاوم در برابر غلط‌های املایی، تفاوت ی/ک و مدیریت نیم‌فاصله‌های فارسی با وزن‌دهی به فیلدها.
- **صفحه اختصاصی «ثبت ایده» (فرم‌ساز JSON):** فرم استاندارد ۱۰بندی معرفی ایده فناورانه با تعریف فیلدها در `src/data/idea-form-schema.json`، انتخاب آبشاری کلان‌محور/حوزه/ریزمحور از اطلس، ذخیره خودکار پیش‌نویس در مرورگر و ثبت مستقیم در تب مجزای Google Sheets.
- **استقلال کامل از CDNهای بیرونی (Zero-CDN):** بارگذاری مستقیم فونت‌های رسمی وزیرمتن (`@fontsource/vazirmatn`) و آیکون‌های SVG بدون وابستگی به اینترنت خارجی.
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
function safeCell(val) {
  var str = String(val == null ? "" : val);
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }
  return str;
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
      var rows = ideaSheet.getRange(2, 9, ideasCount, 2).getValues(); // ستون‌های کلان‌محور و حوزه تخصصی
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
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : (e && e.parameter && e.parameter.payload ? e.parameter.payload : "{}");
  var data = JSON.parse(raw);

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
      safeCell(data.applicantName),
      safeCell(data.teamName),
      safeCell(data.contactPhone),
      safeCell(data.contactEmail),
      safeCell(data.ideaTitle),
      safeCell(data.subaxisId),
      safeCell(data.subaxisTitle),
      safeCell(data.macro),
      safeCell(data.domain),
      safeCell(data.axis),
      safeCell(data.problemAndNeed),
      safeCell(data.proposedSolution),
      safeCell(data.similarExamples),
      safeCell(data.competitiveAdvantage),
      safeCell(data.marketAndCustomers),
      safeCell(data.revenueModel),
      safeCell(data.facilitiesAndInfra),
      safeCell(data.licensesAndStandards),
      safeCell(data.currentStage),
      safeCell(data.teamExpertise),
      safeCell(data.expectedOutcome),
      safeCell(data.additionalNotes),
      safeCell(data.pageUrl)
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
      safeCell(data.name),
      safeCell(data.contact),
      safeCell(data.type),
      safeCell(data.message),
      safeCell(data.subaxisId),
      safeCell(data.subaxisTitle),
      safeCell(data.macro),
      safeCell(data.domain),
      safeCell(data.pageUrl)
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
