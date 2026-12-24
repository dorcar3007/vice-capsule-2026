window.CAPSULE_CONFIG = {
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzfczFJ5LY4ipWoE8lUXCtL7RRSr9kHYNwAjKT_iolJdZG5ECho0ypnud2LmJyG1ZVFtg/exec',

  // נתיבים מדויקים — כשמוסיפים תמונה אמיתית משנים שורה אחת (בלי ניסיונות fallback = בלי 404)
  BG_PORTRAIT: '',
  BG_LANDSCAPE: '',
  SILHOUETTE: 'assets/brand/silhouette.svg',

  HUD_LABEL: 'Vice Capsule · 24.12.26',

  // 22MB וידאו ≈ 29.3MB אחרי Base64, מתחת לתקרת השרת (30MB)
  MAX_VIDEO_MB: 22,
  MAX_TAGS: 1,
  MAX_FILES: 30,
  MAX_VIDEOS: 4,
  MAX_BATCH_BYTES: 100 * 1024 * 1024,
  MAX_RECORD_MS: 12000,
  MAX_IMAGE_DIM: 1600,
  IMAGE_QUALITY: 0.82,

  VERIFY_TIMEOUT_MS: 12000,
  STATUS_TIMEOUT_MS: 10000,
  UPLOAD_TIMEOUT_IMAGE_MS: 45000,
  UPLOAD_TIMEOUT_VIDEO_MS: 150000,

  // ===== Gate character: framing + motion (motion also drives the app backdrop) =====
  // Framing places the gate art box once per layout (resize, rotation, gate panel height); SIZE and LIFT_PX apply on top.
  // Motion uses the loading screen's engine: the art fades and drifts inside the fixed box, fades stay still.
  GATE_ART: {
    SIZE: 0.7,               // × on the computed scale (1 = automatic fit). Safe: 0.8–1.2
    LIFT_PX: 0,            // px; + moves the character up, − down. Safe: −40 to 40
    HEADROOM_PCT: 10,      // % of the free height between the top bar and the hair. Safe: 6–14
    PANEL_OVERLAP_PCT: 18, // % of hair→upper chest hidden behind the panel. Safe: 12–25
    MIN_SCALE: 0.6,        // lowest automatic scale (before SIZE). Safe: 0.5–0.9
    MAX_SCALE: 1.05,       // highest automatic scale (before SIZE); above it the head+shoulders are centred. Safe: 0.9–1.3
    FADE_MS: 800,          // ms; crossfade between two characters (same with reduced motion on). Safe: 400–1500
    HOLD_MS: 4200,         // ms at full opacity; a new character arrives every FADE_MS + HOLD_MS. Safe: 3000–8000
    DRIFT_X_PCT: 3,        // % of the box width slid sideways over a character's life (side alternates). Safe: 0–4
    DRIFT_Y_PCT: 1.5,      // % of the box height slid down over a character's life. Safe: 0–2
    ZOOM: 0.045,           // extra scale over a character's life; starts at 1.02 (higher only if the drift needs it to cover). Safe: 0.03–0.06
    DRIFT_IN_REDUCED_MOTION: true // true: drift also runs when the device asks for reduced motion (fades always run)
  },

  // ===== Loading screen art motion =====
  LOADING_ART: {
    FADE_MS: 800,          // ms; crossfade between two artworks (same with reduced motion on). Safe: 400–1500
    HOLD_MS: 4200,         // ms at full opacity; a new artwork arrives every FADE_MS + HOLD_MS. Safe: 3000–8000
    DRIFT_X_PCT: 3,        // % of the box width slid sideways over an artwork's life (side alternates). Safe: 0–4
    DRIFT_Y_PCT: 1.5,      // % of the box height slid down over an artwork's life. Safe: 0–2
    ZOOM: 0.045,           // extra scale over an artwork's life; starts at 1.02 (higher only if the drift needs it to cover). Safe: 0.03–0.06
    DRIFT_IN_REDUCED_MOTION: true // true: drift also runs when the device asks for reduced motion (fades always run)
  }
};

// { id, name, aliases, photo, avatar[, face][, hair] }
// hair (required with a photo): first row, in % of the 750×1000 photo's height, with alpha > 24 at 75×100.
// Without it the gate scans the photo on its swap, a main-thread decode that makes the character stutter.
// face (optional, step 1 avatar only): x/y = the point of the 192 crop, in % from left/top, that lands at 50% across
// and 42% down the circle; zoom scales around that point. Default { x: 50, y: 42, zoom: 1 } leaves the crop as is.
// Safe: x 35–65, y 35–50, zoom 1–1.15 (below 1 or past the shoulders shows the crop's cut edge inside the circle).
// photo/avatar נשאריהם '' עד שקיים קובץ אמיתי ב-assets/platoon/ (WebP שקוף, 750×1000, חיתוך פנים 192)
window.PLATOON_ROSTER = [
  { id: 'shitrit', name: 'שטרית', aliases: ['shitrit', 'שטרית'], photo: 'assets/platoon/shitrit.webp', avatar: 'assets/platoon/shitrit-face.webp', face: { x: 53, y: 42, zoom: 1 }, hair: 7 },
  { id: 'dor', name: 'דור', aliases: ['dor', 'דור'], photo: 'assets/platoon/dor.webp', avatar: 'assets/platoon/dor-face.webp', face: { x: 50, y: 42, zoom: 1 }, hair: 7 },
  { id: 'david_maor', name: 'דוד מאור', aliases: ['david_maor', 'maor', 'david', 'דוד מאור', 'מאור', 'דוד'], photo: 'assets/platoon/maor.webp', avatar: 'assets/platoon/maor-face.webp', face: { x: 47, y: 42, zoom: 1 }, hair: 7 },
  { id: 'esko', name: 'אסקו', aliases: ['esko', 'esco', 'אסקו'], photo: 'assets/platoon/esko.webp', avatar: 'assets/platoon/esko-face.webp', face: { x: 47, y: 43, zoom: 1.02 }, hair: 10 },
  { id: 'farber', name: 'פרבר', aliases: ['farber', 'ferber', 'פרבר'], photo: 'assets/platoon/ferber.webp', avatar: 'assets/platoon/ferber-face.webp', face: { x: 37.5, y: 47.5, zoom: 1.1 }, hair: 7 },
  { id: 'kobi', name: 'קובי', aliases: ['kobi', 'קובי'], photo: 'assets/platoon/kobi.webp', avatar: 'assets/platoon/kobi-face.webp', face: { x: 61, y: 44.5, zoom: 1.04 }, hair: 10 },
  { id: 'ari', name: 'אריה', aliases: ['ari', 'אריה', 'ארי'], photo: 'assets/platoon/ari.webp', avatar: 'assets/platoon/ari-face.webp', face: { x: 49.5, y: 42, zoom: 1 }, hair: 7 },
  { id: 'benun', name: 'בנון', aliases: ['benun', 'בנון'], photo: 'assets/platoon/benun.webp', avatar: 'assets/platoon/benun-face.webp', face: { x: 52, y: 42, zoom: 1 }, hair: 7 },
  { id: 'gal', name: 'גל', aliases: ['gal', 'edelshtein', 'גל', 'אדלשטיין', 'גל אדלשטיין'], photo: 'assets/platoon/gal.webp', avatar: 'assets/platoon/gal-face.webp', face: { x: 42, y: 42, zoom: 1 }, hair: 7 },
  { id: 'imri', name: 'אימרי', aliases: ['imri', 'אימרי'], photo: 'assets/platoon/imri.webp', avatar: 'assets/platoon/imri-face.webp', face: { x: 55.5, y: 47.5, zoom: 1.1 }, hair: 10 },
  { id: 'levy', name: 'לוי', aliases: ['levy', 'levi', 'לוי'], photo: 'assets/platoon/levy.webp', avatar: 'assets/platoon/levy-face.webp', face: { x: 51.5, y: 42, zoom: 1 }, hair: 7 },
  { id: 'lior', name: 'ליאור', aliases: ['lior', 'ליאור'], photo: 'assets/platoon/lior.webp', avatar: 'assets/platoon/lior-face.webp', face: { x: 47, y: 42, zoom: 1 }, hair: 7 },
  { id: 'meydad', name: 'מידד', aliases: ['meydad', 'מידד'], photo: 'assets/platoon/meydad.webp', avatar: 'assets/platoon/meydad-face.webp', face: { x: 49, y: 42, zoom: 1 }, hair: 7 },
  { id: 'omer', name: 'עומר', aliases: ['omer', 'עומר'], photo: 'assets/platoon/omer.webp', avatar: 'assets/platoon/omer-face.webp', face: { x: 51.5, y: 42, zoom: 1 }, hair: 7 },
  { id: 'or', name: 'אור', aliases: ['or', 'valerstein', 'אור', 'ולרשטיין', 'אור ולרשטיין'], photo: 'assets/platoon/or.webp', avatar: 'assets/platoon/or-face.webp', face: { x: 51, y: 42, zoom: 1 }, hair: 7 },
  { id: 'tsah', name: 'צח', aliases: ['tsah', 'צח'], photo: 'assets/platoon/tsah.webp', avatar: 'assets/platoon/tsah-face.webp', face: { x: 49.5, y: 44, zoom: 1.03 }, hair: 7 }
];

// משפטי השראה לכפתור הקובייה
window.MESSAGE_PROMPTS = [
  'איפה אתה רואה את עצמך ואת המחלקה בדצמבר 2041?',
  'מה ההימור הכי מטורף שלך על אחד מהחבר׳ה בעוד 15 שנה?',
  'פאדיחה אחת מהעבר או מהערב הזה שאסור לשכוח.',
  'מסר לעצמך של גיל 45: מה הכי חשוב שלא תשכח?',
  'מי לדעתך יהיה הראשון להירדם הערב ומי יסגור את הלילה?',
  'דבר אחד שאתה רוצה להגיד לכל הפלוגה כשנפתח את זה ב-2041.',
  'מה המשפט שהמחלקה תצטט ממך ב-2041?',
  'איזה רגע מהשירות אסור שישכח?',
  'מי חייב לך טובה, ולמה?',
  'תן תחזית: איפה כל אחד יהיה בעוד 15 שנה?',
  'מה הדבר הכי וייס שעשיתם יחד?',
  'כתוב לעצמך הוראה אחת לגיל 45.',
  'איזה שיר חייב להתנגן כשנפתח את זה?',
  'מה אתה רוצה שהילדים שלך ישמעו על הערב הזה?',
  'מי יצחק ראשון כשנראה את התמונות?',
  'תודה אחת למישהו מהמחלקה, בלי סיבה רשמית.',
  'מה אסור שהמפקד יגלה על הלילה הזה?',
  'אם היית יכול להשאיר חפץ אחד בקפסולה, מה זה היה?',
  'משפט אחד לפלוגה, בלי נאום.',
  'מה אתה מקווה שעדיין יהיה נכון ב-2041?',
  'ספר בדיחה פנימית שרק אתם מבינים.',
  'איזה כינוי מהמחלקה חייב להיכנס לתיק?'
];

window.LOADING_PHRASES = [
  'מצפין ראיות ל-2041...',
  'מבריח את הקובץ מעל וייס סיטי...',
  'משחד את השרת כדי לשמור 15 שנה...',
  'מנקה טביעות אצבע...',
  'נועל בכספת של הפלוגה...',
  'מסתיר את הראיות במחסן של טומי...',
  'בודק שאין מצלמת אבטחה בדרך...',
  'מעתיק את הקובץ לדיסקט של 2026...',
  'סופר 15 שנה על האצבעות...',
  'מוודא שהכספת לא נפתחת לפני 2041...',
  'מוריד את הרעש כדי שהשכנים לא ישמעו...',
  'מחליף לוחיות רישוי לשרת...',
  'שם את זה מתחת למושב של הפרינץ...',
  'סוגר את התיק. בלי עדים.',
  'מעדכן את ה-GPS לכספת...',
  'בודק שהחותמת על הכספת יבשה...',
  'מחביא את הקובץ מאחורי השלט של ניאון...',
  'חותם על הקפסולה בשעווה ורודה...',
  'שולח את הראיות בלי לעבור במכס...',
  'מכבה את האורות במחסן...',
  'מוחק את היסטוריית החיפוש...',
  'בודק שהשם על התיק נכון...',
  'משאיר את המפתח אצל הפלוגה...',
  'מעביר את הראיות לדלת האחורית...',
  'סוגר את הכספת בסיבוב כפול...',
  'מוודא שאף אחד לא צילם את המסך...',
  'אורז את הערב לקופסה אחת...',
  'שם פתק: לא לפתוח לפני 2041.',
  'מחכה שהקו יתייצב...',
  'בודק שהכספת עדיין ערה...',
  'מעביר את הקובץ בלי להשאיר עקבות...'
];

window.PASSED_CLOSERS = [
  'נתראה בדצמבר 2041.',
  'הכספת נעולה עד דצמבר 2041.',
  'הראיות בפנים. נפתח בדצמבר 2041.',
  'נתראה כשנפתח את הכספת ב-2041.',
  'המפתח אצל הפלוגה עד 2041.',
  'התיק נסגר. נפתח אותו ב-2041.',
  'שמור עד 2041. בלי עותק נוסף.',
  'עד 2041, זה נשאר בינינו.',
  'הקפסולה קיבלה את זה. נפתח ב-2041.',
  'עוד ראיה לערב. נתראה בדצמבר 2041.',
  'נעול עד 2041. אפשר להעביר את הטלפון.',
  '2041 יחכה לזה.'
];
