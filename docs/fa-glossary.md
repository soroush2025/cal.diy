# Persian (fa) translation glossary and style guide

This guide is binding for every string in `packages/i18n/locales/fa/common.json`.

## Style
- **Register**: formal and polite. Address the user as «شما», and use imperative verbs in the polite form («انتخاب کنید», «وارد شوید»). Avoid slang and colloquial forms («میشه», «اینو»).
- **Buttons and menu items**: short infinitive or noun phrases («ذخیره», «حذف», «افزودن رویداد»), not full sentences.
- **Orthography**:
  - Use Persian ی (U+06CC) and ک (U+06A9), never Arabic ي/ك.
  - Use ZWNJ (U+200C, نیم‌فاصله) for می‌/نمی‌ prefixes, the ‌ها/‌های plural, ‌ای/‌ام suffixes after ه, and compounds: «می‌توانید», «رویدادها», «برنامه‌های», «نصب‌شده».
- **Punctuation**: use the Persian comma «،», question mark «؟» and semicolon «؛». Ellipsis «…» or "..." stays as in the source. Exclamation marks are kept but used sparingly.
- **Digits**: keep the source digits as written. Persian digit rendering is handled in code (Phase 4.6). Don't convert `{{count}}` or other placeholders.
- **Quotes**: use «» for quoted UI terms.

## Must never change
- Placeholders: `{{name}}`, `{{count}}`, `{{- var}}`, and anything else inside `{{ }}`. Copy them byte-for-byte. Word order around them may change.
- Trans tags: `<0>…</0>`, `<1/>`, `<strong>…</strong>`, and other HTML-like tags. Keep the same tags, the same number of them, and the same nesting. The text inside the tags is translated.
- Brand and product names: Cal.diy, Cal.com, Cal Video, Google, Google Meet, Zoom, Microsoft Teams, Outlook, Office 365, Apple, iCloud, Stripe, PayPal, Zapier, Slack, WhatsApp, Telegram, GitHub, SAML, OIDC, SSO, API, CSV, ICS, URL, UTC, Webhook (as a technical term inside code-ish text), and OAuth.
- URLs, email addresses, code snippets, file names, keyboard shortcuts (⌘K, Ctrl), and anything in backticks.
- Keys: never translate or rename them. Plural keys (`_one`, `_other`) must each get their own value. Persian doesn't inflect nouns after numbers, so `_one` and `_other` are often identical, and that's fine.

## Core terms
| English | فارسی | Notes |
|---|---|---|
| event | رویداد | |
| event type(s) | نوع رویداد / انواع رویداد | |
| booking(s) | رزرو / رزروها | to book = رزرو کردن |
| book a meeting | رزرو جلسه | |
| meeting | جلسه | |
| availability | دسترس‌پذیری | as a section title. "available" = در دسترس, "unavailable" = در دسترس نیست |
| schedule | برنامهٔ زمانی | the availability schedule |
| time slot / slot | بازهٔ زمانی | |
| busy | مشغول | |
| host | میزبان | |
| attendee | شرکت‌کننده | |
| guest | مهمان | |
| organizer | برگزارکننده | |
| team | تیم | |
| member | عضو | |
| organization | سازمان | |
| workflow(s) | گردش‌کار / گردش‌کارها | |
| routing form | فرم مسیریابی | |
| app(s) | برنامه / برنامه‌ها | the integration apps |
| app store | فروشگاه برنامه‌ها | |
| installed apps | برنامه‌های نصب‌شده | |
| integration | یکپارچه‌سازی | |
| calendar | تقویم | |
| connect (a calendar or app) | اتصال / متصل کردن | connected = متصل |
| settings | تنظیمات | |
| profile | نمایه | |
| account | حساب کاربری | |
| password | گذرواژه | |
| sign in / log in | ورود | the verb is «وارد شوید» |
| sign up | ثبت‌نام | |
| sign out | خروج | |
| email | ایمیل | |
| username | نام کاربری | |
| link | پیوند | |
| public page | صفحهٔ عمومی | |
| duration | مدت زمان | |
| minutes / hours / days | دقیقه / ساعت / روز | |
| timezone | منطقهٔ زمانی | |
| date / time | تاریخ / زمان | |
| reschedule | زمان‌بندی مجدد | |
| cancel (a booking) | لغو | "cancelled" = لغوشده |
| confirm | تأیید | "pending confirmation" = در انتظار تأیید |
| reject / decline | رد کردن | |
| upcoming / past / recurring / unconfirmed | آینده / گذشته / تکرارشونده / تأییدنشده | booking list tabs |
| payment | پرداخت | |
| price | قیمت | |
| location | مکان | |
| video call | تماس تصویری | |
| phone | تلفن | |
| in person | حضوری | |
| buffer time | زمان حائل | |
| notice (minimum notice) | حداقل زمان اطلاع قبلی | |
| limit | محدودیت | |
| webhook | وب‌هوک | |
| API key | کلید API | |
| embed | جاسازی | |
| copy | کپی | "copied" = کپی شد |
| save | ذخیره | |
| delete | حذف | |
| edit | ویرایش | |
| add | افزودن | |
| create | ایجاد | |
| update | به‌روزرسانی | |
| enable / disable | فعال کردن / غیرفعال کردن | |
| search | جستجو | |
| filter | فیلتر | |
| loading | در حال بارگذاری | |
| error | خطا | |
| success | موفقیت | |
| help | راهنما | |
| more | بیشتر | |
| out of office | خارج از دفتر | |
| insights | آمار و تحلیل | |
| admin | مدیر | |
| owner | مالک | |
| invite | دعوت | |
| billing | صورت‌حساب | |
| subscription | اشتراک | |
| plan (pricing) | طرح | |
| free | رایگان | |
| trial | دورهٔ آزمایشی | |
| onboarding | راه‌اندازی اولیه | |
| appearance | ظاهر | |
| theme (light/dark) | پوسته (روشن/تیره) | |
| security | امنیت | |
| two-factor authentication | احراز هویت دومرحله‌ای | |
| impersonate | ورود به‌جای کاربر | |
| round robin | نوبتی | |
| collective | گروهی | |
| seats | ظرفیت | for seated events |
| notes | یادداشت‌ها | |
| description | توضیحات | |
| title | عنوان | |
| name | نام | |
| optional / required | اختیاری / الزامی | |
| secret (webhook/API) | کلید مخفی | |
| slug | نشانی کوتاه (slug) | |
| character (text length) | کاراکتر | not «نویسه» |
| assign / assignment | تخصیص | reassign = واگذاری مجدد, reassigned = واگذارشده |
| cancel (dismiss button) | لغو | the shared `cancel` key also serves the booking-cancel link, so «لغو» is used for both |
| transcribe | تبدیل گفتار به متن | |
| client secret | کلید مخفی کلاینت | never «رمز» |
| video conferencing | کنفرانس تصویری | «تصویری», not «ویدیویی» |
| 2FA | احراز هویت دومرحله‌ای | not abbreviated |
| compliance | انطباق | |
| feature opt-in | قابلیت‌های آزمایشی | |
| dashboard | داشبورد | |
| push notifications | اعلان‌های فوری | |
| AM / PM | ق.ظ / ب.ظ | |
| m / h (short duration units) | دقیقه / ساعت | Spell them out; one-letter forms are ambiguous in Persian |

## Process
1. Translate in chunks against this file.
2. Run `npx ts-node --transpile-only packages/i18n/scripts/validate-locale.ts fa` and fix every error.
3. Review the high-visibility areas by hand: nav, booker, emails, auth, onboarding.
