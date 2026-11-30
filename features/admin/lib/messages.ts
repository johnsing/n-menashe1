import type { Locale } from "@/lib/i18n";

import type { ContactStatus, ContactTopic } from "./types";

// Keep the Hebrew object as the source of truth; the English object is typed
// against its keys, so a missing translation fails the build.
const he = {
  "meta.admin": "ניהול",
  "meta.template": "%s | ניהול N-MENASHE",
  "meta.overview": "סקירה",
  "meta.videos": "סרטונים",
  "meta.messages": "פניות",
  "meta.message": "פנייה",
  "meta.qa": "שאלות ותשובות",
  "meta.settings": "הגדרות",
  "meta.login": "כניסה",

  "nav.aria": "ניווט ניהול",
  "nav.overview": "סקירה",
  "nav.videos": "סרטונים",
  "nav.messages": "פניות",
  "nav.qa": "שאלות ותשובות",
  "nav.settings": "הגדרות",

  "shell.brandSub": "לוח ניהול",
  "shell.title": "לוח הניהול",
  "shell.signedIn": "מחובר/ת",
  "shell.logout": "יציאה",
  "shell.backToSite": "חזרה לאתר",
  "shell.site": "לאתר",

  "locale.switchToEnglish": "החלפה לאנגלית",
  "locale.switchToHebrew": "החלפה לעברית",
  "locale.english": "English",
  "locale.hebrew": "עברית",

  "common.optional": "לא חובה",
  "common.readOnly": "לקריאה בלבד",
  "common.notAvailable": "—",
  "status.ready": "מוכן",
  "status.missing": "חסר",
  "status.configured": "מוגדר",
  "status.default": "ברירת מחדל",
  "status.active": "פעיל",
  "status.local": "מקומי",
  "status.inCode": "בקוד",
  "status.new": "חדש",
  "status.read": "נקרא",
  "status.archived": "בארכיון",

  "topic.general": "פנייה כללית",
  "topic.accessibility": "נגישות",
  "topic.content": "תוכן האתר",
  "topic.other": "אחר",

  "login.title": "כניסה ללוח הניהול",
  "login.brandSuffix": "ניהול",
  "login.lede":
    "ניהול הסרטונים והפניות של האתר. הכניסה מאומתת באמצעות Supabase Auth ומוגבלת לחשבונות המנהלים המאושרים.",
  "login.email": "דואר אלקטרוני",
  "login.password": "סיסמה",
  "login.submit": "כניסה ללוח הניהול",
  "login.submitting": "מתחבר…",
  "login.note":
    "הכניסה מיועדת לצוות האתר בלבד. הסשן נשמר בעוגייה מאובטחת ל־8 שעות.",
  "login.forbidden":
    "החשבון המחובר אינו מורשה לניהול. התחברו עם חשבון מנהל מורשה.",
  "login.notConfigured": "כניסת המנהלים עדיין לא הוגדרה בסביבה הזו.",
  "login.missingVars": "חסרים משתני סביבה:",
  "login.back": "חזרה לאתר",
  "login.error.required": "יש להזין דואר אלקטרוני וסיסמה.",
  "login.error.invalidEmail": "יש להזין כתובת דואר אלקטרוני תקינה.",
  "login.error.network": "לא ניתן להתחבר כרגע. בדקו את החיבור ונסו שוב.",
  "login.error.notConfigured":
    "כניסת המנהלים אינה מוגדרת. הוסיפו את משתני הסביבה של Supabase ונסו שוב.",
  "login.error.credentials": "דואר אלקטרוני או סיסמה שגויים.",
  "login.error.forbidden": "לחשבון הזה אין הרשאת ניהול.",
  "login.error.session":
    "לא ניתן ליצור סשן ניהול. בדקו את ADMIN_SESSION_SECRET ונסו שוב.",

  "overview.kicker": "סקירה",
  "overview.greeting": "שלום,",
  "overview.lede":
    "כל מה שנדרש כדי לטפל בסרטונים ובפניות של האתר, במקום אחד.",
  "overview.addVideo": "הוספת סרטון",
  "overview.dataWarning":
    "לא ניתן לטעון את נתוני הניהול. ודאו שהרצתם את מיגרציית Supabase ושמשתני הסביבה מלאים.",
  "overview.stat.videos": "סרטונים בספרייה",
  "overview.stat.messages": "פניות שהתקבלו",
  "overview.stat.newMessages": "פניות חדשות",
  "overview.recent.kicker": "תיבת פניות",
  "overview.recent.title": "פניות אחרונות",
  "overview.recent.all": "לכל הפניות",
  "overview.recent.empty": "אין פניות עדיין.",
  "overview.recent.error": "לא ניתן לטעון פניות כרגע.",
  "overview.system.kicker": "תשתית",
  "overview.system.title": "מצב המערכת",
  "overview.system.supabase": "Supabase",
  "overview.system.supabaseHint": "חיבור ציבורי לקריאת הסרטונים",
  "overview.system.serviceRole": "Service role",
  "overview.system.serviceRoleHint": "גישה שרתית לפניות ולניהול",
  "overview.system.session": "סשן ניהול",
  "overview.system.sessionHint": "חתימת עוגיית הכניסה",
  "overview.system.siteUrl": "כתובת האתר",
  "overview.system.siteUrlHint": "NEXT_PUBLIC_SITE_URL",
  "overview.content.kicker": "תוכן",
  "overview.content.title": "מה אפשר לנהל היום",
  "overview.content.videos": "ספריית הסרטונים",
  "overview.content.videosHint": "הוספה ומחיקה דרך לוח הניהול",
  "overview.content.messages": "פניות מהאתר",
  "overview.content.messagesHint":
    "נשמרות ב־contact_messages ומוצגות בתיבת הפניות",
  "overview.content.qa": "שאלות ותשובות",
  "overview.content.qaHint":
    "נשמרות בדפדפן של כל מבקר, ולכן אין עדיין תור ניהול מרכזי",
  "overview.content.site": "פרטי האתר",
  "overview.content.siteHint":
    "מוגדרים בקוד ב־lib/site.ts; עריכה מהלוח דורשת מיגרציה לטבלת הגדרות",

  "videos.kicker": "תוכן",
  "videos.title": "סרטונים",
  "videos.lede":
    "הספרייה המשותפת של האתר. הוספה או מחיקה כאן מעדכנת את עמוד הסרטונים הציבורי.",
  "videos.countOne": "סרטון אחד",
  "videos.countMany": "{count} סרטונים",
  "videos.deleted": "הסרטון נמחק מהספרייה.",
  "videos.error":
    "לא ניתן היה להשלים את הפעולה. בדקו את החיבור ונסו שוב.",
  "videos.add.kicker": "הוספה",
  "videos.add.title": "סרטון חדש",
  "videos.add.missing":
    "הוספת סרטונים דורשת את משתנה הסביבה SUPABASE_SERVICE_ROLE_KEY ואת מיגרציית Supabase.",
  "videos.list.kicker": "ספרייה",
  "videos.list.title": "כל הסרטונים",
  "videos.list.public": "לעמוד הציבורי",
  "videos.list.error":
    "לא ניתן לטעון את הסרטונים. ודאו שהרצתם את מיגרציית Supabase ושמפתח ה־service role מוגדר.",
  "videos.list.empty": "אין סרטונים עדיין. הוסיפו את הסרטון הראשון למעלה.",
  "videos.table.video": "סרטון",
  "videos.table.category": "קטגוריה",
  "videos.table.added": "נוסף",
  "videos.table.actions": "פעולות",
  "videos.view": "צפייה",
  "videos.viewAria": "צפייה ב{title}",
  "videos.delete": "מחיקה",
  "videos.deleteAria": "מחיקת {title}",
  "videos.deleteConfirm": "למחוק את „{title}” מהספרייה?",

  "videoForm.id": "מזהה YouTube",
  "videoForm.idHint": "11 תווים מתוך הקישור, לא הקישור המלא.",
  "videoForm.category": "קטגוריה",
  "videoForm.chooseCategory": "בחירת קטגוריה",
  "videoForm.title": "כותרת",
  "videoForm.titlePlaceholder": "למשל: משמעות חג הסוכות",
  "videoForm.speaker": "שם הדובר",
  "videoForm.speakerPlaceholder": "למשל: הרב ...",
  "videoForm.submit": "הוספת סרטון",
  "videoForm.submitting": "מוסיף…",
  "videoForm.error.id":
    "מזהה הסרטון אינו תקין. הדביקו את 11 התווים מתוך קישור YouTube.",
  "videoForm.error.title": "יש להזין כותרת לסרטון.",
  "videoForm.error.category": "יש לבחור קטגוריה.",
  "videoForm.error.duplicate": "הסרטון הזה כבר נמצא בספרייה.",
  "videoForm.error.save":
    "לא ניתן לשמור את הסרטון. בדקו את החיבור ונסו שוב.",
  "videoForm.success": "הסרטון „{title}” נוסף לספרייה.",

  "messages.kicker": "תיבת פניות",
  "messages.title": "פניות",
  "messages.lede":
    "הודעות שנשלחו מטופס יצירת הקשר. סימון כנקרא או העברה לארכיון עוזר לשמור על תור טיפול מסודר.",
  "messages.countOne": "פנייה אחת",
  "messages.countMany": "{count} פניות",
  "messages.updated": "סטטוס הפנייה עודכן.",
  "messages.deleted": "הפנייה נמחקה.",
  "messages.error":
    "לא ניתן היה להשלים את הפעולה. בדקו את החיבור ונסו שוב.",
  "messages.filter.aria": "סינון פניות",
  "messages.filter.all": "הכל",
  "messages.filter.new": "חדשות",
  "messages.filter.read": "נקראו",
  "messages.filter.archived": "בארכיון",
  "messages.loadError":
    "לא ניתן לטעון את הפניות. ודאו שהרצתם את מיגרציית Supabase ושמפתח ה־service role מוגדר.",
  "messages.empty": "אין פניות בסינון הזה עדיין.",

  "message.back": "חזרה לכל הפניות",
  "message.kicker": "פנייה",
  "message.updated": "סטטוס הפנייה עודכן.",
  "message.error":
    "לא ניתן היה לעדכן את הפנייה. בדקו את החיבור ונסו שוב.",
  "message.details.kicker": "פרטים",
  "message.details.title": "פרטי הפונה",
  "message.name": "שם",
  "message.email": "דואר אלקטרוני",
  "message.phone": "טלפון",
  "message.topic": "נושא",
  "message.locale": "שפת הטופס",
  "message.locale.he": "עברית",
  "message.locale.en": "אנגלית",
  "message.received": "התקבלה",
  "message.treatment.kicker": "טיפול",
  "message.treatment.title": "סטטוס הפנייה",
  "message.statusLabel": "סטטוס",
  "message.update": "עדכון סטטוס",
  "message.delete": "מחיקת הפנייה",
  "message.deleteConfirm":
    "למחוק את הפנייה מ{name}? הפעולה אינה הפיכה.",
  "message.content.kicker": "תוכן",
  "message.content.title": "ההודעה",

  "qa.kicker": "תוכן",
  "qa.title": "שאלות ותשובות",
  "qa.lede":
    "עמוד השאלות והתשובות עדיין שומר נתונים בדפדפן של כל מבקר. לכן אין כאן תור ניהול או מחיקה מרכזית — לא נכון להציג כפתורים שלא משפיעים על הנתונים האמיתיים.",
  "qa.badge": "מקומי",
  "qa.current.kicker": "מצב נוכחי",
  "qa.current.title": "מה קיים היום",
  "qa.current.one":
    "שאלות, תשובות והצבעות נשמרות ב־localStorage.",
  "qa.current.two":
    "כל מבקר רואה את הנתונים שלו בלבד; אין מאגר משותף.",
  "qa.current.three":
    "אין API ציבורי לשאלות, ולכן אין נתונים שאפשר למתן או למחוק מכאן.",
  "qa.next.kicker": "המשך",
  "qa.next.title": "מה נדרש לניהול",
  "qa.next.one":
    "טבלאות Supabase לשאלות, תשובות והצבעות עם RLS מתאים.",
  "qa.next.two": "העברת שכבת האחסון מ־localStorage ל־Supabase.",
  "qa.next.three": "תור ניהול עם סימון, הסתרה ומחיקה של תוכן.",
  "qa.next.four":
    "טיפול בגבולות תוכן, דיווחים ומודרציה לפני פתיחה לציבור.",
  "qa.public.kicker": "ציבורי",
  "qa.public.title": "העמוד הקיים",
  "qa.public.open": "פתיחת עמוד השאלות",
  "qa.public.hint":
    "עד להעברת הנתונים, כל שינוי בעמוד הציבורי נשמר רק בדפדפן הנוכחי.",

  "settings.kicker": "הגדרות",
  "settings.title": "פרטי האתר והסביבה",
  "settings.lede":
    "תצוגה לקריאה בלבד של פרטי האתר ומצב משתני הסביבה. עריכת פרטים מתבצעת בקוד ובמשתני הסביבה, ואז בפריסה מחדש.",
  "settings.readOnly": "לקריאה בלבד",
  "settings.site.kicker": "ציבורי",
  "settings.site.title": "פרטי האתר",
  "settings.site.name": "שם",
  "settings.site.email": "דואר אלקטרוני",
  "settings.site.accessibility": "רכז נגישות",
  "settings.site.phone": "טלפון",
  "settings.site.address": "כתובת",
  "settings.site.updated": "עדכון אחרון",
  "settings.site.editHint":
    "לעריכת הפרטים: עדכנו את lib/site.ts ופרסו מחדש.",
  "settings.env.kicker": "תשתית",
  "settings.env.title": "משתני סביבה",
  "settings.env.supabaseHint": "קריאה ציבורית של הסרטונים",
  "settings.env.serviceRoleHint": "גישה שרתית לפניות ולניהול",
  "settings.env.sessionHint": "חתימת עוגיית הניהול",
  "settings.env.siteUrlHint": "כתובת קנונית ל־metadata",
  "settings.env.hidden": "הערכים עצמם אינם מוצגים כאן מטעמי אבטחה.",
  "settings.next.kicker": "בהמשך",
  "settings.next.title": "מה עוד לא ניתן לערוך מהלוח",
  "settings.next.one":
    "פרטי הקשר והנגישות — מקורם בקוד, לא בטבלת הגדרות.",
  "settings.next.two":
    "נוסחי דפי הפרטיות, התנאים והנגישות — דורשים סקירה משפטית.",
  "settings.next.three":
    "שאלות ותשובות — עדיין נשמרות בדפדפן של כל מבקר.",
  "settings.next.four":
    "הגדרות עיצוב ותרגום — מוגדרות ב־globals.css וב־lib/i18n.ts.",
} as const;

export type AdminMessageKey = keyof typeof he;

const en: Record<AdminMessageKey, string> = {
  "meta.admin": "Admin",
  "meta.template": "%s | N-MENASHE Admin",
  "meta.overview": "Overview",
  "meta.videos": "Videos",
  "meta.messages": "Messages",
  "meta.message": "Message",
  "meta.qa": "Q&A",
  "meta.settings": "Settings",
  "meta.login": "Sign in",

  "nav.aria": "Admin navigation",
  "nav.overview": "Overview",
  "nav.videos": "Videos",
  "nav.messages": "Messages",
  "nav.qa": "Q&A",
  "nav.settings": "Settings",

  "shell.brandSub": "Admin dashboard",
  "shell.title": "Admin dashboard",
  "shell.signedIn": "Signed in",
  "shell.logout": "Log out",
  "shell.backToSite": "Back to site",
  "shell.site": "Site",

  "locale.switchToEnglish": "Switch to English",
  "locale.switchToHebrew": "Switch to Hebrew",
  "locale.english": "English",
  "locale.hebrew": "עברית",

  "common.optional": "Optional",
  "common.readOnly": "Read-only",
  "common.notAvailable": "—",
  "status.ready": "Ready",
  "status.missing": "Missing",
  "status.configured": "Configured",
  "status.default": "Default",
  "status.active": "Active",
  "status.local": "Local",
  "status.inCode": "In code",
  "status.new": "New",
  "status.read": "Read",
  "status.archived": "Archived",

  "topic.general": "General enquiry",
  "topic.accessibility": "Accessibility",
  "topic.content": "Site content",
  "topic.other": "Other",

  "login.title": "Sign in to the admin dashboard",
  "login.brandSuffix": "Admin",
  "login.lede":
    "Manage the site's videos and enquiries. Sign-in uses Supabase Auth and is limited to approved admin accounts.",
  "login.email": "Email",
  "login.password": "Password",
  "login.submit": "Sign in to the dashboard",
  "login.submitting": "Signing in…",
  "login.note":
    "For site staff only. The session is stored in a secure cookie for 8 hours.",
  "login.forbidden":
    "This account is not allowed to manage the site. Sign in with an approved admin account.",
  "login.notConfigured":
    "Admin sign-in is not configured in this environment yet.",
  "login.missingVars": "Missing environment variables:",
  "login.back": "Back to site",
  "login.error.required": "Enter your email and password.",
  "login.error.invalidEmail": "Enter a valid email address.",
  "login.error.network":
    "Cannot sign in right now. Check your connection and try again.",
  "login.error.notConfigured":
    "Admin sign-in is not configured. Add the Supabase environment variables and try again.",
  "login.error.credentials": "Incorrect email or password.",
  "login.error.forbidden": "This account does not have admin permission.",
  "login.error.session":
    "Cannot create an admin session. Check ADMIN_SESSION_SECRET and try again.",

  "overview.kicker": "Overview",
  "overview.greeting": "Hello,",
  "overview.lede":
    "Everything you need to manage the site's videos and enquiries in one place.",
  "overview.addVideo": "Add video",
  "overview.dataWarning":
    "Could not load admin data. Make sure the Supabase migration has run and the environment variables are complete.",
  "overview.stat.videos": "Videos in library",
  "overview.stat.messages": "Messages received",
  "overview.stat.newMessages": "New messages",
  "overview.recent.kicker": "Inbox",
  "overview.recent.title": "Recent messages",
  "overview.recent.all": "All messages",
  "overview.recent.empty": "No messages yet.",
  "overview.recent.error": "Cannot load messages right now.",
  "overview.system.kicker": "Infrastructure",
  "overview.system.title": "System status",
  "overview.system.supabase": "Supabase",
  "overview.system.supabaseHint": "Public connection for reading videos",
  "overview.system.serviceRole": "Service role",
  "overview.system.serviceRoleHint": "Server access for messages and admin",
  "overview.system.session": "Admin session",
  "overview.system.sessionHint": "Signs the login cookie",
  "overview.system.siteUrl": "Site URL",
  "overview.system.siteUrlHint": "NEXT_PUBLIC_SITE_URL",
  "overview.content.kicker": "Content",
  "overview.content.title": "What you can manage today",
  "overview.content.videos": "Video library",
  "overview.content.videosHint": "Add and delete from the dashboard",
  "overview.content.messages": "Site messages",
  "overview.content.messagesHint":
    "Stored in contact_messages and shown in the inbox",
  "overview.content.qa": "Q&A",
  "overview.content.qaHint":
    "Stored in each visitor's browser, so there is no central moderation queue yet",
  "overview.content.site": "Site details",
  "overview.content.siteHint":
    "Defined in code in lib/site.ts; editing from the dashboard needs a settings table migration",

  "videos.kicker": "Content",
  "videos.title": "Videos",
  "videos.lede":
    "The site's shared library. Adding or deleting here updates the public videos page.",
  "videos.countOne": "{count} video",
  "videos.countMany": "{count} videos",
  "videos.deleted": "The video was deleted from the library.",
  "videos.error":
    "Could not complete the action. Check the connection and try again.",
  "videos.add.kicker": "Add",
  "videos.add.title": "New video",
  "videos.add.missing":
    "Adding videos requires the SUPABASE_SERVICE_ROLE_KEY environment variable and the Supabase migration.",
  "videos.list.kicker": "Library",
  "videos.list.title": "All videos",
  "videos.list.public": "Public page",
  "videos.list.error":
    "Could not load videos. Make sure the Supabase migration has run and the service role key is configured.",
  "videos.list.empty": "No videos yet. Add the first video above.",
  "videos.table.video": "Video",
  "videos.table.category": "Category",
  "videos.table.added": "Added",
  "videos.table.actions": "Actions",
  "videos.view": "View",
  "videos.viewAria": "View {title}",
  "videos.delete": "Delete",
  "videos.deleteAria": "Delete {title}",
  "videos.deleteConfirm": "Delete “{title}” from the library?",

  "videoForm.id": "YouTube ID",
  "videoForm.idHint": "The 11 characters from the link, not the full URL.",
  "videoForm.category": "Category",
  "videoForm.chooseCategory": "Choose a category",
  "videoForm.title": "Title",
  "videoForm.titlePlaceholder": "For example: The meaning of Sukkot",
  "videoForm.speaker": "Speaker",
  "videoForm.speakerPlaceholder": "For example: Rabbi …",
  "videoForm.submit": "Add video",
  "videoForm.submitting": "Adding…",
  "videoForm.error.id":
    "Invalid video ID. Paste the 11 characters from the YouTube link.",
  "videoForm.error.title": "Enter a video title.",
  "videoForm.error.category": "Choose a category.",
  "videoForm.error.duplicate": "This video is already in the library.",
  "videoForm.error.save":
    "Could not save the video. Check the connection and try again.",
  "videoForm.success": "“{title}” was added to the library.",

  "messages.kicker": "Inbox",
  "messages.title": "Messages",
  "messages.lede":
    "Messages sent from the contact form. Marking them read or archiving them keeps the queue organised.",
  "messages.countOne": "{count} message",
  "messages.countMany": "{count} messages",
  "messages.updated": "Message status updated.",
  "messages.deleted": "Message deleted.",
  "messages.error":
    "Could not complete the action. Check the connection and try again.",
  "messages.filter.aria": "Filter messages",
  "messages.filter.all": "All",
  "messages.filter.new": "New",
  "messages.filter.read": "Read",
  "messages.filter.archived": "Archived",
  "messages.loadError":
    "Could not load messages. Make sure the Supabase migration has run and the service role key is configured.",
  "messages.empty": "No messages in this filter yet.",

  "message.back": "Back to all messages",
  "message.kicker": "Message",
  "message.updated": "Message status updated.",
  "message.error":
    "Could not update the message. Check the connection and try again.",
  "message.details.kicker": "Details",
  "message.details.title": "Sender details",
  "message.name": "Name",
  "message.email": "Email",
  "message.phone": "Phone",
  "message.topic": "Topic",
  "message.locale": "Form language",
  "message.locale.he": "Hebrew",
  "message.locale.en": "English",
  "message.received": "Received",
  "message.treatment.kicker": "Manage",
  "message.treatment.title": "Message status",
  "message.statusLabel": "Status",
  "message.update": "Update status",
  "message.delete": "Delete message",
  "message.deleteConfirm":
    "Delete the message from {name}? This cannot be undone.",
  "message.content.kicker": "Content",
  "message.content.title": "Message",

  "qa.kicker": "Content",
  "qa.title": "Q&A",
  "qa.lede":
    "The Q&A page still stores data in each visitor's browser. There is no central moderation queue or delete action here, so the dashboard does not show controls that would not affect the real data.",
  "qa.badge": "Local",
  "qa.current.kicker": "Current state",
  "qa.current.title": "What exists today",
  "qa.current.one":
    "Questions, answers, and votes are stored in localStorage.",
  "qa.current.two":
    "Each visitor sees only their own data; there is no shared store.",
  "qa.current.three":
    "There is no public Q&A API, so there is no data to moderate or delete here.",
  "qa.next.kicker": "Next",
  "qa.next.title": "What moderation needs",
  "qa.next.one":
    "Supabase tables for questions, answers, and votes with appropriate RLS.",
  "qa.next.two": "Move the storage layer from localStorage to Supabase.",
  "qa.next.three":
    "A moderation queue with flagging, hiding, and deleting content.",
  "qa.next.four":
    "Handle content limits, reports, and moderation before opening to the public.",
  "qa.public.kicker": "Public",
  "qa.public.title": "Existing page",
  "qa.public.open": "Open the Q&A page",
  "qa.public.hint":
    "Until the data moves, any change on the public page is stored only in the current browser.",

  "settings.kicker": "Settings",
  "settings.title": "Site and environment details",
  "settings.lede":
    "A read-only view of the site details and environment variables. Edit them in code or environment variables, then redeploy.",
  "settings.readOnly": "Read-only",
  "settings.site.kicker": "Public",
  "settings.site.title": "Site details",
  "settings.site.name": "Name",
  "settings.site.email": "Email",
  "settings.site.accessibility": "Accessibility coordinator",
  "settings.site.phone": "Phone",
  "settings.site.address": "Address",
  "settings.site.updated": "Last updated",
  "settings.site.editHint":
    "To edit these details, update lib/site.ts and redeploy.",
  "settings.env.kicker": "Infrastructure",
  "settings.env.title": "Environment variables",
  "settings.env.supabaseHint": "Public video reads",
  "settings.env.serviceRoleHint": "Server access for messages and admin",
  "settings.env.sessionHint": "Signs the admin cookie",
  "settings.env.siteUrlHint": "Canonical URL for metadata",
  "settings.env.hidden": "Values are not shown here for security.",
  "settings.next.kicker": "Next",
  "settings.next.title": "What still cannot be edited here",
  "settings.next.one":
    "Contact and accessibility details come from code, not a settings table.",
  "settings.next.two":
    "Privacy, terms, and accessibility copy need legal review.",
  "settings.next.three":
    "Q&A is still stored in each visitor's browser.",
  "settings.next.four":
    "Design and translation settings live in globals.css and lib/i18n.ts.",
};

export const adminMessages: Record<
  Locale,
  Record<AdminMessageKey, string>
> = { he, en };

export const ADMIN_STATUS_LABELS: Record<
  Locale,
  Record<ContactStatus, string>
> = {
  he: {
    new: he["status.new"],
    read: he["status.read"],
    archived: he["status.archived"],
  },
  en: {
    new: en["status.new"],
    read: en["status.read"],
    archived: en["status.archived"],
  },
};

export const ADMIN_TOPIC_LABELS: Record<
  Locale,
  Record<ContactTopic, string>
> = {
  he: {
    general: he["topic.general"],
    accessibility: he["topic.accessibility"],
    content: he["topic.content"],
    other: he["topic.other"],
  },
  en: {
    general: en["topic.general"],
    accessibility: en["topic.accessibility"],
    content: en["topic.content"],
    other: en["topic.other"],
  },
};

export function formatAdminMessage(
  template: string,
  values: Record<string, string | number>,
) {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) =>
    key in values ? String(values[key]) : `{${key}}`,
  );
}
