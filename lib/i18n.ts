// The legal pages are intentionally Hebrew-only (Israeli regulatory copy), but
// the shell, home page, and contact form switch between Hebrew and English.

export const LOCALE_COOKIE = "locale";
export const LOCALE_CHANGED_EVENT = "n-menashe:locale-changed";
export type Locale = "he" | "en";

export function dirFor(locale: Locale): "rtl" | "ltr" {
  return locale === "he" ? "rtl" : "ltr";
}

const he = {
  skip: "דלג לתוכן הראשי",
  "nav.main": "ניווט ראשי",
  "nav.home": "בית",
  "nav.library": "ספרייה",
  "nav.videos": "סרטונים",
  "nav.qa": "שו״ת",
  "nav.calendar": "לוח זמנים",
  "nav.contact": "צור קשר",
  "nav.siddur": "סידור",
  "locale.switchToEn": "החלפת השפה לאנגלית",
  "locale.switchToHe": "Switch language to Hebrew",
  "footer.tagline":
    "בית של תורה, תפילה וקהילה — זמנים, תנ״ך, שיעורים ולימוד משותף.",
  "footer.quickLinks": "ניווט מהיר",
  "footer.legal": "מידע משפטי",
  "footer.contact": "יצירת קשר",
  "footer.cookieSettings": "הגדרות עוגיות",
  "footer.rights": "כל הזכויות שמורות.",
  "footer.accessibility": "הצהרת נגישות",
  "footer.privacy": "מדיניות פרטיות",
  "footer.terms": "תנאי שימוש",
  "footer.updated": "עודכן לאחרונה",
  "cookie.title": "הסכמה לשימוש בעוגיות",
  "cookie.description":
    "אנו משתמשים בעוגיות הכרחיות כדי שהאתר יעבוד, ובעוגיות אופציונליות לניתוח שימוש ולשיפור החוויה. אפשר לבחור אילו עוגיות לאשר.",
  "cookie.acceptAll": "אישור הכול",
  "cookie.rejectAll": "דחיית לא הכרחי",
  "cookie.settings": "הגדרות",
  "cookie.save": "שמירת העדפות",
  "cookie.cancel": "ביטול",
  "cookie.necessary": "עוגיות הכרחיות",
  "cookie.necessaryDesc":
    "נדרשות לתפקוד בסיסי, לאבטחה ולשמירת ההעדפות שלך. תמיד פעילות.",
  "cookie.analytics": "עוגיות מדידה וניתוח",
  "cookie.analyticsDesc":
    "עוזרות לנו להבין כיצד משתמשים באתר כדי לשפר תוכן ונגישות.",
  "cookie.marketing": "עוגיות שיווק",
  "cookie.marketingDesc":
    "משמשות להתאמת תוכן ופרסום. אינן פעילות כברירת מחדל.",
  "cookie.alwaysOn": "פעיל תמיד",
  "cookie.saved": "העדפות העוגיות נשמרו.",
  "cookie.close": "סגירה",
  "cookie.policyLink": "מדיניות הפרטיות",
  "home.eyebrow": "ספרייה, זמנים וקהילה",
  "home.title": "בית של תורה, תפילה וקהילה.",
  "home.lede":
    "זמני היום, תנ״ך, שיעורים וקהילה של לומדים — בית למקדש, בכל יום.",
  "home.ctaLibrary": "לספרייה",
  "home.ctaZmanim": "זמני היום",
  "home.explore": "גלו",
  "home.ways": "שישה שערים",
  "home.qa.title": "שאלות ותשובות",
  "home.qa.desc": "לשאול, לענות וללמוד יחד.",
  "home.contact.title": "צור קשר",
  "home.contact.desc": "נשמח לשמוע מכם, גם בנושאי נגישות.",
  "home.heroPlace": "ירושלים, ישראל",
  "home.heroValues": "תורה · תפילה · קהילה",
  "home.about.kicker": "הבית שלנו",
  "home.about.title": "תורה שנפגשת עם החיים.",
  "home.about.lede":
    "אנחנו מאמינים שלימוד תורה אינו רק עמוד בספר — הוא דרך לחיות, לשאול ולפגוש אחרים.",
  "home.about.body":
    "מזמני היום והתנ״ך השלם ועד שיעורים ושאלות של קהילה — כל מה שנבנה כאן נועד להפוך את התורה לנגישה, מדויקת ופתוחה לכל לומד.",
  "home.about.torah.title": "תורה",
  "home.about.torah.desc": "טקסטים, פרשות וספרים במקום אחד.",
  "home.about.prayer.title": "תפילה",
  "home.about.prayer.desc": "זמני היום והלכה, בלי לנחש.",
  "home.about.community.title": "קהילה",
  "home.about.community.desc": "שאלות, שיעורים ושיחה שלומדת יחד.",
  "contact.title": "צור קשר",
  "contact.lede":
    "יש לכם שאלה, הצעה או בקשה בנושא נגישות? כתבו לנו ונחזור אליכם.",
  "contact.formTitle": "טופס יצירת קשר",
  "contact.name": "שם מלא",
  "contact.namePlaceholder": "ישראל ישראלי",
  "contact.email": "דואר אלקטרוני",
  "contact.emailPlaceholder": "name@example.co.il",
  "contact.phone": "טלפון",
  "contact.phonePlaceholder": "050-123-4567",
  "contact.phoneHelp": "לא חובה. משמש לחזרה מהירה בלבד.",
  "contact.topic": "נושא הפנייה",
  "contact.topic.general": "פנייה כללית",
  "contact.topic.accessibility": "נגישות",
  "contact.topic.content": "תוכן האתר",
  "contact.topic.other": "אחר",
  "contact.message": "תוכן הפנייה",
  "contact.messagePlaceholder": "כיצד נוכל לעזור?",
  "contact.consent": "קראתי ואני מסכים/ה ל",
  "contact.consentLink": "מדיניות הפרטיות",
  "contact.submit": "שליחת הפנייה",
  "contact.sending": "שולח…",
  "contact.success": "הפנייה נשלחה. תודה! נחזור אליכם בהקדם.",
  "contact.sendError":
    "לא הצלחנו לשלוח את הפנייה. נסו שוב או כתבו לנו בדואר אלקטרוני.",
  "contact.rateLimited":
    "נשלחו יותר מדי פניות מהחיבור הזה. המתינו מספר דקות ונסו שוב.",
  "contact.errorSummary": "יש לתקן את השדות המסומנים לפני השליחה.",
  "contact.invalidEmail": "נא להזין כתובת דואר אלקטרוני תקינה.",
  "contact.invalidPhone": "נא להזין מספר טלפון ישראלי תקין.",
  "contact.requiredField": "נא למלא שדה זה.",
  "contact.consentRequired": "נא לאשר את מדיניות הפרטיות כדי לשלוח.",
  "contact.requiredHint": "שדות המסומנים ב־* הם שדות חובה.",
  "contact.contactInfo": "פרטי התקשרות",
  "contact.emailLabel": "דואר אלקטרוני",
  "contact.phoneLabel": "טלפון",
  "contact.addressLabel": "כתובת",
  "contact.accessibilityLabel": "רכז נגישות",
  "contact.supportTitle": "תמיכה בקהילה",
  "contact.supportText":
    "תרומה חד־פעמית מאפשרת להמשיך את הלימוד והפעילות.",
  "contact.supportCta": "ליצירת קשר בנושא תמיכה",
  "contact.supportAmount": "החל מ־",
  "contact.formNote":
    "הפנייה נשלחת לתיבת הניהול של האתר ונשמרת בהתאם למדיניות הפרטיות.",
} as const;

export type MessageKey = keyof typeof he;

const en: Record<MessageKey, string> = {
  skip: "Skip to main content",
  "nav.main": "Main navigation",
  "nav.home": "Home",
  "nav.library": "Library",
  "nav.videos": "Videos",
  "nav.qa": "Q&A",
  "nav.calendar": "Calendar",
  "nav.contact": "Contact",
  "nav.siddur": "Siddur",
  "locale.switchToEn": "Switch language to English",
  "locale.switchToHe": "Switch language to Hebrew",
  "footer.tagline":
    "A house of Torah, prayer, and community — zmanim, Tanakh, teachings, and shared learning.",
  "footer.quickLinks": "Quick links",
  "footer.legal": "Legal",
  "footer.contact": "Contact",
  "footer.cookieSettings": "Cookie settings",
  "footer.rights": "All rights reserved.",
  "footer.accessibility": "Accessibility statement",
  "footer.privacy": "Privacy policy",
  "footer.terms": "Terms of use",
  "footer.updated": "Last updated",
  "cookie.title": "Cookie consent",
  "cookie.description":
    "We use necessary cookies to make the site work, plus optional cookies for analytics and improving your experience. You can choose which cookies to allow.",
  "cookie.acceptAll": "Accept all",
  "cookie.rejectAll": "Reject non-essential",
  "cookie.settings": "Settings",
  "cookie.save": "Save preferences",
  "cookie.cancel": "Cancel",
  "cookie.necessary": "Necessary cookies",
  "cookie.necessaryDesc":
    "Required for basic functionality, security, and remembering your preferences. Always active.",
  "cookie.analytics": "Analytics cookies",
  "cookie.analyticsDesc":
    "Help us understand how the site is used so we can improve content and accessibility.",
  "cookie.marketing": "Marketing cookies",
  "cookie.marketingDesc":
    "Used to tailor content and advertising. Off by default.",
  "cookie.alwaysOn": "Always on",
  "cookie.saved": "Your cookie preferences were saved.",
  "cookie.close": "Close",
  "cookie.policyLink": "Privacy policy",
  "home.eyebrow": "Library, zmanim, and community",
  "home.title": "A house of Torah, prayer, and community.",
  "home.lede":
    "Daily times, Tanakh, teachings, and a community of learners — a home for the sacred, every day.",
  "home.ctaLibrary": "Explore the library",
  "home.ctaZmanim": "Today's zmanim",
  "home.explore": "Explore",
  "home.ways": "Six ways in",
  "home.qa.title": "Q&A",
  "home.qa.desc": "Ask, answer, and learn together.",
  "home.contact.title": "Contact",
  "home.contact.desc":
    "We would love to hear from you, including accessibility requests.",
  "home.heroPlace": "Jerusalem, Israel",
  "home.heroValues": "Torah · Prayer · Community",
  "home.about.kicker": "Our home",
  "home.about.title": "Torah that meets life.",
  "home.about.lede":
    "We believe learning Torah is not only a page in a book — it is a way to live, ask, and meet others.",
  "home.about.body":
    "From daily times and the complete Tanakh to classes and community questions, everything here is built to make Torah accessible, precise, and open to every learner.",
  "home.about.torah.title": "Torah",
  "home.about.torah.desc": "Texts, weekly portions, and books in one place.",
  "home.about.prayer.title": "Prayer",
  "home.about.prayer.desc": "Daily times and halacha, without guessing.",
  "home.about.community.title": "Community",
  "home.about.community.desc":
    "Questions, classes, and learning together.",
  "contact.title": "Contact us",
  "contact.lede":
    "Have a question, suggestion, or accessibility request? Write to us and we will get back to you.",
  "contact.formTitle": "Contact form",
  "contact.name": "Full name",
  "contact.namePlaceholder": "Israel Israeli",
  "contact.email": "Email",
  "contact.emailPlaceholder": "name@example.co.il",
  "contact.phone": "Phone",
  "contact.phonePlaceholder": "050-123-4567",
  "contact.phoneHelp": "Optional. Used only for a quick reply.",
  "contact.topic": "Topic",
  "contact.topic.general": "General enquiry",
  "contact.topic.accessibility": "Accessibility",
  "contact.topic.content": "Site content",
  "contact.topic.other": "Other",
  "contact.message": "Message",
  "contact.messagePlaceholder": "How can we help?",
  "contact.consent": "I have read and agree to the",
  "contact.consentLink": "privacy policy",
  "contact.submit": "Send message",
  "contact.sending": "Sending…",
  "contact.success":
    "Your message was sent. Thank you! We will get back to you soon.",
  "contact.sendError":
    "We could not send your message. Please try again or email us directly.",
  "contact.rateLimited":
    "Too many messages were sent from this connection. Please wait a few minutes and try again.",
  "contact.errorSummary":
    "Please fix the highlighted fields before sending.",
  "contact.invalidEmail": "Please enter a valid email address.",
  "contact.invalidPhone": "Please enter a valid Israeli phone number.",
  "contact.requiredField": "Please fill in this field.",
  "contact.consentRequired": "Please accept the privacy policy to send.",
  "contact.requiredHint": "Fields marked * are required.",
  "contact.contactInfo": "Contact details",
  "contact.emailLabel": "Email",
  "contact.phoneLabel": "Phone",
  "contact.addressLabel": "Address",
  "contact.accessibilityLabel": "Accessibility coordinator",
  "contact.supportTitle": "Support the community",
  "contact.supportText":
    "A one-time donation helps keep the learning and activities going.",
  "contact.supportCta": "Contact us about support",
  "contact.supportAmount": "From ",
  "contact.formNote":
    "Your message is delivered to the site admin inbox and handled under the privacy policy.",
};

export const messages: Record<Locale, Record<MessageKey, string>> = {
  he,
  en,
};
