# Nejjo Fashion — E-commerce Demo Website

Client-কে demo দেখানোর জন্য বানানো full professional e-commerce website।
Reference-এর style/structure অনুসরণ করা, কিন্তু brand, ছবি, লেখা — সব নিজের demo content।

## কীভাবে খুলবে
- `index.html` file-টা browser-এ খুললেই চলবে (double click)। Internet লাগবে না।
- ভালোভাবে দেখতে চাইলে folder-এ `python3 -m http.server 8000` চালিয়ে `http://localhost:8000` খুলুন।

## File কোনটা কী
| File | কাজ |
|---|---|
| `index.html` | Page-এর কাঠামো (header, footer, chat-এর জায়গা) |
| `style.css` | সব design — রং, card, button, mobile layout, animation |
| `data.js` | Product, category, review, FAQ, coupon — আসল তথ্য এখানে বসবে |
| `app.js` | সব function — shop, cart, checkout, tracking, AI chat, admin |
| `assets/` | Logo, banner ও product-এর demo ছবি |

## Feature যা যা আছে
- Homepage: banner slider, trust card, category, জনপ্রিয়/নতুন পণ্য, Flash Sale countdown, offer, কেন কিনবেন, review, FAQ, newsletter
- Shop: category filter, search (শাড়ি/শাড়ি দুই বানানই ধরে), sort, দামের range filter, load more
- Product: ছবি gallery + zoom, রং/size, quantity, stock, wishlist, share, review লেখা, related product
- Cart drawer + cart page, coupon (`WELCOME10` = ১০% ছাড়, `EID15` = ১৫%)
- Checkout: মোবাইল নম্বর যাচাই, delivery charge ঢাকায় ৳70 / বাইরে ৳120 (২টা+ পণ্যে ফ্রি),
  payment COD / বিকাশ / নগদ / Card (**Demo payment** — আসল টাকা কাটে না, PIN/OTP চায় না)
- Order success + order নম্বর, order tracking (Demo test: `DEMO-1001` বা `01700000001`)
- AI chat automation (Demo): দাম product data থেকে আসল বলে, delivery/payment/return/order-এর উত্তর দেয়
- Admin panel: dashboard, product যোগ/বাদ/দাম বদল, order status বদল, customer তালিকা,
  AI setting, payment/delivery setting — সব browser-এ (localStorage) save হয়
- Account (Demo login/register), আমার order, wishlist
- বাংলা/English switch, mobile bottom bar, sticky header
- হালকা premium animation: scroll reveal + card hover lift (reduced-motion সম্মান করে)

## আসলভাবে চালু করতে যা লাগবে (Demo-র সীমা)
1. **আসল payment:** বিকাশ/নগদ/card-এ আসল টাকা নিতে client-এর merchant/gateway account
   (SSLCommerz / aamarPay / shurjoPay ধরনের), trade license, TIN, NID, bank account লাগবে।
2. **আসল AI automation:** WhatsApp/Messenger-এ AI উত্তর দিতে Meta-র WhatsApp Business Platform /
   Facebook Page access + API + server লাগবে। এখনকার chat website-এর ভেতরে নিয়ম-ভিত্তিক demo।
3. **আসল order database:** এখন order শুধু এই browser-এ থাকে। দোকানদার অন্য ফোন থেকে order দেখতে
   backend server + database + hosting লাগবে। Admin panel-ও তখন login দিয়ে সুরক্ষিত করতে হবে।
4. **আসল তথ্য:** transparent logo-র আসল SVG/PNG (PNG/SVG), আসল product ছবি/দাম, মোবাইল/WhatsApp নম্বর,
   ঠিকানা, domain ও hosting — client-এর কাছ থেকে নিতে হবে।
5. **SMS confirmation** চাইলে SMS gateway account লাগবে (প্রতি SMS খরচ আছে)।

## Premium Upgrade (2026-12-29 রাত)
- **Top bar:** slogan + Facebook/Instagram/WhatsApp/Messenger/YouTube icon link (Demo link — আসল page link পরে বসবে)
- **Full logo:** header, footer, loading screen ও dashboard-এ বড় করে, সাদা বাক্স ছাড়া (transparent PNG)
- **Loading screen:** logo video (`assets/logo-loading.mp4`) + সোনালি shine + progress bar, ~1.6 সেকেন্ড, click করলে skip
- **Product:** মোট 32টা — শাড়ি, থ্রি পিস, পাঞ্জাবি, গেঞ্জি, হুডি, প্যান্ট, কুর্তি, গাউন, ব্রাইডাল, সিল্ক
- **Banner:** 5টা, পুরো banner-এ click করলেই সেই category-তে যায়
- **Animation:** hero Ken Burns + headline stagger, marquee strip, scroll reveal + সোনালি line, card hover-এ
  দ্বিতীয় ছবি + Quick View bar, button shine, cart fly animation, সংখ্যা count-up, chat typing dots
- **নতুন feature:** mega menu, predictive search, Quick View, Compare (3টা পর্যন্ত), Recently Viewed,
  Size Guide, shop-by-gender, collection tab, lookbook, Instagram strip (Demo)
- **Dashboard 5টা:** Host (মালিকের সারাংশ + chart), Admin, Order Management (filter/search/invoice print),
  Delivery Man (delivery তালিকা, status, COD টাকা, দিনের আয়), Cashier/POS (bill, payment, ফেরত টাকা, receipt print)
- সব panel-এর data এক — order status যেকোনো জায়গায় বদলালে সব জায়গায় বদলায় (localStorage)
- Bug fix: checkout-এ delivery/payment বদলালে লেখা তথ্য মুছে যায় না, banner click, offer card-এর সঠিক গন্তব্য,
  browser back/forward (hash routing), শাড়ি search-এর ভুল result

## Test তথ্য
- Order tracking: `DEMO-1001` বা মোবাইল `01700000001`
- Coupon: `WELCOME10` (১০%), `EID15` (১৫%)
- Panel: উপরের menu থেকে Host / Admin / Delivery / Cashier, অথবা link-এর শেষে `#host`, `#admin`, `#delivery`, `#cashier`

## Round 3 (2026-12-29 রাত) — Nejjo Fashion
- **নাম:** Nejjo Fashion সব জায়গায় (title, header, footer, loading, dashboard, AI chat)।
- **Font self-host:** `assets/fonts/`-এ Noto Serif Bengali (heading), Hind Siliguri (body),
  Playfair Display (English display) — WOFF2 file, offline-এও আসল font load হয়, CDN নেই।
  Font বদলাতে হলে ওই folder-এর file + `fonts.css` বদলালেই হবে।
- **Social icon:** আসল brand রূপের SVG — topbar-এ সাদা, hover-এ brand রং; footer-এ brand রং।
  আসল link বসাতে `app.js`-এর `socialLinks()` function-এ ঠিকানা বদলালেই হবে (এখন Demo link)।
- **Section:** মহিলাদের পছন্দ, পুরুষদের পছন্দ, শীতের পোশাক, গরমের পোশাক আলাদা section;
  logo-র arch আকার gender/season/lookbook ছবিতে mask হিসেবে (Nejjo-র নিজস্ব চিহ্ন)।
- **Product:** মোট 38টা — পাইজামা, শীতের সোয়েটার/জ্যাকেট, গরমের কুর্তি/গেঞ্জিসহ।
- **নতুন feature:** shop-by-colour, ছেলে/মেয়ে + শীত/গরম filter, Complete the Look bundle (5% ছাড়),
  Loyalty points (order-এ point, checkout-এ ছাড়), product Q&A, scroll progress bar।
- **Animation:** card দ্বিতীয় ছবি crossfade, wishlist heart pop, menu stagger, lookbook mask reveal,
  skeleton shimmer style, emoji icon সরিয়ে SVG icon।
- Demo সীমা আগের মতোই: আসল payment/AI/backend-এ client-এর account, API ও hosting লাগবে।
- **Audit fix:** hero slide ghosting বন্ধ (পুরনো লেখা আগে লুকায়), footer logo overlap ঠিক,
  cart summary overflow ঠিক, chat close/send icon, product page-এ mobile sticky দাম/Order bar,
  shop card ছোট (দাম আগে, badge সর্বোচ্চ ২টা, rating এক line), chart-এ দিন ও টাকার label,
  category pill-এ scroll fade, ছবি-রঙের তালিকা মিলানো, দামের অসঙ্গতি ঠিক।

## Round 4 (2026-12-29 রাত)
- Real brand icon: Facebook, Instagram, WhatsApp, Messenger, YouTube — আসল brand রংসহ topbar/footer-এ,
  মোবাইলে সব ৫টাই দেখা যায়। Call `tel:+880...` link topbar/footer/contact-এ।
- Product page-এর WhatsApp button-এ পণ্যের নাম+দাম+code আগে থেকে লেখা (prefilled) message যায়।
- Logo মাপ research অনুযায়ী: header desktop 48px, mobile 40px, footer 52px, loading 140-180px।
- Font মাপ: body 16.5px, line-height 1.7, button কমপক্ষে 48px, দামে tabular সংখ্যা।
- Background আরেকটু light: `#F6FAF7` / `#EFF6F1`।
- AI chat আরো details: size, stock, সবচেয়ে কম দাম, delivery সময়, offer, tracking, মানুষের কাছে পাঠানো;
  quick button বেড়েছে (Size, Offer, Track, মানুষ)।
- Demo সীমা: social/WhatsApp নম্বর Demo — আসল link/নম্বর এলে `app.js`-এ বদলাতে হবে।
  আসল payment/AI/backend-এ client account, API ও hosting লাগবে।
- Check round4 P0 fix: 320px header (সব social icon + cart দেখা যায়), hero overlay গাঢ়,
  reveal opacity fallback, nav থেকে dashboard pill সরানো (footer/role switcher-এ আছে),
  marquee ধারে fade mask, dashboard-এ chat button লুকানো।
- AI fix: নির্দিষ্ট product-এর দাম, কালকে পাবো কিনা, বিকাশ নম্বর, COD, বুকের মাপে size,
  কাপড়, gift wrap, loyalty point, বাচ্চাদের পোশাক, cancel, পাইকারি — উত্তর যোগ হয়েছে।
- Skeleton shimmer এখন Shop-এর "আরো দেখুন"-এ সত্যি ব্যবহার হয়।

## Round 4 দ্বিতীয় fix (verify report অনুযায়ী)
- Tablet (641–900px)-এ search ফিরেছে; 320/360px-এ EN ভাষা button ও cart দেখা যায়, header ডানদিক ফাঁকা নয়।
- Shop card-এর NEW badge ছোট (আগে পুরো width ব্যান্ড হয়ে পণ্য ঢাকত)।
- Font base64 embed করা (`assets/fonts/fonts.css`, ~1.2MB) — `index.html` double click (file://) খুললেও
  Hind Siliguri / Noto Serif Bengali / Playfair আসল font-ই load হয়, internet লাগে না।
- Logo square paddingসহ re-export — header/footer/dashboard-এ img আর box ছাড়িয়ে ঝোলে না।
- Product mobile sticky bar-এ দাম/স্টক লেখা কাটে না; thumbnail ঢাকা পড়ে না।
- AI product মেলানো নতুন করে: সবচেয়ে বেশি গুরুত্বপূর্ণ শব্দ মেলা product-এর দাম বলে
  (রং+নাম+category মিলিয়ে), category-only প্রশ্নে দামের range, কাছাকাছি একাধিক হলে তালিকা।
  বাংলা সংখ্যা (বুক ৪২) ধরে, "কাপড়" প্রশ্ন ঠিক উত্তর দেয়, পাইকারি/কম দাম/size বদল/ঠিকানা বদল/
  ঈদের আগে/দোকানে এসে কেনা — আলাদা উত্তর। নিজে 62টা প্রশ্ন test করে 62/62 pass।
- Duplicate ছবি বদল: নেভি পাইজামা ও গরমের গেঞ্জির আলাদা ছবি; প্রতিটা product-এর বিবরণ আলাদা
  (নিজের নাম/কাপড়/মাপ/রংসহ)।
- DEMO লেখার ভিড় কমানো (সততা রাখা: footer note, review note, payment modal-এ Demo স্পষ্ট)।
- Hero dot-এর touch area বড় (44×28px), footer/card/trust-এর ছোট font বড়, payment chip-এ brand রং।
- Real social icon: Facebook/Instagram/WhatsApp/Messenger/YouTube-এর আসল glyph path (brand রংসহ)।
- নতুন feature: **Style Journal** (home-এ ৩টা সাজের টিপস, click-এ পুরো লেখা),
  **Back-in-stock notify** (product page-এ মোবাইল নম্বর দিলে save হয়, browser-এ থাকে),
  product page-এ সরাসরি **size recommender** (বুকের মাপ → size)।
- QA: headless Chrome-এ 320/360/390/768/1280/1920 screenshot, overflow 0, ভাঙা ছবি 0, console error 0।

## Round 4 তৃতীয় fix (verify2 + motion research অনুযায়ী)
- Tablet (641–900px) search-এর নিচের ফাঁকা ব্যান্ড সরানো; product thumbnail sticky bar-এর নিচে উঁকি দেয় না।
- Track page-এ Demo order hint ছোট pill button; payment chip-এ brand রং/রূপ (COD/bKash/Nagad/VISA/Mastercard)।
- Style Journal page-এ ছবি; chat bubble scroll-এ কাটে না; hero লেখা প্রথম মুহূর্তেই পড়া যায়।
- Footer/card/trust-এর ছোট font বড় (14.5–15.5px); social icon tap area 38–40px।
- Success page-এ স্পষ্ট check চিহ্ন + pop animation; order-এর পর cart drawer নিজে বন্ধ হয়।
- AI আরো উত্তর: জেলার নামে delivery (চট্টগ্রাম/সিলেট… ২–৪ দিন), "অগ্রিম নাকি হাতে পেয়ে",
  ফোন নম্বর চাইলে উত্তর, "বুকের মাপ ৪০" (ইঞ্চি ছাড়াও), সবচেয়ে দামি পণ্যের নাম,
  stock-এর পরিষ্কার সংখ্যা (ধরন + মোট পিস), মেয়েদের শীতের পোশাকের সৎ উত্তর।
  নিজে 79টা প্রশ্ন test — fallback 0।
- Motion timing এক নিয়মে: button press 130ms, hover 220ms, reveal 420ms, hero 650ms,
  দুটো easing; fly-to-cart + cart badge pop + button-এ "✓ যোগ হয়েছে", wishlist heart pop,
  marquee ধীর (48s) ও hover-এ থামে, reduced-motion-এ শুধু হালকা fade।
- রং 60-30-10: হালকা সবুজ-সাদা background, teal মূল রং, muted সোনালি শুধু line/badge/detail-এ।
- English version-এ বাংলা আরো কম: রঙের English নাম, কাপড়/মাপের English তথ্য, review English-এ।

## Round 4 চতুর্থ ছোট fix (verify3-এর ৭ নম্বর অংশ অনুযায়ী)
- Product thumbnail (390px) sticky bar-এর নিচে আর কাটা নয় — gallery ছবির উচ্চতা
  কমিয়ে thumbnail পুরো দেখা যায় (overlap মেপে 0)।
- AI ফাঁক বন্ধ: "মোবাইল নম্বর কী", "আগে টাকা পাঠাতে হবে", coupon code ধরে ছাড়
  (WELCOME10/EID15/NEJJO5), "বিয়ের জন্য কী আছে", "সাজেস্ট করেন"/সবচেয়ে বেশি বিক্রি,
  product code (NF-1023) চেনা — order নম্বর ভাবে না, Banglish "lal silk shari"/
  "dhakar baire charge koto", stock প্রশ্নে stock-এর সংখ্যাই আগে বলে,
  stock শেষ হলে জানানো, "আমার অর্ডার কোথায়", "আপনারা কে"।
  নিজে 85টা প্রশ্ন test — 85/85 pass।
- Order success page-এ toast আর মোট টাকার উপর থাকে না (order শেষে toast বন্ধ);
  দ্রুত order করলে cart drawer-ও success-এর উপর খোলে না।
- Size Guide ব্যাখ্যা পরিষ্কার: table-এর বুকের মাপ পোশাকের মাপ, শরীরের মাপ নয় —
  শরীরের বুক ৩৮ হলে M, ৪০–৪২ হলে L। AI chat-এর size উত্তরেও একই ব্যাখ্যা।
- QA: headless Chrome-এ home 320/360/390/768/1280/1920 + product 320/390/768/1280
  screenshot, সব size-এ overflow 0, console error 0।

## Round 4 পঞ্চম ছোট fix (verify4-এর ৮ নম্বর অংশ অনুযায়ী)
- AI সাজেস্ট-এ প্রসঙ্গ ধরে: বোন/মা/স্ত্রী/আপু/উপহার বললে মেয়েদের পণ্য,
  ভাই/বাবা বললে ছেলেদের, "শাড়ি সাজেস্ট" বললে শাড়িই। "gift er jonno
  ki valo hobe"-তে gift wrap নয়, সাজেশন দেয়।
- আগের ৯টা fallback বন্ধ: "whatsapp number ache?", "eid collection ache",
  "goromer jonno halka poshak", "ভুল পণ্য এলে কী হবে", "refund pabo ki",
  "একসাথে ১০টা নিলে ছাড়" (পাইকারি উত্তর), ভুল বানান পাঞ্জাবী/হুডী/থ্রী পিস/
  শাড়ী/গেন্জি।
- আংশিকগুলো পূর্ণ: coupon-এর তালিকা, account ছাড়া order, কাপড়/GSM/শাড়ি
  কয় হাত সরাসরি উত্তর, রঙের প্রশ্নে নির্দিষ্ট পণ্য (লাল শাড়ি/কালো গেঞ্জি),
  লম্বা বাক্যে deliveryসহ মোট হিসাব, hyphen ছাড়া product code (nf1023)।
  আরো: বুকের মাপ Banglish-এ, cream genji/charcoal hoodie/beige pant নির্দিষ্ট
  দাম, জামদানির আলাদা দামের range, প্যান্টের কোমর মাপ, নির্দিষ্ট size আছে কিনা,
  শীতের পোশাকের তালিকায় হুডিসহ, সকালে delivery slot, COD আছে কিনা,
  "ছাড় আছে নাকি", অগ্রিমে ছাড়ের প্রশ্নে coupon-এর কথা।
- নিজে AI 106টা প্রশ্ন test — 106/106 pass (আগের ঠিক উত্তরগুলোসহ)।
- QA: headless Chrome-এ home 320/360/390/768/1280/1920 screenshot চোখে
  দেখা, console error 0, node --check pass। Visual বদল হয়নি, শুধু AI।

## Round 4 ষষ্ঠ ছোট fix (verify5-এর ৮ নম্বর অংশ অনুযায়ী)
- AI মোট হিসাবের ক্রম ঠিক: জেলা/ঢাকা + পণ্য + "মোট" থাকলে শুধু charge
  নয়, দাম+charge যোগ করে মোট বলে (ঢাকায় সেজ হুডি মোট ৳1,520,
  চট্টগ্রামে লাল সিল্ক শাড়ি মোট ৳3,070)। Category-র মোটও প্রতিটা
  পণ্যের আলাদা হিসাব (পাইজামা দুইটা, সিলেটে হুডি), বাংলা সংখ্যার
  পরিমাণও ধরে (দুইটা/তিনটা)। "মোট কয়টা" সংখ্যার প্রশ্ন stock-এই যায়।
- Banglish প্রসঙ্গ: wife/babar/mayer/boner/apur/husband সাজেস্টে
  মেয়ে/ছেলে ঠিক ধরে; "gorome halka jama", "whatsapp e message deya
  jabe ki", "hoodie ta ki kaporer", "hoodie mot koyta" — সব উত্তর দেয়।
- নতুন fallback বন্ধ: ছাড়ের কোড (coupon তালিকা), হাতে পেয়ে টাকা
  (COD), ছেঁড়া পণ্য (exchange/refund), কয়টা পর্যন্ত খোলা (সকাল ৯টা–
  রাত ১০টা)। আরো: ব্লাউজ পিস, ধোয়ার নিয়ম সরাসরি উত্তর, সবুজ
  পাঞ্জাবি নির্দিষ্ট, থ্রি পিস দামের range, "nf 1033" spaceসহ code,
  "demo 1001" tracking, "code" শব্দে COD ভুল ধরা বন্ধ।
- নিজে AI 117টা প্রশ্ন test (verify5-এর ফাঁক + নতুন রূপ + আগের ঠিক
  উত্তর) — 117/117 pass, fallback 0।
- QA: headless Chrome-এ home 320/360/390/768/1280/1920 screenshot
  (fix6-home-*.png) চোখে দেখা, overflow 0, ভাঙা ছবি 0, console
  error 0, node --check pass। Visual বদল হয়নি, শুধু AI।

## Round 4 সপ্তম ছোট fix (verify6-এর ৮ নম্বর অংশ অনুযায়ী)
- POS grid-এ এখন **সব 38টা product** (আগে প্রথম 16টা) — গেঞ্জি,
  পাঞ্জাবি, হুডি, প্যান্ট, পাইজামা সব POS থেকে বেচা যায়। উপরে search
  (নাম বাংলা/English বা code, যেমন NF-1027; লিখতে লিখতেই grid বদলায়,
  focus হারায় না) আর category chip (সব + 13 category, প্রতিটার সংখ্যাসহ),
  মাথায় "কয়টা/38টা পণ্য" হিসাব। Grid scroll হয়, bill পাশে থাকে।
  Card-এ code + category-ও লেখা।
- AI fallback বন্ধ: "apur jonno eid e ki neya jay" আর
  "wife ke eid e ki dibo" (suggest শব্দ ছাড়া ঈদ-উপহারের বাক্য) এখন
  মেয়েদের জনপ্রিয় ৩টা সাজেস্ট করে; বাংলা রূপও ("আপুর জন্য ঈদে কী
  নেওয়া যায়", "স্ত্রীকে ঈদে কী দেব", "babar jonno eid e ki kinbo")।
  "জেলায় পাঠানো যাবে তো" (Banglish "jelay pathano jabe to", গ্রামে/
  সারা দেশেও) — সব জেলায় ২–৪ দিন, chargeসহ উত্তর।
- AI আংশিক পূর্ণ: "ডেলিভারি ম্যানকে টাকা দিলেই হবে" সরাসরি COD উত্তর;
  "PIN দিতে হবে নাকি পেমেন্টে" সরাসরি "PIN/OTP চাওয়া হয় না" +
  কেউ চাইলে না দেওয়ার সতর্কতা।
- নিজে AI **145টা প্রশ্ন** test (verify6-এর ফাঁক + নতুন রূপ + আগের
  ঠিক উত্তর: নির্দিষ্ট দাম, range, মোট হিসাব, code, delivery,
  payment, size, stock/কাপড়, সাজেশন, order/return, coupon) —
  145/145 pass, fallback 0।
- POS test: grid 38, search "গেঞ্জি" 3টা, "NF-1027" 1টা হুডি,
  category হুডি 2টা; গেঞ্জি+পাঞ্জাবি+হুডি×2 বিক্রি bill ৳5,400,
  stock কমেছে, order বেড়েছে, receipt-এ মোট ঠিক।
- QA: headless Chrome file://-এ home 320/360/390/768/1280/1920 +
  cashier 390/1280 screenshot (round7-*.png) চোখে দেখা, 10 view ×
  390/1280 overflow 0, ভাঙা ছবি 0, console error 0, chat UI/banner/
  cart/checkout COD (৳1,520 success)/EN journey ঠিক, node --check pass।

## Round 4 অষ্টম ছোট fix (verify7-এর ৬ নম্বর অংশ অনুযায়ী)
- AI-এর 6টা fallback বন্ধ: "ঢাকার বাইরে কয়দিন লাগবে?" (২–৪ দিন +
  charge), "XL আছে?" (কোন product না বললেও — XL আছে এমন 33টা
  পণ্যের হিসাব + জনপ্রিয় তালিকা), "রিটার্ন করা যাবে?" (return/
  exchange নীতি সরাসরি), "ফেসবুক পেজ আছে?" (page আছে, Demo link
  সৎভাবে বলা, Instagram/YouTube/Messenger-ও), "মেয়েদের জন্য কী
  আছে?" (25টা পণ্য, category অনুযায়ী সংখ্যা, দামের range, জনপ্রিয়
  ৩টা, collection button), "ছেলেদের কালেকশন দেখাও" (13টা পণ্য,
  একইভাবে)। Banglish রূপও চলে ("dhakar baire koydin lagbe",
  "meyeder jonno ki ache", "cheleder collection dekhao")।
- POS cash receipt-এ এখন "ক্যাশ অন ডেলিভারি"-র বদলে **"Cash"**
  লেখা (দোকানের cash বিক্রি); বিকাশ/নগদ/card receipt আগের মতোই।
- নিজে AI **187টা প্রশ্ন** test (38 নির্দিষ্ট দাম + 38 code/stock +
  13 category range + 98 হাতে-বানানো বাংলা/Banglish/English বাক্য,
  verify7-এর 6টাসহ) — 187/187 pass, fallback 0, ভুল দাম 0।
- POS test: grid 38, search "গেঞ্জি" 3টা, "NF-1027" 1টা, category
  হুডি 2টা; গেঞ্জি+পাঞ্জাবি+হুডি×2 বিক্রি bill ৳5,400, stock
  45→44/20→19/26→24, order 3→4, receipt-এ "Cash" + মোট ঠিক।
- QA: headless Chrome file://-এ home 320/360/390/768/1280/1920 +
  cashier 390/1280 screenshot (round8-*.png) চোখে দেখা, সব size-এ
  overflow 0, ভাঙা ছবি 0, console error 0, node --check pass।

## Round 4 নবম ছোট fix (verify8-এর 13 AI fallback অনুযায়ী)
- AI-এর 13টা fallback বন্ধ, প্রতিটার একই ধরনের variantসহ (বাংলা/
  Banglish/English): Messenger-এ message দেওয়া যাবে কিনা (Demo link
  সৎভাবে), দোকান কোথায় (ঢাকা, Demo ঠিকানা), হোস্টেল/মেসে পাঠানো
  (রুম নম্বরসহ ঠিকানা লেখার নিয়ম), কুরিয়ার নাকি নিজেরা (ঢাকায়
  নিজেদের ডেলিভারি ম্যান, বাইরে কুরিয়ার), ক্যাশে দিলে সমস্যা নেই
  (COD), হলুদের জন্য হলুদ পোশাক (রং তালিকা থেকে আসল পণ্য),
  বাজেটে কী পাবো (টাকার অঙ্ক ধরে আসল পণ্য তালিকা, categoryসহও;
  না থাকলে সৎ উত্তর), নতুন কী এসেছে (isNew পণ্যের তালিকা),
  টাকা মেরে দেওয়ার ভয় (আগে টাকা নয়, COD-তে দেখে টাকা),
  ছবির মতোই পণ্য (না মিললে ফেরত, টাকা দিতে হবে না), পরে জানাব
  (ভদ্র সমাপনী), অভিযোগ জানানো (কল/WhatsApp, exchange/refund),
  বুকিং মানি লাগবে না (কেউ চাইলে সাবধান)।
- নিজে AI **227টা প্রশ্ন** test (38 নির্দিষ্ট দাম + 38 code/stock +
  13 category range + verify8-এর 13টা + 44 variant + 81 আগের
  round-এর বাক্য) — 227/227 pass, fallback 0, ভুল দাম 0।
- QA: headless Chrome file://-এ home 320/360/390/768/1280/1920 +
  chat 390 screenshot (round9-*.png) চোখে দেখা, overflow 0, ভাঙা
  ছবি 0, console error 0, node --check pass। Visual বদল হয়নি,
  শুধু AI।

## Round 4 দশম ছোট fix (verify9-এর 20 AI fallback অনুযায়ী)
- AI-এর 20টা fallback বন্ধ, প্রতিটার variantসহ (বাংলা/Banglish/
  English): খুব কম বাজেটে সৎ উত্তর (৩০০ টাকায় কিছু নেই, সবচেয়ে
  কম ৳550 পাইজামা), "what is new?", ছবি আর আসল পণ্য একই হবে
  কিনা, ভেবে জানাচ্ছি, complain/সমস্যা হলে কোথায় বলব, শুভ সকাল
  জাতীয় শুভেচ্ছা, XXL/XXXL পাবো কিনা, আরেকটু কম হলে নিতাম
  (coupon ছাড়ের হিসাবসহ), আবার কবে আসবে (তারিখ বানিয়ে নয়,
  back-in-stock notify), অনেক উপকার হলো, সারা দেশে পাঠান কিনা,
  হাতে পেয়ে দেখে নেওয়া, আসল ছবি পাঠানো (gallery/zoom + WhatsApp),
  পণ্যের ভিডিও (Demo-তে নেই — সৎ উত্তর), পূজার collection
  (আলাদা label নেই, মানানসই পোশাকের তালিকা), আপনারা কি বিশ্বস্ত
  (আগে টাকা নয়, COD), রিভিউ দেখা (Demo রিভিউ সৎভাবে), কতদিন
  ধরে ব্যবসা (Demo-তে ইতিহাস নেই, বছর বানিয়ে নয়), ফ্ল্যাশ সেল
  কখন শেষ (আজ রাত ১২টা)।
- সঙ্গে ছোট ঠিক: শুধু category নামে দাম জিজ্ঞেস করলে range
  (থ্রি পিসসহ সব category), Banglish শব্দ আরো (dekha, takay,
  complain, biswasto, flash ইত্যাদি)।
- নিজে AI **291টা প্রশ্ন** test (38 নির্দিষ্ট দাম + 38 code/stock
  + 13 category range + verify9-এর 20টা + 182 variant/regression/
  extra/English mode) — 291/291 pass, fallback 0, ভুল দাম 0।
  Browser-এর
  আসল chat box দিয়েও প্রশ্ন করে যাচাই।
- QA: headless Chrome file://-এ home 320/360/390/768/1280/1920
  + 11 view 390/1280 + chat 390 screenshot (round10-*.png) চোখে
  দেখা, সব size-এ overflow 0, ভাঙা ছবি 0, console error 0,
  node --check pass। Visual বদল হয়নি, শুধু AI।

## Round 5 — Premium light color + size minimize (2026-12-30)

- Research palette (`research-round5-color.md`): জমি `#F8FBF8` 60%,
  teal `#034746` 30%, muted সোনালি `#C9A86A` 10% শুধু line/badge/তারা;
  সোনালি লেখা দরকারে `#7A5E10`। হালকা সবুজ shade ৩টা:
  `#F8FBF8`, `#EDF5EF`, border `#DCE8E0`।
- বড় সোনালি button সরিয়ে মূল button teal, Order হালকা সোনালি জমিতে
  গাঢ় সোনালি লেখা; marquee dark ব্যান্ডের বদলে হালকা mint।
- Size minimize: social icon দেখতে ছোট গোল, tap 36px; topbar 34px;
  header mobile ~54px, logo 37px (desktop 44px); category pill 34–35px;
  badge ছোট; hero উচ্চতা কম; card padding/দাম মার্জিত।
- Body লেখা 16px, মূল button 47px, section ফাঁক কমানো হয়নি।
- কোনো feature/design বাদ যায়নি — বদল শুধু `style.css`-এ color/size/motion
  polish; AI/payment/dashboard/data আগের মতোই।
- QA: headless Chromium file://-এ home 320/390/768/1280/1920 +
  shop/product/cashier/host 390 screenshot (`round5-*.png`) চোখে দেখা,
  `node --check app.js/data.js` pass। Contrast: heading 13.44:1,
  body 7.05:1, সাদা/teal 10.53:1।
- সৎ সীমা আগের মতোই: social link/নম্বর/ছবি/দাম Demo; আসল payment
  gateway, WhatsApp/Messenger AI, backend-এ client account/API/hosting লাগবে।

### Round 5 দ্বিতীয় fix (check-round5.md ৬ নম্বর ক্রম)

- Product card button লেখা কাটা ঠিক: card-এ ছোট লেখা "কার্টে নিন" /
  "অর্ডার" (aria-label-এ পুরো লেখা), সব size-এ button text cut 0।
- Social icon শান্ত: একরঙা হালকা outline বৃত্ত 28px, tap 36px,
  hover-এ brand রং; real icon-এর আকার আগের মতোই, topbar+footer।
- Contrast: gender/season kicker সাদা + গাঢ় shade, offer বিবরণ
  opacity ছাড়া, footer লেখা `#DCEDE4`, ছোট সোনালি লেখা `#7A5E10`।
- Home minimize (feature/section একটাও বাদ নয়): বাছাই করা + নতুন
  section-এ card 8→4 (সব দেখুন link আছে), category mobile 3 কলাম /
  desktop 7 কলাম (ফাঁকা ঘর নেই), gender/season পাশাপাশি ছোট card,
  trust/bundle/journal/review/footer গোছানো। Mobile home height
  18,353px → ~11,600px (প্রায় 37% কম), desktop 11,051 → ~7,930px।
- গাঢ় block হালকা: Flash Sale, offer, newsletter, dashboard stat,
  chat head/FAB হালকা; একটাই সোনালি `#C9A86A`, badge হালকা সাদা।
- রঙের hex 106 → 65 (কাছাকাছি shade palette-এ মেলানো)।
- QA: 320/360/390/768/1280/1920 overflow 0, ভাঙা ছবি 0, console
  error 0; 12 view × 390/1280; banner click, cart, AI chat উত্তর,
  checkout, 5 panel যাচাই। Snapshot: 38 product, 13 category,
  5 banner, 3 coupon, 18 home section — কিছু কমেনি।
  Screenshot: `screenshots/round5fix2-*.png`।

## Round 5 তৃতীয় ছোট fix (2026-12-30)
- Mobile sticky header 115px → 92px (logo সারি + search সারি ছোট, brand subtitle mobile-এ লুকানো, feature সব আছে)।
- Topbar slogan mobile-এ ছোট "প্রিমিয়াম পোশাক" — কাটা পড়ে না; বড় screen-এ পুরো slogan + COD।
- Trust card mobile-এ গোছানো (padding/icon/লেখা ছোট, ফাঁকা জায়গা কম)।
- Product page-এ chat FAB sticky order bar থেকে 16px উপরে, ধার ছোঁয় না; দাম/স্টক চাপা নয়।
- Footer social glyph স্পষ্ট (সাদা icon, হালকা ভরা বৃত্ত, hover-এ brand রং)।
- QA: 320/360/390/768/1280/1920 overflow 0, ভাঙা ছবি 0, console error 0, AI 5/5, dashboard 4/4, cart click ঠিক, product 38।

## Round 5 চতুর্থ ছোট fix (2026-12-30)
- Cart drawer খোলা রেখে অন্য view-তে গেলে (button click, hash বদল,
  back/forward) drawer + overlay নিজে বন্ধ হয়; drawer-এর ভেতরে
  quantity বদলালে drawer খোলাই থাকে।
- Tablet (701–900px) header 108px → 54px: logo, search, icon এক
  সারিতে ছোট ও মার্জিত; 821–900px-এ duplicate search আর দেখায় না।
  Mobile header 92px আর desktop 56px আগের মতোই।
- Color premium হালকা আগের মতোই, feature একটাও কমেনি।
- QA: headless Chromium file://-এ 320/360/390/701/768/820/821/900/
  1280/1920 overflow 0, ভাঙা ছবি 0, console error 0; 12 view ×
  390/1280; journey product → cart drawer → checkout (COD/বিকাশ),
  dashboard host/admin/delivery/cashier, POS 38 product, AI 10/10।
  Snapshot: 38 product, 13 category, home section সব আছে।
  Screenshot: `screenshots/round5fix4-*.png`।

## Round 5 পঞ্চম polish fix (check-round5-verify3.md ৫ নম্বর list)
- Topbar হালকা mint (#EDF5EF), slogan/phone teal, COD সোনালি-গাঢ়, social icon teal outline, hover-এ brand রং।
- Tap target 44px অদৃশ্য padding-এ: social icon, category pill, hero dot, ফোন link — দেখতে ছোটই থাকে।
- প্রথম hero slide হালকা teal থ্রি পিস ছবি (cat-three.jpg), শাড়ি দ্বিতীয় slide-এ; shade নরম, লেখা স্পষ্ট।
- Trust card icon বামে, লেখা পাশে — ফাঁকা কম, উচ্চতা কম।
- Motion: card hover ছবি ধীর zoom, section heading-এর নিচে সোনালি line টানা; reduced-motion মানা হয়।
- CSS রং 69 → 31 unique hex (brand icon/payment chip বাদে palette-এর shade মেলানো)।
- QA: সব size overflow/ভাঙা ছবি/console 0, AI 10/10, journey checkout COD, dashboard 4টা + POS 38/38, snapshot product 38/category 13/banner 5।

## Round 5 ষষ্ঠ ছোট fix (check-round5-verify4.md)
- 320/360px-এ social icon দেখতে 33px-ই, অদৃশ্য tap ঠিক 44px (inset -5.5px)।
- Phone link tap উচ্চতা ঠিক 44px (mobile), layout বাড়ে না।
- Trust card গোছানো: 320px-এ উচ্চতা 92→সর্বোচ্চ 69px, 768px-তে 102→75px।
- Color premium হালকা অপরিবর্তিত (topbar mint #EDF5EF), feature একটাও কমেনি: product 38, home section 17।
- QA: 320/360/390/768/1280/1920 screenshot, overflow 0, ভাঙা ছবি 0, console error 0, AI chat দাম ঠিক, shop/checkout/host/cashier view খোলে।

## Round 5 সপ্তম polish fix (check-round5-verify5.md ৫ নম্বর list)
- Hero button-এর ভেতরে সোনালি দাগ (progress bar overlap) সরানো: লেখা ব্লক
  উপরে (padding-bottom 60–64px), progress bar একদম নিচে; button পরিষ্কার সাদা।
  Mobile-এ button-progress overlap 30px → -14px (ফাঁক 14px)।
- Mobile chat FAB gender/season card-এর লেখা ঢাকে না: card লেখা ডানদিকে
  56px জায়গা ছেড়ে বসে, FAB হালকা translucent।
- Topbar slogan বাম ধার ছোঁয় না: padding-left mobile 10→14px, desktop 16→18px।
- Marquee fade নরম: mask 6%→3% (ধারে লেখা কম কাটে)।
- Color premium হালকা অপরিবর্তিত (topbar mint #EDF5EF, জমি #F8FBF8),
  feature একটাও কমেনি: product 38, category 13, banner 5, coupon 3, home h2 17।
- QA: headless Chromium file://-এ 320/360/390/768/1280/1920 screenshot
  (screenshots/round5fix7/), overflow 0, ভাঙা ছবি 0, console error 0;
  AI 105/105 (38 নির্দিষ্ট দাম + 38 code/stock + 13 category range + 16 সাধারণ),
  journey product→cart→checkout COD success, dashboard host/admin/delivery/
  cashier + POS grid 38/38।

## Round 5 অষ্টম polish fix (check-round5-verify6)
- Marquee: বাম ধারে শুরুর ফাঁক (mobile 14px / desktop 18px) + আরো নরম fade (1.5%) + animation শুরুর আগে 1.4s দেরি — প্রথম শব্দ "ক্যাশ অন ডেলিভারি" পুরো দেখা যায়, কাটা নয়।
- Dashboard stat card mobile-এ compact: padding 12px 14px, সংখ্যা 22px, label 12.5px — Host/Cashier/Delivery card উচ্চতা ~88px, Admin ~70px (আগের ফাঁকা জায়গা minimize)।
- Color premium হালকা অপরিবর্তিত (#F8FBF8 জমি, mint topbar/marquee, teal লেখা, muted সোনালি শুধু line/badge)।
- Feature একটাও কমেনি: 38 product, 13 category, 3 coupon, POS grid 38/38।
- QA: home 320/360/390/768/1280/1920 screenshot, overflow 0, ভাঙা ছবি 0, console error 0, AI প্রশ্নে ঠিক উত্তর, cart→checkout journey, 4 dashboard খোলে।

## Round 5 নবম ছোট fix (check-round5-verify7.md 18টা AI fallback)
- AI-এর 18টা সাধারণ বাক্য এখন ঠিক উত্তর দেয়, variantসহ (Bangla/Banglish/English):
  কেমন আছেন, আপনার নাম কী, পহেলা বৈশাখ, ভ্যালেন্টাইন, ওড়না কয় গজ,
  সেলাই খুলে গেলে, SMS, invoice, রসিদ, প্যাকেজিং, wishlist, compare,
  ছবি zoom, নতুন পণ্য কোনগুলো, live, TikTok, email, app।
  Wishlist/compare/zoom site-এ থাকা feature-ই AI এখন বলে দিতে পারে;
  SMS/live/TikTok/email/app Demo-তে নেই বলে সৎ উত্তর, বানানো তথ্য নয়।
- Color/size একটুও বদলানো হয়নি, feature একটাও কমেনি:
  product 38, category 13, coupon 3, home h2 17, button 151, link 68।
- QA: headless Chromium file://-এ AI 298 প্রশ্নের 297 ঠিক (38 বাংলা নামে দাম +
  38 English নামে দাম + 38 code/stock + 13 category range + 171 সাধারণ/variant/
  regression), fallback 0, ভুল দাম 0। বাকি 1টা আগের সীমা: "Three Piece Set — Teal
  price?"-এ নির্দিষ্ট দামের বদলে category range আসে।
  Home 320/360/390/768/1280/1920 screenshot (screenshots/round5fix9-*),
  overflow 0, ভাঙা ছবি 0, console error 0, জমি #F8FBF8 অপরিবর্তিত।

## Round 5 দশম ছোট fix (check-round5-verify8.md ২ ও ৬ নম্বর list)
- AI "শীতে পরার গরম জামা" দিক ঠিক: শীত শব্দ আগে ধরে শীতের পোশাকের
  (হুডি/সোয়েটার/জ্যাকেট) তালিকা যায়, গরমের হালকা পোশাক নয়।
  মেয়েদের শীতের পোশাকের সৎ উত্তর আগের মতোই আছে।
- AI 13টা fallback এখন ঠিক উত্তর দেয়: "notun ponno kongulo?" (Banglish),
  একটা কিনলে আরেকটা ফ্রি (অফার নেই, coupon বলা হয়), সালোয়ারসহ
  (থ্রি পিসে কামিজ+সালোয়ার+ওড়না), পেটিকোট (আলাদা নেই), tailor
  (service নেই), ছবি পাঠালে বানানো (হয় না), কিস্তি/EMI (নেই),
  bank transfer (option নেই), Upay/Rocket (নেওয়া হয় না),
  rating সবচেয়ে ভালো (data থেকে আসল rating তালিকা),
  password ভুলে (Demo login-এ password লাগে না), trial (service নেই)।
- AI আংশিকগুলো পূর্ণ: আকাশি রং তালিকায় (NF-1018 আকাশি থ্রি পিস ধরে),
  দুইটা কিনলে ছাড় (delivery ফ্রি + coupon), উপহারে দাম লেখা থাকে না,
  হাতা/কামিজের লম্বা (কামিজ ৪৪–৪৬ ইঞ্চি, হাতার মাপ data-তে নেই বলে সৎ),
  কাপড়ে দাগ (ত্রুটি — exchange/refund), order confirm-এর সময়,
  রাতে order (website ২৪ ঘণ্টা), অন্যের নামে order, ভুল মোবাইল নম্বর
  ঠিক করা, custom size (বানানো হয় না), ব্লাউজ সেলাই (service নেই)।
- Chat quick chips সারির ডান ধারে হালকা fade (scroll বোঝাতে) —
  শুধু mask, color/size/layout বদলায়নি।
- Color premium হালকা অপরিবর্তিত (#F8FBF8 জমি, mint topbar),
  feature একটাও কমেনি: product 38, category 13, coupon 3,
  home h2 16 + hero, link 68, button 141 (home fresh অবস্থায়)।
- QA: headless Chromium file://-এ AI 276 প্রশ্নের 276 ঠিক, fallback 0,
  ভুল দাম 0 (38 বাংলা নামে নির্দিষ্ট দাম + 38 English নামে দাম
  [37 নির্দিষ্ট + জানা সীমা "Three Piece Set — Teal"-এ range] +
  38 code/stock + 13 category range + verify8 মূল list 37 +
  regression 86)। Home 320/360/390/768/1280/1920 screenshot
  (screenshots/round5fix10-*), overflow 0, ভাঙা ছবি 0, console error 0;
  cart→checkout journey, Host/Admin/Delivery/Cashier খোলে, POS 38/38।

## Round 5 একাদশ ছোট fix (check-round5-verify9.md AI list)
- AI আকাশি রং একা বললেও ধরে: "আকাশি রঙের পোশাক আছে?",
  "akashi ronger poshak ache?", "sky blue dress ache?" — সবগুলোতে
  নীল কটন থ্রি পিস সেট (NF-1018) ৳1,450 নির্দিষ্ট দামসহ।
  "আকাশি থ্রি পিসের দাম কত?"-এও range নয়, নির্দিষ্ট ৳1,450।
  শ্যাম্পেন/অলিভসহ অন্য রং একা বললেও তালিকা/সৎ "নেই" উত্তর।
- AI বিদেশ/ভারত/ডলার প্রশ্নে স্পষ্ট "হয় না": বিদেশ থেকে order,
  বিদেশে/ভারতে delivery, ডলারে payment — কোনোটাই এখন হয় না;
  শুধু বাংলাদেশের ভিতরে delivery, payment টাকায় (COD/বিকাশ/নগদ/কার্ড)।
  Banglish ("bidesh theke order", "india te delivery",
  "dollar e payment") আর প্রবাস/লন্ডন জাতীয় বাক্যেও একই স্পষ্ট উত্তর।
- AI ভুল size পাঠালে / size মিলছে না — size তালিকা নয়,
  exchange-এর নিয়ম (delivery-তে ফেরত, ৭ দিনে বদলি, stock না থাকলে
  refund/অন্য পণ্য)।
- AI সংগ্রহে-নেই জিনিসে সৎ "নেই" উত্তর: নামাজের টুপি, জুতা, ব্যাগ,
  ঘড়ি, আতর/পারফিউম, লুঙ্গি, গামছা, মোজা, বেল্ট, সানগ্লাস/চশমা,
  গয়না, মেকআপ — পোশাকের তালিকার দিকে পাঠানো হয়, বানানো দাম নয়।
- AI বাকি fallback/আংশিক পূর্ণ: একই পণ্য দুই রঙে (cart-এ আলাদা
  লাইনে), অফিস/ইন্টারভিউর পোশাক (ছেলে/মেয়ে অনুযায়ী তালিকা),
  আয়রন (Demo তথ্যে নেই বলে সৎ), ভুল করে বেশি টাকা পাঠালে ফেরত,
  ওয়েবসাইটের মালিক (নাম Demo-তে নেই), কার্টে যোগ হচ্ছে না
  (সমাধানের ধাপ), ভাউচার/coupon কাজ করছে না, student discount
  (আলাদা নেই), প্রি-অর্ডার (নেই), ফোনে order (হ্যাঁ), বৃষ্টি/হরতালে
  delivery দেরি, delivery man-কে বকশিশ (বাধ্যতামূলক নয়),
  হুডির পকেট, গেঞ্জি shrink, পণ্যের ওজন (data-তে নেই, charge নির্দিষ্ট),
  বাজেটে উপহারের তালিকা (২০০০ টাকায় উপহার), উপহার সাজেশন,
  Upay/Rocket payment (নেওয়া হয় না, hyphen-সহ লিখলেও),
  কুরিয়ারে পাঠানো, তুমি কি রোবট, English-এ কথা বলো,
  এখন কয়টা বাজে/আজকের তারিখ (device-এর সময়/তারিখ),
  আবহাওয়া (live তথ্য নেই বলে সৎ), জোকস, বিদায়।
- Color/size একটুও বদলানো হয়নি: style.css, index.html, data.js
  অপরিবর্তিত (hash মিলিয়ে যাচাই), জমি #F8FBF8, topbar mint #EDF5EF,
  CSS 31 unique hex। Feature একটাও কমেনি: product 38, category 13,
  banner 5, coupon 3 (WELCOME10/EID15/NEJJO5), home h2 16 + hero,
  link 68, button 141, POS grid 38/38।
- QA: headless Chromium file://-এ AI 308 প্রশ্নের 308 ঠিক, fallback 0,
  ভুল দাম 0 (38 বাংলা নামে দাম + 38 English নামে দাম [37 নির্দিষ্ট +
  জানা সীমা "Three Piece Set — Teal"-এ range] + 38 code/stock +
  13 category range + verify9 list 86 + সাধারণ regression 95)।
  আসল chat box-এ "আকাশি রঙের পোশাক আছে?" লিখে পাঠিয়ে যাচাই।
  Home 320/360/390/768/1280/1920 screenshot (screenshots/round5fix11-*),
  সব size-এ overflow 0, ভাঙা ছবি 0, console error 0।
  Journey cart→checkout (COD+বিকাশ আছে), Host/Admin/Delivery/Cashier
  4টাই খোলে। `node --check app.js/data.js` pass।

### Round 5 দ্বাদশ ছোট fix (verify10-এর AI list)

`check-round5-verify10.md`-এর ২টা দিক-ভুল, ৩টা fallback আর
আংশিকগুলো ঠিক করা হয়েছে। বদল শুধু `app.js`-এর AI অংশে আর এই
README-তে — color/size একটুও বদলানো হয়নি, feature একটাও কমেনি।

- **দিক-ভুল ১ — সবচেয়ে কম দামি:** "সবচেয়ে কম দামি পণ্য কোনটা?"
  বললে আগে সবচেয়ে দামি তালিকা যেত ("দামি পণ্য" শব্দে দামি handler
  আগে ধরে ফেলত)। এখন কম দামির handler আগে: সবচেয়ে কম দামি পণ্য
  কটন পাইজামা ৳550, তারপর কম থেকে তালিকা। Category ধরে বললেও
  (সবচেয়ে কম দামি শাড়ি) সেই category-র কম দামি আগে আসে।
  "সবচেয়ে দামি" আগের মতোই দামি তালিকা দেয়।
- **দিক-ভুল ২ — গ্রামে delivery:** "গ্রামে delivery হয়?" বললে আগে
  live-এর উত্তর যেত, কারণ "delivery" শব্দের ভেতরে "live" আছে।
  Live handler এখন আলাদা শব্দ হিসেবে "live" ধরে। গ্রামে/উপজেলায়
  delivery-র উত্তর: হ্যাঁ, সারা দেশে হয়, ২–৪ দিন, charge ৳120,
  ২টা+ পণ্যে ফ্রি। Banglish ("grame delivery hobe")-এও একই।
  "live দেখা যাবে?"-তে আগের সৎ উত্তরই যায়।
- **Fallback ৩টা বন্ধ:** খয়েরি রং (তালিকায় যোগ — সংগ্রহে নেই বলে
  সৎ উত্তর, Banglish brown/khoyeri-সহ), সরাসরি এসে কেনা (হ্যাঁ,
  ঢাকায় Demo ঠিকানা, সকাল ৯টা – রাত ১০টা, POS রসিদ), আবার আসব
  ইনশাআল্লাহ (বিদায়ের উত্তর; "পণ্যটা আবার আসবে কবে" restock-এর
  উত্তরই থাকে)। কমলা/ফিরোজা/রুপালি/ম্যাজেন্টা রংও তালিকায় যোগ।
- **আংশিকগুলো পূর্ণ:** কমলা কুর্তি "নেই" স্পষ্ট বলে; M/L/XL/XXL
  size-এর মাপ Size Guide-এর আসল chart থেকে (M বুক ৪০, লম্বা ২৮;
  S size নেই বলে সৎ উত্তর); order-এর মোবাইল নম্বর বদলানোর নিয়ম;
  কার্ডে/online payment নিরাপদ কিনা (Demo-তে আসল card নম্বর/PIN/OTP
  চাওয়া হয় না, COD সবচেয়ে নিরাপদ); "আপনারা কেমন আছেন?" শুভেচ্ছার
  উত্তর; শাড়ি আর থ্রি পিস একসঙ্গে নিলে delivery ফ্রি (২টা+ যেকোনো
  পণ্য এক order-এ); ঈদের নতুন কালেকশন বললে ঈদের উত্তরেই নতুন
  পণ্যের হিসাব (17টা NEW) থাকে। পথে পাওয়া আরেকটা: শুধু category
  নামে "থ্রি পিস কয়টা আছে?" বললে এখন category-র হিসাব (কয় ধরনের,
  মোট কয় পিস) যায়।
- Color/size অপরিবর্তিত প্রমাণ: style.css, index.html, data.js-এর
  hash আগের সঙ্গে হুবহু মিলেছে, জমি #F8FBF8, CSS 31 unique hex,
  25 keyframes। Snapshot অপরিবর্তিত: product 38, category 13,
  banner 5, coupon 3, home h2 16 + hero, link 68, button 141।
- QA: AI 316 প্রশ্নের 316 ঠিক, fallback 0, ভুল দাম 0 (বাংলা নামে
  দাম 38×2 ভঙ্গি + English নামে 38 [37 নির্দিষ্ট + জানা সীমা
  "Three Piece Set — Teal"-এ range] + code/stock 38 + code-এর দাম
  38 + category range 13 + category stock 13 + verify10 list ও
  regression)। Headless Chromium file://-এ home
  320/360/390/768/1280/1920 screenshot (screenshots/round5fix12-*),
  overflow 0, ভাঙা ছবি 0, console error 0; আসল chat box-এ
  "সবচেয়ে কম দামি পণ্য কোনটা?" আর "গ্রামে delivery হয়?" লিখে
  পাঠিয়ে যাচাই; cart→checkout, Host/Admin/Delivery/Cashier খোলে,
  POS-এ 38 product। `node --check app.js/data.js` pass।

### Round 5 ত্রয়োদশ ছোট fix (verify11-এর AI list)

`check-round5-verify11.md`-এর AI list-এর সবকটাই ঠিক করা হয়েছে,
feature একটাও কমেনি, color/size একটুও বদলানো হয়নি।

- **দিক-ভুল — refund-এর সময়:** "ফেরত দিলে টাকা কবে পাবো?" বললে
  আগে delivery-র সময় যেত ("কবে পাব" ধরে)। এখন refund-এর নিয়ম
  যায়: COD হলে টাকা দেওয়ার আগেই ফেরত (অপেক্ষা নেই), অগ্রিম
  বিকাশ/নগদ/কার্ড হলে পণ্য ফেরত পৌঁছে যাচাইয়ের পর একই নম্বরে
  টাকা ফেরত; Demo-তে নির্দিষ্ট দিন বাঁধা নেই বলে সৎ উত্তর।
  Banglish ("ferot dile taka kobe pabo")-এও একই।
- **Fallback ৫টা বন্ধ:** ছোট মেয়ে/ছেলে/বাচ্চাদের জামা (সংগ্রহে
  নেই, বড়দের পোশাক — বয়স ধরে বললেও), দোকানের জন্য মাল/পাইকারি
  ভঙ্গি (পরিমাণ অনুযায়ী দাম, Demo-তে তালিকা নেই বলে সৎ),
  "amar jonno konta valo hobe?" (জনপ্রিয় সাজেশন দামসহ),
  আরো কালেকশন দেখান / সব পণ্যের তালিকা (38টা পণ্য, category
  ধরে সংখ্যা ও দামের range-সহ পুরো তালিকা)।
- **আংশিকগুলো পূর্ণ:** শব্দে লেখা বাজেট ("দুই হাজার টাকার মধ্যে
  শাড়ি হবে?" — না থাকলে স্পষ্ট "নেই", সবচেয়ে কম দামের শাড়ি
  ৳2,450; দেড়/আড়াই হাজার, পাঁচশ-ও চলে); হুডি+প্যান্ট একসঙ্গে
  নিলে যোগফল (সবচেয়ে কম দামে ৳2,500, delivery ফ্রি); কুর্তির
  সঙ্গে ওড়না (আলাদা ওড়না নেই, ওড়নাসহ সেট ৳3,150 আর থ্রি
  পিসের কথা); order-এর পর কল কতক্ষণে আসবে; শুক্রবারে delivery
  (৭ দিনই হয়); একই দিনে delivery (নিশ্চয়তা নেই বলে সৎ);
  বিকাশে স্ক্রিনশট (ভালো তবে বাধ্যতামূলক নয়); জামদানি আসল কিনা
  (সুতি জামদানি লেখা, হাতে বোনা নিশ্চয়তা Demo-তে নেই বলে সৎ);
  লম্বা মানুষের পাঞ্জাবি (XL/XXL, লম্বা মাপ data-তে নেই বলে সৎ);
  মোটা মানুষের size (ছেলেদের XXL 8টা পণ্যে, মেয়েদের XL পর্যন্ত,
  3XL নেই); সাদা পাঞ্জাবি হবে (রং ধরে তালিকা দামসহ); শেষ দাম
  (ছাড়ের দামই দেওয়া, দরদাম নয়, couponসহ হিসাব); Banglish
  "panjabir dam koto?" (পাঞ্জাবির range ৳1,850–2,250) আর
  "rong uthbe na to?" (রং ওঠার উত্তর, রং বাছাইয়ের নয়)।
- Color/size অপরিবর্তিত প্রমাণ: style.css, index.html, data.js-এর
  hash আগের সঙ্গে হুবহু মিলেছে, জমি #F8FBF8, CSS 31 unique hex,
  25 keyframes। Snapshot অপরিবর্তিত: product 38, category 13,
  banner 5, coupon 3, home h2 16 + hero, link 68, button 141।
- QA: AI 399 প্রশ্নের 399 ঠিক, fallback 0, ভুল দাম 0 (বাংলা নামে
  দাম 38×2 ভঙ্গি + English নামে 38 [37 নির্দিষ্ট + জানা সীমা
  "Three Piece Set — Teal"-এ range] + code/stock 38 + code-এর দাম
  38 + category range 13 + category stock 13 + verify11 list ও
  regression)। Headless Chromium file://-এ home
  320/360/390/768/1280/1920 screenshot (screenshots/round5fix13-*),
  overflow 0, ভাঙা ছবি 0, console error 0; আসল chat box-এ
  "ফেরত দিলে টাকা কবে পাবো?", "দুই হাজার টাকার মধ্যে শাড়ি হবে?",
  "panjabir dam koto?", "মোটা মানুষের size পাওয়া যাবে?" লিখে
  পাঠিয়ে যাচাই; cart→checkout (COD+বিকাশ), Host/Admin/Delivery/
  Cashier খোলে, POS-এ 38 product। `node --check app.js/data.js` pass।

### Round 5 চতুর্দশ ছোট fix (verify12-এর AI list)

`check-round5-verify12.md`-এর AI list-এর সবকটাই ঠিক করা হয়েছে,
feature একটাও কমেনি, color/size একটুও বদলানো হয়নি।

- **Fallback ১টা বন্ধ:** "বাসায় এসে দেখে কেনা যাবে?" — বাসায়
  গিয়ে পণ্য দেখিয়ে আসার service নেই বলে সৎ উত্তর, সঙ্গে দুই
  উপায়: সরাসরি দোকানে এসে হাতে দেখে কেনা (ঢাকা, Demo ঠিকানা,
  সকাল ৯টা – রাত ১০টা), অথবা online order-এ delivery man-এর
  সামনে দেখে টাকা দেওয়া। Banglish ("basay ese dekhe kena
  jabe?")-এও একই।
- **আংশিকগুলো পূর্ণ:** delivery man আসার আগে কল (order confirm-এর
  কল আগে, delivery-র দিন পৌঁছানোর আগে delivery man ফোন করবেন —
  COD উত্তর নয়); শুভেচ্ছা কার্ডে নাম/বার্তা লিখে দেওয়া (payment
  কার্ড নয়, checkout-এ gift wrap বেছে note-এ নাম+বার্তা, আলাদা
  ছাপানো কার্ড Demo-তে নেই বলে সৎ); শব্দে লেখা বাজেটে উপহার
  ("এক হাজার টাকায় উপহার হবে?" — ৳1,000-এর মধ্যে তালিকা দামসহ,
  এক/দুই/তিন হাজার, দেড়/আড়াই হাজার, পাঁচশ-ও চলে, না থাকলে
  স্পষ্ট "নেই"); ক্যাশে টাকা দিলে ছাড় (স্পষ্ট "আলাদা ছাড় নেই",
  দাম/charge সব payment-এ একই, WELCOME10-এ ১০% সবার জন্য);
  রং ছবির চেয়ে আলাদা হলে (আলোয় সামান্য এদিক-ওদিক, স্পষ্ট আলাদা
  হলে delivery-তে ফেরত/৭ দিনে exchange-refund); হুডি শীতে গরম
  হবে কিনা (দুটোই ফ্লিস কটন, সেজ ৩০০ GSM ৳1,450, চারকোল
  ৳1,350, তাপমাত্রার rating Demo-তে নেই বলে সৎ); প্যান্টের কোমর
  (size 30/32/34/36, "waist 32 pant ache?"-তে কোমর ধরে তালিকা,
  না থাকলে স্পষ্ট "নেই"); coupon code কোথায় বসাবো (cart/checkout-এর
  coupon ঘরে code লিখে Apply, order confirm-এর আগেই); Banglish
  "sari kinte chai, konta valo?" (শাড়ির জনপ্রিয় সাজেশনই যায়,
  category ধরে সাধারণ নিয়ম — পাঞ্জাবি/থ্রি পিস/গেঞ্জি/হুডিতেও);
  ছেলেদের/মেয়েদের গরমের পোশাক (ঋতু ধরে তালিকা — ছেলেদের 3টা
  হালকা কটন, হুডি আর আসে না)।
- পথে ধরা আরেকটা: "দেড়/আড়াই হাজার" শব্দ norm-এ "দের/আরাই"
  হয়ে যেত বলে শব্দে-লেখা বাজেটের regex দুই জায়গাতেই ঠিক করা
  হয়েছে — এখন দেড় হাজার (৳1,500) আর আড়াই হাজার (৳2,500)
  দুটোই ধরা পড়ে।
- Color/size অপরিবর্তিত প্রমাণ: style.css, index.html, data.js-এর
  hash আগের সঙ্গে হুবহু মিলেছে, জমি #F8FBF8, CSS 31 unique hex,
  25 keyframes, reduced-motion 5 জায়গায়। Snapshot অপরিবর্তিত:
  product 38, category 13, banner 5, coupon 3, home h2 16 + hero,
  link 68, button 141।
- QA: AI 416 প্রশ্নের 415 ঠিক + 1 জানা সীমা ("Three Piece Set —
  Teal price?"-এ নির্দিষ্ট দামের বদলে range, ভুল দাম নয়),
  fallback 0, ভুল দাম 0 (বাংলা নামে দাম 38×2 ভঙ্গি + English
  নামে 38 + code/stock 38 + code-এর দাম 38 + category range 13 +
  category stock 13 + verify12 list, variant ও regression)।
  Headless Chromium file://-এ home 320/360/390/768/1280/1920
  screenshot (screenshots/round5fix14-*), overflow 0, ভাঙা ছবি 0,
  console error 0; আসল chat box-এ "বাসায় এসে দেখে কেনা যাবে?"
  আর "এক হাজার টাকায় উপহার হবে?" লিখে পাঠিয়ে যাচাই; cart→checkout,
  Host/Admin/Delivery/Cashier খোলে, POS-এ 38 product।
  `node --check app.js/data.js` pass।

## Round 5 পঞ্চদশ ছোট fix (verify13-এর variant + 3 fallback + আংশিক)

- **Variant বন্ধ:** "বাড়িতে এসে দেখিয়ে যাবেন?" — বাসায় দেখানোর
  handler-এ "দেখিয়ে/দেখাতে/দেখাবেন" ভঙ্গি যোগ (Banglish
  "barite ese dekhiye jaben?"-সহ); সৎ উত্তর একই (service নেই,
  দোকানে এসে / delivery-তে দেখে কেনা)।
- **3 fallback বন্ধ:** "আচ্ছা ঠিক আছে, ভেবে জানাই" (ভেবে/দেখে/
  চিন্তা করে জানাই — কথা শেষ করার ভদ্র উত্তর, Banglish "vebe
  janai"-সহ); "kalke pabo to?" (Banglish kalke/kal/agamikal
  map — ঢাকায় ১–২ দিন, কালকে সম্ভব হলেও নিশ্চিত নয়);
  "বয়স্কদের জন্য আরামদায়ক পোশাক আছে?" (আলাদা বয়স্ক category
  নেই বলে সৎ, নরম ঢিলা কটনের জনপ্রিয় তালিকা দামসহ, মা/বাবা
  অনুযায়ী পরামর্শ — মুরুব্বি/বৃদ্ধ/Banglish-সহ)।
- **আংশিকগুলো পূর্ণ:** "নগদে দিলে ছাড় পাবো?" (ক্যাশ/বিকাশ/নগদ/
  কার্ড — কোনো payment-এই আলাদা ছাড় নেই, স্পষ্ট উত্তর);
  "একটা শাড়ি আর একটা পাঞ্জাবি মোট কত পড়বে ঢাকায়?" (দুই
  category-র যোগফল, ২টা বলে delivery ফ্রি, ঢাকায় হলেও মোট
  একই); "টাকা ফেরত পেতে কয়দিন লাগবে?" (refund-এর নিয়ম,
  "কয়দিন" ভঙ্গিসহ); "বিকাশে টাকা পাঠিয়েছি, এখন কী করব?"
  (order নম্বরসহ স্ক্রিনশট/transaction নম্বর WhatsApp-এ, টিম
  যাচাই করে confirm — Demo-তে আসল টাকা নয় বলে সতর্কতা);
  "ছাড় কতদিন চলবে?" (মেয়াদ Demo-তে নেই বলে সৎ, এখনকার
  WELCOME10/EID15/২টা+ ফ্রি delivery; flash sale আলাদা);
  "উপহারের জন্য প্যাকেট করে দেবেন?" (gift wrap, দাম লেখা
  থাকবে না, শুভেচ্ছা বার্তা note-এ); "দাম লেখা থাকবে
  প্যাকেটে?" (প্যাকেটের বাইরে দাম লেখা থাকে না); "ঈদের দিন
  delivery হবে?" (Demo তথ্যে নির্দিষ্ট নেই বলে সৎ, ঈদের আগে
  order-এর পরামর্শ)। পথে পাওয়া আরেকটা: নির্দিষ্ট পণ্যের নাম
  ধরে stock জিজ্ঞেস করলে (নামে কটন/হলুদ/ঈদ থাকলেও) এখন
  stock-এর উত্তরই যায়।
- Color/size অপরিবর্তিত প্রমাণ: style.css, index.html, data.js-এর
  hash আগের সঙ্গে হুবহু মিলেছে, জমি #F8FBF8, CSS 31 unique hex,
  25 keyframes। Snapshot অপরিবর্তিত: product 38, category 13,
  banner 5, coupon 3 (WELCOME10/EID15/NEJJO5), home h2 16 + hero,
  link 68, button 141, POS grid 38/38।
- QA: AI 444 প্রশ্নের 444 ঠিক, fallback 0, ভুল দাম 0 (বাংলা
  নামে দাম 38 + English নামে 38 — জানা সীমা "Three Piece Set —
  Teal price?"-এ range, ভুল দাম নয় + code/stock 38 + code-এর
  দাম 38 + নামে stock 38 + category range 13 + category count 13
  + verify13 list, variant, regression ও সাধারণ বাক্য)।
  Headless Chromium file://-এ home 320/360/390/768/1280/1920
  screenshot (screenshots/round5fix15-*), overflow 0, ভাঙা ছবি 0,
  console error 0; আসল chat box-এ "বাড়িতে এসে দেখিয়ে যাবেন?",
  বয়স্কদের পোশাক, বিকাশে টাকা পাঠিয়েছি, ঈদের দিন delivery
  লিখে পাঠিয়ে যাচাই; product→cart→checkout, Host/Admin/
  Delivery/Cashier খোলে। `node --check app.js/data.js` pass।

## Round 5 ষোড়শ ছোট fix (verify14-এর AI list)

- **Banglish variant ঠিক:** "nagode dile char pabo?" / "nagode char
  ache?" (nagode/nagade/nogade বানান map-এ যোগ — এখন স্পষ্ট
  "ক্যাশ/বিকাশ/নগদ/কার্ড — কোনো payment-এই আলাদা ছাড় নেই" উত্তর,
  অফার তালিকা নয়); "ferot pete koydin lagbe?" / "taka ferot pete
  koydin lagbe?" / "refund pete koto din?" (pete/koydin/din map +
  refund handler-এ "ফেরত পেতে কয়দিন" ভঙ্গি — এখন refund-এর
  নিয়মই যায়, exchange নয়); "eider din delivery hobe?" (eider/
  din map — ঈদের দিনের সৎ উত্তর, সাধারণ delivery তথ্য নয়)।
- **দুই category-র যোগফলে পরিমাণ:** "দুইটা হুডি আর একটা প্যান্ট
  মোট কত?" → হুডি ৳1,350 × 2 = ৳2,700 + প্যান্ট ৳1,150 =
  মোট ৳3,850, delivery ফ্রি; "তিনটা পাঞ্জাবি আর দুইটা গেঞ্জি"
  → ৳5,550 + ৳1,300 = ৳6,850। পরিমাণ category শব্দের ঠিক
  আগে ("দুইটা হুডি") বা ঠিক পরে ("হুডি দুইটা") দুইভাবেই ধরে,
  Banglish-এও ("duita hoodie ar ekta pant mot koto?")। একটা
  করে নিলে আগের হিসাবই (শাড়ি+পাঞ্জাবি ৳4,300)।
- **উপহারে দাম জানা:** "উপহার হিসেবে পাঠালে দাম জানবে?" → প্যাকেটের
  বাইরে দাম লেখা থাকে না, gift wrap + শুভেচ্ছা note; তবে ক্যাশ
  অন ডেলিভারিতে প্রাপক টাকা দিলে মোট জানবেন, তাই উপহারে আগে
  বিকাশ/নগদ/কার্ডে payment-এর পরামর্শ (দামের range নয়)।
- **বর্ষা:** "বর্ষায় delivery দেরি হবে?" (বর্ষা/monsoon শব্দ বৃষ্টি/
  হরতাল handler-এ যোগ — দেরি হতে পারে, confirm-এর ফোনে আগেই
  জানানো হবে, Banglish borshay-সহ)।
- **কুরিয়ার বনাম নিজেদের লোক:** "নিজেদের delivery man আসে নাকি
  কুরিয়ার?" / "কুরিয়ারে পাঠাবেন নাকি নিজেরা দেবেন?" → ঢাকার
  ভিতরে নিজেদের ডেলিভারি ম্যান, বাইরে কুরিয়ার (আগে generic
  কুরিয়ার উত্তর আগে ধরে ফেলত, এখন "নাকি/নিজেদের" থাকলে সেই
  handler থামে)। শুধু "কুরিয়ারে পাঠানো হবে?"-তে আগের উত্তরই।
- Color/size অপরিবর্তিত প্রমাণ: style.css, index.html, data.js-এর
  hash আগের সঙ্গে হুবহু মিলেছে, জমি #F8FBF8, topbar mint
  #EDF5EF, CSS 31 unique hex, 25 keyframes, reduced-motion 5
  জায়গায়। Snapshot অপরিবর্তিত: product 38, category 13, banner
  5, coupon 3 (WELCOME10/EID15/NEJJO5), home h2 16 + hero,
  link 68, button 141, POS grid 38/38।
- QA: AI 483 প্রশ্নের 483 ঠিক, fallback 0, ভুল দাম 0 (বাংলা
  নামে দাম 38×2 ভঙ্গি + English নামে 38 — জানা সীমা "Three
  Piece Set — Teal price?"-এ range, ভুল দাম নয় + code/stock 38
  + code-এর দাম 38 + নামে stock 38 + category range 13 +
  category count 13 + verify14 list ও সাধারণ/regression বাক্য
  229)। Headless Chromium file://-এ home 320/360/390/768/
  1280/1920 + chat/cashier 390 screenshot চোখে দেখা
  (screenshots/round5fix16-*), সব size-এ overflow 0, ভাঙা ছবি
  0, console error 0; 11 view + product page overflow/broken 0;
  আসল UI-তে product→cart→checkout COD/বিকাশ/নগদ/card 4টাই
  success (প্রতিবার ৳1,520, modal-এ PIN/OTP না-চাওয়ার কথা
  স্পষ্ট, order +4, stock −4), ভুল মোবাইলে validation-এ order
  হয় না, WELCOME10 coupon-এ মোট ৳1,375, tracking DEMO-1001,
  EN round-trip ঠিক, আসল chat box-এ "nagode dile char pabo?"
  আর "দুইটা হুডি আর একটা প্যান্ট মোট কত?" লিখে পাঠিয়ে যাচাই।
  `node --check app.js/data.js` pass।

### Round 5 সপ্তদশ ছোট fix (verify15-এর 3 fallback + বৈশিষ্ট্য/পরিমাণ/জেলা-charge/English/আংশিক)

শুধু `app.js`-এর AI অংশ বদলেছে (aiNorm-এর Banglish map + aiReply);
color/size/feature একটুও বদলায়নি — style.css, index.html, data.js-এর
hash আগের সঙ্গে হুবহু মিলেছে, জমি #F8FBF8, topbar mint #EDF5EF।

- **3 fallback বন্ধ:** "পোশাকে ঘামের দাগ পড়বে?" (গ্যারান্টি নেই বলে
  সৎ উত্তর, কটন/হালকা রং/ধোয়ার নিয়ম), "ছবিসহ review দেওয়া
  যাবে?" (form-এ ছবি upload নেই, লেখা review আছে — সৎ উত্তর),
  "Do you deliver to Chattogram?" (English-এই উত্তর, ২–৪ দিন ৳120)।
- **English প্রশ্নে English উত্তর:** site বাংলা থাকলেও খাঁটি English
  প্রশ্নে (Banglish নয়) উত্তর English-এ যায়, button/পণ্যের নামসহ।
  "Is cash on delivery available?", "How much is the sage hoodie?"
  (নির্দিষ্ট ৳1,450), "Can I exchange size?", "How can I pay?",
  return policy/দোকানের ঠিকানা — সব ঠিক।
- **জেলার charge:** "ময়মনসিংহে charge কত?" / "কুমিল্লায় charge
  কত?" / "mymensingh e charge koto?" → জেলার নামসহ ৳120, ২–৪
  দিন, ২টা+ ফ্রি। আরো জেলার নাম যোগ (কক্সবাজার/নোয়াখালী/
  টাঙ্গাইল/যশোর/দিনাজপুর/বগুড়া/ফেনী/কুষ্টিয়া, English বানানসহ)।
  নির্দিষ্ট পণ্যের শুধু দাম জিজ্ঞেস করলে জেলার নাম থাকলেও দামটাই আগে।
- **পণ্যের বৈশিষ্ট্যের প্রশ্ন:** পাঞ্জাবির গলার কাজ (দুটো পাঞ্জাবিই
  এমব্রয়ডারি, দামসহ), শাড়ির বহর ৪৬ ইঞ্চি/১২ হাত, হুডিতে চেইন
  (বিবরণে নেই — সৎ উত্তর, জ্যাকেটে জিপার আছে), প্যান্টে বেল্ট
  (সঙ্গে আসে না, আলাদাও নেই), লেগিংস (সংগ্রহে নেই), গাউন
  পার্টিতে, কুর্তি অফিসে, লেহেঙ্গা/ব্রাইডাল ভাড়া (ভাড়া হয় না,
  শুধু বিক্রি — স্পষ্ট), পাইজামা বাইরে পরা, সোয়েটার ধুলে বড়
  হওয়া, জ্যাকেটে পানি/waterproof (লেখা নেই — সৎ), গরমে থ্রি
  পিসে আরাম, রঙিন+সাদা একসঙ্গে ধোয়া (আলাদা ধুতে হবে), শীতে
  শাড়ির সঙ্গে কী পরা যায় (শাল নেই — সৎ), বিয়েতে পাঞ্জাবির রং,
  থ্রি পিস সেলাই করা নাকি কাপড় (ready-made সেলাই করা)।
  নির্দিষ্ট পণ্যের দাম/stock প্রশ্নে বৈশিষ্ট্যের উত্তর ধরে না।
- **এক category-তে পরিমাণের মোট:** "চারটা গেঞ্জি নিলে কত পড়বে?"
  → মডেল ধরে ৳650×4=৳2,600 / ৳750×4=৳3,000, delivery ফ্রি।
  নির্দিষ্ট পণ্যেও ("দুইটা সেজ হুডি নিলে কত পড়বে?" → ৳2,900),
  Banglish-এও ("charta genji nile koto porbe?")। ছাড়/delivery
  ফ্রি/পাইকারির প্রশ্নে আগের উত্তরই থাকে।
- **বাকি আংশিক:** delivery man বাসা চিনতে না পারলে (ফোন করবে),
  চর/পাহাড়ি এলাকায় delivery (হয়, সময় বেশি লাগতে পারে — সৎ),
  বাসায় না থাকলে, অফিসের ঠিকানায় delivery, বিকাশে অর্ধেক এখন
  বাকি পরে (ব্যবস্থা নেই — সৎ), ভুল নম্বরে বিকাশ (helpline/
  সৎ সীমা), delivery-র সময় কার্ডে টাকা (ব্যবস্থা লেখা নেই —
  সৎ), coupon দুইটা একসঙ্গে (এক order-এ একটাই), point-এর
  মেয়াদ (লেখা নেই — সৎ), review লিখলে ছাড় (অফার নেই — সৎ),
  order-এর ছবি পাঠানো (ব্যবস্থা নেই — tracking/gallery)।
- QA: AI **496 প্রশ্নের 496 ঠিক, fallback 0, ভুল দাম 0** (বাংলা
  নামে দাম 38 + English নামে 38 — জানা সীমা "Three Piece Set —
  Teal price?"-এ range, ভুল দাম নয় + code/stock 38 + code-এর
  দাম 38 + নামে stock 38 + category range 13 + category count
  13 + verify15 list 61 + regression 175; দাম/stock product
  data থেকে হিসাব করে মেলানো)। Headless Chromium file://-এ
  home 320/360/390/768/1280/1920 screenshot, সব size-এ
  overflow 0, ভাঙা ছবি 0, console error 0, জমি rgb(248,251,248);
  10 view (shop/cart/checkout/track/account/wishlist/host/
  admin/delivery/cashier) overflow/broken 0; snapshot অপরিবর্তিত
  (product 38, category 13, coupon 3, home h2 16, link 68,
  button 141); আসল UI journey product→cart→checkout COD
  success (order 3→4); আসল chat box-এ English/বাংলা/fallback
  বাক্য লিখে পাঠিয়ে যাচাই (screenshots/round5fix17-*)।
  `node --check app.js/data.js` pass।
- সৎ সীমা আগের মতোই: social link/নম্বর/ঠিকানা/ছবি/দাম Demo;
  ঘামের দাগের গ্যারান্টি, ছবিসহ review, পোশাক ভাড়া, লেগিংস,
  হুডির চেইন, জ্যাকেট waterproof, অর্ধেক payment, point-এর
  মেয়াদ Demo-তে নেই — AI বানিয়ে বলে না। আসল payment gateway,
  WhatsApp/Messenger AI channel আর backend/database-এর জন্য
  client-এর merchant account, Meta API ও hosting লাগবে।

### Round 5 অষ্টাদশ ছোট fix (verify16-এর AI list: 2 fallback + আংশিক)

- শুধু `app.js`-এর AI যুক্তি বদলেছে; `style.css`, `index.html`,
  `data.js` hash আগের মতোই — color, size, feature একটুও কমেনি।
- **2 fallback ঠিক:** "শুভেচ্ছা বার্তা লেখা যাবে?" → gift wrap
  note-এ বার্তা, প্যাকেটে দাম নয়, আলাদা ছাপানো কার্ড Demo-তে
  নেই (সৎ), gift wrap ফ্রি। "Show me red sarees" → English-এ
  লাল শাড়ি 2টা দামসহ (Red Silk ৳2,950, Bridal Maroon Gold
  ৳6,850)। English plural (sarees/kurtis/hoodies ইত্যাদি) আর
  English রঙের নাম (red/black/pink ইত্যাদি) এখন বোঝে।
- **সম্পর্কের উপহার:** মায়ের ঈদ বাজেট ৩০০০ → শুধু মেয়েদের
  পোশাক বাজেটের মধ্যে, শাড়ি+থ্রি পিস মিলিয়ে (ছেলেদের গেঞ্জি/
  পাইজামা আর আসে না); বাবার জন্মদিনে পাঞ্জাবি → দুই পাঞ্জাবি
  দামসহ, gift wrap, size M–XXL, বুকের মাপ চায়। বোন/ভাই/স্ত্রী/
  স্বামী, বাংলা সংখ্যার বাজেট ("তিন হাজার"), English
  ("I want a gift for my mother", "under 3000 taka")-ও চলে।
- **উচ্চতা/ওজন দিয়ে size:** ৫ ফুট ৬ → L থেকে শুরু; ওজন ৯০
  কেজি হুডি → XL/XXL, সেজ হুডিতে XXL ৳1,450, চারকোল XL পর্যন্ত
  ৳1,350। শুধু উচ্চতা/ওজনে size নিশ্চিত নয় — বুকের মাপ চায়,
  সৎভাবে বলে। পণ্যের ওজনের প্রশ্নে আগের উত্তরই থাকে।
- **ভুল মোবাইল নম্বর:** order নম্বরসহ কল/WhatsApp, পাঠানোর আগে
  ঠিক করা, নতুন নম্বরে confirm কল। দোকানের নম্বর আর ভুল নম্বরে
  বিকাশের উত্তর আগের মতোই আলাদা।
- **Order confirm বোঝা:** screen-এ order নম্বর, টিমের confirm
  কল, Track page; Demo-তে আসল SMS নেই — সৎ। Confirm-এর সময়
  আর SMS-এর আগের উত্তর বদলায়নি।
- **থ্রি পিসে ওড়না:** স্পষ্ট হ্যাঁ — কামিজ + সালোয়ার + ওড়না,
  ready-made সেলাই করা, ওড়না সাধারণত ২.৫ গজ (সব পণ্যের মাপ
  data-তে নেই — সৎ)। ওড়নার গজ আর কুর্তির ওড়নার উত্তর আগের মতো।
- **Size-এর তালিকা:** "What sizes are available?" → ধরন অনুযায়ী
  মেয়েদের M/L/XL, ছেলেদের M/L/XL/XXL (XXL 8 পণ্যে), প্যান্ট
  কোমর 30/32/34/36, শাড়ি ১২ হাত; S/3XL নেই — সৎ। Category
  ধরে (হুডি/প্যান্ট/শাড়ি) জিজ্ঞেস করলেও ঠিক উত্তর।
- QA: AI **535 প্রশ্নের 535 ঠিক, fallback 0, ভুল দাম 0**
  (বাংলা নামে দাম 38 + English নামে 38 + code/stock 38 +
  code-এর দাম 38 + নামে stock 38 + বাংলা নামে আবার দাম 38 +
  category range 13 + category count 13 + verify16 list 51 +
  মায়ের তালিকায় ছেলেদের পণ্য নেই যাচাই 1 + regression 229;
  দাম/stock product data থেকে হিসাব করে মেলানো। আগের জানা সীমা
  "Three Piece Set — Teal price?" এখন টিল থ্রি পিস 2টার তালিকা
  সঠিক দামসহ দেয়)। Headless Chromium file://-এ home
  320/360/390/768/1280/1920 + product/chat/cashier/journey
  390 screenshot (screenshots/round5fix18-*), নিজে দেখা; সব
  size-এ overflow 0, ভাঙা ছবি 0 (89 ছবি), console error 0,
  button লেখা কাটা 0, জমি rgb(248,251,248), topbar
  rgb(237,245,239), header মোবাইল 92px/tablet 54px/desktop
  56px; CSS unique hex 31, keyframes 25 অপরিবর্তিত। 11 view
  (home/shop/cart/checkout/track/account/wishlist/host/admin/
  delivery/cashier) × 390/1280 overflow/broken 0; snapshot
  অপরিবর্তিত (product 38, category 13, banner 5, coupon 3,
  home h2 16+hero, link 68, button 141, POS 38/38, asset
  reference 53, missing 0)। আসল chat box-এ 4টা verify16 বাক্য
  লিখে পাঠিয়ে যাচাই; আসল UI journey product→cart→checkout
  COD success (হুডি ৳1,450 + delivery ৳70 = ৳1,520)।
  `node --check app.js/data.js` pass।
- সৎ সীমা আগের মতোই: social link/নম্বর/ঠিকানা/ছবি/দাম/review
  Demo; payment Demo (PIN/OTP/card চাওয়া হয় না); AI website-এর
  ভেতরের নিয়ম-ভিত্তিক Demo automation, আসল WhatsApp/Messenger
  AI নয়; ছাপানো শুভেচ্ছা কার্ড, আসল SMS, S/3XL Demo-তে নেই —
  AI বানিয়ে বলে না। আসল launch-এ client-এর আসল ছবি/দাম/
  যোগাযোগ, transparent logo/SVG, domain/hosting/backend,
  payment gateway merchant account আর Meta/WhatsApp API লাগবে।

### Round 5 ঊনবিংশ ছোট fix (verify17-এর AI list: 1 fallback + 5 আংশিক)

- শুধু `app.js`-এর AI logic বদলেছে; `style.css`/`index.html`/
  `data.js` hash অপরিবর্তিত — color/size/feature/design একদম
  আগের মতো, কিছু কমেনি।
- English fallback ঠিক: "Do you deliver outside Dhaka?" এখন
  English-এই উত্তর (সারা দেশে delivery, ২–৪ দিন, charge ৳120,
  ২টা+ ফ্রি, COD); ship/charge/কয়দিন/Banglish রূপও ঠিক।
  জেলা ধরে, ঢাকার ভিতরে, বিদেশে-না আগের মতোই।
- "রাত ১১টায় order করা যাবে?" — সময় ধরে উত্তর: website
  ২৪ ঘণ্টা খোলা, রাত ১০টার পরের order পরদিন সকালে confirm,
  রাত ৯টার order সেদিন রাতেই confirm। Banglish
  "rat 11 tay order kora jabe?" আর "order at 11 pm"-ও ঠিক;
  রাতে দোকান খোলা/কল-এর প্রশ্ন আগের উত্তরে।
- "একটা নিলে charge কত?" — একটা পণ্যে delivery ফ্রি নয়,
  ঢাকায় ৳70 / বাইরে ৳120, ২টা+ সম্পূর্ণ ফ্রি; নির্দিষ্ট পণ্য
  ধরলে সব মিলিয়ে হিসাবও (সেজ হুডি ঢাকায় ৳1,520)। COD
  বাড়তি charge-এর উত্তর আগের মতোই।
- "বউয়ের জন্য শাড়ি সাজেশন" আর বিয়ের collection-এ যায় না —
  বউ মানে স্ত্রী; স্ত্রীর জন্য শাড়ির সাজেশন আসে, সাধারণ
  সাজেশনে ব্রাইডাল গাউন থাকে না। "বউয়ের বিয়ের শাড়ি",
  "কনের শাড়ি", "বিয়ের পোশাক" আগের মতো ব্রাইডালেই যায়।
- "শাড়ি আর পাঞ্জাবি একসঙ্গে মোট কত?" — দুটো category-ই
  যোগ হয়: সবচেয়ে কমে ৳2,450 + ৳1,850 = মোট ৳4,300,
  delivery ফ্রি। "ও"/"and" রূপও ঠিক; কয়টা আছে প্রশ্নে
  stock-এর হিসাবই আসে।
- "মায়ের বয়স ৬০, আরামদায়ক পোশাক সাজেশন" — বয়স ধরে
  নরম ঢিলা কটনের তালিকা (থ্রি পিস/হালকা কুর্তি, ব্রাইডাল
  গাউন নয়), বয়স্কদের আলাদা category নেই সৎভাবে বলা,
  এক size বড় নেওয়ার পরামর্শ। বাবা/দাদী/নানী, বয়স কথায়
  (ষাট), English "60 year old mother"-ও ঠিক; মায়ের ঈদের
  উপহার বাজেট আর বাবার জন্মদিন আগের মতোই।
- বাড়তি: নির্দিষ্ট পণ্যের নাম ধরে stock/রং/size জিজ্ঞেস
  করলে নামে কটন/হলুদ/ঈদ/গরম থাকলেও ঠিক পণ্যের উত্তর
  (আগে কাপড়/রঙের সাধারণ উত্তরে চলে যেত); "review দেওয়া
  যাবে?"-এর উত্তর যোগ।
- QA: AI **570 প্রশ্নের 570 ঠিক, fallback 0, ভুল দাম 0**
  (product data থেকে generated: বাংলা নামে দাম 38 + English
  নামে দাম 38 + code stock 38 + code দাম 38 + নামে কয়টা
  38 + কত টাকা 38 + size 38 + রং 38 + English stock 38 +
  code রং 38 + category range/count/cheapest 39 + Fix 19
  targeted 52 + regression 99; দাম/stock data থেকে হিসাব
  করে মেলানো)। Headless Chromium file://-এ home
  320/360/390/768/1280/1920 + product/chat/cashier 390
  screenshot (screenshots/round5fix19-*), নিজে দেখা; সব
  size-এ overflow 0, ভাঙা ছবি 0, console error 0, জমি
  rgb(248,251,248), topbar rgb(237,245,239), header মোবাইল
  92px/tablet 54px/desktop 56px; CSS unique hex 31,
  keyframes 25, reduced-motion 5 অপরিবর্তিত। 10 view
  (shop/cart/checkout/track/account/wishlist/host/admin/
  delivery/cashier) × 390/1280 overflow/broken 0; snapshot
  অপরিবর্তিত (product 38, category 13, banner 5, coupon 3
  WELCOME10/EID15/NEJJO5, home h2 16+hero, link 68, button
  141, asset reference 53, missing 0)। আসল chat box-এ
  verify17-এর 6টা প্রশ্নই লিখে পাঠিয়ে ঠিক উত্তর যাচাই;
  UI journey product→cart→checkout পৌঁছানো যাচাই।
  `node --check app.js/data.js` pass।
- সৎ সীমা আগের মতোই: social link/নম্বর/ঠিকানা/ছবি/দাম/review
  Demo; payment Demo (PIN/OTP/card চাওয়া হয় না); AI website-এর
  ভেতরের নিয়ম-ভিত্তিক Demo automation, আসল WhatsApp/Messenger
  AI নয়; বয়স্কদের আলাদা category, ছাপানো শুভেচ্ছা কার্ড, আসল
  SMS, S/3XL Demo-তে নেই — AI বানিয়ে বলে না। আসল launch-এ
  client-এর আসল ছবি/দাম/যোগাযোগ, transparent logo/SVG,
  domain/hosting/backend, payment gateway merchant account আর
  Meta/WhatsApp API লাগবে।

## Round 5 বিংশ ছোট fix (verify18-এর AI list)

শুধু `app.js`-এর AI যুক্তি বদলেছে। `style.css`, `index.html`,
`data.js`-এর hash আগের মতোই — color, size, feature একটুও
কমেনি/বদলায়নি। ZIP rebuild parent-এর final-এর সময় হবে।

- **6 fallback বন্ধ:** বন্ধুকে রেফার (referral ব্যবস্থা Demo-তে
  নেই, WELCOME10 ভাগ করে নেওয়ার কথা), wishlist-এর পণ্য শেষ
  হলে জানানো (auto জানানো নেই, "Stock এলে জানান" ঘর), বৃষ্টির
  দিনে পরার পোশাক (rainwear/waterproof collection নেই, হালকা
  কটন সাজেশন), দোকান কবে থেকে চালু (তারিখ Demo তথ্যে নেই),
  নতুন পণ্য কবে আসবে (তারিখ নিশ্চিত নয়, এখনকার 17টা নতুন),
  সেল কবে শুরু (Flash Sale এখনই চলছে, পরের তারিখ জানা নেই)।
  Banglish/English রূপও চলে।
- **বৈশিষ্ট্যের প্রশ্ন:** পাঞ্জাবির বোতাম, প্যান্ট/জ্যাকেটের
  পকেট, গেঞ্জির গলা (গোল গলা লেখা আছে), কুর্তির হাতা,
  সোয়েটারের উপাদান (নিট উল-মিক্স), পাইজামার ফিতা
  (elastic+ড্রস্ট্রিং), গাউনের চেইন, থ্রি পিসের সালোয়ার
  ইলাস্টিক, হুডির টুপি খোলা — data-তে যা আছে তাই, না
  থাকলে সৎ "বিবরণে লেখা নেই"।
- **আংশিক পূর্ণ:** দুই আলাদা ঠিকানা (দুই order), কার্টে রেখে
  পরে কেনা (দাম/stock lock হয় না), পয়েন্টে পুরো দাম (সর্বোচ্চ
  200/order), শনিবার order রবিবার পাওয়া (৭ দিনই delivery,
  নিশ্চয়তা নেই), বিকেলে order আজকেই পাঠানো (নিশ্চয়তা নেই),
  password বদলানো (Demo-তে password-ই নেই), একই পণ্য দুই
  size-এ order, মায়ের/বাবার জন্য বাজেটে তালিকা (লিঙ্গ ধরে),
  "dam ki komano jabe?" দরদাম, English gift under budget,
  category ধরে রং (What colors for kurtis?), delivery address
  বদল (English ক্রমসহ), দামের উপরে পণ্য, দাম অনুযায়ী সাজানো,
  জন্মদিনের উপহার সাজেশন (মেয়ে+ছেলে মিলিয়ে)।
- **একটা নির্দিষ্ট পণ্যের মোট:** "একটা সেজ হুডি নিলে ঢাকায়
  মোট কত পড়বে?" → দাম ৳1,450 + charge ৳70 = মোট ৳1,520।
- বাড়তি ধরা পড়া ঠিক: "wishlist আছে?" (উইশলিস্ট বানানেও
  উত্তর), শুক্রবারে delivery-র উত্তরে শুক্রবারের উল্লেখ।
- QA: AI **630 প্রশ্নের 630 ঠিক, fallback 0, ভুল দাম 0**
  (product data থেকে generated 304: বাংলা/English নামে দাম,
  code stock/দাম, নামে stock, কত টাকা, English stock, code
  কয় পিস — প্রতিটা 38; category range/count/English range
  39; Fix 20 targeted 54 + মায়ের তালিকায় ছেলেদের পণ্য নেই
  যাচাই 1; আগের round-এর regression 232; দাম/stock data
  থেকে হিসাব করে মেলানো)। Headless Chromium file://-এ home
  320/360/390/768/1280/1920 + product/chat/cashier 390
  screenshot (screenshots/round5fix20-*), নিজে দেখা; সব
  size-এ overflow 0, ভাঙা ছবি 0 (88 ছবি), console error 0,
  জমি rgb(248,251,248)। 10 view (shop/cart/checkout/track/
  account/wishlist/host/admin/delivery/cashier) overflow/
  broken 0; snapshot অপরিবর্তিত (product 38, category 13,
  banner 5, coupon 3, home h2 16+hero, link 68, button 141,
  POS 38/38)। আসল chat box-এ রেফারের প্রশ্ন লিখে পাঠিয়ে
  ঠিক উত্তর যাচাই; UI journey product→cart (মোট ৳1,520)
  →checkout যাচাই। `node --check app.js/data.js` pass।
- সৎ সীমা আগের মতোই: social link/নম্বর/ঠিকানা/ছবি/দাম/review
  Demo; payment Demo (PIN/OTP/card চাওয়া হয় না); AI website-এর
  ভেতরের নিয়ম-ভিত্তিক Demo automation, আসল WhatsApp/Messenger
  AI নয়; referral, rainwear, দোকান প্রতিষ্ঠার তারিখ, পরের
  সেল/নতুন পণ্যের তারিখ Demo-তে নেই — AI বানিয়ে বলে না।
  আসল launch-এ client-এর আসল তথ্য, transparent logo/SVG,
  domain/hosting/backend, gateway merchant account আর
  Meta/WhatsApp API লাগবে।

### Round 5 একবিংশ ছোট fix (verify19-এর 2 variant + দিক-ভুল + আংশিক)

শুধু `app.js`-এর AI যুক্তি বদলেছে; `style.css`/`index.html`/
`data.js`-এর hash আগের মতোই — color, size, feature একটাও
কমেনি/বদলায়নি।

- **2 variant:** "প্যান্টের পকেট কয়টা আছে?" → stock হিসাব নয়,
  পকেটের সৎ উত্তর (বিবরণে লেখা নেই); "সোয়েটার কী দিয়ে
  তৈরি?"/"সোয়েটার গরম হবে?" → নরম নিট উল-মিক্স, গরম,
  তাপমাত্রার rating নেই বলে সৎ উত্তর।
- **দিক-ভুল:** "ঈদের জন্য বাবার পাঞ্জাবি আর মায়ের শাড়ি
  একসঙ্গে নিলে মোট কত?" → যোগফল ৳4,300, delivery ফ্রি
  (উপহার সাজেশন নয়)।
- **আংশিক পূর্ণ:** বিয়ের পোশাক বাজেটে (গাউন/শাড়ি আগে,
  ব্রাইডাল ৳6,450 থেকে সৎভাবে), delivery man-কে বিকাশে
  (checkout-এ payment, ব্যক্তিগত নম্বরে নয়, PIN/OTP সতর্কতা),
  জেলায় কালকে (নিশ্চয়তা নেই, ২–৪ দিন), Instagram order
  (Demo-তে নেই সৎ উত্তর), কাপড় ধুলে ছোট (shrink গ্যারান্টি
  নেই, ঠান্ডা পানিতে ধোয়ার নিয়ম), পাঞ্জাবির সঙ্গে পাইজামা
  (আলাদা কিনতে হয়, মোট ৳2,400), অন্যের ঠিকানায় পাঠানো,
  point-এ কত ছাড় (1 point = ১ টাকা, সর্বোচ্চ 200),
  review লিখলে পুরস্কার (Demo-তে নেই সৎ উত্তর), আগের order
  আবার (Track page/order নম্বর), exchange charge/সময়
  (সামনে ফেরত ফ্রি, পরের charge নির্দিষ্ট নেই সৎ উত্তর),
  হলুদ থ্রি পিস (স্পষ্ট "নেই" + রঙের তালিকা + বিকল্প),
  stock শেষ হয়ে যাওয়া (নিশ্চয়তা নেই), এইটার অন্য size
  (ধরন অনুযায়ী size, শাড়ি ১২ হাত আলাদা করে)।
- QA: AI **710 প্রশ্নের 710 ঠিক, fallback 0, ভুল দাম 0**
  (আগের 630 + Fix 21 targeted/variant/regression guard 80;
  দাম/stock product data থেকে হিসাব করে মেলানো)। Headless
  Chromium file://-এ home 320/360/390/768/1280/1920 +
  product/chat/cashier 390 screenshot
  (screenshots/round5fix21-*), নিজে দেখা; সব size-এ
  overflow 0, ভাঙা ছবি 0 (88 ছবি), console error 0, জমি
  rgb(248,251,248)। 10 view overflow/broken 0; snapshot
  অপরিবর্তিত (product 38, category 13, banner 5, coupon 3,
  home h2 16+hero, link 68, button 141, POS 38/38)। আসল
  chat box-এ বাবার পাঞ্জাবি + মায়ের শাড়ির মোটের প্রশ্ন
  লিখে পাঠিয়ে ৳4,300 যাচাই; UI journey product→cart
  (মোট ৳1,520)→checkout যাচাই। `node --check
  app.js/data.js` pass।
- সৎ সীমা আগের মতোই: social link/নম্বর/ঠিকানা/ছবি/দাম/
  review Demo; payment Demo (PIN/OTP/card চাওয়া হয় না);
  AI website-এর ভেতরের নিয়ম-ভিত্তিক Demo automation, আসল
  WhatsApp/Messenger AI নয়; Instagram order, review
  পুরস্কার, shrink গ্যারান্টি, exchange-এর নির্দিষ্ট courier
  charge, কালকে delivery-র নিশ্চয়তা Demo-তে নেই — AI
  বানিয়ে বলে না। আসল launch-এ client-এর আসল তথ্য,
  transparent logo/SVG, domain/hosting/backend, gateway
  merchant account আর Meta/WhatsApp API লাগবে।

### Round 5 দ্বাবিংশ ছোট fix (verify20-এর 2 আংশিক)

শুধু `app.js`-এর AI যুক্তি বদলেছে; `style.css`/`index.html`/
`data.js`-এর hash আগের মতোই (`5e2fed…`/`808950…`/`5dbb60…`) —
color, size, feature একটাও কমেনি/বদলায়নি।

- **দরদাম:** "দরদাম করা যাবে?" (Banglish "dordam kora jabe?",
  English "Can I bargain?") এখন সাধারণ তালিকা নয় — সোজা উত্তর:
  দরদাম করা যায় না, দাম সবার জন্য একই ও ছাড় দিয়েই দেওয়া;
  বদলে WELCOME10-এ ১০% / EID15-এ ১৫% ছাড়, ২টা+ পণ্যে
  delivery ফ্রি। নির্দিষ্ট পণ্য বললে couponসহ হিসাবও আসে
  (সেজ হুডি ৳1,450 → ৳1,305)।
- **কাপড়ের মান:** "কাপড়ের মান কেমন?" (Banglish "kaporer man
  kemon?", English "How is the fabric quality?") এখন generic
  কাপড়ের তালিকা নয় — সৎ উত্তর: প্রতিটা পণ্যের কাপড় product
  page-এ লেখা, website-এর rating/review এখন Demo তথ্য (আসল
  ক্রেতার মতামত নয়), আসল যাচাই delivery-র সামনে হাতে দেখে,
  না মিললে তখনই ফেরত/৭ দিনে exchange। নির্দিষ্ট পণ্যে তার
  কাপড়, Demo rating আর দামসহ উত্তর; category বললে সেই
  category-র উপরের rating-এর পণ্য কাপড়সহ। "মানুষ"/"delivery
  man" শব্দে ভুল করে এই handler ধরে না, জামদানির মানের
  নির্দিষ্ট উত্তর আগের মতোই থাকে।
- পথে ধরা আরো ৩টা ছোট ঠিক: English-এ cotton নামের পণ্যের
  দাম জিজ্ঞেস করলে ("How much is the Pink Cotton Kurti Set?")
  fabric তালিকা নয়, নির্দিষ্ট দাম; "size না মিললে কী হবে?"-তে
  exchange-এর উত্তর; "কী কী পণ্য আছে?"/"কয়টা category আছে?"-তে
  catalog-এর হিসাব (38 পণ্য, 13 category, category ধরে সংখ্যা)।
- QA: AI **731 প্রশ্নের 731 ঠিক, fallback 0, ভুল দাম 0**
  (product data থেকে generated 380 + category 52 + Fix 22
  targeted/guard 41 + আগের round-এর সাধারণ regression 258;
  দাম/stock data থেকে হিসাব করে মেলানো)। Headless Chromium
  file://-এ home 320/360/390/768/1280/1920 + product/chat/
  cashier 390 screenshot (screenshots/round5fix22-*), নিজে
  দেখা; সব size-এ overflow 0, ভাঙা ছবি 0, console error 0,
  জমি rgb(248,251,248)। 11 view overflow/broken 0; snapshot
  অপরিবর্তিত (product 38, category 13, coupon 3, home h2
  16+hero, link 68, button 141)। আসল chat box-এ "দরদাম করা
  যাবে?" আর "কাপড়ের মান কেমন?" লিখে পাঠিয়ে ঠিক উত্তর
  যাচাই; UI journey product→cart→checkout যাচাই।
  `node --check app.js/data.js` pass।
- সৎ সীমা আগের মতোই: social link/নম্বর/ঠিকানা/ছবি/দাম/
  review Demo; payment Demo (PIN/OTP/card চাওয়া হয় না); AI
  website-এর ভেতরের নিয়ম-ভিত্তিক Demo automation, আসল
  WhatsApp/Messenger AI নয়; rating/review Demo তথ্য, মানের
  গ্যারান্টি AI বানিয়ে বলে না। আসল launch-এ client-এর আসল
  তথ্য, transparent logo/SVG, domain/hosting/backend, payment
  gateway merchant account আর Meta/WhatsApp API লাগবে।

## Round 5 ত্রয়োবিংশ ছোট fix (verify21-এর 4 fallback + আংশিক)

শুধু `app.js`-এর AI যুক্তি বদলেছে। `style.css`/`index.html`/
`data.js`-এর hash হুবহু আগের (`5e2fed…`/`808950…`/`5dbb60…`) —
feature, color, size একটাও কমেনি/বদলায়নি। ZIP rebuild করা
হয়নি — final delivery-র সময় parent-এর কাজ।

- **4 fallback বন্ধ:** "রিটার্ন পলিসি কী?" → পুরো return/exchange
  নিয়ম (delivery-তে ফেরত, ৭ দিনে exchange/refund, অব্যবহৃত/
  প্যাকেটসহ শর্ত); "মেম্বারশিপ আছে?" → টাকা দিয়ে membership/
  member card নেই বলে সৎ উত্তর, ফ্রি account + loyalty point
  (100 টাকায় 1 point, 1 point = ১ টাকা, সর্বোচ্চ 200/order,
  এখনকার pointসহ); "বাংলায় কথা বলো" → বাংলাতেই উত্তর + BN
  button-এর কথা; "English please" → English-এই উত্তর + EN
  button-এর কথা। Banglish/English রূপও চলে (return policy ki,
  membership card ache, banglay kotha bolo, Speak in English)।
- **আংশিক পূর্ণ:** মেয়েদের/ছেলেদের নতুন পণ্য লিঙ্গ ধরে আলাদা
  (মেয়েদের নতুন 10টা, ছেলেদের 7টা — অন্য লিঙ্গের পণ্য মেশে না);
  "ঈদে অফার আছে?" → collection তালিকা নয়, EID15 ১৫% /
  WELCOME10 ১০% / ২টা+ ফ্রি delivery-র হিসাব; "থ্রি পিসের দাম
  কমবে?" → ভবিষ্যতের নিশ্চয়তা নয় বলে সৎ উত্তর + এখনই
  coupon-এ কম দামের হিসাব; "দাম বেশি মনে হচ্ছে" → coupon +
  কম দামের বিকল্প তালিকা (নির্দিষ্ট পণ্যে তার coupon দামসহ);
  "ফাইনাল দাম বলুন" → নির্দিষ্ট পণ্য/category ধরে ফাইনাল দাম
  couponসহ; "তুমি কি মানুষ?" → সরাসরি "না, আমি মানুষ নই,
  AI সহকারী" + মানুষের নম্বর; "ওয়েবসাইট থেকে অর্ডার নিরাপদ?"
  → COD-তে আগে টাকা নয়, PIN/OTP/বুকিং মানি চাওয়া হয় না,
  Demo payment-এ আসল টাকা কাটে না।
- Guard: "মানুষের সঙ্গে কথা বলব", "সবচেয়ে বেশি/কম দামি কোনটা",
  "ঈদের নতুন কালেকশন", "রিটার্ন করা যাবে", "টাকা ফেরত কবে
  পাবো", "শেষ দাম", "দরদাম", "কাপড়ের মান" — পুরনো উত্তরই
  থাকে, নতুন handler ধরে না।
- QA: AI **773 প্রশ্নের 773 ঠিক, fallback 0, ভুল দাম 0**
  (product data থেকে generated 532 + category 78 + Fix 23
  targeted 42 + guard 12 + আগের round-এর সাধারণ regression
  109; দাম/stock/range data থেকে হিসাব করে মেলানো)। Headless
  Chromium file://-এ home 320/360/390/768/1280/1920 +
  product/chat/cashier/checkout 390 screenshot
  (screenshots/round5fix23-*), নিজে দেখা; সব size-এ overflow 0,
  ভাঙা ছবি 0, console error 0, জমি rgb(248,251,248), header
  92/54/56px, CSS 31 unique hex, 25 keyframes অপরিবর্তিত।
  11 view + product overflow/broken 0; snapshot অপরিবর্তিত
  (product 38, category 13, coupon 3, home h2 16+hero, link 68,
  button 141, POS 38/38)। আসল chat box-এ 4 fallback-ই লিখে
  পাঠিয়ে ঠিক উত্তর যাচাই; UI journey product→cart→checkout
  (COD) যাচাই। `node --check app.js/data.js` pass।
- সৎ সীমা আগের মতোই: social link/নম্বর/ঠিকানা/ছবি/দাম/review
  Demo; payment Demo (PIN/OTP/card চাওয়া হয় না); AI website-এর
  ভেতরের নিয়ম-ভিত্তিক Demo automation, আসল WhatsApp/Messenger
  AI নয়; paid membership/member card Demo-তে নেই — AI বানিয়ে
  বলে না। আসল launch-এ client-এর আসল তথ্য, transparent
  logo/SVG, domain/hosting/backend, payment gateway merchant
  account আর Meta/WhatsApp API লাগবে। Final Sajid-কে
  2026-12-30 09:17 (+06)-এর আগে নয়।

## Round 5 শেষ ছোট fix / Fix 24 (verify22-এর 3 fallback + আংশিক)

শুধু `app.js`-এর AI যুক্তি বদলেছে। `style.css`/`index.html`/
`data.js`-এর hash হুবহু আগের (`5e2fed…`/`808950…`/`5dbb60…`) —
feature, color, size একটাও কমেনি/বদলায়নি। ZIP rebuild final
delivery-র সময় parent-এর কাজ। Final Sajid-কে 2026-12-30
09:17 (+06)-এর আগে নয়।

- 3 fallback বন্ধ: "ড্রাই ক্লিন করতে হবে?" → বাধ্যতামূলক লেখা
  নেই বলে সৎ উত্তর, কটনে বাসায় ধোয়া চলবে, সিল্ক/ব্রাইডাল/জরি
  কাজে dry clean ভালো, নিজেদের service নেই; নির্দিষ্ট পণ্যে
  তার কাপড় ধরে উত্তর। "নতুন পণ্য কয়টা?" → মোট 17টা
  (মেয়েদের 10টা, ছেলেদের 7টা) তালিকাসহ; gender/category
  ধরে ("মেয়েদের নতুন কয়টা?", "নতুন হুডি কয়টা?" → 1টা)।
  "ভালো আছেন?" → শুভেচ্ছার উত্তর। Banglish/English রূপও চলে।
- আংশিক পূর্ণ: "ডেলিভারি ম্যান টাকা বেশি চাইছে" → বাড়তি টাকা
  দেবেন না, charge নির্দিষ্ট ৳70/৳120 (২টা+ ফ্রি), অভিযোগের
  কল নম্বর। "অফিসে ডেলিভারি দেওয়া যাবে?" → হ্যাঁ, ঠিকানা/
  charge/সময়/slotসহ। "আয়রন করা যাবে?" → বাসায় আয়রনের
  নিয়ম কাপড় ধরে (কটন মাঝারি তাপ, সিল্ক/জরি কম তাপে
  উল্টো, নিট/ফ্লিস কম তাপে হালকা); "আয়রন করে পাঠাবেন?"
  আগের উত্তরেই থাকে। "স্ত্রীর জন্য থ্রি পিস দেখান" /
  "স্বামীর জন্য হুডি আছে?" → category হিসাব নয়, পণ্যের
  তালিকা দাম/rangeসহ (রং বললে রং ধরে, না থাকলে সৎ "নেই")।
  "বোনের জন্য কী ভালো হবে?" → লিঙ্গ ধরে জনপ্রিয় তালিকা।
- আগের-দামের 2 ভঙ্গি ঠিক: "সাদা কুর্তি মেরুন ওড়না সেট
  আগের দাম কত ছিল?" → ৳4,900 → এখন ৳3,150; "ঈদ কালেকশন
  থ্রি পিস — টিল আগের দাম কত ছিল?" → ৳4,150 → এখন ৳2,750।
  সব পণ্যেই বাংলা/English নামে আগের দাম + এখনকার দাম।
- QA: AI **806 প্রশ্নের 806 ঠিক, fallback 0, ভুল দাম 0**
  (product data থেকে generated 532 = প্রতিটা পণ্যের বাংলা/
  English নামে দাম, code-এ stock/দাম, নামে stock, কত টাকা,
  English how much, রং, size, কয় পিস, আগের দাম বাংলা/
  English, ড্রাই ক্লিন, আয়রন — প্রতিটা 38; category 52 =
  range/count/English range/নতুন সংখ্যা — প্রতিটা 13; Fix 24
  targeted + guard 53; আগের round-এর সাধারণ regression 169;
  দাম/stock/range data থেকে হিসাব করে মেলানো)। Headless
  Chromium (CDP, fresh profile) file://-এ home 320/390/1280 +
  chat/cashier 390 screenshot (screenshots/round5fix24-*),
  নিজে দেখা; 11 view overflow 0, ভাঙা ছবি 0, console error
  0, জমি rgb(248,251,248) = #F8FBF8 অপরিবর্তিত। Snapshot
  অপরিবর্তিত: product 38, category 13, banner 5, coupon 3
  (WELCOME10/EID15/NEJJO5), home h2 16+hero, link 68,
  button 141। আসল chat box-এ "নতুন পণ্য কয়টা?" লিখে
  পাঠিয়ে ঠিক উত্তর যাচাই। `node --check app.js/data.js`
  pass।
- সৎ সীমা আগের মতোই: social link/নম্বর/ঠিকানা/ছবি/দাম/
  review Demo; payment Demo (PIN/OTP/card চাওয়া হয় না); AI
  website-এর ভেতরের নিয়ম-ভিত্তিক Demo automation, আসল
  WhatsApp/Messenger AI নয়; dry clean service, আয়রনের
  তাপের নির্দেশ Demo-তে নেই — AI বানিয়ে বলে না। আসল
  launch-এ client-এর আসল তথ্য, transparent logo/SVG,
  domain/hosting/backend, payment gateway merchant account
  আর Meta/WhatsApp API লাগবে।
