// השפות של האתר. כל טקסט מופיע כאן בשלוש שפות
const LANGS = { he: { dir: "rtl", label: "עברית", locale: "he-IL" }, ar: { dir: "rtl", label: "العربية", locale: "ar" }, en: { dir: "ltr", label: "English", locale: "en" } };
const I18N = {
  skip: ["דילוג לקטלוג", "الانتقال إلى الكتالوج", "Skip to catalog"],
  desc: ["XO OUTSIDE THE BOX, חנות משחקים בבענה: מאות משחקים וצעצועים, חיפוש חכם והזמנה בוואטסאפ.", "XO OUTSIDE THE BOX، متجر ألعاب في البعنة: مئات الألعاب، بحث ذكي وطلب عبر واتساب.", "XO OUTSIDE THE BOX, a toy store in Bi'ina: hundreds of games and toys, smart search and ordering on WhatsApp."],
  placeholder: ["מה מחפשים? רחפן, פאזל, סטיץ׳...", "عمّ تبحثون؟ درون، بازل، ستيتش...", "What are you looking for? Drone, puzzle, Stitch..."],
  search: ["חיפוש", "بحث", "Search"], language: ["שפה", "اللغة", "Language"], menu: ["תפריט", "القائمة", "Menu"], close: ["סגירה", "إغلاق", "Close"],
  catalog: ["הקטלוג", "الكتالوج", "Catalog"], navAbout: ["אודות", "من نحن", "About"], navContact: ["יצירת קשר", "تواصل معنا", "Contact"],
  myList: ["הרשימה", "القائمة", "My list"], toOrder: ["להזמנה", "إلى الطلب", "Order"],
  allGames: ["לכל המשחקים", "كل الألعاب", "See all games"], giftHelp: ["עזרה בבחירת מתנה", "مساعدة في اختيار هدية", "Help me pick a gift"], giftMsg: ["שלום, אשמח לעזרה בבחירת מתנה", "مرحبًا، أحتاج مساعدة في اختيار هدية", "Hi, I'd like help choosing a gift"],
  filmLabel: ["סרטון מצויר: ילד ואבא פותחים קופסת מתנה, צעצועים עפים ממנה, והם מתחבקים", "فيديو مرسوم: طفل وأبوه يفتحان علبة هدية، تطير منها الألعاب، ثم يتعانقان", "Animated film: a boy and his father open a gift box, toys fly out, and they hug"],
  play: ["הפעלת הסרטון", "تشغيل الفيديو", "Play video"], pause: ["השהיית הסרטון", "إيقاف الفيديو", "Pause video"],
  cap1: ["זוכרים את ההרגשה הזאת?", "تتذكرون هذا الشعور؟", "Remember this feeling?"], cap2: ["רגע לפני שפותחים...", "اللحظة قبل أن نفتحها...", "The moment before you open it..."],
  cap3: ["זה לא עוד צעצוע.\nזה הרגע שלהם.", "ليست مجرد لعبة.\nإنها لحظتهم.", "It's not just another toy.\nIt's their moment."], cap4: ["תודה שאתם בוחרים\nלשמח אותם איתנו.", "شكرًا لأنكم اخترتم\nأن تفرحوهم معنا.", "Thank you for choosing\nto make them smile with us."],
  service: ["השירות שלנו", "خدماتنا", "Our service"],
  p1: ["ייעוץ אישי", "استشارة شخصية", "Personal advice"], p1t: ["עוזרים לבחור לפי גיל ותחביב", "نساعدكم في الاختيار حسب العمر والهواية", "Help choosing by age and hobby"],
  p2: ["אריזת מתנה", "تغليف هدايا", "Gift wrapping"], p2t: ["עם ברכה אישית לפי בקשה", "مع بطاقة تهنئة عند الطلب", "With a personal note on request"],
  p3: ["איסוף או משלוח", "استلام أو توصيل", "Pickup or delivery"], p3t: ["מתאמים בוואטסאפ", "ننسّق عبر واتساب", "Arranged on WhatsApp"],
  p4: ["רואים לפני שקונים", "شاهدوا قبل الشراء", "See before you buy"], p4t: ["סרטון ליד רוב המוצרים", "فيديو مع معظم المنتجات", "A video with most products"],
  byDept: ["קונים לפי מחלקה", "تسوّقوا حسب القسم", "Shop by department"], also: ["יש אצלנו גם", "لدينا أيضًا", "We also have"], picks: ["בחירת החנות", "اختيار المتجر", "Our picks"],
  depts: ["מחלקות", "الأقسام", "Departments"], allDepts: ["כל המחלקות", "كل الأقسام", "All departments"],
  fVideo: ["עם סרטון של המוצר", "مع فيديو للمنتج نفسه", "With a video of the product"], fSale: ["במבצע", "في التخفيضات", "On sale"], fStock: ["רק מה שבמלאי", "المتوفر فقط", "In stock only"],
  sort: ["מיון", "ترتيب", "Sort"], s0: ["מומלצים", "الأنسب", "Recommended"], sLow: ["מחיר: מהזול ליקר", "السعر: من الأقل", "Price: low to high"], sHigh: ["מחיר: מהיקר לזול", "السعر: من الأعلى", "Price: high to low"], sNew: ["חדשים קודם", "الأحدث أولًا", "Newest first"], sName: ["לפי א״ב", "أبجديًا", "A to Z"],
  more: ["עוד מוצרים", "المزيد من المنتجات", "Show more"],
  aboutH: ["חנות לכל המשפחה בבענה", "متجر لكل العائلة في البعنة", "A store for the whole family in Bi'ina"],
  aboutP: ["אצלנו משחקים, לומדים, עובדים ומטיילים. לצד המשחקים תמצאו ארנקים, מזוודות ותיקים, וציוד למשרד ולבית הספר.", "عندنا تلعبون وتتعلمون وتعملون وتسافرون. إلى جانب الألعاب تجدون محافظ وحقائب سفر وحقائب يد، ومستلزمات للمكتب والمدرسة.", "Everything for play, learning, work and travel. Alongside the games you'll find wallets, suitcases and bags, plus office and school supplies."],
  w1: ["יועצי משחקים", "مستشارو ألعاب", "Toy advisors"], w1t: ["עוזרים להתאים צעצוע לגיל, לתחביבים ולתקציב.", "نساعدكم في ملاءمة اللعبة للعمر والهوايات والميزانية.", "We match a toy to age, hobbies and budget."],
  w2: ["אריזה ומתנות", "تغليف وهدايا", "Wrapping and gifts"], w2t: ["אורזים כל מתנה יפה, עם ברכה אישית לפי בקשה.", "نغلّف كل هدية بشكل جميل، مع تهنئة شخصية عند الطلب.", "Every gift wrapped nicely, with a personal note on request."],
  w3: ["שירות גם אחרי הקנייה", "خدمة بعد الشراء أيضًا", "Service after you buy"], w3t: ["מענה לשאלות, החלפות ועזרה.", "إجابة عن الأسئلة، تبديل ومساعدة.", "Questions, exchanges and help."],
  xoStart: ["סיבוב איקס עיגול? אתם X.", "جولة إكس أو؟ أنتم X.", "Fancy a round of tic-tac-toe? You're X."], xoAgain: ["משחק חדש", "لعبة جديدة", "New game"], xoWin: ["ניצחתם!", "فزتم!", "You won!"], xoLose: ["הפעם אנחנו ניצחנו.", "هذه المرة فزنا نحن.", "We won this time."], xoTie: ["תיקו.", "تعادل.", "It's a tie."], xoBoard: ["לוח איקס עיגול עם משחקים מהחנות", "لوحة إكس أو مع ألعاب من المتجر", "Tic-tac-toe board with games from the store"], cell: ["משבצת", "خانة", "Square"],
  orderH: ["שולחים הזמנה", "إرسال طلب", "Send an order"], name: ["שם", "الاسم", "Name"], phone: ["טלפון", "الهاتف", "Phone"], note: ["הערות", "ملاحظات", "Notes"], noteEx: ["לדוגמה: מתנה לבן 5, עם אריזה", "مثال: هدية لطفل عمره 5 سنوات، مع تغليف", "For example: gift for a 5-year-old, wrapped"], send: ["שליחה בוואטסאפ", "إرسال عبر واتساب", "Send on WhatsApp"],
  visit: ["באים לבקר", "زورونا", "Visit us"], map: ["מפה", "خريطة", "Map"], navigate: ["ניווט לחנות", "الاتجاهات إلى المتجر", "Get directions"], instagram: ["אינסטגרם", "إنستغرام", "Instagram"], facebook: ["פייסבוק", "فيسبوك", "Facebook"],
  rights: ["© 2026 XO OUTSIDE THE BOX. כל הזכויות שמורות.", "© 2026 XO OUTSIDE THE BOX. جميع الحقوق محفوظة.", "© 2026 XO OUTSIDE THE BOX. All rights reserved."], brands: ["שמות המותגים והדמויות שייכים לבעליהם. הסרטונים מתארחים ביוטיוב.", "أسماء العلامات التجارية والشخصيات ملك لأصحابها. الفيديوهات مستضافة على يوتيوب.", "Brand and character names belong to their owners. Videos are hosted on YouTube."], admin: ["כניסת מנהל", "دخول المدير", "Admin login"],
  ask: ["מחיר בוואטסאפ", "السعر عبر واتساب", "Price on WhatsApp"], sale: ["מבצע", "تخفيض", "Sale"], isNew: ["חדש", "جديد", "New"], out: ["אזל זמנית", "نفد مؤقتًا", "Out of stock"], video: ["סרטון", "فيديو", "Video"], videoOwn: ["סרטון של המוצר", "فيديو المنتج", "Product video"],
  add: ["הוספה", "إضافة", "Add"], inList: ["ברשימה", "في القائمة", "Added"], addL: ["הוספה לרשימה", "أضف إلى القائمة", "Add to list"], delL: ["הסרה מהרשימה", "إزالة من القائمة", "Remove from list"], details: ["פרטים", "تفاصيل", "Details"],
  watch: ["לצפייה בסרטון ביוטיוב", "شاهدوا الفيديو على يوتيوب", "Watch the video on YouTube"], thisProduct: ["סרטון של המוצר הזה", "فيديو لهذا المنتج", "A video of this product"], likeProduct: ["סרטון של מוצר דומה", "فيديو لمنتج مشابه", "A video of a similar product"], maker: ["לדף המוצר באתר היצרן", "صفحة المنتج في موقع الشركة", "Product page on the maker's site"], item: ["פריט", "رقم الصنف", "Item"], askWa: ["שאלה בוואטסאפ", "اسألوا عبر واتساب", "Ask on WhatsApp"], similar: ["מוצרים דומים", "منتجات مشابهة", "Similar products"],
  askAbout: ["שלום, אשמח לפרטים על", "مرحبًا، أرغب بتفاصيل عن", "Hi, I'd like details about"], looking: ["שלום, אני מחפש/ת", "مرحبًا، أبحث عن", "Hi, I'm looking for"],
  results: ["תוצאות עבור", "نتائج البحث عن", "Results for"], fixed: ["מציגים תוצאות עבור", "نعرض نتائج", "Showing results for"], words: ["מילים דומות", "كلمات مشابهة", "Similar words"], popular: ["מחפשים הרבה", "الأكثر بحثًا", "Popular searches"], maybe: ["אולי תאהבו", "قد يعجبكم", "You may like"], dept: ["מחלקה", "قسم", "Department"],
  near: ["אין לנו בדיוק את זה בקטלוג, אבל אולי תאהבו את אלה:", "لا يوجد هذا بالضبط في الكتالوج، لكن قد تعجبكم هذه:", "We don't have exactly that in the catalog, but you may like these:"], noFilter: ["אין מוצרים שמתאימים לסינון הזה.", "لا توجد منتجات تناسب هذه التصفية.", "No products match these filters."], askUs: ["שאלו אותנו בוואטסאפ", "اسألونا عبر واتساب", "Ask us on WhatsApp"],
  empty: ["הרשימה ריקה. מוסיפים משחקים מהקטלוג, או כותבים בהערות מה מחפשים.", "القائمة فارغة. أضيفوا ألعابًا من الكتالوج، أو اكتبوا في الملاحظات عمّ تبحثون.", "Your list is empty. Add games from the catalog, or write in the notes what you're looking for."], total: ["סה״כ", "المجموع", "Total"], one: ["עוד אחד", "واحد إضافي", "One more"], less: ["פחות אחד", "أقل بواحد", "One less"],
  needItem: ["הוסיפו משחק לרשימה, או כתבו בהערות מה מחפשים.", "أضيفوا لعبة إلى القائمة، أو اكتبوا في الملاحظات عمّ تبحثون.", "Add a game to your list, or write in the notes what you're looking for."], ready1: ["ההודעה מוכנה. אם וואטסאפ לא נפתח לבד: ", "الرسالة جاهزة. إذا لم يُفتح واتساب تلقائيًا: ", "Your message is ready. If WhatsApp didn't open: "], openWa: ["פתיחת וואטסאפ", "فتح واتساب", "open WhatsApp"], ready2: [". לוחצים שם על שליחה כדי להשלים.", ". اضغطوا هناك على إرسال لإتمام الطلب.", ". Press send there to finish."],
  newOrder: ["הזמנה חדשה מהאתר", "طلب جديد من الموقع", "New order from the website"], draft: ["מוצגת טיוטה ששמורה רק בדפדפן הזה.", "تُعرض مسودة محفوظة في هذا المتصفح فقط.", "Showing a draft saved only in this browser."]
};
// משפטים עם מספרים
const arN = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n % 100 >= 3 && n % 100 <= 10 ? `${n} ${few}` : `${n} ${many}`;
const COUNT = {
  products: { he: n => n === 1 ? "מוצר אחד" : `${n} מוצרים`, ar: n => arN(n, "منتج واحد", "منتجان", "منتجات", "منتجًا"), en: n => n === 1 ? "1 product" : `${n} products` },
  allResults: { he: n => `כל ${n} התוצאות`, ar: n => `كل النتائج (${n})`, en: n => `All ${n} results` },
  partial: { he: n => `לא מצאנו מוצר שמתאים לכל המילים. ${n} מוצרים מתאימים לחלק מהן:`, ar: n => `لم نجد منتجًا يطابق كل الكلمات. منتجات تطابق بعضها: ${n}`, en: n => `Nothing matches every word. Products matching some of them: ${n}` },
  unpriced: { he: n => ` ועוד ${n} מוצרים שהמחיר שלהם יימסר בוואטסאפ`, ar: n => `، بالإضافة إلى منتجات يُرسل سعرها عبر واتساب: ${n}`, en: n => `, plus items priced on WhatsApp: ${n}` },
  otherDept: { he: d => `אין תוצאות ב${d}, אז אלה התוצאות מכל החנות. `, ar: d => `لا نتائج في قسم ${d}، وهذه النتائج من كل المتجر. `, en: d => `No results in ${d}, so here are results from the whole store. ` },
  inStore: { he: d => `${d} יש אצלנו בחנות, שאלו בוואטסאפ`, ar: d => `${d}: متوفر في المتجر، اسألوا عبر واتساب`, en: d => `${d}: available in the store, ask on WhatsApp` }
};
const POPULAR = { he: ["רחפן", "פאזל", "ספיידרמן", "משחק קופסה", "בובה", "קוביות", "על שלט", "יצירה"], ar: ["درون", "بازل", "سبايدرمان", "ألعاب طاولة", "دمية", "مكعبات", "جهاز تحكم", "مطبخ"], en: ["Drone", "Puzzle", "Spider-Man", "Board game", "Doll", "Blocks", "Remote control", "Kitchen"] };

let LANG = (() => {
  const q = new URLSearchParams(location.search).get("lang"); let s = null; try { s = localStorage.getItem("xo-lang"); } catch {}
  return LANGS[q] ? q : LANGS[s] ? s : (navigator.language || "").startsWith("ar") ? "ar" : "he";
})();
const t = k => I18N[k][LANG === "he" ? 0 : LANG === "ar" ? 1 : 2];
const tn = (k, v) => COUNT[k][LANG](v);
// שם של מוצר או מחלקה, וטקסטים של החנות. בלי תרגום מוצג המקור בעברית
const nameOf = o => (LANG !== "he" && o[LANG]) || o.name;
const textOf = (o, k) => (LANG !== "he" && o[k + "_" + LANG]) || o[k] || "";
const BRANDS = { "אניגמה": "Enigma", "קודקוד": "Kodkod", "בולי": "Buli", "אלפאביתא": "Alfabeta", "דיאמנט": "Diamant", "אורן משחקים": "Oren Games", "דורון לילד ישראל": "Doron Layeled" };
const modelOf = p => LANG === "he" ? p.model || "" : (p.model || "").split("•").map(s => {
  s = s.trim(); if (!/[א-ת]/.test(s)) return s; if (BRANDS[s]) return BRANDS[s];
  const en = LANG === "en"; let m;
  if (m = s.match(/^(\d+) חלקים$/)) return en ? `${m[1]} pieces` : `${m[1]} قطعة`;
  if (m = s.match(/^([\d ×]+) ס״מ$/)) return m[1] + (en ? " cm" : " سم");
  if (s === "2 ב־1") return en ? "2 in 1" : "2 في 1";
  return "";
}).filter(Boolean).join(" • ");
