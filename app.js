/* ============================================================
   app.js — Nejjo Fashion (Demo) এর সব কাজ
   সহজ করে ভাগ করা: data → state → view → cart/checkout →
   tracking → AI chat → admin। কোনো বাইরের library নেই।
   ============================================================ */
"use strict";

/* ---------- ছোট helper ---------- */
const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = n => "৳" + Number(n).toLocaleString("en-IN");
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const saveDataOn = () => { const c = navigator.connection;
  return !!(c && (c.saveData || /^(slow-)?2g$/.test(c.effectiveType || ""))); };
document.documentElement.classList.add("js");
const store = {
  get(k, d){ try{ const v = localStorage.getItem("fs_" + k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem("fs_" + k, JSON.stringify(v)); }catch(e){} }
};
// বাংলা বানানের দুই ধরন এক করা (শাড়ি / শাড়ি — দুটোই মিলবে)
const norm = s => String(s || "").toLowerCase()
  .replace(/শাড়ি|শাড়ি/g, "শারি").replace(/ড়/g, "র").replace(/ঢ়/g, "র").trim();
// বাংলা সংখ্যা → English সংখ্যা (phone/দাম লেখায় কাজে লাগে)
const bnNum = str => String(str ?? "").replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d));
// +880 / 880 / বাংলা সংখ্যায় লেখা মোবাইল নম্বরকে 01XXXXXXXXX রূপে আনা
function normalizePhone(v){
  let x = bnNum(v).replace(/[\s\-()]/g, "");
  if (x.startsWith("+880")) x = "0" + x.slice(4);
  else if (/^8801[3-9]\d{8}$/.test(x)) x = "0" + x.slice(3);
  return x;
}
const validPhone = v => /^01[3-9]\d{8}$/.test(normalizePhone(v));
const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim());
// product code মিল: NF-1025 / nf1025 / 1025 — সবই মিলবে
const codeKey = v => bnNum(v).toLowerCase().replace(/[^a-z0-9]/g, "");
function productMatchesQuery(p, q){
  const nq = norm(q); if (!nq) return true;
  const catNames = CATEGORIES.filter(c => (p.cats || [p.cat]).includes(c.id))
    .map(c => c.bn + " " + c.en).join(" ");
  const hay = norm(p.bn + " " + p.en + " " + (p.kw || "") + " " + (p.code || "") + " " + catNames);
  if (hay.includes(nq)) return true;
  const ck = codeKey(q), pk = codeKey(p.code || "");
  return !!ck && (pk === ck || pk.endsWith(ck) || ck === pk.replace(/^nf/, ""));
}
const discountPct = p => (p.old && p.old > p.price) ? Math.round((1 - p.price / p.old) * 100) : 0;
const closeLabel = () => S.lang === "bn" ? "বন্ধ করুন" : "Close";
// ছবির আসল মাপ (width/height attribute) — load-এর সময় layout লাফাবে না (CLS)
function imgWH(src){
  const x = String(src || "");
  const exact = { "assets/logo-full.png":[2128,2128], "assets/logo-white.png":[2128,2128],
    "assets/logo-small.png":[192,192], "assets/logo-white-small.png":[192,192],
    "assets/banner-1.jpg":[1200,1800], "assets/banner-2.jpg":[1200,800],
    "assets/banner-3.jpg":[1200,800], "assets/banner-4.jpg":[1200,799],
    "assets/cat-jamdani.jpg":[1200,800], "assets/cat-silk.jpg":[1200,800],
    "assets/cat-bridal.jpg":[1200,1800], "assets/cat-kurti.jpg":[1120,2240],
    "assets/cat-three.jpg":[1120,2240], "assets/logo.jpg":[1200,1538] };
  let wh = exact[x];
  if (!wh && /crops\/p\d+-detail\.jpg$/.test(x)) wh = [560,560];
  else if (!wh && /crops\//.test(x)) wh = [560,700];
  else if (!wh && /detail-\d+\.jpg$/.test(x)) wh = [1200,800];
  else if (!wh && /product-(06|07|17|19)\.jpg$/.test(x)) wh = [1200,1800];
  else if (!wh && /product-(11|12|13)\.jpg$/.test(x)) wh = [1200,800];
  else if (!wh && /product-(14|15|16|18|20)\.jpg$/.test(x)) wh = [1200,1600];
  else if (!wh && /product-\d+\.jpg$/.test(x)) wh = [1120,2240];
  else if (!wh && /men-(hoodie|panjabi|pant|tshirt-[12])/.test(x)) wh = [794,794];
  else if (!wh && /(men-|women-)/.test(x)) wh = [760,760];
  if (!wh) wh = [560,700];
  return ` width="${wh[0]}" height="${wh[1]}"`;
}
// size-এর ভাষা (শাড়ির ১২ হাত EN mode-এ 12 haat)
const sizeLabel = v => S.lang === "bn" ? v
  : String(v).replace("১২", "12").replace("হাত", "haat");
// Demo order-এর নাম/ঠিকানা EN mode-এ English-এ
const demoName = o => (S.lang === "en" && o && o.demo)
  ? String(o.name).replace("Demo ক্রেতা ১", "Demo Customer 1")
      .replace("Demo ক্রেতা ২", "Demo Customer 2").replace("Demo ক্রেতা ৩", "Demo Customer 3")
      .replace("দোকানের ক্রেতা (POS Demo)", "Shop customer (POS Demo)") : (o ? o.name : "");
const demoAddr = o => (S.lang === "en" && o && o.demo)
  ? String(o.address).replace("Demo ঠিকানা, ঢাকা", "Demo address, Dhaka")
      .replace("Demo ঠিকানা, চট্টগ্রাম", "Demo address, Chattogram")
      .replace("Demo ঠিকানা, খুলনা", "Demo address, Khulna")
      .replace("দোকান থেকে কেনা (POS)", "Bought in store (POS)") : (o ? o.address : "");
const DISTRICT_EN = { "ঢাকা":"Dhaka","গাজীপুর":"Gazipur","নারায়ণগঞ্জ":"Narayanganj","টাঙ্গাইল":"Tangail",
  "কিশোরগঞ্জ":"Kishoreganj","মানিকগঞ্জ":"Manikganj","মুন্সীগঞ্জ":"Munshiganj","নরসিংদী":"Narsingdi",
  "ফরিদপুর":"Faridpur","গোপালগঞ্জ":"Gopalganj","মাদারীপুর":"Madaripur","রাজবাড়ী":"Rajbari","শরীয়তপুর":"Shariatpur",
  "চট্টগ্রাম":"Chattogram","কক্সবাজার":"Cox's Bazar","কুমিল্লা":"Cumilla","ব্রাহ্মণবাড়িয়া":"Brahmanbaria",
  "চাঁদপুর":"Chandpur","নোয়াখালী":"Noakhali","ফেনী":"Feni","লক্ষ্মীপুর":"Lakshmipur","রাঙ্গামাটি":"Rangamati",
  "খাগড়াছড়ি":"Khagrachhari","বান্দরবান":"Bandarban","খুলনা":"Khulna","যশোর":"Jashore","সাতক্ষীরা":"Satkhira",
  "বাগেরহাট":"Bagerhat","নড়াইল":"Narail","মাগুরা":"Magura","ঝিনাইদহ":"Jhenaidah","কুষ্টিয়া":"Kushtia",
  "চুয়াডাঙ্গা":"Chuadanga","মেহেরপুর":"Meherpur","রাজশাহী":"Rajshahi","বগুড়া":"Bogura","পাবনা":"Pabna",
  "সিরাজগঞ্জ":"Sirajganj","নাটোর":"Natore","জয়পুরহাট":"Joypurhat","নওগাঁ":"Naogaon","চাঁপাইনবাবগঞ্জ":"Chapai Nawabganj",
  "বরিশাল":"Barishal","পটুয়ালখালী":"Patuakhali","পটুয়াখালী":"Patuakhali","পিরোজপুর":"Pirojpur","ঝালকাঠি":"Jhalokathi","বরগুনা":"Barguna","ভোলা":"Bhola",
  "সিলেট":"Sylhet","মৌলভীবাজার":"Moulvibazar","হবিগঞ্জ":"Habiganj","সুনামগঞ্জ":"Sunamganj",
  "রংপুর":"Rangpur","দিনাজপুর":"Dinajpur","গাইবান্ধা":"Gaibandha","কুড়িগ্রাম":"Kurigram",
  "লালমনিরহাট":"Lalmonirhat","নীলফামারী":"Nilphamari","পঞ্চগড়":"Panchagarh","ঠাকুরগাঁও":"Thakurgaon",
  "ময়মনসিংহ":"Mymensingh","জামালপুর":"Jamalpur","নেত্রকোণা":"Netrokona","শেরপুর":"Sherpur","অন্যান্য":"Other" };
const districtLabel = d => S.lang === "bn" ? d : (DISTRICT_EN[d] || d);
// পাশে আরো আছে বোঝানোর তির-ইশারা (scroll row-র ডান ধারে আটকে থাকে)
const scrollHint = () => `<span class="scroll-hint" aria-hidden="true" style="position:sticky;right:2px;flex:0 0 auto;z-index:2;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:rgba(3,71,70,.88);color:#fff;font-size:18px;line-height:1;box-shadow:0 2px 8px rgba(0,0,0,.25);pointer-events:none">›</span>`;
// পাশে-scroll সারি: scroll না লাগলে hint লুকানো, শেষে পৌঁছালে hint সরে যাবে
// (শেষ pill পুরো দেখা যাবে); মাঝখানে থাকলে ডান ধারে fade + › hint স্পষ্ট।
function markScrollRows(){
  $$(".catnav-in,.quick-row,.admin-side").forEach(el => {
    el.classList.remove("no-scroll");
    const fits = el.scrollWidth <= el.clientWidth + 2;
    el.classList.toggle("no-scroll", fits);
    el.classList.toggle("at-end", !fits && el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
  });
}
// Enter/Space দিয়ে div-card চালু করা (keyboard ব্যবহারকারীর জন্য)
const keyAct = fn => `tabindex="0" role="button" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${fn}}"`;
// order ID: সময় + counter + random, আগের order-এর সঙ্গে মিললে আবার বানায়
let orderSeq = 0;
function newOrderId(prefix){
  let id;
  do { orderSeq++;
    id = prefix + "-" + Date.now().toString(36).toUpperCase() + orderSeq.toString(36).toUpperCase() +
      Math.floor(1000 + Math.random() * 9000);
  } while (S.orders.some(o => o.id === id));
  return id;
}

/* ---------- ভাষা (বাংলা / English) ---------- */
const L = {
  bn:{ cod:"ক্যাশ অন ডেলিভারি", topbar:"<b>ক্যাশ অন ডেলিভারি</b> • সারা দেশে হোম ডেলিভারি • বিকাশ, নগদ ও কার্ডে payment",
    searchPh:"পণ্য খুঁজুন — নাম বা কোড (NF-1025)…", search:"খুঁজুন", all:"সব পণ্য", home:"হোম", shop:"শপ", cart:"কার্ট",
    account:"অ্যাকাউন্ট", wishlist:"পছন্দের তালিকা", track:"অর্ডার ট্র্যাক", admin:"Admin Panel",
    popular:"জনপ্রিয় পণ্য", fresh:"নতুন কালেকশন", cats:"ক্যাটাগরি", seeAll:"সব দেখুন →",
    addCart:"কার্টে যোগ করুন", orderNow:"অর্ডার করুন", buyNow:"এখনই কিনুন", details:"বিস্তারিত",
    inStock:"স্টকে আছে", outStock:"স্টক শেষ", onlyLeft:"মাত্র", left:"টা বাকি!",
    subtotal:"পণ্যের মোট", delivery:"ডেলিভারি চার্জ", discount:"ছাড়", total:"সর্বমোট",
    free:"ফ্রি", checkout:"অর্ডার করতে এগিয়ে যান", continueShop:"আরো কেনাকাটা করুন",
    emptyCart:"কার্ট খালি", emptyCartP:"পছন্দের পণ্য কার্টে যোগ করুন।", startShop:"কেনাকাটা শুরু করুন",
    added:" কার্টে যোগ হয়েছে", removed:"বাদ দেওয়া হয়েছে", wishAdd:"পছন্দের তালিকায় যোগ হয়েছে",
    wishRemove:"পছন্দের তালিকা থেকে বাদ", linkCopied:"Link copy হয়েছে ",
    reviews:"রিভিউ", writeReview:"রিভিউ লিখুন", related:"সম্পর্কিত পণ্য", desc:"পণ্যের বিবরণ",
    color:"রং বাছুন", size:"Size বাছুন", qty:"পরিমাণ", share:"Share করুন",
    sortPop:"জনপ্রিয়", sortNew:"নতুন আগে", sortLow:"দাম: কম থেকে বেশি", sortHigh:"দাম: বেশি থেকে কম", sortRating:"রেটিং: বেশি আগে",
    maxPrice:"সর্বোচ্চ দাম", results:"টা পণ্য পাওয়া গেছে", noResult:"কোনো পণ্য পাওয়া যায়নি",
    noResultP:"অন্য নামে সার্চ করুন বা category বদলে দেখুন।", loadMore:"আরো দেখুন",
    flash:"সীমিত সময়ের অফার", flashP:"ছাড়ের পণ্যগুলো এক জায়গায়। নিচের countdown-টা Demo — প্রতিদিন রাত ১২টায় নতুন করে শুরু হয়।",
    hour:"ঘণ্টা", min:"মিনিট", sec:"সেকেন্ড",
    why:"কেন আমাদের থেকে কিনবেন?", whyP:"ভালো পোশাক মানে শুধু সুন্দর রং নয় — কাপড়ের মান, বুননের কাজ আর সঠিক দাম, তিনটাই একসঙ্গে। প্রতিটা পণ্য পাঠানোর আগে আমরা নিজে দেখে নিই, যাতে ছবিতে যা দেখেছেন, হাতে পেয়েও তাই পান।",
    custReviews:"ক্রেতাদের রিভিউ", demoReviewNote:"নিচের রিভিউগুলো Demo — আসল দোকানে আসল ক্রেতার রিভিউ বসবে।",
    faq:"সাধারণ প্রশ্ন", newsT:"অফারের খবর সবার আগে পান", newsP:"Email দিলে নতুন কালেকশন আর ছাড়ের খবর পাঠাব। Spam নয়, প্রতিশ্রুতি।",
    newsBtn:"যোগ দিন", newsOk:"ধন্যবাদ! Email যোগ হয়েছে  (Demo)",
    trust:[["","ক্যাশ অন ডেলিভারি","পণ্য হাতে পেয়ে টাকা দিন"],["","সারা দেশে ডেলিভারি","ঢাকায় ৳70, বাইরে ৳120"],
           ["","সহজ অর্ডার","Account লাগে না, নাম-মোবাইল-ঠিকানাই যথেষ্ট"],["","দেখে নেওয়ার সুযোগ","Delivery-র সামনে পণ্য দেখে টাকা দিন"]],
    slides: BANNER_SLIDES.bn.map((x, i) => i === 4 ? [...x.slice(0, 4), "offer"] : x),
    offer1:["২টা কিনলেই delivery ফ্রি","২টা বা তার বেশি পণ্য কিনলে delivery charge সম্পূর্ণ ফ্রি। সারা দেশে প্রযোজ্য।"],
    offer2:["বিকাশ / নগদ / কার্ড","অগ্রিম payment-এর ব্যবস্থা আছে। WELCOME10 coupon-এ ১০% ছাড়!"],
    statCust:"পণ্য বিক্রি (Demo)", statProd:"পণ্যের সংগ্রহ", statRate:"গড় রেটিং"
  },
  en:{ cod:"Cash on Delivery", topbar:"<b>Cash on Delivery</b> • Home delivery nationwide • bKash, Nagad & Card payment",
    searchPh:"Search by name or code (NF-1025)…", search:"Search", all:"All Products", home:"Home", shop:"Shop", cart:"Cart",
    account:"Account", wishlist:"Wishlist", track:"Track Order", admin:"Admin Panel",
    popular:"Popular Products", fresh:"New Collection", cats:"Categories", seeAll:"See all →",
    addCart:"Add to Cart", orderNow:"Order Now", buyNow:"Buy Now", details:"Details",
    inStock:"In stock", outStock:"Out of stock", onlyLeft:"Only", left:"left!",
    subtotal:"Subtotal", delivery:"Delivery charge", discount:"Discount", total:"Total",
    free:"Free", checkout:"Proceed to Order", continueShop:"Continue Shopping",
    emptyCart:"Cart is empty", emptyCartP:"Add your favourite products to the cart.", startShop:"Start Shopping",
    added:" Added to cart", removed:"Removed", wishAdd:"Added to wishlist",
    wishRemove:"Removed from wishlist", linkCopied:"Link copied ",
    reviews:"Reviews", writeReview:"Write a review", related:"Related Products", desc:"Product Description",
    color:"Choose colour", size:"Choose size", qty:"Quantity", share:"Share",
    sortPop:"Popular", sortNew:"Newest", sortLow:"Price: Low to High", sortHigh:"Price: High to Low", sortRating:"Rating: High First",
    maxPrice:"Max price", results:"products found", noResult:"No products found",
    noResultP:"Try another name or category.", loadMore:"Load More",
    flash:"Limited-Time Offers", flashP:"All discounted items in one place. The countdown below is a demo — it restarts at midnight every day.",
    hour:"Hours", min:"Minutes", sec:"Seconds",
    why:"Why shop with us?", whyP:"Good clothing is not just a pretty colour — fabric quality, weaving and a fair price together. We check every product before sending, so you receive exactly what you saw.",
    custReviews:"Customer Reviews", demoReviewNote:"Reviews below are Demo — real customer reviews will appear in the live store.",
    faq:"Frequently Asked Questions", newsT:"Get offers first", newsP:"Leave your email for new collections and discounts. No spam, promise.",
    newsBtn:"Join", newsOk:"Thank you! Email added  (Demo)",
    trust:[["","Cash on Delivery","Pay when you receive"],["","Nationwide Delivery","Dhaka ৳70, outside ৳120"],
           ["","Easy Order","No account needed — name, mobile, address"],["","Check Before Pay","Inspect the product at delivery"]],
    slides: BANNER_SLIDES.en.map((x, i) => i === 4 ? [...x.slice(0, 4), "offer"] : x),
    offer1:["Free Delivery on 2+ Items","Free delivery charge on orders of 2 or more items, nationwide."],
    offer2:["bKash / Nagad / Card","Advance payment available. Use WELCOME10 for 10% off!"],
    statCust:"Items sold (Demo)", statProd:"Products", statRate:"Average rating"
  }
};

/* ---------- State (browser-এ save থাকে) ---------- */
const seedOrders = JSON.parse(JSON.stringify(DEMO_SEED_ORDERS));
const S = {
  lang: store.get("lang", "bn"),
  view: "home", infoKind: "about", productId: null, adminTab: "dash",
  // Round 7: পুরনো products_v6 আর পড়া হয় না (নতুন data ঢাকতে পারবে না)।
  // products_v7 থাকলেও data.js-এর fresh তথ্যই জেতে; শুধু admin নিজে
  // বদলানো (_edited) দাম/stock আর admin-এর যোগ করা নতুন product থাকে।
  products: (() => { try { localStorage.removeItem("fs_products_v6"); } catch(e) {}
    const saved = store.get("products_v7", null);
    if (!saved || !Array.isArray(saved) || !saved.length) return JSON.parse(JSON.stringify(PRODUCTS));
    const freshById = new Map(PRODUCTS.map(x => [x.id, x]));
    const merged = saved.map(x => { const f = freshById.get(x.id);
      if (!f) return x; // admin-এর যোগ করা product
      const m = JSON.parse(JSON.stringify(f));
      if (x._edited){ m.price = x.price; m.old = x.old; m.stock = x.stock; m._edited = true; }
      return m; });
    const ids = new Set(merged.map(x => x.id));
    PRODUCTS.forEach(x => { if (!ids.has(x.id)) merged.push(JSON.parse(JSON.stringify(x))); });
    return merged; })(),
  cart: store.get("cart", []),
  wishlist: store.get("wishlist", []),
  coupon: store.get("coupon", null),
  // Seed order-ও নতুন: পুরনো orders থেকে শুধু আসল (demo নয়) order থাকে,
  // DEMO-1001/2/3 সবসময় DEMO_SEED_ORDERS-এর মেলানো দামে আসে।
  orders: (() => { const saved = store.get("orders_v7", null);
    if (saved && Array.isArray(saved)) return saved;
    const old = store.get("orders", null);
    try { localStorage.removeItem("fs_orders"); } catch(e) {}
    if (old && Array.isArray(old)){
      const demoIds = new Set(DEMO_SEED_ORDERS.map(o => o.id));
      return [...JSON.parse(JSON.stringify(DEMO_SEED_ORDERS)), ...old.filter(o => !demoIds.has(o.id))];
    }
    return JSON.parse(JSON.stringify(DEMO_SEED_ORDERS)); })(),
  myReviews: store.get("myReviews", {}),
  user: store.get("user", null),
  settings: Object.assign({ aiOn:true, aiGreeting:"", deliveryIn:70, deliveryOut:120,
    payments:{ cod:true, bkash:true, nagad:true, card:true } }, store.get("settings", {})),
  shop: { cat:"all", collection:"", color:"", gender:"", season:"", q:"", sort:"pop", max:999999999, shown:12 },
  pd: { color:0, size:0, qty:1, img:0, stars:5 },
  checkout: { area:"in", pay:"cod" },
  coForm: store.get("coForm", { name:"", phone:"", email:"", address:"", district:"ঢাকা", note:"", slot:"যেকোনো সময়", gift:false }),
  pos: store.get("pos", []), posPay:"cash", posCash:"", posQuery:"", posCat:"all",
  compare: store.get("compare", []), recent: store.get("recent", []),
  points: store.get("points", 120), usePoints: false, qa: store.get("qa", {}), notify: store.get("notify", []),
  homeTab:"pop", orderFilter:"all", orderSearch:"", role:"host",
  lastOrder: null, slide:0, heroPaused:false, heroHover:false
};
// save করা settings ভুল/বিশাল হলে নিরাপদ সীমায় আনা (delivery charge ৳0–৳1000)
S.settings.deliveryIn = Math.min(1000, Math.max(0, Math.round(Number(S.settings.deliveryIn) || 0)));
S.settings.deliveryOut = Math.min(1000, Math.max(0, Math.round(Number(S.settings.deliveryOut) || 0)));
if (!S.settings.payments || typeof S.settings.payments !== "object")
  S.settings.payments = { cod:true, bkash:true, nagad:true, card:true };
const t = k => L[S.lang][k];
const pName = p => S.lang === "bn" ? p.bn : p.en;
const colorName = c => S.lang === "bn" ? c : colorEn(c);
const catName = id => { const c = CATEGORIES.find(c => c.id === id); return c ? c[S.lang] : id; };
const findP = id => S.products.find(p => p.id === Number(id));
const saveAll = () => { store.set("products_v7", S.products); store.set("cart", S.cart);
  try { localStorage.removeItem("fs_products_v6"); localStorage.removeItem("fs_orders"); } catch(e) {}
  store.set("wishlist", S.wishlist); store.set("coupon", S.coupon); store.set("orders_v7", S.orders);
  store.set("myReviews", S.myReviews); store.set("user", S.user); store.set("settings", S.settings);
  store.set("lang", S.lang); store.set("coForm", S.coForm); store.set("pos", S.pos);
  store.set("compare", S.compare); store.set("recent", S.recent);
  store.set("points", S.points); store.set("qa", S.qa); store.set("notify", S.notify); };
const cartCount = () => S.cart.reduce((a, i) => a + i.qty, 0);
const stars = r => "★★★★★".slice(0, Math.round(r)) + "".slice(0, 5 - Math.round(r));
// rating 0 = নতুন product, এখনো review নেই — ভুয়া 5.0 দেখানো হবে না
function ratingText(p){
  if (!p.rating) return S.lang === "bn" ? "নতুন — এখনো review নেই" : "New — no reviews yet";
  return `★ ${p.rating} (${p.reviews})`;
}

function toast(msg){
  const el = $("#toast");
  el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); el.setAttribute("aria-atomic", "true");
  // একই বার্তা আবার এলে screen reader যাতে আবার পড়ে
  el.textContent = el.textContent === msg ? msg + "\u00A0" : msg;
  el.classList.add("show");
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 2600);
}
function hideToast(){
  const el = $("#toast"); if (!el) return;
  clearTimeout(el._t); el.classList.remove("show"); el.textContent = "";
}

/* ---------- Scroll reveal animation (IntersectionObserver) ---------- */
let revealIO = null, revealScrollOff = null;
function initReveal(){
  if (revealIO) revealIO.disconnect();
  if (revealScrollOff) revealScrollOff();
  const targets = $$(".reveal:not(.in), .sec-head:not(.in), [data-count]:not([data-counted])");
  if (!("IntersectionObserver" in window) || reducedMotion()){
    targets.forEach(el => { el.classList.add("in");
      if (el.dataset.count) countUp(el); });
    return;
  }
  const pending = new Set(targets);
  const revealEl = el => { el.classList.add("in");
    if (el.dataset.count) countUp(el);
    pending.delete(el);
    if (revealIO) revealIO.unobserve(el); };
  // threshold 0 + উপরে বড় rootMargin: দ্রুত scroll-এ card পেরিয়ে
  // গেলেও (viewport-এর উপরে চলে গেলেও) reveal মিস হবে না; নিচের
  // card আগের মতোই screen-এর কাছে এলে (+8% আগেই) reveal হবে
  revealIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) revealEl(e.target);
  }), { threshold:0, rootMargin:"9999px 0px 8% 0px" });
  targets.forEach(el => revealIO.observe(el));
  // review-grid-এর মতো ভিতরের scroll box-এ আটকা card ancestor clip-এর
  // জন্য IO-তে ধরা পড়ে না — scroll-এ screen-এর কাছে/উপরে চলে যাওয়া
  // বাকি target সরাসরি reveal করে দেওয়া হয় (animation একই থাকে)
  let ticking = false;
  const sweep = () => { ticking = false;
    for (const el of [...pending])
      if (el.getBoundingClientRect().top < innerHeight * 1.08) revealEl(el);
    if (!pending.size && revealScrollOff) revealScrollOff(); };
  const onScroll = () => { if (!ticking){ ticking = true;
    requestAnimationFrame(sweep); } };
  revealScrollOff = () => { removeEventListener("scroll", onScroll);
    revealScrollOff = null; };
  addEventListener("scroll", onScroll, { passive:true });
  sweep();
}
// সংখ্যা count-up — section চোখের সামনে এলে একবারই, easeOutCubic
function countUp(el){
  const end = Number(el.dataset.count || 0); if (!end) return;
  el.dataset.counted = "1";
  if (reducedMotion()){ el.textContent = end.toLocaleString("en-IN"); return; }
  const t0 = performance.now();
  (function step(now){ const p = Math.min(1, (now - t0) / 900);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN");
    if (p < 1) requestAnimationFrame(step); })(t0);
}
// Lookbook motion-loop: screen-এ এলে তবেই load/play, বাইরে pause;
// reduced-motion / Save-Data / 2G-তে video load-ই হবে না (poster ছবি থাকবে)
let lookbookIO = null;
function initLookbookVideos(){
  if (lookbookIO) lookbookIO.disconnect();
  const vids = $$("video.lookbook-video");
  if (!vids.length || reducedMotion() || saveDataOn() || !("IntersectionObserver" in window)) return;
  lookbookIO = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting){
      if (!v.src){ v.src = innerWidth <= 760 ? v.dataset.srcMobile : v.dataset.src; }
      const pr = v.play(); if (pr) pr.catch(() => {});
    } else if (!v.paused) v.pause();
  }), { threshold:.25 });
  vids.forEach(v => { v.addEventListener("error", () => v.classList.add("video-off"), { once:true });
    lookbookIO.observe(v); });
}


/* ---------- SVG icon set (emoji নয়, premium look) ---------- */
const IC = {
  fb:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
  ig:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>',
  wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>',
  ms:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 4.975 0 11.111c0 3.497 1.744 6.616 4.472 8.652V24l4.086-2.242c1.09.301 2.246.464 3.442.464 6.627 0 12-4.975 12-11.111C24 4.975 18.627 0 12 0zm1.193 14.963l-3.056-3.26-5.963 3.26 6.559-6.963 3.13 3.26 5.889-3.26-6.559 6.963z"/></svg>',
  yt:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
  cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M3 3h2.4l2.2 11.2a1.8 1.8 0 0 0 1.8 1.4h7.9a1.8 1.8 0 0 0 1.8-1.4L20.5 7H6"/></svg>',
  heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 3.7-3.5 6.9-8.5 10.9z"/></svg>',
  user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c1.4-3.4 4.2-5 7.5-5s6.1 1.6 7.5 5"/></svg>',
  truck:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2.5 6h12v10h-12zM14.5 10h4l3 3.2V16h-7"/><circle cx="6.5" cy="17.8" r="1.9"/><circle cx="17.5" cy="17.8" r="1.9"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="m4 11 8-7 8 7v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20v-9z"/></svg>',
  grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></svg>',
  chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12z"/><circle cx="8.5" cy="12" r="1" fill="currentColor"/><circle cx="12.5" cy="12" r="1" fill="currentColor"/><circle cx="16.5" cy="12" r="1" fill="currentColor"/></svg>',
  cash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h13A2.5 2.5 0 0 1 21 8.5v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 15.5z"/><path d="M15.5 12h.01" stroke-width="2.6"/><path d="M3 9.5h18"/></svg>',
  box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/><path d="m9.2 15.8 2 2 3.6-3.8" stroke-linecap="round"/></svg>',
  shield:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3 5 5.5v5c0 4.6 3 8.4 7 10 4-1.6 7-5.4 7-10v-5L12 3z"/><path d="m9 11.5 2.2 2.2L15.5 9.5"/></svg>',
  phone:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>',
  pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-10.4A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.6C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.6" r="2.3"/></svg>',
  tap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11.5V6a1.8 1.8 0 0 1 3.6 0v4.5l4.6 1.6c1 .35 1.6 1.3 1.4 2.3l-.9 4.2A3.5 3.5 0 0 1 14.3 21h-2.6a5 5 0 0 1-4-2L4.6 14a1.9 1.9 0 0 1 2.9-2.3L9 13.5"/><path d="M12.6 3.2v1.6M6.4 4.6l1.1 1.2M18.8 4.6l-1.1 1.2"/></svg>',
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  card:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M6.5 15h4"/></svg>',
  wallet:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><path d="M15.5 12.5h.01" stroke-width="2.8" stroke-linecap="round"/><path d="M4 9.5h16"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5L19.5 7"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
  tag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3.5 12.5v-9h9L21 12l-8.5 8.5z"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/></svg>',
  users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c1-3 3-4.5 5.5-4.5s4.5 1.5 5.5 4.5M16 5.6a3.2 3.2 0 0 1 0 5.9M17.5 15.2c1.6.5 2.7 1.9 3.2 4.3"/></svg>',
  chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 4v16h16"/><path d="M8 16v-5M12.5 16V8M17 16v-8"/></svg>',
  list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M8.5 6h12M8.5 12h12M8.5 18h12"/><circle cx="4.5" cy="6" r="1.1" fill="currentColor"/><circle cx="4.5" cy="12" r="1.1" fill="currentColor"/><circle cx="4.5" cy="18" r="1.1" fill="currentColor"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/></svg>',
  gift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M3 6.5h18V10H3zM12 6.5V20M12 6.5a3 3 0 1 1 3-3c0 2-3 3-3 3zm0 0a3 3 0 1 0-3-3c0 2 3 3 3 3z"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5h16M9.5 6V4h5v2M6 6.5l1 13h10l1-13M10 10.5v6M14 10.5v6"/></svg>',
  spark:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5 14 9l6.5 3L14 15l-2 6.5L10 15 3.5 12 10 9z"/></svg>',
  undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 5.5 4.5 9.5l4 4"/><path d="M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3"/></svg>',
  ruler:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17.5 17.5 3l3.5 3.5L6.5 21z"/><path d="m8 16 1.8 1.8M11 13l1.8 1.8M14 10l1.8 1.8M17 7l1.8 1.8"/></svg>'
};
const headIc = ic => `<span class="head-ic" aria-hidden="true">${ic}</span>`;
const socialLinks = () => `
  <a class="soc tap44 soc-fb" href="${STORE_INFO.facebook}" target="_blank" rel="noopener" aria-label="Facebook (Demo link)">${IC.fb}</a>
  <a class="soc tap44 soc-ig" href="${STORE_INFO.instagram}" target="_blank" rel="noopener" aria-label="Instagram (Demo link)">${IC.ig}</a>
  <a class="soc tap44 soc-wa" href="${STORE_INFO.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp (Demo link)">${IC.wa}</a>
  <a class="soc tap44 soc-ms" href="https://m.me" target="_blank" rel="noopener" aria-label="Messenger (Demo link)">${IC.ms}</a>
  <a class="soc tap44 soc-yt" href="https://youtube.com" target="_blank" rel="noopener" aria-label="YouTube (Demo link)">${IC.yt}</a>`;

/* ---------- Header / menu / footer ---------- */
let lastCartCount = null;
function renderChrome(){
  const bn = S.lang === "bn";
  const sloganHTML = bn ? `সাজে সাজুক <span class="slogan-gold">বাংলাদেশ</span>`
                        : `Dress up, <span class="slogan-gold">Bangladesh</span>`;
  $("#topbar").innerHTML = `<div class="topbar-in">
    <div class="topbar-slogan" role="text" aria-label="${bn ? "সাজে সাজুক বাংলাদেশ • সারা দেশে ক্যাশ অন ডেলিভারি" : "Dress up, Bangladesh • Cash on delivery nationwide"}"><span class="slogan-full" aria-hidden="true">${sloganHTML}</span><span class="slogan-short" aria-hidden="true">${sloganHTML}</span>
      <span class="topbar-sep" aria-hidden="true">•</span><span class="topbar-cod" aria-hidden="true">${bn ? "সারা দেশে ক্যাশ অন ডেলিভারি" : "Cash on delivery nationwide"}</span></div>
    <div class="topbar-social" role="group" aria-label="${bn ? "Social link (Demo)" : "Social links (Demo)"}">${socialLinks()}</div>
    <div class="topbar-right"><a class="topbar-phone tap44" href="${STORE_INFO.whatsapp}" target="_blank" rel="noopener" title="${bn ? STORE_INFO.phoneNote : STORE_INFO.phoneNoteEn}" aria-label="${bn ? "WhatsApp-এ অর্ডার করুন (Demo নম্বর)" : "Order on WhatsApp (demo number)"}">${IC.wa}<span>${bn ? "WhatsApp-এ অর্ডার করুন" : "Order on WhatsApp"}</span></a></div></div>`;
  const cc = cartCount();
  const popBadge = lastCartCount !== null && cc !== lastCartCount;
  lastCartCount = cc;
  $("#header").innerHTML = `
    <div class="header-in">
      <a class="brand" href="#" onclick="go('home');return false" aria-label="Nejjo Fashion home">
        <span class="logo-full"><img src="assets/logo-small.png" alt="Nejjo Fashion logo" width="192" height="192"></span>
        <span class="brand-name">Nejjo Fashion<small>${bn ? "প্রিমিয়াম পোশাক • বাংলাদেশ" : "PREMIUM FASHION • BANGLADESH"}</small></span>
        <span class="demo-badge" title="${bn ? "এটি Demo website — আসল দোকানের তথ্য পরে বসবে" : "Demo website — real shop details coming later"}">DEMO</span>
      </a>
      <div class="search-wrap">
        <form class="search" onsubmit="doSearch(event,this)">
          <input name="q" id="searchInput" type="search" autocomplete="off" role="combobox" aria-expanded="false"
            aria-controls="predict" aria-haspopup="listbox" aria-autocomplete="list"
            aria-label="${bn ? "পণ্য খুঁজুন — নাম বা কোড" : "Search products by name or code"}"
            placeholder="${t("searchPh")}" value="${esc(S.shop.q)}"
            oninput="predictSearch(this)" onfocus="predictSearch(this)" onkeydown="predictKey(event,this)">
          <button type="submit" class="tap44" aria-label="${t("search")}">${IC.search}<span>${t("search")}</span></button>
        </form>
        <div class="predict" id="predict" role="listbox" aria-label="${bn ? "খোঁজার ফলাফল" : "Search suggestions"}"></div>
      </div>
      <div class="head-icons">
        <button class="lang-btn tap44" aria-label="${bn ? "Switch to English" : "বাংলায় বদলান"}" onclick="toggleLang()">${bn ? "EN" : "বাংলা"}</button>
        <button class="icon-btn tap44" title="${t("track")}" aria-label="${t("track")}" onclick="go('track')">${IC.pin}</button>
        <button class="icon-btn tap44" title="${t("wishlist")}" aria-label="${t("wishlist")}" onclick="go('wishlist')">${IC.heart}${S.wishlist.length ? `<span class="count">${S.wishlist.length}</span>` : ""}</button>
        <button class="icon-btn tap44" title="${t("account")}" aria-label="${t("account")}" onclick="go('account')">${IC.user}</button>
        <button class="icon-btn cart-btn tap44" title="${t("cart")}" aria-label="${t("cart")}" onclick="openDrawer()">${IC.cart}${cc ? `<span class="count${popBadge ? " pop" : ""}">${cc}</span>` : ""}</button>
      </div>
    </div>
    <div class="search-wrap mobile">
      <form class="search mobile" onsubmit="doSearch(event,this)">
        <input name="q" id="searchInputM" type="search" autocomplete="off" role="combobox" aria-expanded="false"
          aria-controls="predictM" aria-haspopup="listbox" aria-autocomplete="list"
          aria-label="${bn ? "পণ্য খুঁজুন — নাম বা কোড" : "Search products by name or code"}"
          placeholder="${t("searchPh")}" value="${esc(S.shop.q)}"
          oninput="predictSearch(this)" onfocus="predictSearch(this)" onkeydown="predictKey(event,this)">
        <button type="submit" class="tap44" aria-label="${t("search")}">${IC.search}</button>
      </form>
      <div class="predict" id="predictM" role="listbox" aria-label="${bn ? "খোঁজার ফলাফল" : "Search suggestions"}"></div>
    </div>`;
  const women = ["saree","three","kurti","gown","bridal","silk"];
  const men = ["panjabi","tshirt","hoodie","pant","pajama","winter","summer"];
  const megaCol = (title, ids) => `<div class="mega-col"><p class="mega-title" style="font-family:var(--serif);color:var(--primary);margin:0 0 8px;font-size:16px;font-weight:700">${title}</p>${ids.map(id => {
    const c = CATEGORIES.find(x => x.id === id); if (!c) return "";
    return `<a class="tap44" href="#" onclick="openShop('${id}');return false"><img src="${c.img}"${imgWH(c.img)} alt="${esc(c[S.lang])}">${esc(c[S.lang])}
      <small>${S.products.filter(p => productInCat(p, id)).length}</small></a>`; }).join("")}</div>`;
  const pills = [{ id:"all", bn:t("all"), en:t("all") }, ...CATEGORIES];
  $("#catnav").innerHTML = `<div class="catnav-in" role="region" aria-label="${bn ? "ক্যাটাগরি মেনু — পাশে স্ক্রল করে আরো দেখুন" : "Category menu — scroll sideways for more"}">
    <div class="mega-wrap"><button class="cat-pill mega-btn tap44" aria-haspopup="true" aria-expanded="false" onclick="toggleMega(this)">${IC.grid} ${bn ? "সব ক্যাটাগরি" : "All Categories"}</button>
      <div class="mega-menu">${megaCol(bn ? "মহিলাদের পোশাক" : "Women", women)}${megaCol(bn ? "পুরুষদের পোশাক" : "Men", men)}
        <div class="mega-col mega-offer"><p class="mega-title" style="font-family:var(--serif);color:var(--primary);margin:0 0 8px;font-size:16px;font-weight:700">${bn ? "বিশেষ অফার" : "Offers"}</p>
          <a class="tap44" href="#" onclick="openOffer();return false">${IC.cash} ${bn ? "সীমিত সময়ের অফার" : "Limited-time offers"}</a>
          <a class="tap44" href="#" onclick="applyOfferCoupon();return false">${IC.shield} WELCOME10 — ${bn ? "১০% ছাড়" : "10% off"}</a>
          <a class="tap44" href="#" onclick="go('track');return false">${IC.pin} ${t("track")}</a></div>
      </div></div>
    ${pills.map(c => `<button class="cat-pill tap44 ${S.view === "shop" && S.shop.cat === c.id ? "active" : ""}"
      ${S.view === "shop" && S.shop.cat === c.id ? 'aria-current="page"' : ""} onclick="openShop('${c.id}')">${esc(c[S.lang] || c.bn)}</button>`).join("")}
    <span class="catnav-spacer"></span>
    <button class="cat-pill dash-pill tap44" ${S.view === "host" ? 'aria-current="page"' : ""} onclick="go('host')">${IC.home} ${bn ? "হোস্ট" : "Host"}</button>
    <button class="cat-pill dash-pill tap44" ${S.view === "admin" ? 'aria-current="page"' : ""} onclick="go('admin')">${IC.grid} ${bn ? "অ্যাডমিন" : "Admin"}</button>
    <button class="cat-pill dash-pill tap44" ${S.view === "delivery" ? 'aria-current="page"' : ""} onclick="go('delivery')">${IC.truck} ${bn ? "ডেলিভারি" : "Delivery"}</button>
    <button class="cat-pill dash-pill tap44" ${S.view === "cashier" ? 'aria-current="page"' : ""} onclick="go('cashier')">${IC.cash} ${bn ? "ক্যাশিয়ার" : "Cashier"}</button>
    ${scrollHint()}
  </div>`;
  $("#footer").innerHTML = `
    <h2 style="position:absolute;left:-9999px">${bn ? "নিচের অংশ" : "Footer"}</h2>
    <div class="footer-in">
      <div>
        <a class="brand footer-brand" href="#" onclick="go('home');return false">
          <span class="logo-full big"><img src="assets/logo-white-small.png" alt="Nejjo Fashion logo" width="192" height="192"></span>
          <span class="brand-name">Nejjo Fashion
          <small>${sloganHTML}</small></span></a>
        <p style="margin-top:12px;font-size:15px">${bn
          ? "শাড়ি, থ্রি পিস, পাঞ্জাবি, গেঞ্জি, হুডি ও প্যান্ট — প্রিমিয়াম পোশাকের বিশ্বস্ত ঠিকানা। সারা দেশে ক্যাশ অন ডেলিভারি।"
          : "Saree, three piece, panjabi, t-shirt, hoodie and pant — your trusted premium clothing store. Cash on delivery nationwide."}</p>
        <div class="footer-social">${socialLinks()}</div>
        <div class="pay-chips" role="list" aria-label="${bn ? "Payment-এর উপায়" : "Payment methods"}"><span role="listitem" class="pay-cod" aria-label="Cash on Delivery">COD</span><span role="listitem" class="pay-bkash pay-chip-aa"><i style="background:#E2136E"></i>bKash</span><span role="listitem" class="pay-nagad pay-chip-aa"><i style="background:#EE4023"></i>Nagad</span><span role="listitem" class="pay-visa" style="color:#1A1F71;font-weight:800;font-style:italic">VISA</span><span role="listitem" class="pay-mc"><i style="background:#EB001B"></i><i style="background:#F79E1B"></i>Mastercard</span></div>
      </div>
      <div><h3>${bn ? "কেনাকাটা" : "Shopping"}</h3>
        <a class="tap44" href="#" onclick="openShop('all');return false">${t("all")}</a>
        ${CATEGORIES.slice(0, 6).map(c => `<a class="tap44" href="#" onclick="openShop('${c.id}');return false">${esc(c[S.lang])}</a>`).join("")}
        <a class="tap44" href="#" onclick="openShop('all');return false">${bn ? "সব category দেখুন" : "All categories"} →</a>
        <a class="tap44" href="#" onclick="openDrawer();return false">${t("cart")}</a></div>
      <div><h3>${bn ? "সাহায্য ও Panel" : "Help & Panels"}</h3>
        <a class="tap44" href="#" onclick="go('track');return false">${t("track")}</a>
        <a class="tap44" href="#" onclick="goInfo('about');return false">${bn ? "আমাদের সম্পর্কে" : "About Us"}</a>
        <a class="tap44" href="#" onclick="goInfo('contact');return false">${bn ? "যোগাযোগ" : "Contact"}</a>
        <a class="tap44" href="#" onclick="goInfo('terms');return false">${bn ? "অর্ডারের নিয়ম ও শর্ত" : "Terms"}</a>
        <a class="tap44" href="#" onclick="goInfo('privacy');return false">${bn ? "গোপনীয়তা নীতি" : "Privacy Policy"}</a>
        <a class="tap44" href="#" onclick="goInfo('return');return false">${bn ? "ফেরত / বদলি (Return / Exchange)" : "Return / Exchange"}</a>
        <a class="tap44" href="#" onclick="goInfo('journal1');return false">${bn ? "সাজের টিপস (Journal)" : "Style Journal"}</a>
        <a class="tap44" href="#" onclick="go('host');return false">${IC.home} ${bn ? "হোস্ট ড্যাশবোর্ড" : "Host Dashboard"}</a>
        <a class="tap44" href="#" onclick="go('admin');return false">${IC.grid} ${bn ? "অ্যাডমিন / অর্ডার ব্যবস্থাপনা" : "Admin / Order Management"}</a>
        <a class="tap44" href="#" onclick="go('delivery');return false">${IC.truck} ${bn ? "ডেলিভারি ম্যান ড্যাশবোর্ড" : "Delivery Man Dashboard"}</a>
        <a class="tap44" href="#" onclick="go('cashier');return false">${IC.cash} ${bn ? "ক্যাশিয়ার / POS" : "Cashier / POS"}</a></div>
      <div><h3>${bn ? "যোগাযোগ" : "Contact"}</h3>
        <p style="font-size:15px"><a class="tap44" href="${STORE_INFO.whatsapp}" target="_blank" rel="noopener">${IC.phone} ${bn ? "কল / WhatsApp" : "Call / WhatsApp"}: ${STORE_INFO.phoneDisplay} <small>(${bn ? STORE_INFO.phoneNote : STORE_INFO.phoneNoteEn})</small></a><br>
         ${STORE_INFO.email} <small>(${STORE_INFO.emailNote})</small><br>
         ${bn ? STORE_INFO.addressBn : STORE_INFO.addressEn}<br>
         ${bn ? STORE_INFO.hoursBn : STORE_INFO.hoursEn}<br>
         <small>${bn ? STORE_INFO.socialNoteBn : STORE_INFO.socialNoteEn}</small></p>
        <p style="margin-top:12px;font-size:13px;color:#9DBFB4">${bn
          ? "এটি একটি Demo website — আসল দোকানের নাম, নম্বর, social link ও ঠিকানা পরে বসবে।"
          : "This is a Demo website — real shop name, number, social links and address will be added later."}</p></div>
    </div>
    <div class="footer-bottom">© ${new Date().getFullYear()} Nejjo Fashion • ${bn ? "সর্বস্বত্ব সংরক্ষিত" : "All rights reserved"}</div>`;
  const bb = [["home",IC.home,t("home")],["shop",IC.grid,t("shop")],["cart",IC.cart,t("cart")],
              ["chat",IC.chat,S.lang === "bn" ? "AI সহকারী" : "AI Chat"],["account",IC.user,t("account")]];
  $("#bottombar").innerHTML = bb.map(([v, ic, label]) =>
    `<button class="tap44 ${S.view === v ? "active" : ""}" ${v === "chat" ? `id="bottomChatBtn" aria-expanded="${$("#chatBox") && $("#chatBox").classList.contains("show") ? "true" : "false"}" aria-controls="chatBox"` : `aria-current="${S.view === v ? "page" : "false"}"`} onclick="${v === "cart" ? "openDrawer()" : v === "chat" ? "toggleChat(true)" : v === "shop" ? "openShop('all')" : `go('${v}')`}">
      <span class="bi">${ic}</span>${label}${v === "cart" && cc ? `<span class="count">${cc}</span>` : ""}</button>`).join("");
}
function predictSearch(input){
  const q = input.value.trim();
  const box = input.closest(".search-wrap")?.querySelector(".predict");
  if (!box) return;
  if (norm(q).length < 2 && codeKey(q).length < 3){
    box.classList.remove("show"); box.innerHTML = "";
    input.setAttribute("aria-expanded", "false"); return;
  }
  const hits = S.products.filter(p => productMatchesQuery(p, q)).slice(0, 6);
  box.innerHTML = hits.length ? hits.map((p, i) =>
    `<button type="button" role="option" aria-selected="false" id="${box.id}-opt-${i}" class="predict-item tap44" onclick="openProduct(${p.id})">
      <img src="${p.img}"${imgWH(p.img)} alt="${esc(pName(p))}"><span><b>${esc(pName(p))}</b><small>${esc(catName(p.cat))} • ${esc(p.code)}</small></span>
      <b class="predict-price">${money(p.price)}</b></button>`).join("")
    : `<div class="predict-empty" role="option" aria-disabled="true">${S.lang === "bn" ? "কিছু পাওয়া যায়নি — অন্য নাম বা কোডে খুঁজুন" : "No matches — try a name or code"}</div>`;
  box.classList.add("show");
  input.setAttribute("aria-expanded", "true");
}
// ArrowDown/Up দিয়ে suggestion-এ যাওয়া, Esc-এ বন্ধ
function predictKey(e, input){
  const box = input.closest(".search-wrap")?.querySelector(".predict");
  if (!box) return;
  const items = [...box.querySelectorAll(".predict-item")];
  if (e.key === "ArrowDown" && items.length){ e.preventDefault(); items[0].focus(); }
  else if (e.key === "Escape"){ box.classList.remove("show"); input.setAttribute("aria-expanded", "false"); }
}
document.addEventListener("keydown", e => {
  const item = e.target.closest?.(".predict-item"); if (!item) return;
  const box = item.closest(".predict");
  const items = [...box.querySelectorAll(".predict-item")];
  const i = items.indexOf(item);
  if (e.key === "ArrowDown"){ e.preventDefault(); (items[i + 1] || items[0]).focus(); }
  else if (e.key === "ArrowUp"){ e.preventDefault();
    if (i <= 0) box.closest(".search-wrap")?.querySelector("input")?.focus(); else items[i - 1].focus(); }
  else if (e.key === "Escape"){ box.classList.remove("show");
    box.closest(".search-wrap")?.querySelector("input")?.focus(); }
});
function toggleMega(btn){
  const menu = btn.parentElement.querySelector(".mega-menu");
  const open = btn.getAttribute("aria-expanded") !== "true";
  btn.setAttribute("aria-expanded", String(open));
  if (menu){ menu.style.opacity = open ? "1" : ""; menu.style.pointerEvents = open ? "auto" : "";
    menu.style.transform = open ? "none" : ""; }
  if (!open) btn.blur();
}
document.addEventListener("click", e => {
  if (!e.target.closest(".search-wrap")){ $$(".predict").forEach(b => b.classList.remove("show"));
    $$("[role=combobox]").forEach(i => i.setAttribute("aria-expanded", "false")); }
  if (!e.target.closest(".mega-wrap")) $$(".mega-btn").forEach(b => {
    b.setAttribute("aria-expanded", "false");
    const m = b.parentElement.querySelector(".mega-menu");
    if (m){ m.style.opacity = ""; m.style.pointerEvents = ""; m.style.transform = ""; } });
});
function openOffer(){ S.shop.sort = "low"; S.shop.cat = "all"; S.shop.q = ""; openShop("all"); toast(S.lang === "bn" ? "অফারের পণ্য — কম দাম আগে" : "Offer items — lowest price first"); }
function applyOfferCoupon(){ S.coupon = "WELCOME10"; saveAll(); toast(S.lang === "bn" ? " WELCOME10 — ১০% ছাড় চালু হয়েছে" : " WELCOME10 — 10% off applied"); openShop("all"); }

function toggleLang(){
  S.lang = S.lang === "bn" ? "en" : "bn"; document.documentElement.lang = S.lang; saveAll(); render();
  // খোলা cart drawer / chat-এর লেখাও নতুন ভাষায় হবে
  if ($("#cartDrawer").classList.contains("show")) openDrawer();
  const msgs = $("#chatMsgs");
  if (chatStarted && msgs && !msgs.querySelector(".msg.me")) startChat();
  const fab = $("#chatFab");
  if (fab) fab.setAttribute("aria-label", S.lang === "bn" ? "AI সহকারী খুলুন" : "Open AI assistant");
}
function doSearch(e, form){
  e.preventDefault();
  S.shop.q = form.q.value.trim(); S.shop.cat = "all"; S.shop.collection = ""; S.shop.shown = 12; go("shop");
}

/* ---------- Product card ---------- */
function cardHTML(p){
  const off = discountPct(p);
  const wished = S.wishlist.includes(p.id);
  const compared = S.compare.includes(p.id);
  const second = (p.gallery && p.gallery[1]) || p.img;
  const swatches = (p.colors || []).slice(0, 4).map(c =>
    `<span class="swatch" title="${esc(colorName(c))}" style="background:${colorHex(c)}"></span>`).join("");
  return `<article class="card reveal">
    <div class="card-img" onclick="openProduct(${p.id})" ${keyAct(`openProduct(${p.id})`)}
      aria-label="${esc(pName(p))} — ${money(p.price)}">
      <img class="img-main" src="${p.img}"${imgWH(p.img)} alt="${esc(pName(p))}" loading="lazy" style="display:block;width:100%;height:100%;object-fit:cover">
      <img class="img-second" src="${second}"${imgWH(second)} alt="" role="presentation" loading="lazy" aria-hidden="true" style="display:block;width:100%;height:100%;object-fit:cover">
      ${off ? `<span class="badge">-${off}%</span>` : ""}
      ${p.isNew ? `<span class="badge new">${S.lang === "bn" ? "নতুন" : "NEW"}</span>` : (!off && p.sold >= 1000 ? `<span class="badge best">★ ${S.lang === "bn" ? "জনপ্রিয়" : "BEST"}</span>` : "")}
      <button class="wish-btn tap44 ${wished ? "on" : ""}" onclick="event.stopPropagation();toggleWish(${p.id})"
        aria-pressed="${wished}" aria-label="${S.lang === "bn" ? "পছন্দের তালিকা" : "Wishlist"}: ${esc(pName(p))}">${IC.heart}</button>
      <div class="quick-bar">
        <button class="tap44" onclick="event.stopPropagation();quickView(${p.id})">${IC.eye} ${S.lang === "bn" ? "ঝটপট দেখুন" : "Quick View"}</button>
        <button class="tap44 ${compared ? "on" : ""}" aria-pressed="${compared}" onclick="event.stopPropagation();toggleCompare(${p.id})">⇄ ${S.lang === "bn" ? "তুলনা" : "Compare"}</button>
      </div>
    </div>
    <div class="card-body">
      <div class="card-cat">${esc(catName(p.cat))}</div>
      <a class="card-name tap44" title="${esc(pName(p))}" href="#" onclick="openProduct(${p.id});return false">${esc(pName(p))}</a>
      <div class="price-row"><span class="price">${money(p.price)}</span>
        ${p.old ? `<span class="old-price">${money(p.old)}</span>` : ""}</div>
      <div class="card-meta"><span class="stars" style="color:#7A5E10" aria-label="${S.lang === "bn" ? "রেটিং" : "Rating"} ${p.rating || 0}">${ratingText(p)}</span>
        <span class="swatches">${swatches}</span></div>
      ${p.stock <= 6 && p.stock > 0 ? `<div class="stock-note">${headIc(IC.clock)}${t("onlyLeft")} ${p.stock} ${t("left")}</div>
        <div class="stock-bar"><i style="width:${Math.max(8, p.stock * 8)}%"></i></div>` : ""}
      <div class="card-actions">
        <button class="btn tap44" ${p.stock ? "" : "disabled"} aria-label="${t("addCart")}: ${esc(pName(p))}" onclick="addToCart(${p.id},false,event)">${p.stock ? (S.lang === "bn" ? "কার্টে নিন" : "Add to Cart") : t("outStock")}</button>
        <button class="btn order shine tap44" ${p.stock ? "" : "disabled"} aria-label="${t("orderNow")}: ${esc(pName(p))}" onclick="orderNow(${p.id})">${S.lang === "bn" ? "অর্ডার" : "Order"}</button>
      </div>
    </div></article>`;
}
function colorHex(c){
  const map = {"মেরুন":"#7B1E2B","সবুজ":"#1E7A4C","গাঢ় সবুজ":"#034746","টিল":"#075B5B","টিল সবুজ":"#075B5B",
    "নীল":"#2456A6","নেভি":"#1B2A4A","গোলাপি":"#E88BB0","সাদা":"#FFFFFF","ক্রিম":"#F3E9C8","আইভরি":"#F7F1DC",
    "লাল":"#B23A48","হলুদ":"#E9C33B","সোনালি":"#C9A227","কালো":"#222222","ধূসর":"#8A8F8D","চারকোল":"#3A3F3E",
    "বেইজ":"#D8C3A5","খয়েরি":"#7A4A2B","কমলা":"#E8833A","বেগুনি":"#7B4B9E","ফিরোজা":"#3AA6A0","রুপালি":"#C0C6CC","ম্যাজেন্টা":"#C2187A","খাকি":"#9A8B5F","অলিভ":"#6B7A3F","আকাশি":"#8FC7E8","শ্যাম্পেন":"#E8D8B0","সেজ সবুজ":"#9DBFA8","সাধারণ":"#D7E8E0","হালকা সবুজ":"#BFE3CF"};
  return map[c] || "#D7E8E0";
}
function quickView(id){
  const p = findP(id); if (!p) return;
  const spec = productSpec(p);
  $("#modalWrap").innerHTML = `<div class="modal wide quick-modal">
    <button class="x-btn modal-x tap44" onclick="closeModal()" aria-label="${closeLabel()}"></button>
    <div class="quick-grid">
      <img src="${p.img}"${imgWH(p.img)} alt="${esc(pName(p))}">
      <div><div class="card-cat">${esc(catName(p.cat))}</div>
        <h2>${esc(pName(p))}</h2>
        <div class="stars" style="color:#7A5E10">${p.rating ? stars(p.rating) + " " + ratingText(p) : ratingText(p)}</div>
        <div class="pd-price"><span class="price">${money(p.price)}</span>
          ${p.old ? `<span class="old-price">${money(p.old)}</span>` : ""}</div>
        <p style="color:#33514E">${esc(productDesc(p)[S.lang])}</p>
        <p style="margin-top:8px;font-size:14px"><b>${S.lang === "bn" ? "কাপড়" : "Fabric"}:</b> ${esc(S.lang === "bn" ? spec.fabric : spec.fabricEn)}<br>
        <b>${S.lang === "bn" ? "মাপ" : "Fit"}:</b> ${esc(S.lang === "bn" ? spec.fit : spec.fitEn)}</p>
        <div class="pd-actions">
          <button class="btn tap44" onclick="closeModal();addToCart(${p.id},false,event)"> ${t("addCart")}</button>
          <button class="btn order shine tap44" onclick="closeModal();orderNow(${p.id})">${t("orderNow")}</button>
          <button class="btn ghost tap44" onclick="closeModal();openProduct(${p.id})">${t("details")} →</button>
        </div></div>
    </div></div>`;
  showModal();
}
function toggleCompare(id){
  const i = S.compare.indexOf(id);
  if (i >= 0) S.compare.splice(i, 1);
  else {
    if (S.compare.length >= 3){ toast(S.lang === "bn" ? "সর্বোচ্চ ৩টা তুলনা করা যাবে" : "Compare up to 3"); return; }
    S.compare.push(id); toast(S.lang === "bn" ? "⇄ তুলনায় যোগ হয়েছে (" + S.compare.length + "/3)" : "⇄ Added to compare (" + S.compare.length + "/3)");
  }
  saveAll(); render(); renderCompareTray();
}
function renderCompareTray(){
  let tray = $("#compareTray");
  if (!tray){ tray = document.createElement("div"); tray.id = "compareTray"; document.body.appendChild(tray); }
  if (!S.compare.length){ tray.className = "compare-tray"; tray.innerHTML = ""; return; }
  tray.className = "compare-tray show";
  tray.setAttribute("role", "region");
  tray.setAttribute("aria-label", S.lang === "bn" ? "তুলনার তালিকা" : "Compare tray");
  tray.innerHTML = `<b>${S.lang === "bn" ? "তুলনা" : "Compare"} (${S.compare.length}/3)</b>
    ${S.compare.map(id => { const p = findP(id); return p ? `<span class="compare-chip"><img src="${p.img}"${imgWH(p.img)} alt="${esc(pName(p))}">${esc(pName(p))}
      <button class="tap44" onclick="toggleCompare(${id})" aria-label="${S.lang === "bn" ? "তুলনা থেকে বাদ দিন" : "Remove from compare"}: ${esc(pName(p))}"></button></span>` : ""; }).join("")}
    <button class="btn gold tap44" ${S.compare.length < 2 ? "disabled" : ""} onclick="openCompare()">${S.lang === "bn" ? "পাশাপাশি দেখুন" : "Compare now"}</button>
    <button class="btn ghost tap44" onclick="S.compare=[];saveAll();render();renderCompareTray()">${S.lang === "bn" ? "মুছুন" : "Clear"}</button>`;
}
function openCompare(){
  const list = S.compare.map(findP).filter(Boolean);
  const row = (label, fn) => `<tr><th>${label}</th>${list.map(p => `<td>${fn(p)}</td>`).join("")}</tr>`;
  $("#modalWrap").innerHTML = `<div class="modal wide">
    <div style="display:flex;justify-content:space-between;align-items:center"><h2>⇄ ${S.lang === "bn" ? "পাশাপাশি তুলনা" : "Compare"}</h2>
    <button class="x-btn tap44" aria-label="${closeLabel()}" onclick="closeModal()"></button></div>
    <div class="table-scroll" tabindex="0" role="region" aria-label="${S.lang === "bn" ? "তুলনার তালিকা — পাশে স্ক্রল করুন" : "Comparison table — scroll sideways"}"><table class="compare-table">
      ${row("", p => `<img class="compare-img" src="${p.img}"${imgWH(p.img)} alt="${esc(pName(p))}"><b>${esc(pName(p))}</b>`)}
      ${row(S.lang === "bn" ? "দাম" : "Price", p => `<b>${money(p.price)}</b>${p.old ? ` <span class="old-price">${money(p.old)}</span>` : ""}`)}
      ${row(S.lang === "bn" ? "ক্যাটাগরি" : "Category", p => esc(catName(p.cat)))}
      ${row(S.lang === "bn" ? "রেটিং" : "Rating", p => `<span style="color:#7A5E10">${p.rating ? stars(p.rating) + " " + ratingText(p) : ratingText(p)}</span>`)}
      ${row(S.lang === "bn" ? "কাপড়" : "Fabric", p => esc(S.lang === "bn" ? productSpec(p).fabric : productSpec(p).fabricEn))}
      ${row(S.lang === "bn" ? "মাপ" : "Fit", p => esc(S.lang === "bn" ? productSpec(p).fit : productSpec(p).fitEn))}
      ${row(S.lang === "bn" ? "স্টক" : "Stock", p => p.stock)}
      ${row("", p => `<button class="btn tap44" onclick="closeModal();orderNow(${p.id})">${t("orderNow")}</button>`)}
    </table>${scrollHint()}</div></div>`;
  showModal();
}
function toggleWish(id){
  const i = S.wishlist.indexOf(id);
  if (i >= 0){ S.wishlist.splice(i, 1); toast(t("wishRemove")); }
  else { S.wishlist.push(id); toast(" " + t("wishAdd")); }
  saveAll(); render();
  if (i < 0) requestAnimationFrame(() => $$(".wish-btn.on").forEach(b => {
    b.classList.add("pop-now"); setTimeout(() => b.classList.remove("pop-now"), 420); }));
}

/* ---------- Homepage ---------- */
let slideTimer = null, flashTimer = null;
function homeHTML(){
  const bn = S.lang === "bn";
  const tabList = S.homeTab === "new" ? [...S.products].sort((x, y) => (y.isNew - x.isNew) || (y.id - x.id))
    : S.homeTab === "sale" ? [...S.products].filter(p => p.old).sort((x, y) => (1 - y.price / y.old) - (1 - x.price / x.old))
    : [...S.products].sort((x, y) => y.sold - x.sold);
  const popular = tabList.slice(0, 4);
  const fresh = [...S.products].filter(p => p.isNew).concat(S.products.filter(p => !p.isNew)).slice(0, 4);
  const banners = BANNER_SLIDES.imgs;
  const trustIcons = [IC.cash, IC.truck, IC.tap, IC.eye];
  const recent = S.recent.map(findP).filter(Boolean).slice(0, 4);
  const marqueeItems = bn
    ? ["ক্যাশ অন ডেলিভারি","সারা দেশে হোম ডেলিভারি","বিকাশ • নগদ • কার্ড","২টা পণ্যে delivery ফ্রি","৭ দিনে exchange","AI সহকারী ২৪ ঘণ্টা"]
    : ["Cash on Delivery","Nationwide Home Delivery","bKash • Nagad • Card","Free delivery on 2+ items","7-day exchange","AI assistant 24/7"];
  return `
  <section class="hero"><div class="hero-box" id="heroBox"
      onmouseenter="S.heroHover=true;syncHeroMotion()" onmouseleave="S.heroHover=false;syncHeroMotion()"
      onfocusin="S.heroHover=true;syncHeroMotion()" onfocusout="S.heroHover=false;syncHeroMotion()">
    ${t("slides").map((s, i) => `<div class="slide ${i === S.slide ? "active" : ""}" onclick="${s[4] === "offer" ? "openOffer()" : `openShop('${s[4]}')`}" role="button"
        tabindex="${i === S.slide ? "0" : "-1"}" aria-hidden="${i === S.slide ? "false" : "true"}"
        ${i === S.slide ? 'aria-current="true"' : ""} aria-label="${esc(s[1])}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${s[4] === "offer" ? "openOffer()" : `openShop('${s[4]}')`}}">
      <img src="${banners[i]}"${imgWH(banners[i])} alt="${esc(s[0])}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>
      <div class="slide-shade"></div>
      <div class="slide-text"><div class="kicker">${headIc(IC.spark)}${esc(s[0])}</div><h1>${esc(s[1])}</h1>
        <p>${esc(s[2])}</p><button class="btn gold shine tap44" tabindex="${i === S.slide ? "0" : "-1"}" onclick="event.stopPropagation();${s[4] === "offer" ? "openOffer()" : `openShop('${s[4]}')`}">${esc(s[3])} →</button></div>
    </div>`).join("")}
    <button class="hero-arrow prev tap44" onclick="event.stopPropagation();moveSlide(-1)" aria-label="${bn ? "আগের ছবি" : "Previous slide"}">‹</button>
    <button class="hero-arrow next tap44" onclick="event.stopPropagation();moveSlide(1)" aria-label="${bn ? "পরের ছবি" : "Next slide"}">›</button>
    <button class="hero-pause tap44" id="heroPause" aria-pressed="${S.heroPaused}"
      aria-label="${S.heroPaused ? (bn ? "ছবি বদল আবার চালু করুন" : "Resume slideshow") : (bn ? "ছবি বদল থামান" : "Pause slideshow")}"
      onclick="event.stopPropagation();toggleHeroPause()">${S.heroPaused ? "▶" : "❚❚"}</button>
    <div class="hero-progress">${t("slides").map((_, i) =>
      `<button class="tap44 ${i === S.slide ? "active" : ""}" ${i === S.slide ? 'aria-current="true"' : ""}
        onclick="event.stopPropagation();setSlide(${i});restartSlider()" aria-label="${bn ? "ছবি" : "Slide"} ${i + 1}"><i></i></button>`).join("")}</div>
  </div></section>

  <div class="marquee" aria-hidden="true"><div class="marquee-track">
    ${[...marqueeItems, ...marqueeItems].map(x => `<span>${x} <b></b></span>`).join("")}
  </div></div>

  <section class="sec wrap"><h2 style="position:absolute;left:-9999px">${bn ? "কেন আমাদের থেকে কিনবেন" : "Why shop with us"}</h2><div class="trust-grid">
    ${t("trust").map((x, i) => `<div class="trust-card reveal"><div class="ic svg-ic" aria-hidden="true">${trustIcons[i]}</div><h3>${x[1]}</h3><p>${i === 1
      ? (bn ? `ঢাকায় ${money(S.settings.deliveryIn)}, বাইরে ${money(S.settings.deliveryOut)} — ২টা+ পণ্যে ফ্রি`
            : `Dhaka ${money(S.settings.deliveryIn)}, outside ${money(S.settings.deliveryOut)} — free on 2+ items`)
      : x[2]}</p></div>`).join("")}
  </div></section>

  <section class="sec wrap">
    <div class="sec-head"><h2>${bn ? "কার জন্য কিনছেন?" : "Shop by Gender"}</h2></div>
    <div class="gender-grid">
      <div class="gender-card reveal" onclick="openCollection('women')" ${keyAct("openCollection('women')")} aria-label="${bn ? "মহিলাদের কালেকশন দেখুন" : "Shop women"}"><img src="assets/banner-1.jpg" width="1200" height="1800" alt="${bn ? "মহিলাদের পোশাক" : "Women"}" loading="lazy">
        <div><small>${headIc(IC.heart)}${bn ? "শাড়ি • থ্রি পিস • কুর্তি" : "Saree • Three Piece • Kurti"}</small>
        <h3>${bn ? "মহিলাদের কালেকশন" : "Women's Collection"}</h3><span class="btn gold shine">${bn ? "দেখুন" : "Shop"} →</span></div></div>
      <div class="gender-card reveal" onclick="openCollection('men')" ${keyAct("openCollection('men')")} aria-label="${bn ? "পুরুষদের কালেকশন দেখুন" : "Shop men"}"><img src="assets/men-panjabi-2.jpg" width="794" height="794" alt="${bn ? "পুরুষদের পোশাক" : "Men"}" loading="lazy">
        <div><small>${headIc(IC.tag)}${bn ? "পাঞ্জাবি • গেঞ্জি • হুডি • প্যান্ট • পাইজামা" : "Panjabi • T-Shirt • Hoodie • Pant • Pajama"}</small>
        <h3>${bn ? "পুরুষদের কালেকশন" : "Men's Collection"}</h3><span class="btn gold shine">${bn ? "দেখুন" : "Shop"} →</span></div></div>
    </div></section>

  <section class="sec wrap">
    <div class="sec-head"><h2>${t("cats")}</h2><a class="link-more tap44" href="#" onclick="openShop('all');return false">${t("seeAll")}</a></div>
    <div class="cat-grid">${CATEGORIES.map(c =>
      `<div class="cat-card reveal" onclick="openShop('${c.id}')" ${keyAct(`openShop('${c.id}')`)} aria-label="${esc(c[S.lang])}"><img src="${c.img}"${imgWH(c.img)} alt="${esc(c[S.lang])}" loading="lazy">
        <span>${esc(c[S.lang])}<small>${S.products.filter(p => productInCat(p, c.id)).length} ${bn ? "টা পণ্য" : "items"}</small></span></div>`).join("")}
    </div></section>

  <section class="sec wrap">
    <div class="sec-head"><h2>${bn ? "মহিলাদের পছন্দ" : "Women's Favourites"}</h2>
      <a class="link-more tap44" href="#" onclick="openCollection('women');return false">${t("seeAll")}</a></div>
    <div class="grid">${[...S.products].filter(p => p.gender === "women").sort((a,b)=>b.sold-a.sold).slice(0,4).map(cardHTML).join("")}</div></section>

  <section class="sec wrap">
    <div class="sec-head"><h2>${bn ? "পুরুষদের পছন্দ" : "Men's Favourites"}</h2>
      <a class="link-more tap44" href="#" onclick="openCollection('men');return false">${t("seeAll")}</a></div>
    <div class="grid">${[...S.products].filter(p => p.gender === "men").sort((a,b)=>b.sold-a.sold).slice(0,4).map(cardHTML).join("")}</div></section>

  <section class="sec wrap">
    <div class="sec-head"><h2>${bn ? "ঋতু অনুযায়ী সাজ" : "Shop by Season"}</h2></div>
    <div class="season-grid">
      <div class="season-card winter reveal" onclick="openCollection('winter')" ${keyAct("openCollection('winter')")} aria-label="${bn ? "শীতের পোশাক দেখুন" : "Shop winter"}"><img src="assets/men-sweater-1.jpg" width="760" height="760" alt="${bn ? "শীতের পোশাক" : "Winter"}" loading="lazy">
        <div><small>${headIc(IC.spark)}${bn ? "হুডি • সোয়েটার • জ্যাকেট" : "Hoodie • Sweater • Jacket"}</small>
        <h3>${bn ? "শীতের পোশাক" : "Winter Collection"}</h3><span class="btn gold shine">${bn ? "দেখুন" : "Shop"} →</span></div></div>
      <div class="season-card summer reveal" onclick="openCollection('summer')" ${keyAct("openCollection('summer')")} aria-label="${bn ? "গরমের পোশাক দেখুন" : "Shop summer"}"><img src="assets/women-summer-1.jpg" width="760" height="760" alt="${bn ? "গরমের পোশাক" : "Summer"}" loading="lazy">
        <div><small>${headIc(IC.eye)}${bn ? "হালকা কটন • গেঞ্জি • কুর্তি" : "Light Cotton • Tee • Kurti"}</small>
        <h3>${bn ? "গরমের পোশাক" : "Summer Collection"}</h3><span class="btn gold shine">${bn ? "দেখুন" : "Shop"} →</span></div></div>
    </div></section>

  <section class="sec wrap" id="flashSec">
    <div class="sec-head"><h2>${bn ? "বাছাই করা পণ্য" : "Curated For You"}</h2>
      <div class="home-tabs">
        ${[["pop", bn ? "জনপ্রিয়" : "Popular"],["new", bn ? "নতুন" : "New"],["sale", bn ? "ছাড়" : "On Sale"]]
          .map(([k, l]) => `<button class="tap44 ${S.homeTab === k ? "active" : ""}" aria-pressed="${S.homeTab === k}" onclick="S.homeTab='${k}';render()">${l}</button>`).join("")}
      </div></div>
    <div class="grid">${popular.map(cardHTML).join("")}</div></section>

  <section class="sec wrap"><div class="flash reveal">
    <div><h2>${headIc(IC.clock)}${t("flash")}</h2><p>${t("flashP")}</p></div>
    <div class="countdown" id="countdown" role="timer" aria-label="${bn ? "Demo countdown — রাত ১২টা পর্যন্ত বাকি সময়" : "Demo countdown to midnight"}">
      <div><b id="cdH">--</b><small>${t("hour")}</small></div>
      <div><b id="cdM">--</b><small>${t("min")}</small></div>
      <div><b id="cdS">--</b><small>${t("sec")}</small></div>
    </div>
    <button class="btn gold shine tap44" onclick="openOffer()">${t("shop")} →</button>
  </div></section>

  <section class="sec wrap"><div class="offer-grid">
    <div class="offer-card a reveal" onclick="openOffer()" ${keyAct("openOffer()")} aria-label="${esc(t("offer1")[0])}"><h3>${headIc(IC.truck)}${t("offer1")[0]}</h3><p>${t("offer1")[1]}</p>
      <span class="offer-link">${bn ? "অফারের পণ্য দেখুন" : "View offer items"} →</span></div>
    <div class="offer-card b reveal" onclick="applyOfferCoupon()" ${keyAct("applyOfferCoupon()")} aria-label="${esc(t("offer2")[0])}"><h3>${headIc(IC.cash)}${t("offer2")[0]}</h3><p>${t("offer2")[1]}</p>
      <span class="offer-link">${bn ? "Coupon চালু করুন" : "Activate coupon"} →</span></div>
  </div></section>

  <section class="sec wrap lookbook-sec"><div class="lookbook reveal">
    <div class="lookbook-img"><img src="assets/banner-4.jpg" width="1200" height="799" alt="${bn ? "ঐতিহ্যবাহী পোশাকে মডেল" : "Model in traditional clothing"}" loading="lazy"><video class="lookbook-video" muted loop playsinline preload="none" poster="assets/lookbook-poster.jpg" data-src="assets/lookbook-loop.mp4" data-src-mobile="assets/lookbook-loop-mobile.mp4" width="960" height="640" aria-hidden="true" tabindex="-1"></video></div>
    <div class="lookbook-text"><div class="kicker dark">${headIc(IC.eye)}${bn ? "লুকবুক" : "LOOKBOOK"}</div>
      <h2>${bn ? "ঐতিহ্য আর আধুনিকতার মিলন" : "Where Heritage Meets Modern"}</h2>
      <p>${bn ? "জামদানির বুনন থেকে পাঞ্জাবির embroidery — প্রতিটা পোশাকে যত্নের ছোঁয়া। ছবিতে যা দেখছেন, হাতে পেয়েও তাই পাবেন, delivery-র সামনে দেখে নেওয়ার সুযোগসহ।"
              : "From Jamdani weaving to panjabi embroidery — every piece is made with care. What you see is what you receive."}</p>
      <div class="lookbook-btns">
        <button class="btn shine tap44" onclick="openShop('saree')">${bn ? "শাড়ি দেখুন" : "View Sarees"}</button>
        <button class="btn ghost tap44" onclick="openShop('panjabi')">${bn ? "পাঞ্জাবি দেখুন" : "View Panjabi"}</button>
      </div></div>
  </div></section>

  <section class="sec wrap">
    <div class="sec-head"><h2>${bn ? "একসঙ্গে পুরো সাজ" : "Complete the Look"}</h2></div>
    <div class="bundle-grid">
      ${BUNDLES.map(bundle => { const title = bn ? bundle.titleBn : bundle.titleEn;
          const items = bundle.ids.map(findP).filter(Boolean);
          const sum=items.reduce((x,p)=>x+p.price,0);
          return `<div class="bundle-card reveal"><h3>${title}</h3>
            <div class="bundle-imgs">${items.map(p=>`<img src="${p.img}"${imgWH(p.img)} alt="${esc(pName(p))}" loading="lazy" onclick="openProduct(${p.id})" ${keyAct(`openProduct(${p.id})`)} aria-label="${esc(pName(p))}">`).join("")}</div>
            <p>${items.map(p=>esc(pName(p))).join(" + ")}</p>
            <div class="bundle-price"><b>${money(Math.round(sum*.95))}</b> <span class="old-price">${money(sum)}</span>
              <span class="badge" style="position:static">${bn ? "সেটে -৫%" : "Bundle -5%"}</span></div>
            <p style="font-size:13px;color:var(--muted)">${esc(bn ? BUNDLE_TERMS.bn : BUNDLE_TERMS.en)}</p>
            <button class="btn gold shine block tap44" onclick="addBundle([${items.map(p=>p.id).join(",")}])">${bn?"পুরো সাজ cart-এ নিন":"Add Full Look to Cart"}</button></div>`; }).join("")}
    </div></section>

  <section class="sec wrap">
    <div class="sec-head"><h2>${t("fresh")}</h2><a class="link-more tap44" href="#" onclick="openShop('all');return false">${t("seeAll")}</a></div>
    <div class="grid">${fresh.map(cardHTML).join("")}</div></section>

  ${recent.length ? `<section class="sec wrap">
    <div class="sec-head"><h2>${bn ? "আপনি দেখেছেন" : "Recently Viewed"}</h2></div>
    <div class="grid">${recent.map(cardHTML).join("")}</div></section>` : ""}

  <section class="sec wrap"><div class="why reveal">
    <img src="assets/banner-3.jpg" width="1200" height="800" alt="${bn ? "যত্নে বোনা পোশাক" : "Carefully woven clothing"}" loading="lazy">
    <div><div class="kicker dark">${headIc(IC.shield)}${bn ? "আমাদের প্রতিশ্রুতি" : "OUR PROMISE"}</div><h2>${t("why")}</h2><p>${t("whyP")}</p>
      <div class="stats">
        <div class="stat-badge"><span class="stat-ic" aria-hidden="true">${IC.box}</span><b data-count="${S.products.reduce((a,p)=>a+(p.sold||0),0)}">0</b><span>${t("statCust")}</span></div>
        <div class="stat-badge"><span class="stat-ic" aria-hidden="true">${IC.grid}</span><b data-count="${S.products.length}">0</b><span>${t("statProd")}</span></div>
        <div class="stat-badge"><span class="stat-ic gold" aria-hidden="true">${IC.star}</span><b>${(S.products.reduce((a, p) => a + (p.rating || 0), 0) / Math.max(1, S.products.filter(p => p.rating).length)).toFixed(1)}★</b><span>${t("statRate")}</span></div>
      </div>
      <p style="font-size:13px;color:var(--muted);margin-top:8px">${bn ? "উপরের সংখ্যাগুলো Demo — আসল দোকানে আসল সংখ্যা বসবে।" : "Numbers above are demo figures — real numbers will appear in the live store."}</p>
      <p style="margin-top:16px"><button class="btn tap44" onclick="goInfo('about')">${bn ? "আমাদের সম্পর্কে জানুন" : "About Us"} →</button></p>
    </div></div></section>

  <section class="sec wrap">
    <div class="sec-head"><h2>${t("custReviews")}</h2></div>
    <p style="color:var(--muted);margin:-8px 0 16px;font-size:14px">${t("demoReviewNote")}</p>
    <div class="review-grid">${allDemoReviews().map(r => `<div class="review-card reveal">
      <div class="quote-mark" aria-hidden="true">“</div><div class="stars" style="color:#7A5E10" aria-label="${r.stars}/5">${stars(r.stars)}</div>
      <p>${esc(bn ? r.text : (r.textEn || r.text))}</p><b>${esc(bn ? r.name : (r.nameEn || r.name))}</b>
      <small style="display:block;color:var(--muted);margin-top:4px">${esc(bn ? (r.product || "") : (r.productEn || r.product || ""))} • ${esc(bn ? (r.date || "") : (r.dateEn || r.date || ""))}</small></div>`).join("")}
    </div></section>

  <section class="sec wrap">
    <div class="sec-head"><h2>${bn ? "ইনস্টাগ্রামে আমরা" : "On Instagram"}</h2>
      <a class="link-more tap44" href="${STORE_INFO.instagram}" target="_blank" rel="noopener">Instagram <small>(Demo link)</small> →</a></div>
    <div class="insta-grid">${["assets/product-01.jpg","assets/men-panjabi-1.jpg","assets/cat-jamdani.jpg","assets/men-hoodie-1.jpg","assets/product-10.jpg","assets/men-tshirt-1.jpg"]
      .map((src, i) => `<a class="insta-card reveal" href="${STORE_INFO.instagram}" target="_blank" rel="noopener"
        aria-label="${bn ? "ইনস্টাগ্রাম ছবি" : "Instagram photo"} ${i + 1} (Demo link)">
        <img src="${src}"${imgWH(src)} alt="${bn ? "পোশাকের ছবি" : "Clothing photo"} ${i + 1}" loading="lazy"><span aria-hidden="true">${IC.ig}</span></a>`).join("")}
    </div></section>

  <section class="sec wrap">
    <div class="sec-head"><h2>${bn ? "সাজের টিপস — জার্নাল" : "Style Journal"}</h2></div>
    <div class="journal-grid">
      ${[["journal1","assets/cat-jamdani.jpg",bn?"শাড়ি":"Saree",bn?"শাড়ি পরার সহজ সাজ — উৎসবের জন্য":"Easy Saree Styling for Festivals",bn?"জামদানি-সিল্কের সঙ্গে কোন blouse, কোন রং, কোন গয়না মানাবে — সহজ গাইড।":"Which blouse, colour and jewellery go with Jamdani and silk."],
         ["journal2","assets/men-panjabi-1.jpg",bn?"পাঞ্জাবি":"Panjabi",bn?"পাঞ্জাবির size ঠিকমতো বাছুন":"Choose the Right Panjabi Size",bn?"বুকের মাপ অনুযায়ী M, L, XL — ভুল size-এর ঝামেলা শেষ।":"M, L or XL by chest measurement — no more wrong sizes."],
         ["journal3","assets/men-hoodie-1.jpg",bn?"শীতের যত্ন":"Winter Care",bn?"শীতের পোশাকের যত্ন":"Caring for Winter Clothes",bn?"হুডি-সোয়েটার ধোয়া আর রাখার নিয়ম, রং থাকবে অনেকদিন।":"Washing and storing hoodies and sweaters so colours last."]]
        .map(([kind,img,tag,title,text]) => `<article class="journal-card reveal" onclick="goInfo('${kind}')"
          ${keyAct(`goInfo('${kind}')`)} aria-label="${esc(title)}">
          <img src="${img}"${imgWH(img)} alt="${esc(title)}" loading="lazy">
          <div><small>${esc(tag)} • ${bn ? "৩ মিনিটে পড়ুন (Demo লেখা)" : "3 min read (demo article)"}</small><h3>${esc(title)}</h3><p>${esc(text)}</p>
          <span class="offer-link">${bn ? "পড়ুন" : "Read"} →</span></div></article>`).join("")}
    </div></section>

  <section class="sec wrap" style="max-width:820px">
    <div class="sec-head"><h2>${t("faq")}</h2></div>
    ${allFaqs().map((f, i) => `<div class="faq-item reveal">
      <button class="faq-q tap44" aria-expanded="false" aria-controls="faq-a-${i}"
        onclick="const o=this.parentElement.classList.toggle('open');this.setAttribute('aria-expanded',o)">${esc(bn ? f.q : (f.qEn || f.q))}<span aria-hidden="true">＋</span></button>
      <div class="faq-a" id="faq-a-${i}" role="region">${esc(bn ? f.a : (f.aEn || f.a))}</div></div>`).join("")}
  </section>

  <section class="sec wrap"><div class="newsletter reveal">
    <h2>${headIc(IC.tag)}${t("newsT")}</h2><p>${t("newsP")}</p>
    <form onsubmit="subscribeNews(event,this)">
      <label class="sr-only" for="newsEmail" style="position:absolute;left:-9999px">${bn ? "আপনার email" : "Your email"}</label>
      <input id="newsEmail" name="email" type="email" autocomplete="email" required placeholder="your@email.com">
      <button class="btn gold shine tap44" type="submit">${t("newsBtn")}</button>
    </form></div></section>`;
}
function subscribeNews(e, form){
  e.preventDefault();
  const email = (form.email?.value || "").trim().toLowerCase();
  if (!validEmail(email)){ toast(S.lang === "bn" ? "সঠিক email দিন" : "Enter a valid email"); form.email?.focus(); return; }
  const list = store.get("newsletter", []);
  if (!list.includes(email)) list.push(email);
  store.set("newsletter", list);
  toast(S.lang === "bn" ? "ধন্যবাদ! Email save হয়েছে এই browser-এ (Demo)" : "Thanks! Email saved in this browser (Demo)");
  form.reset();
}
// বাড়তি FAQ (data.js-এর ৫টার সঙ্গে মিলিয়ে মোট ১০টা)
function allFaqs(){
  const din = money(S.settings.deliveryIn), dout = money(S.settings.deliveryOut);
  const extra = [
    { q:"Size না মিললে বদলানো যাবে?", a:"হ্যাঁ — অব্যবহৃত ও প্যাকেটসহ থাকলে ৭ দিনের মধ্যে অন্য size-এ বদলানো যাবে, stock থাকা সাপেক্ষে। Delivery-র সামনে দেখে নিলে সঙ্গে সঙ্গেই বদলি সহজ হয়।",
      qEn:"Can I change the size?", aEn:"Yes — unused items with packaging can be exchanged for another size within 7 days, subject to stock." },
    { q:"অগ্রিম টাকা দিতে হবে কি?", a:"না, ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দিলেই চলবে। চাইলে বিকাশ/নগদ/কার্ডে অগ্রিমও দেওয়া যায়।",
      qEn:"Do I need to pay in advance?", aEn:"No — pay cash on delivery. Advance payment via bKash/Nagad/card is optional." },
    { q:"Order বাতিল করা যাবে?", a:"Delivery-র আগে কল করে জানালে order বাতিল করা যাবে, কোনো চার্জ নেই। পণ্য হাতে পেয়ে মন বদলালে delivery charge দিতে হতে পারে।",
      qEn:"Can I cancel my order?", aEn:"Yes, call us before delivery — no charge. Refusing at the door may incur the delivery charge." },
    { q:"ঢাকার বাইরেও কি ক্যাশ অন ডেলিভারি আছে?", a:`হ্যাঁ, সারা দেশেই আছে। ঢাকায় delivery charge ${din}, ঢাকার বাইরে ${dout}; ২টা+ পণ্যে ফ্রি।`,
      qEn:"Is cash on delivery available outside Dhaka?", aEn:`Yes, nationwide. Delivery is ${din} in Dhaka and ${dout} outside; free on 2+ items.` },
    { q:"পণ্য ছেঁড়া বা ভুল এলে কী হবে?", a:"Delivery-র সামনে দেখে তখনই ফেরত দিলে টাকা দিতে হবে না। পরে বুঝলে ৭ দিনের মধ্যে জানান — exchange বা টাকা ফেরত দেওয়া হবে।",
      qEn:"What if the item is torn or wrong?", aEn:"Return it at delivery and pay nothing, or tell us within 7 days for exchange/refund." }
  ];
  const base = FAQS.map(f => ({ ...f,
    a: f.a.replace("৳70", din).replace("৳120", dout),
    aEn: (f.aEn || "").replace("৳70", din).replace("৳120", dout) }));
  const covered = [/size/i, /অগ্রিম|advance/i, /বাতিল|cancel/i, /ঢাকার বাইরে.*(cash|ক্যাশ)|cash on delivery আছে/i, /ত্রুটি|ছেঁড়া|ভুল পণ্য/];
  const fresh = extra.filter((f, i) => !base.some(b => covered[i].test(b.q + " " + (b.qEn || ""))));
  return [...base, ...fresh];
}
// Home-এর বাছাই করা Demo review — data.js-এর DEMO_REVIEWS সরাসরি
function allDemoReviews(){ return DEMO_REVIEWS; }
function toggleHeroPause(){
  S.heroPaused = !S.heroPaused;
  const b = $("#heroPause");
  if (b){ b.setAttribute("aria-pressed", String(S.heroPaused));
    b.setAttribute("aria-label", S.heroPaused
      ? (S.lang === "bn" ? "ছবি বদল আবার চালু করুন" : "Resume slideshow")
      : (S.lang === "bn" ? "ছবি বদল থামান" : "Pause slideshow"));
    b.textContent = S.heroPaused ? "▶" : "❚❚"; }
  syncHeroMotion(); restartSlider();
}
function syncHeroMotion(){
  const box = $("#heroBox"); if (!box) return;
  box.classList.toggle("paused", !!(S.heroPaused || S.heroHover || document.hidden || reducedMotion()));
}
function setSlide(i){
  S.slide = (i + t("slides").length) % t("slides").length;
  $$("#heroBox .slide").forEach((el, j) => {
    el.classList.toggle("active", j === S.slide);
    if (j === S.slide) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current");
    el.setAttribute("aria-hidden", String(j !== S.slide));
    el.tabIndex = j === S.slide ? 0 : -1;
    const btn = el.querySelector("button"); if (btn) btn.tabIndex = j === S.slide ? 0 : -1;
  });
  $$("#heroBox .hero-progress button").forEach((el, j) => {
    el.classList.toggle("active", j === S.slide);
    if (j === S.slide) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current");
  });
  syncHeroMotion();
}
function moveSlide(d){ setSlide(S.slide + d); restartSlider(); }
function restartSlider(){
  clearInterval(slideTimer); syncHeroMotion();
  // pause করা থাকলে, hover/focus থাকলে, বা reduced-motion হলে নিজে থেকে বদলাবে না
  if (S.heroPaused || reducedMotion()) return;
  slideTimer = setInterval(() => {
    if (S.view === "home" && !S.heroPaused && !S.heroHover && !document.hidden) setSlide(S.slide + 1);
  }, 4500);
}
function startCountdown(){
  clearInterval(flashTimer);
  const tick = () => {
    const el = $("#cdH"); if (!el) return;
    const end = new Date(); end.setHours(23, 59, 59, 999);
    let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
    el.textContent = String(Math.floor(s / 3600)).padStart(2, "0");
    $("#cdM").textContent = String(Math.floor(s % 3600 / 60)).padStart(2, "0");
    const secEl = $("#cdS"), secTxt = String(s % 60).padStart(2, "0");
    if (secEl && secEl.textContent !== secTxt){ secEl.textContent = secTxt;
      if (!reducedMotion() && secEl.animate)
        secEl.animate([{ transform:"scale(1.12)" }, { transform:"scale(1)" }],
          { duration:220, easing:"cubic-bezier(.22,1,.36,1)" }); }
  };
  tick(); flashTimer = setInterval(tick, 1000);
}

/* ---------- Complete the look bundle ---------- */
function addBundle(ids){
  ids.forEach(id => { const p = findP(id); if (!p || !p.stock) return;
    const ex = S.cart.find(i => i.id === id);
    if (ex) ex.qty = Math.min(p.stock, ex.qty + 1);
    else S.cart.push({ id, color:(p.colors||[])[0] || "", size:(p.sizes||[])[0] || "", qty:1 }); });
  if (!S.coupon) S.coupon = "NEJJO5";
  saveAll(); toast(S.lang === "bn" ? "পুরো সাজ কার্টে যোগ হয়েছে, সেটে ৫% ছাড় চালু" : "Full look added with 5% bundle off");
  render(); openDrawer();
}

/* ---------- Shop ---------- */
function filteredProducts(){
  let list = S.products.filter(p =>
    (S.shop.cat === "all" || productInCat(p, S.shop.cat)) && p.price <= S.shop.max &&
    (!S.shop.collection || p.gender === S.shop.collection || productInCat(p, S.shop.collection)) &&
    (!S.shop.gender || p.gender === S.shop.gender) &&
    (!S.shop.season || p.season === S.shop.season || p.season === "all") &&
    (!S.shop.color || (p.colors || []).some(c => norm(c).includes(norm(S.shop.color)))));
  if (S.shop.q) list = list.filter(p => productMatchesQuery(p, S.shop.q));
  const by = { pop:(a,b)=>b.sold-a.sold, new:(a,b)=>(b.isNew-a.isNew)||(b.id-a.id),
               low:(a,b)=>a.price-b.price, high:(a,b)=>b.price-a.price,
               rating:(a,b)=>((b.rating||0)-(a.rating||0))||((b.reviews||0)-(a.reviews||0)) };
  return list.sort(by[S.shop.sort] || by.pop);
}
function priceCap(){
  const hi = Math.max(10000, ...S.products.map(p => p.price || 0));
  return Math.ceil(hi / 500) * 500;
}
function clearFilters(){
  S.shop.q = ""; S.shop.color = ""; S.shop.gender = ""; S.shop.season = "";
  S.shop.max = 999999999; S.shop.sort = "pop"; S.shop.shown = 12; render();
}
function shopHTML(){
  const list = filteredProducts();
  const shown = list.slice(0, S.shop.shown);
  const cap = priceCap();
  const maxShown = Math.min(S.shop.max, cap);
  const filterOn = !!(S.shop.q || S.shop.color || S.shop.gender || S.shop.season || S.shop.max < cap);
  const allColors = [...new Set(S.products.flatMap(p => p.colors || []))]
    .sort((a, b) => S.products.filter(p => (p.colors||[]).includes(b)).length
                   - S.products.filter(p => (p.colors||[]).includes(a)).length);
  return `<div class="wrap">
    <div class="page-title"><h1>${S.shop.q ? `“${esc(S.shop.q)}”` : S.shop.collection ? esc(COLLECTION_NAME[S.shop.collection][S.lang === "bn" ? 0 : 1]) : S.shop.cat === "all" ? t("all") : esc(catName(S.shop.cat))}</h1>
      <p>${list.length} ${t("results")}</p></div>
    <div class="toolbar">
      <label for="sortSelect">${S.lang === "bn" ? "সাজান" : "Sort"}:</label>
      <select id="sortSelect" name="sort" autocomplete="off" class="tap44" onchange="S.shop.sort=this.value;S.shop.shown=12;render()">
        ${[["pop",t("sortPop")],["new",t("sortNew")],["low",t("sortLow")],["high",t("sortHigh")],["rating",t("sortRating")]]
          .map(([v, l]) => `<option value="${v}" ${S.shop.sort === v ? "selected" : ""}>${l}</option>`).join("")}
      </select>
      <label for="maxPriceRange">${t("maxPrice")}: <b id="maxPriceLabel">${money(maxShown)}</b></label>
      <input id="maxPriceRange" name="max-price" autocomplete="off" class="tap44" type="range" min="500" max="${cap}" step="100" value="${maxShown}"
        aria-valuetext="${money(maxShown)}"
        oninput="document.getElementById('maxPriceLabel').textContent='৳'+Number(this.value).toLocaleString('en-IN')"
        onchange="S.shop.max=Number(this.value)>=${cap}?999999999:Number(this.value);S.shop.shown=12;render()">
      <span class="filter-group">${[["","সবাই"],["women","মেয়েদের"],["men","ছেলেদের"]].map(([v,l]) =>
        `<button type="button" class="chip tap44 ${S.shop.gender===v?"active":""}" aria-pressed="${S.shop.gender===v}" onclick="S.shop.gender='${v}';S.shop.shown=12;render()">${S.lang==="bn"?l:(v==="women"?"Women":v==="men"?"Men":"All")}</button>`).join("")}</span>
      <span class="filter-group">${[["","সব ঋতু"],["winter","শীত"],["summer","গরম"]].map(([v,l]) =>
        `<button type="button" class="chip tap44 ${S.shop.season===v?"active":""}" aria-pressed="${S.shop.season===v}" onclick="S.shop.season='${v}';S.shop.shown=12;render()">${S.lang==="bn"?l:(v==="winter"?"Winter":v==="summer"?"Summer":"All seasons")}</button>`).join("")}</span>
      <span class="filter-group colour-filter" role="group" aria-label="${S.lang==="bn"?"রং অনুযায়ী খুঁজুন":"Shop by colour"}">
        ${allColors.map(c => { const n = S.products.filter(p => (p.colors||[]).some(x => norm(x).includes(norm(c)))).length;
          return `<button type="button" class="colour-dot tap44 ${S.shop.color===c?"active":""}" style="background:${colorHex(c)}"
            title="${esc(colorName(c))} (${n})" aria-pressed="${S.shop.color===c}"
            aria-label="${esc(colorName(c))} (${n})"
            onclick="S.shop.color=S.shop.color==='${c}'?'':'${c}';S.shop.shown=12;render()"></button>`; }).join("")}
      </span>
      ${S.shop.q ? `<button class="chip tap44" onclick="S.shop.q='';render()"> ${S.lang === "bn" ? "Search মুছুন" : "Clear search"}</button>` : ""}
      ${filterOn ? `<button class="chip tap44" onclick="clearFilters()"> ${S.lang === "bn" ? "সব filter মুছুন" : "Clear all filters"}</button>` : ""}
    </div>
    ${shown.length ? `<div class="grid">${shown.map(cardHTML).join("")}</div>` :
      `<div class="empty"><div class="big" aria-hidden="true">${IC.search}</div><h2 style="color:#034746;font-size:var(--fs-4);margin-bottom:4px">${t("noResult")}</h2><p>${t("noResultP")}</p>
       <p style="margin-top:16px"><button class="btn tap44" onclick="S.shop.cat='all';S.shop.collection='';clearFilters()">${t("all")}</button></p></div>`}
    ${list.length > S.shop.shown ? `<div class="loadmore">
      <button class="btn ghost tap44" onclick="loadMoreProducts(this)">${t("loadMore")} (${list.length - S.shop.shown})</button></div>` : ""}
  </div>`;
}
function loadMoreProducts(btn){
  const grid = btn.closest(".wrap")?.querySelector(".grid");
  if (grid) for (let i=0;i<4;i++){ const d=document.createElement("div"); d.className="skeleton"; grid.appendChild(d); }
  btn.disabled = true;
  setTimeout(() => { S.shop.shown += 12; render(); }, 300);
}
function openShop(cat){ S.shop.cat = cat; S.shop.collection = ""; S.shop.shown = 12; go("shop"); }
// ছেলে/মেয়ে/শীত/গরম — আলাদা collection section থেকে shop-এ যাওয়া
function openCollection(kind){ S.shop.cat = "all"; S.shop.collection = kind; S.shop.q = ""; S.shop.shown = 12; go("shop"); }
const COLLECTION_NAME = { women:["মহিলাদের কালেকশন","Women's Collection"], men:["পুরুষদের কালেকশন","Men's Collection"],
  winter:["শীতের পোশাক","Winter Collection"], summer:["গরমের পোশাক","Summer Collection"] };

/* ---------- Product view ---------- */
function openProduct(id){
  S.productId = Number(id); S.pd = { color:0, size:0, qty:1, img:0, stars:5 };
  S.recent = [Number(id), ...S.recent.filter(x => x !== Number(id))].slice(0, 8); saveAll();
  go("product");
}
function sizeGuide(){
  const bn = S.lang === "bn";
  $("#modalWrap").innerHTML = `<div class="modal">
    <div style="display:flex;justify-content:space-between;align-items:center"><h2>${headIc(IC.list)}${bn ? "সাইজ গাইড" : "Size Guide"}</h2>
    <button class="x-btn tap44" aria-label="${closeLabel()}" onclick="closeModal()"></button></div>
    <div class="table-scroll" tabindex="0" role="region" aria-label="${bn ? "সাইজের তালিকা — পাশে স্ক্রল করুন" : "Size table — scroll sideways"}"><table>
      <tr><th>${bn ? "সাইজ" : "Size"}</th><th>${bn ? "পোশাকের বুক (ইঞ্চি)" : "Garment chest"}</th><th>${bn ? "লম্বা" : "Length"}</th><th>${bn ? "কোমর (প্যান্ট)" : "Waist"}</th></tr>
      <tr><td><b>S</b></td><td>${SIZE_GUIDE.garmentChest.S}</td><td>27</td><td>28</td></tr>
      <tr><td><b>M</b></td><td>${SIZE_GUIDE.garmentChest.M}</td><td>28</td><td>30</td></tr>
      <tr><td><b>L</b></td><td>${SIZE_GUIDE.garmentChest.L}</td><td>29</td><td>32</td></tr>
      <tr><td><b>XL</b></td><td>${SIZE_GUIDE.garmentChest.XL}</td><td>30</td><td>34</td></tr>
      <tr><td><b>XXL</b></td><td>${SIZE_GUIDE.garmentChest.XXL}</td><td>31</td><td>36</td></tr>
    </table>${scrollHint()}</div>
    <p style="color:var(--muted);font-size:14px;margin-top:12px;line-height:1.7">${bn
      ? "S size এখন বেশিরভাগ পণ্যে আছে — product page-এ size বেছে নিন।"
      : "Size S is now available on most products — choose it on the product page."}</p>
    <p style="color:var(--muted);font-size:14px;margin-top:12px;line-height:1.7">${bn
      ? esc(SIZE_GUIDE.bodyToSizeBn) + " " + esc(SIZE_GUIDE.sareeBn) + " " + esc(SIZE_GUIDE.pantWaistBn) + " (Demo মাপ)"
      : esc(SIZE_GUIDE.bodyToSizeEn) + " " + esc(SIZE_GUIDE.sareeEn) + " " + esc(SIZE_GUIDE.pantWaistEn) + " (Demo measurements)"}</p>
    <div class="size-finder"><h3>${bn ? "আমার size কোনটা?" : "Find my size"}</h3>
      <label for="sfH">${bn ? "উচ্চতা (ফুট)" : "Height (ft)"}</label><input id="sfH" name="height" type="number" step="0.1" min="4" max="7" value="5.5" autocomplete="off">
      <label for="sfW">${bn ? "ওজন (কেজি)" : "Weight (kg)"}</label><input id="sfW" name="weight" type="number" min="30" max="150" value="65" autocomplete="off">
      <button class="btn tap44" onclick="findSize()">${bn ? "Size বলুন" : "Tell my size"}</button>
      <b id="sfOut" aria-live="polite"></b></div></div>`;
  showModal();
}
function findSize(){
  const h = Number(document.querySelector("#sfH")?.value || 5.5), w = Number(document.querySelector("#sfW")?.value || 65);
  const bmi = w / Math.pow(h * 0.3048, 2);
  const size = bmi < 20 ? "M" : bmi < 24 ? "L" : bmi < 28 ? "XL" : "XXL";
  const out = document.querySelector("#sfOut");
  if (out) out.textContent = (S.lang === "bn" ? "আপনার জন্য সম্ভাব্য size: " : "Your likely size: ") + size;
}
function reorder(id){
  const o = S.orders.find(x => x.id === id); if (!o) return;
  o.items.forEach(i => { const p = findP(i.id); if (!p || !p.stock) return;
    const ex = S.cart.find(c => c.id === i.id);
    if (ex) ex.qty = Math.min(p.stock, ex.qty + i.qty);
    else S.cart.push({ id:i.id, color:i.color || (p.colors||[])[0] || "", size:i.size || (p.sizes||[])[0] || "", qty:Math.min(p.stock, i.qty) }); });
  saveAll(); toast(S.lang === "bn" ? "আগের order cart-এ যোগ হয়েছে" : "Previous order added to cart"); render(); openDrawer();
}
function productHTML(){
  const p = findP(S.productId);
  if (!p) return `<div class="wrap"><div class="empty" style="margin-top:28px"><div class="big" aria-hidden="true">${IC.box}</div>
    <h1>${S.lang === "bn" ? "পণ্য পাওয়া যায়নি" : "Product not found"}</h1>
    <p style="margin-top:12px"><button class="btn tap44" onclick="openShop('all')">${t("all")}</button></p></div></div>`;
  const off = discountPct(p);
  const wished = S.wishlist.includes(p.id);
  const mine = S.myReviews[p.id] || [];
  const reviews = [...mine, ...demoReviewsFor(p)];
  const related = S.products.filter(x => productInCat(x, p.type || p.cat) && x.id !== p.id).slice(0, 4);
  const desc = productDesc(p)[S.lang];
  return `<div class="wrap">
    <div class="crumbs"><a href="#" onclick="go('home');return false">${t("home")}</a> /
      <a href="#" onclick="openShop('${p.cat}');return false">${esc(catName(p.cat))}</a> / ${esc(pName(p))}</div>
    <div class="pd">
      <div class="pd-gallery">
        <div class="main-img" onclick="zoomImg('${p.gallery[S.pd.img]}','${esc(pName(p)).replace(/'/g, "\\'")}')"
          ${keyAct(`zoomImg('${p.gallery[S.pd.img]}')`)}
          aria-label="${S.lang === "bn" ? "বড় করে দেখুন" : "Zoom image"}: ${esc(pName(p))}">
          <img class="${S.pd.imgFade ? "img-fade-in" : ""}" src="${p.gallery[S.pd.img]}"${imgWH(p.gallery[S.pd.img])} alt="${esc(pName(p))}"></div>
        <div class="thumbs" role="group" aria-label="${S.lang === "bn" ? "পণ্যের ছবি" : "Product images"}">${p.gallery.map((g, i) =>
          `<button class="tap44 ${i === S.pd.img ? "active" : ""}" aria-pressed="${i === S.pd.img}"
             aria-label="${S.lang === "bn" ? "ছবি" : "Image"} ${i + 1}: ${esc(pName(p))}"
             onclick="S.pd.img=${i};S.pd.imgFade=true;render()">
             <img src="${g}"${imgWH(g)} alt="${esc(pName(p))} — ${i + 1}" style="display:block;width:100%;height:100%;object-fit:cover"></button>`).join("")}</div>
        <p style="color:var(--muted);font-size:13px;margin-top:8px"> ${S.lang === "bn" ? "বড় করে দেখতে ছবিতে চাপ দিন" : "Tap image to zoom"}</p>
      </div>
      <div class="pd-info">
        <div class="card-cat">${esc(catName(p.cat))} • ${S.lang === "bn" ? "পণ্য কোড" : "Code"}: ${esc(p.code)}</div>
        <h1>${esc(pName(p))}</h1>
        <div class="pd-meta"><span class="stars" style="color:#7A5E10">${p.rating ? stars(p.rating) : ""}</span>
          <span style="color:#7A5E10">${p.rating ? `${p.rating} (${p.reviews + mine.length} ${t("reviews")})` : ratingText(p)}</span>
          <span>${p.stock > 0 ? ` ${t("inStock")} (${p.stock})` : ` ${t("outStock")}`}</span></div>
        <div class="pd-price"><span class="price">${money(p.price)}</span>
          ${p.old ? `<span class="old-price">${money(p.old)}</span><span class="badge" style="position:static">-${off}%</span>` : ""}</div>
        <p style="color:#33514E">${esc(desc)}</p>
        <div class="opt-label">${t("color")}: <b>${esc(colorName(p.colors[S.pd.color]))}</b></div>
        <div class="chips" role="group" aria-label="${t("color")}">${p.colors.map((c, i) =>
          `<button class="chip tap44 ${i === S.pd.color ? "active" : ""}" aria-pressed="${i === S.pd.color}" onclick="S.pd.color=${i};render()">${esc(colorName(c))}</button>`).join("")}</div>
        ${p.colors.length > 1 ? `<p style="font-size:13px;color:var(--muted);margin-top:4px">${S.lang === "bn"
          ? `ছবিতে ${esc(colorName(p.photoColor || p.colors[0]))} রং দেখানো হয়েছে — অন্য রঙের ছবি এখনো যোগ হয়নি, delivery-র সময় রং দেখে নিতে পারবেন।`
          : `Photo shows ${esc(colorName(p.photoColor || p.colors[0]))} — other colours have no photo yet; you can check the colour at delivery.`}</p>` : ""}
        <div class="opt-label">${t("size")} <button type="button" class="size-guide-link tap44" onclick="sizeGuide()"> ${S.lang === "bn" ? "সাইজ গাইড" : "Size Guide"}</button></div>
        <div class="chips" role="group" aria-label="${t("size")}">${p.sizes.map((s, i) =>
          `<button class="chip tap44 ${i === S.pd.size ? "active" : ""}" aria-pressed="${i === S.pd.size}" onclick="S.pd.size=${i};render()">${esc(sizeLabel(s))}</button>`).join("")}</div>
        ${p.sizes.includes("M") && !p.sizes.includes("S") ? `<p style="font-size:13px;color:var(--muted);margin-top:8px">${S.lang === "bn"
          ? "S size লাগলে order-এর নোটে লিখুন।" : "Need size S? Mention it in the order note."}</p>` : ""}
        <div class="opt-label">${t("qty")}</div>
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
          <span class="qty"><button class="tap44" aria-label="${S.lang === "bn" ? "পরিমাণ কমান" : "Decrease quantity"}" onclick="pdQty(-1)">−</button><b aria-live="polite">${S.pd.qty}</b><button class="tap44" aria-label="${S.lang === "bn" ? "পরিমাণ বাড়ান" : "Increase quantity"}" onclick="pdQty(1)">+</button></span>
          <b style="color:var(--primary);font-size:20px">${S.lang === "bn" ? "মোট" : "Total"}: ${money(p.price * S.pd.qty)}</b>
        </div>
        <div class="pd-actions">
          <button class="btn tap44" ${p.stock ? "" : "disabled"} onclick="addToCart(${p.id},true,event)"> ${t("addCart")}</button>
          <button class="btn order tap44" ${p.stock ? "" : "disabled"} onclick="orderNow(${p.id},true)"> ${t("orderNow")}</button>
          <button class="btn ghost tap44" onclick="toggleWish(${p.id})">${wished ? "" : ""} ${t("wishlist")}</button>
          <button class="btn ghost tap44" onclick="shareProduct(${p.id})"> ${t("share")}</button>
          <a class="btn ghost tap44" target="_blank" rel="noopener" href="${STORE_INFO.whatsapp}?text=${encodeURIComponent("আসসালামু আলাইকুম, আমি এই পণ্যটা অর্ডার করতে চাই: " + pName(p) + " — " + money(p.price) + " (" + p.code + ")")}">${IC.wa} WhatsApp</a>
          <a class="btn ghost tap44" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.href.split("#")[0] + "#product-" + p.id)}">${IC.fb} Facebook</a>
        </div>
        <div class="info-lines">
          <div> <b>${t("cod")}</b> — ${S.lang === "bn" ? "পণ্য হাতে পেয়ে টাকা দিন" : "Pay when you receive"}</div>
          <div> ${S.lang === "bn" ? "বিকাশ / নগদ / কার্ডেও payment করা যাবে" : "bKash / Nagad / Card also accepted"}</div>
          <div> ${t("delivery")}: ${S.lang === "bn" ? "ঢাকায়" : "Dhaka"} ${money(S.settings.deliveryIn)} / ${S.lang === "bn" ? "ঢাকার বাইরে" : "Outside"} ${money(S.settings.deliveryOut)}
            ${S.lang === "bn" ? "(২টা+ পণ্যে ফ্রি)" : "(Free on 2+ items)"}</div>
          <div>↩ ${S.lang === "bn" ? "ত্রুটি/ভুল পণ্যে ৭ দিনে exchange" : "7-day exchange for defects/wrong item"}</div>
        </div>
        <div class="size-rec"><h2 style="font-size:16px;margin-bottom:4px">${S.lang === "bn" ? "আমার size কোনটা?" : "Which size fits me?"}</h2>
          <p>${S.lang === "bn" ? "বুকের মাপ (ইঞ্চি) লিখুন, size বলে দিচ্ছি।" : "Enter your chest measurement in inches."}</p>
          <form class="notify-form" onsubmit="event.preventDefault();sizeRec(this)">
            <label class="sr-only" for="chestInput" style="position:absolute;left:-9999px">${S.lang === "bn" ? "বুকের মাপ ইঞ্চিতে" : "Chest measurement in inches"}</label>
            <input id="chestInput" name="chest" inputmode="numeric" autocomplete="off" placeholder="${S.lang === "bn" ? "যেমন: ৪২" : "e.g. 42"}" required>
            <button class="btn ghost tap44" type="submit">${S.lang === "bn" ? "size জানুন" : "Find size"}</button>
            <span id="sizeRecOut" aria-live="polite"></span></form></div>
        <div class="notify-box"><h2 style="font-size:16px;margin-bottom:4px">${p.stock > 0
            ? (S.lang === "bn" ? "Stock শেষ হলে জানাবো" : "Notify me when back in stock")
            : (S.lang === "bn" ? "Stock শেষ — আবার এলে জানাবো" : "Out of stock — notify me")}</h2>
          <p>${S.lang === "bn" ? "মোবাইল নম্বর দিন, এই পণ্য আবার stock-এ এলে জানিয়ে দেব।" : "Leave your mobile number and we will tell you when it is back."}</p>
          <form class="notify-form" onsubmit="notifyStock(event,${p.id})">
            <label class="sr-only" for="notifyPhone" style="position:absolute;left:-9999px">${S.lang === "bn" ? "মোবাইল নম্বর" : "Mobile number"}</label>
            <input id="notifyPhone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="01XXXXXXXXX" required>
            <button class="btn tap44" type="submit">${S.lang === "bn" ? "জানাবেন" : "Notify me"}</button></form></div>
      </div>
    </div>

    <div class="panel spec-panel" style="margin-bottom:20px"><h2>${t("desc")}</h2>
      <p style="color:#33514E">${esc(desc)}</p>
      ${(() => { const sp = productSpec(p); const bn2 = S.lang === "bn"; return `
      <div class="spec-grid">
        <div><small>${bn2 ? "কাপড়" : "Fabric"}</small><b>${esc(bn2 ? sp.fabric : sp.fabricEn)}</b></div>
        <div><small>${bn2 ? "মাপ ও Fit" : "Size & Fit"}</small><b>${esc(bn2 ? sp.fit : sp.fitEn)}</b></div>
        <div><small>${bn2 ? "রং" : "Colours"}</small><b>${esc(p.colors.map(colorName).join(", "))}</b></div>
        <div><small>${bn2 ? "পণ্য কোড" : "SKU"}</small><b>${esc(p.code)}</b></div>
        <div><small>${bn2 ? "বিক্রি হয়েছে" : "Sold"}</small><b>${p.sold}+</b></div>
        <div><small>${bn2 ? "স্টক" : "Stock"}</small><b>${p.stock} ${bn2 ? "টা" : "pcs"}</b></div>
      </div>
      <p style="color:#33514E;margin-top:12px"> <b>${bn2 ? "যত্ন" : "Care"}:</b> ${bn2 ? esc(sp.care) : esc(sp.careEn)}
        ${bn2 ? "রঙে ছবির সঙ্গে আলোর কারণে সামান্য পার্থক্য হতে পারে।" : "Slight colour variation may occur due to lighting."}</p>
      <p style="color:#33514E;margin-top:8px"> <b>${bn2 ? "ডেলিভারি:" : "Delivery:"}</b> ${bn2 ? "ঢাকায় ১–২ দিন, বাইরে ২–৪ দিন। ২টা+ পণ্যে delivery ফ্রি।" : "Dhaka 1–2 days, outside 2–4 days. Free on 2+ items."}
        ↩ <b>${bn2 ? "ফেরত:" : "Return:"}</b> ${bn2 ? "ত্রুটি/ভুল পণ্যে ৭ দিনে exchange।" : "7-day exchange for defects."}</p>
      <p style="color:var(--muted);font-size:13px;margin-top:8px">${esc(bn2 ? (sp.specNote || "") : (sp.specNoteEn || ""))}
        ${bn2 ? "বিক্রি, stock ও rating-এর সংখ্যাও Demo data।" : "Sold, stock and rating numbers are demo data too."}</p>`; })()}
    </div>

    <div class="panel" style="margin-bottom:24px"><h2>${t("reviews")} (${p.reviews + mine.length})</h2>
      <p style="color:var(--muted);font-size:14px;margin-bottom:8px">${t("demoReviewNote")}</p>
      ${reviews.map(r => `<div class="review"><div class="review-head"><b>${esc(S.lang === "bn" ? r.name : (r.nameEn || r.name))}</b>
        <span class="stars" style="color:#7A5E10" aria-label="${r.stars}/5">${stars(r.stars)}</span></div>
        <p>${esc(S.lang === "bn" ? r.text : (r.textEn || r.text))}</p>
        <small style="color:var(--muted)">${esc(S.lang === "bn" ? (r.date || "") : (r.dateEn || r.date || ""))}</small></div>`).join("")}
      <h3 style="margin:20px 0 12px">${t("writeReview")}</h3>
      <form class="form-grid" onsubmit="submitReview(event,${p.id})">
        <div class="star-pick" id="starPick" role="group" aria-label="${S.lang === "bn" ? "রেটিং বাছুন" : "Choose rating"}">${[1,2,3,4,5].map(n =>
          `<button type="button" class="tap44 ${n <= S.pd.stars ? "on" : ""}" aria-pressed="${S.pd.stars === n}"
            aria-label="${n} ${S.lang === "bn" ? "স্টার" : "stars"}" onclick="S.pd.stars=${n};render()">★</button>`).join("")}</div>
        <div class="field"><label for="reviewName">${S.lang === "bn" ? "আপনার নাম" : "Your name"} *</label>
          <input id="reviewName" name="rname" autocomplete="name" required placeholder="${S.lang === "bn" ? "নাম লিখুন" : "Your name"}"></div>
        <div class="field"><label for="reviewText">${S.lang === "bn" ? "আপনার অভিজ্ঞতা" : "Your experience"} *</label>
          <textarea id="reviewText" name="rtext" autocomplete="off" required rows="3" placeholder="${S.lang === "bn" ? "পণ্যটা কেমন লেগেছে লিখুন…" : "How was the product?"}"></textarea></div>
        <button class="btn tap44" type="submit">${S.lang === "bn" ? "রিভিউ পাঠান" : "Submit Review"}</button>
      </form></div>

    <div class="panel qa-panel" style="margin-bottom:24px"><h2>${S.lang === "bn" ? "পণ্য নিয়ে প্রশ্ন" : "Questions about this product"}</h2>
      ${(S.qa[p.id] || []).map(q => `<div class="qa-item"><b>${esc(q.name)}:</b> ${esc(q.q)}
        ${q.a ? `<p class="qa-answer">Nejjo Fashion: ${esc(q.a)}</p>` : `<p class="qa-wait">${S.lang === "bn" ? "উত্তর শীঘ্রই দেওয়া হবে (Demo)" : "Answer coming soon (Demo)"}</p>`}</div>`).join("")
        || `<p style="color:var(--muted)">${S.lang === "bn" ? "এখনো কোনো প্রশ্ন নেই। প্রথম প্রশ্নটা আপনিই করুন।" : "No questions yet. Ask the first one."}</p>`}
      <form class="qa-form" onsubmit="askQuestion(event,${p.id})">
        <label class="sr-only" for="qaName" style="position:absolute;left:-9999px">${S.lang === "bn" ? "আপনার নাম" : "Your name"}</label>
        <input id="qaName" name="qname" autocomplete="name" placeholder="${S.lang === "bn" ? "আপনার নাম" : "Your name"}" required>
        <label class="sr-only" for="qaText" style="position:absolute;left:-9999px">${S.lang === "bn" ? "আপনার প্রশ্ন" : "Your question"}</label>
        <input id="qaText" name="qtext" autocomplete="off" placeholder="${S.lang === "bn" ? "প্রশ্ন লিখুন — যেমন: কাপড়টা কি সুতি?" : "Ask a question"}" required>
        <button class="btn tap44" type="submit">${S.lang === "bn" ? "প্রশ্ন পাঠান" : "Ask"}</button></form></div>

    <div class="sticky-buy"><div><span class="sticky-price"><b>${money(p.price)}</b>${p.old ? `<span class="old-price">${money(p.old)}</span>` : ""}</span>
      <small>${p.stock > 0 ? t("inStock") : t("outStock")}</small></div>
      <button class="btn tap44" ${p.stock ? "" : "disabled"} onclick="addToCart(${p.id},true,event)">${t("addCart")}</button>
      <button class="btn order tap44" ${p.stock ? "" : "disabled"} onclick="orderNow(${p.id},true)">${t("orderNow")}</button></div>
    ${related.length ? `<section class="sec" style="padding-top:4px">
      <div class="sec-head"><h2>${t("related")}</h2></div>
      <div class="grid">${related.map(cardHTML).join("")}</div></section>` : ""}
  </div>`;
}
function sizeRec(form){
  const raw = form.chest.value.replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d));
  const n = Number(raw.replace(/[^0-9]/g, ""));
  const out = document.querySelector("#sizeRecOut"); if (!out) return;
  if (!n || n < 30 || n > 60){ out.textContent = S.lang === "bn" ? "সঠিক মাপ লিখুন (৩০–৬০)" : "Enter 30–60"; return; }
  const size = n <= 36 ? "S" : n <= 38 ? "M" : n <= 40 ? "L" : n <= 42 ? "XL" : "XXL";
  out.textContent = (S.lang === "bn" ? "আপনার size: " : "Your size: ") + size;
}
function notifyStock(e, id){
  e.preventDefault();
  const phone = normalizePhone(e.target.phone.value);
  if (!validPhone(phone)){ toast(S.lang === "bn" ? "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX বা +8801XXXXXXXXX)" : "Enter a valid mobile number"); return; }
  if (!S.notify.some(x => x.id === id && x.phone === phone)) S.notify.push({ id, phone, date: new Date().toISOString().slice(0,10) });
  saveAll(); e.target.reset();
  toast(S.lang === "bn" ? "ধন্যবাদ! Stock এলে জানিয়ে দেব" : "Thanks! We will notify you");
}
function pdQty(d){
  const p = findP(S.productId);
  S.pd.qty = Math.max(1, Math.min(p ? p.stock || 1 : 1, S.pd.qty + d)); render();
}
function zoomImg(src, name){
  const p = findP(S.productId);
  const label = name || (p ? pName(p) : (S.lang === "bn" ? "পণ্যের ছবি" : "Product image"));
  $("#modalWrap").innerHTML = `<div class="modal wide">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <h2>${S.lang === "bn" ? "বড় ছবি" : "Zoom"}</h2>
      <button class="x-btn tap44" aria-label="${closeLabel()}" onclick="closeModal()"></button></div>
    <img class="zoom-img" src="${src}"${imgWH(src)} alt="${esc(label)}"></div>`;
  showModal();
}
let lastFocusEl = null;
function showModal(){
  const wrap = $("#modalWrap");
  clearTimeout(wrap._closeT); wrap.classList.remove("closing");
  if (!wrap.classList.contains("show")) lastFocusEl = document.activeElement;
  wrap.setAttribute("role", "dialog");
  wrap.setAttribute("aria-modal", "true");
  const h = wrap.querySelector("h2, h1");
  if (h){ h.id = h.id || "modalTitle"; wrap.setAttribute("aria-labelledby", h.id); }
  else wrap.setAttribute("aria-label", S.lang === "bn" ? "জানালা" : "Dialog");
  wrap.classList.add("show");
  const modal = wrap.querySelector(".modal");
  if (modal){ modal.tabIndex = -1; setTimeout(() => modal.focus({ preventScroll:true }), 30); }
}
function closeModal(){
  const wrap = $("#modalWrap");
  const was = wrap.classList.contains("show");
  if (!was){ wrap.innerHTML = ""; return; }
  wrap.removeAttribute("aria-modal");
  if (was && lastFocusEl && document.contains(lastFocusEl)) lastFocusEl.focus({ preventScroll:true });
  lastFocusEl = null;
  if (reducedMotion()){ wrap.classList.remove("show"); wrap.innerHTML = ""; return; }
  wrap.classList.add("closing");
  clearTimeout(wrap._closeT);
  wrap._closeT = setTimeout(() => { wrap.classList.remove("show", "closing"); wrap.innerHTML = ""; }, 200);
}
function shareProduct(id){
  const url = location.href.split("#")[0] + "#product-" + id;
  if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast(t("linkCopied")), () => toast(url));
  else toast(url);
}
function submitReview(e, id){
  e.preventDefault();
  const f = e.target;
  (S.myReviews[id] = S.myReviews[id] || []).unshift(
    { name: f.rname.value.trim(), stars: S.pd.stars, text: f.rtext.value.trim(),
      date: new Date().toLocaleDateString("en-GB") });
  saveAll(); toast(S.lang === "bn" ? "ধন্যবাদ! রিভিউ যোগ হয়েছে " : "Thanks! Review added "); render();
}

function askQuestion(e, id){
  e.preventDefault(); const f = e.target;
  (S.qa[id] = S.qa[id] || []).unshift({ name:f.qname.value.trim(), q:f.qtext.value.trim(), a:"" });
  saveAll(); toast(S.lang === "bn" ? "প্রশ্ন পাঠানো হয়েছে, ধন্যবাদ" : "Question sent, thank you"); render();
}

/* ---------- Cart ---------- */
function addToCart(id, fromProduct, ev){
  const p = findP(id); if (!p || !p.stock) return;
  const color = fromProduct ? p.colors[S.pd.color] : p.colors[0];
  const size  = fromProduct ? p.sizes[S.pd.size] : p.sizes[0];
  const qty   = fromProduct ? S.pd.qty : 1;
  const found = S.cart.find(i => i.id === id && i.color === color && i.size === size);
  if (found) found.qty = Math.min(p.stock, found.qty + qty);
  else S.cart.push({ id, color, size, qty });
  saveAll(); renderChrome(); toast(t("added"));
  const btn = ev && ev.currentTarget;
  if (btn && !btn.disabled){ const old = btn.innerHTML;
    btn.classList.add("added-check"); btn.innerHTML = "✓ " + (S.lang === "bn" ? "যোগ হয়েছে" : "Added");
    setTimeout(() => { btn.classList.remove("added-check"); btn.innerHTML = old; }, 900); }
  flyToCart(ev); clearTimeout(window._drawerT); window._drawerT = setTimeout(openDrawer, 500);
}
function flyToCart(ev){
  try{
    if (!ev || reducedMotion()) return;
    const card = ev.target.closest(".card, .pd, .quick-modal, .chat-product");
    const img = card && card.querySelector("img");
    const target = document.querySelector(".cart-btn") || document.querySelector(".bottombar");
    if (!img || !target) return;
    const r1 = img.getBoundingClientRect(), r2 = target.getBoundingClientRect();
    const clone = img.cloneNode();
    clone.className = "fly-img";
    clone.style.cssText = `left:${r1.left}px;top:${r1.top}px;width:${Math.min(90, r1.width)}px;height:${Math.min(110, r1.height)}px`;
    document.body.appendChild(clone);
    requestAnimationFrame(() => {
      clone.style.transform = `translate(${r2.left + r2.width / 2 - r1.left - 20}px, ${r2.top - r1.top}px) scale(.18) rotate(8deg)`;
      clone.style.opacity = ".25";
    });
    setTimeout(() => { clone.remove();
      const b = document.querySelector(".cart-btn"); if (b){ b.classList.add("bounce"); setTimeout(() => b.classList.remove("bounce"), 450); }
    }, 470);
  }catch(e){}
}
function orderNow(id, fromProduct){
  const p = findP(id); if (!p || !p.stock) return;
  const color = fromProduct ? p.colors[S.pd.color] : p.colors[0];
  const size  = fromProduct ? p.sizes[S.pd.size] : p.sizes[0];
  const qty   = fromProduct ? S.pd.qty : 1;
  const found = S.cart.find(i => i.id === id && i.color === color && i.size === size);
  if (found) found.qty = Math.min(p.stock, Math.max(found.qty, qty));
  else S.cart.push({ id, color, size, qty });
  saveAll(); go("checkout");
}
function cartTotals(area){
  const sub = S.cart.reduce((a, i) => a + (findP(i.id)?.price || 0) * i.qty, 0);
  const couponDisc = S.coupon ? Math.round(sub * (COUPONS[S.coupon] || 0) / 100) : 0;
  const pointsDisc = S.usePoints ? Math.min(S.points, 200, Math.max(0, sub - couponDisc)) : 0;
  const disc = couponDisc + pointsDisc;
  const qty = cartCount();
  let del = qty === 0 ? 0 : qty >= 2 ? 0
    : (area || S.checkout.area) === "in" ? S.settings.deliveryIn : S.settings.deliveryOut;
  return { sub, disc, couponDisc, pointsDisc, del, total: sub - disc + del, qty };
}
function cartItemsHTML(inDrawer){
  if (!S.cart.length) return `<div class="empty"><div class="big" aria-hidden="true">${IC.cart}</div>
    <h3>${t("emptyCart")}</h3><p>${t("emptyCartP")}</p>
    <p style="margin-top:16px"><button class="btn tap44" onclick="closeDrawer();openShop('all')">${t("startShop")}</button></p></div>`;
  return S.cart.map((i, idx) => { const p = findP(i.id); if (!p) return ""; return `
    <div class="cart-item"><img src="${p.img}"${imgWH(p.img)} alt="${esc(pName(p))}">
      <div class="grow"><h3>${esc(pName(p))}</h3>
        <div class="muted">${esc(colorName(i.color))} • ${esc(sizeLabel(i.size))} • ${money(p.price)}</div>
        <div class="row">
          <span class="qty small"><button class="tap44" aria-label="${S.lang === "bn" ? "পরিমাণ কমান" : "Decrease quantity"}: ${esc(pName(p))}" onclick="cartQty(${idx},-1)">−</button><b aria-live="polite">${i.qty}</b>
            <button class="tap44" aria-label="${S.lang === "bn" ? "পরিমাণ বাড়ান" : "Increase quantity"}: ${esc(pName(p))}" onclick="cartQty(${idx},1)">+</button></span>
          <b style="color:var(--primary)">${money(p.price * i.qty)}</b>
          <button class="remove-btn tap44" aria-label="${S.lang === "bn" ? "কার্ট থেকে বাদ দিন" : "Remove from cart"}: ${esc(pName(p))}" onclick="cartRemove(${idx})">${headIc(IC.trash)}${S.lang === "bn" ? "বাদ দিন" : "Remove"}</button>
        </div></div></div>`; }).join("");
}
function summaryHTML(withCoupon){
  const x = cartTotals();
  return `<div class="sum-row"><span>${t("subtotal")} (${x.qty})</span><b>${money(x.sub)}</b></div>
    ${x.couponDisc ? `<div class="sum-row"><span>${t("discount")} (${esc(S.coupon)})</span><b style="color:var(--success)">− ${money(x.couponDisc)}</b></div>` : ""}
    ${x.pointsDisc ? `<div class="sum-row"><span>${S.lang === "bn" ? "লয়্যালটি পয়েন্ট" : "Loyalty points"}</span><b style="color:var(--success)">− ${money(x.pointsDisc)}</b></div>` : ""}
    <label class="points-row"><input type="checkbox" id="usePoints" name="use-points" autocomplete="off" aria-label="${S.lang === "bn" ? "Loyalty point ব্যবহার করুন" : "Use loyalty points"}" ${S.usePoints ? "checked" : ""} onchange="S.usePoints=this.checked;render()">
      <span>${S.lang === "bn"
        ? `লয়্যালটি পয়েন্ট ব্যবহার করুন (${S.points} পয়েন্ট = ${money(Math.min(S.points,200))} পর্যন্ত ছাড়, Demo)`
        : `Use loyalty points (${S.points} points = up to ${money(Math.min(S.points,200))} off, Demo)`}</span></label>
    <div class="sum-row"><span>${t("delivery")}</span>
      ${x.del === 0 && x.qty ? `<span class="free">${t("free")} </span>` : `<b>${money(x.del)}</b>`}</div>
    ${x.qty === 1 ? `<p style="font-size:13px;color:var(--muted)">${S.lang === "bn"
      ? "আর ১টা পণ্য যোগ করলেই delivery ফ্রি!" : "Add 1 more item for free delivery!"}</p>
      <div class="free-progress"><i style="width:55%"></i></div>` : ""}
    ${x.qty >= 2 ? `<div class="free-progress full"><i style="width:100%"></i></div>` : ""}
    ${withCoupon ? `<div class="coupon-row">
      <label class="sr-only" for="couponInput" style="position:absolute;left:-9999px">${S.lang === "bn" ? "কুপন কোড" : "Coupon code"}</label>
      <input id="couponInput" name="coupon" autocomplete="off" placeholder="${S.lang === "bn" ? "কুপন কোড (WELCOME10)" : "Coupon code (WELCOME10)"}" value="${esc(S.coupon || "")}">
      <button class="btn ghost tap44" onclick="applyCoupon()">${S.lang === "bn" ? "লাগান" : "Apply"}</button></div>
      <details class="coupon-info"><summary class="tap44">${S.lang === "bn" ? "Coupon-এর শর্ত দেখুন" : "Coupon terms"}</summary>
        <ul>${COUPON_INFO.map(c => `<li><b>${esc(c.code)}</b> — ${esc(S.lang === "bn" ? c.bn : c.en)}</li>`).join("")}</ul></details>` : ""}
    <div class="sum-row total"><span>${t("total")}</span><span>${money(x.total)}</span></div>`;
}
function applyCoupon(){
  const code = ($("#couponInput").value || "").trim().toUpperCase();
  if (COUPONS[code]){ S.coupon = code; toast(` ${COUPONS[code]}% ${t("discount")} ${S.lang === "bn" ? "পেয়েছেন!" : "applied!"}`); }
  else { S.coupon = null; toast(S.lang === "bn" ? "Coupon code ঠিক নয়" : "Invalid coupon code"); }
  saveAll(); render(); if ($("#cartDrawer").classList.contains("show")) openDrawer();
}
function cartQty(idx, d){
  const i = S.cart[idx], p = findP(i.id);
  i.qty = Math.max(1, Math.min(p ? Math.max(1, p.stock) : 99, i.qty + d));
  saveAll(); render(); if ($("#cartDrawer").classList.contains("show")) openDrawer();
}
function cartRemove(idx){
  S.cart.splice(idx, 1); if (!S.cart.length) S.coupon = null;
  saveAll(); toast(t("removed")); render();
  if ($("#cartDrawer").classList.contains("show")) openDrawer();
}
let drawerReturnFocus = null;
function openDrawer(){
  const x = cartTotals();
  const drawer = $("#cartDrawer");
  const wasOpen = drawer.classList.contains("show");
  const activeLabel = wasOpen ? document.activeElement?.getAttribute?.("aria-label") : null;
  if (!wasOpen) drawerReturnFocus = document.activeElement;
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-label", t("cart"));
  drawer.innerHTML = `
    <div class="drawer-head"><h2 id="drawerTitle"> ${t("cart")} (${cartCount()})</h2>
      <button class="x-btn tap44" aria-label="${closeLabel()}" onclick="closeDrawer()"></button></div>
    <div class="drawer-body">${cartItemsHTML(true)}</div>
    ${S.cart.length ? `<div class="drawer-foot">${summaryHTML(false)}
      <button class="btn block tap44" style="margin-top:12px" onclick="closeDrawer();go('checkout')">${t("checkout")} →</button>
      <button class="btn ghost block tap44" style="margin-top:8px" onclick="closeDrawer();go('cart')">${S.lang === "bn" ? "কার্ট page দেখুন" : "View Cart Page"}</button>
    </div>` : ""}`;
  drawer.classList.remove("closing");
  drawer.classList.add("show"); $("#overlay").classList.add("show");
  if (wasOpen && activeLabel){
    const again = drawer.querySelector(`[aria-label="${CSS.escape(activeLabel)}"]`);
    if (again) again.focus({ preventScroll:true });
  } else if (!wasOpen){
    setTimeout(() => drawer.querySelector(".x-btn")?.focus({ preventScroll:true }), 30);
  }
}
function closeDrawer(){
  clearTimeout(window._drawerT);
  const drawer = $("#cartDrawer");
  const was = drawer.classList.contains("show");
  if (was && !reducedMotion()) drawer.classList.add("closing");
  drawer.classList.remove("show"); $("#overlay").classList.remove("show");
  setTimeout(() => drawer.classList.remove("closing"), 320);
  drawer.removeAttribute("aria-modal");
  if (was && drawerReturnFocus && document.contains(drawerReturnFocus) &&
      !drawer.contains(document.activeElement))
    drawerReturnFocus.focus({ preventScroll:true });
  drawerReturnFocus = null;
}
function cartHTML(){
  return `<div class="wrap"><div class="page-title"><h1>${headIc(IC.cart)}${t("cart")}</h1></div>
    <div class="two-col"><div><h2 style="position:absolute;left:-9999px">${S.lang === "bn" ? "কার্টের পণ্য" : "Cart items"}</h2>${cartItemsHTML(false)}
      ${S.cart.length ? `<button class="btn ghost tap44" onclick="openShop('all')">← ${t("continueShop")}</button>` : ""}</div>
    <aside class="summary"><h2>${S.lang === "bn" ? "হিসাব" : "Summary"}</h2>${summaryHTML(true)}
      <button class="btn block tap44" style="margin-top:16px" ${S.cart.length ? "" : "disabled"}
        onclick="go('checkout')">${t("checkout")} →</button></aside></div></div>`;
}

/* ---------- Checkout + payment (Demo) ---------- */
const PAY = {
  cod:  { bn:"ক্যাশ অন ডেলিভারি", en:"Cash on Delivery", ic:IC.cash, d_bn:"পণ্য হাতে পেয়ে টাকা দিন", d_en:"Pay when you receive" },
  bkash:{ bn:"বিকাশ", en:"bKash", ic:IC.phone, d_bn:"বিকাশে অগ্রিম payment (Demo)", d_en:"Advance payment via bKash (Demo)" },
  nagad:{ bn:"নগদ", en:"Nagad", ic:IC.wallet, d_bn:"নগদে অগ্রিম payment (Demo)", d_en:"Advance payment via Nagad (Demo)" },
  card: { bn:"কার্ড", en:"Card", ic:IC.card, d_bn:"Visa / Mastercard (Demo)", d_en:"Visa / Mastercard (Demo)" }
};
function checkoutHTML(){
  if (!S.cart.length) return `<div class="wrap"><div class="empty" style="margin-top:32px">
    <div class="big" aria-hidden="true">${IC.cart}</div><h1>${t("emptyCart")}</h1><p>${t("emptyCartP")}</p>
    <p style="margin-top:16px"><button class="btn tap44" onclick="openShop('all')">${t("startShop")}</button></p></div></div>`;
  const u = S.user || {}; const cf = S.coForm;
  // জেলা অনুযায়ী delivery এলাকা/charge ঠিক হবে — অমিল হবে না
  S.checkout.area = (cf.district || "ঢাকা") === "ঢাকা" ? "in" : "out";
  const payOptions = Object.keys(PAY).filter(k => S.settings.payments[k]);
  if (!payOptions.includes(S.checkout.pay)) S.checkout.pay = payOptions[0] || "cod";
  return `<div class="wrap"><div class="page-title"><h1>${S.lang === "bn" ? "অর্ডার করুন" : "Checkout"}</h1>
    <p>${S.lang === "bn" ? "নাম, মোবাইল আর ঠিকানা দিলেই অর্ডার হয়ে যাবে — account লাগবে না।"
                         : "Name, mobile and address — no account needed."}</p></div>
  <div class="two-col">
    <form class="panel form-grid" id="checkoutForm" onsubmit="submitOrder(event)" novalidate>
      <div class="field" id="f-name"><label for="coName">${S.lang === "bn" ? "আপনার নাম" : "Your name"} *</label>
        <input id="coName" name="name" autocomplete="name" aria-describedby="err-name" oninput="S.coForm.name=this.value;saveAll()" value="${esc(cf.name || u.name || "")}" placeholder="${S.lang === "bn" ? "যেমন: রহিম উদ্দিন" : "e.g. Rahim Uddin"}">
        <div class="err" id="err-name" role="alert">${S.lang === "bn" ? "নাম লিখুন" : "Please enter your name"}</div></div>
      <div class="field" id="f-phone"><label for="coPhone">${S.lang === "bn" ? "মোবাইল নম্বর" : "Mobile number"} *</label>
        <input id="coPhone" name="phone" type="tel" autocomplete="tel" inputmode="tel" aria-describedby="err-phone" oninput="S.coForm.phone=this.value;saveAll()" value="${esc(cf.phone || u.phone || "")}" placeholder="01XXXXXXXXX / +8801XXXXXXXXX">
        <div class="err" id="err-phone" role="alert">${S.lang === "bn" ? "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX বা +8801XXXXXXXXX)" : "Enter a valid mobile number (01XXXXXXXXX or +8801XXXXXXXXX)"}</div></div>
      <div class="field" id="f-email"><label for="coEmail">Email (${S.lang === "bn" ? "না দিলেও চলবে" : "optional"})</label>
        <input id="coEmail" name="email" type="email" autocomplete="email" aria-describedby="err-email" oninput="S.coForm.email=this.value;saveAll()" value="${esc(cf.email || u.email || "")}" placeholder="your@email.com">
        <div class="err" id="err-email" role="alert">${S.lang === "bn" ? "Email-এর ধরন ঠিক নয় — যেমন name@example.com" : "Email looks wrong — e.g. name@example.com"}</div></div>
      <div class="field" id="f-address"><label for="coAddress">${S.lang === "bn" ? "সম্পূর্ণ ঠিকানা" : "Full address"} *</label>
        <textarea id="coAddress" name="address" rows="2" autocomplete="street-address" aria-describedby="err-address" oninput="S.coForm.address=this.value;saveAll()" placeholder="${S.lang === "bn" ? "বাসা/হোল্ডিং, রোড, এলাকা" : "House, road, area"}">${esc(cf.address || "")}</textarea>
        <div class="err" id="err-address" role="alert">${S.lang === "bn" ? "ঠিকানা লিখুন" : "Please enter your address"}</div></div>
      <div class="field"><label for="coDistrict">${S.lang === "bn" ? "জেলা" : "District"}</label>
        <select id="coDistrict" name="district" autocomplete="address-level1" onchange="S.coForm.district=this.value;S.checkout.area=this.value==='ঢাকা'?'in':'out';saveAll();render()">${DISTRICTS.map(d => `<option value="${d}" ${cf.district === d ? "selected" : ""}>${districtLabel(d)}</option>`).join("")}</select></div>
      <div><div class="opt-label" style="margin-top:0px">${S.lang === "bn" ? "ডেলিভারি এলাকা" : "Delivery area"} *</div>
        <div style="display:grid;gap:8px">
          ${[["in", S.lang === "bn" ? "ঢাকার ভিতরে" : "Inside Dhaka", S.settings.deliveryIn],
             ["out", S.lang === "bn" ? "ঢাকার বাইরে" : "Outside Dhaka", S.settings.deliveryOut]].map(([v, l, c]) =>
            `<label class="radio-card ${S.checkout.area === v ? "active" : ""}">
              <input type="radio" id="area-${v}" name="area" autocomplete="off" value="${v}" ${S.checkout.area === v ? "checked" : ""}
                onchange="setCheckoutArea('${v}')">
              <span><b>${l}</b><small>${t("delivery")}: ${money(c)}${cartCount() >= 2 ? " • " + t("free") + " " : ""}</small></span></label>`).join("")}
        </div>
        <p style="font-size:13px;color:var(--muted);margin-top:8px">${S.lang === "bn"
          ? "Delivery charge জেলা অনুযায়ী ঠিক হয় — জেলা বদলালে এলাকাও বদলে যাবে।"
          : "Delivery charge follows your district — changing district updates the area."}</p></div>
      <div><div class="opt-label">${S.lang === "bn" ? "Payment বাছুন" : "Choose payment"} *</div>
        <div class="pay-grid">${payOptions.map(k =>
          `<label class="radio-card ${S.checkout.pay === k ? "active" : ""}">
            <input type="radio" id="pay-${k}" name="pay" autocomplete="off" value="${k}" ${S.checkout.pay === k ? "checked" : ""}
              onchange="S.checkout.pay='${k}';render()">
            <span><b>${PAY[k].ic} ${PAY[k][S.lang]}</b><small>${PAY[k]["d_" + S.lang]}</small></span></label>`).join("")}
        </div>
        ${S.checkout.pay !== "cod" ? `<div class="demo-note">ℹ ${S.lang === "bn"
          ? "এটা Demo payment — আসল টাকা কাটবে না, PIN/OTP/card নম্বর চাওয়া হবে না।"
          : "Demo payment — no real money, no PIN/OTP/card number asked."}</div>` : ""}</div>
      <div class="field"><label for="coLandmark">${S.lang === "bn" ? "কাছের পরিচিত জায়গা (Landmark)" : "Nearby landmark"}</label>
        <input id="coLandmark" name="landmark" autocomplete="off" oninput="S.coForm.landmark=this.value;saveAll()" value="${esc(cf.landmark || "")}"
          placeholder="${S.lang === "bn" ? "যেমন: বাজারের পাশে, মসজিদের সামনে" : "e.g. Near the market"}"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div class="field"><label for="coSlot">${S.lang === "bn" ? "Delivery-র সময়" : "Delivery time"}</label>
          <select id="coSlot" name="slot" autocomplete="off" onchange="S.coForm.slot=this.value;saveAll()">
            ${["যেকোনো সময়","সকাল ৯টা – দুপুর ১টা","দুপুর ১টা – বিকাল ৫টা","বিকাল ৫টা – রাত ৯টা"]
              .map(s => `<option value="${s}" ${cf.slot === s ? "selected" : ""}>${slotLabel(s)}</option>`).join("")}</select></div>
        <label class="radio-card ${cf.gift ? "active" : ""}" style="align-self:end">
          <input type="checkbox" id="coGift" name="gift" autocomplete="off" ${cf.gift ? "checked" : ""} onchange="S.coForm.gift=this.checked;saveAll();render()">
          <span><b>${headIc(IC.gift)}${S.lang === "bn" ? "গিফট মোড়ক" : "Gift wrap"}</b><small>${S.lang === "bn" ? "Demo-তে ফ্রি" : "Free in demo"}</small></span></label>
      </div>
      <div class="field"><label for="coNote">${S.lang === "bn" ? "নোট (না দিলেও চলবে)" : "Note (optional)"}</label>
        <textarea id="coNote" name="note" autocomplete="off" rows="2" placeholder="${S.lang === "bn" ? "বিশেষ কিছু জানাতে চাইলে লিখুন" : "Anything we should know"}" oninput="S.coForm.note=this.value;saveAll()">${esc(cf.note || "")}</textarea></div>
      <button class="btn block tap44" type="submit" style="padding:16px">
        ${S.lang === "bn" ? "অর্ডার নিশ্চিত করুন" : "Confirm Order"} — ${money(cartTotals().total)}</button>
    </form>
    <aside class="summary"><h2>${S.lang === "bn" ? "অর্ডারের হিসাব" : "Order Summary"}</h2>
      ${S.cart.map(i => { const p = findP(i.id); return p ?
        `<div class="sum-row"><span>${esc(pName(p))} × ${i.qty}</span><b>${money(p.price * i.qty)}</b></div>` : ""; }).join("")}
      <div style="border-top:1px solid var(--border);margin-top:8px;padding-top:4px">${summaryHTML(true)}</div>
    </aside>
  </div></div>`;
}
function slotLabel(s){
  if (S.lang === "bn") return s;
  return { "যেকোনো সময়":"Any time", "সকাল ৯টা – দুপুর ১টা":"9 AM – 1 PM",
           "দুপুর ১টা – বিকাল ৫টা":"1 PM – 5 PM", "বিকাল ৫টা – রাত ৯টা":"5 PM – 9 PM" }[s] || s;
}
function setCheckoutArea(v){
  const want = (S.coForm.district || "ঢাকা") === "ঢাকা" ? "in" : "out";
  if (v !== want){
    toast(S.lang === "bn"
      ? `জেলা ${S.coForm.district || "ঢাকা"} — delivery charge সেই অনুযায়ীই হবে`
      : `District is ${S.coForm.district || "ঢাকা"} — delivery charge follows the district`);
    S.checkout.area = want; render(); return;
  }
  S.checkout.area = v; render();
}
let pendingOrder = null;
function submitOrder(e){
  e.preventDefault();
  const f = e.target;
  const name = f.name.value.trim(), phone = normalizePhone(f.phone.value),
        address = f.address.value.trim(), email = f.email.value.trim();
  let ok = true, firstBad = null;
  const mark = (id, bad) => {
    const field = $("#" + id); if (!field) return;
    field.classList.toggle("bad", bad);
    const input = field.querySelector("input, textarea, select");
    if (input){ input.setAttribute("aria-invalid", String(bad));
      if (bad && !firstBad) firstBad = input; }
    if (bad) ok = false;
  };
  mark("f-name", name.length < 3);
  mark("f-phone", !validPhone(phone));
  mark("f-email", !!email && !validEmail(email));
  mark("f-address", address.length < 8);
  if (!ok){
    toast(S.lang === "bn" ? "লাল ঘরগুলো ঠিক করে দিন" : "Please fix the highlighted fields");
    if (firstBad) firstBad.focus();
    return;
  }
  // জেলা অনুযায়ী এলাকা/charge — radio অমিল থাকলেও হিসাব ঠিক থাকবে
  S.checkout.area = f.district.value === "ঢাকা" ? "in" : "out";
  S.coForm.phone = phone;
  const x = cartTotals();
  pendingOrder = {
    id: newOrderId("NF"), name, phone, email, address: address + (f.landmark.value.trim() ? " (" + f.landmark.value.trim() + ")" : "") + ", " + f.district.value,
    slot: f.slot.value, gift: f.gift.checked, rider: "Demo Rider",
    area: S.checkout.area, pay: S.checkout.pay, note: f.note.value.trim(),
    items: S.cart.map(i => ({ id:i.id, color:i.color, size:i.size, qty:i.qty, price:findP(i.id)?.price || 0 })),
    subtotal: x.sub, discount: x.disc, delivery: x.del, total: x.total,
    status: 0, date: new Date().toLocaleDateString("en-GB")
  };
  if (S.checkout.pay === "cod") finishOrder();
  else paymentModal();
}
function paymentModal(){
  const o = pendingOrder, pay = PAY[o.pay];
  $("#modalWrap").innerHTML = `<div class="modal">
    <div style="text-align:center"><div class="pay-modal-ic" aria-hidden="true">${pay.ic}</div>
      <h2>${pay[S.lang]} ${S.lang === "bn" ? "পেমেন্ট" : "Payment"}</h2>
      <div class="demo-note"> ${S.lang === "bn" ? "ডেমো পেমেন্ট" : "DEMO PAYMENT"} — ${S.lang === "bn"
        ? "আসল টাকা কাটবে না। PIN, OTP বা card নম্বর এখানে চাওয়া হয় না। আসল দোকানে payment gateway বসলে এই জায়গায় আসল payment page আসবে।"
        : "No real money will be charged. No PIN, OTP or card number is asked here."}</div>
      <div class="order-id">${money(o.total)}</div>
      <p style="color:var(--muted);font-size:14px">${S.lang === "bn" ? "Order" : "Order"}: ${o.id} • ${esc(o.name)}</p>
      <button class="btn block tap44" style="margin-top:16px;padding:12px" onclick="finishOrder()">
         ${S.lang === "bn" ? "Demo payment সম্পন্ন করুন" : "Complete Demo Payment"}</button>
      <button class="btn ghost block tap44" style="margin-top:8px" onclick="closeModal()">
        ${S.lang === "bn" ? "বাতিল করুন" : "Cancel"}</button>
    </div></div>`;
  showModal();
}
function finishOrder(){
  const o = pendingOrder; if (!o) return;
  o.items.forEach(i => { const p = findP(i.id); if (p){ p.stock = Math.max(0, p.stock - i.qty); p._edited = true; } });
  const spent = cartTotals().pointsDisc || 0;
  o.pointsEarned = Math.floor(o.total / 100); o.pointsSpent = spent;
  S.points = Math.max(0, S.points - spent) + o.pointsEarned; S.usePoints = false;
  S.orders.unshift(o); S.lastOrder = o; pendingOrder = null;
  S.cart = []; S.coupon = null; saveAll(); closeModal(); closeDrawer(); hideToast(); go("success");
}
function successHTML(){
  const o = S.lastOrder;
  if (!o) return `<div class="wrap"><div class="empty" style="margin-top:32px"><div class="big" aria-hidden="true">${IC.box}</div>
    <h1>${S.lang === "bn" ? "এখনো কোনো order হয়নি" : "No order yet"}</h1>
    <p style="margin-top:12px"><button class="btn tap44" onclick="openShop('all')">${t("startShop")}</button></p></div></div>`;
  return `<div class="wrap"><div class="success-box reveal in">
    <div class="tick" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5L19.5 7"/></svg></div>
    <h1 style="font-size:28px">${S.lang === "bn" ? "অর্ডার সফল হয়েছে!" : "Order Placed!"}</h1>
    <p style="color:var(--muted);margin-top:8px">${S.lang === "bn"
      ? "ধন্যবাদ! আমাদের টিম শীঘ্রই কল করে order confirm করবে।"
      : "Thank you! Our team will call soon to confirm your order."}</p>
    <div class="order-id">${S.lang === "bn" ? "Order নম্বর" : "Order ID"}: ${o.id}</div>
    <div style="text-align:left">
      ${o.items.map(i => { const p = findP(i.id); return `<div class="sum-row">
        <span>${p ? esc(pName(p)) : "Product"} × ${i.qty}</span><b>${money(i.price * i.qty)}</b></div>`; }).join("")}
      <div class="sum-row"><span>${t("delivery")}</span><b>${o.delivery ? money(o.delivery) : t("free")}</b></div>
      <div class="sum-row total"><span>${t("total")} (${PAY[o.pay][S.lang]})</span><span>${money(o.total)}</span></div>
      ${o.pointsEarned ? `<div class="sum-row"><span>${S.lang === "bn" ? "লয়্যালটি পয়েন্ট পেয়েছেন" : "Loyalty points earned"}</span><b>+${o.pointsEarned} ${S.lang === "bn" ? "পয়েন্ট" : "points"}</b></div>` : ""}
    </div>
    <div style="display:flex;gap:8px;margin-top:20px;flex-wrap:wrap">
      <button class="btn tap44" style="flex:1;justify-content:center" onclick="goTrack('${o.id}')"> ${t("track")}</button>
      <button class="btn ghost tap44" style="flex:1;justify-content:center" onclick="openShop('all')">${t("continueShop")}</button>
    </div></div></div>`;
}

/* ---------- Order tracking ---------- */
const STATUS = [
  { bn:"অর্ডার নেওয়া হয়েছে", en:"Order received", ic:IC.box },
  { bn:"Confirm করা হয়েছে", en:"Confirmed", ic:IC.check },
  { bn:"পাঠানো হয়েছে", en:"Shipped", ic:IC.truck },
  { bn:"Delivery সম্পন্ন", en:"Delivered", ic:IC.home }
];
const statusLabel = o => (STATUS[o.status] || STATUS[0])[S.lang];
let trackQuery = "";
function goTrack(q){ trackQuery = q || ""; go("track"); }
function trackHTML(){
  const q = trackQuery.trim();
  const qPhone = normalizePhone(q);
  const found = q ? S.orders.filter(o => o.id.toLowerCase() === q.toLowerCase() || o.phone === qPhone) : [];
  return `<div class="wrap" style="max-width:760px">
    <div class="page-title"><h1>${headIc(IC.pin)}${t("track")}</h1>
      <p>${S.lang === "bn" ? "Order নম্বর অথবা মোবাইল নম্বর দিন।" : "Enter order ID or mobile number."}</p>
      <p class="track-demo-hint">${S.lang === "bn" ? "Demo order দিয়ে test করতে চাইলে" : "To test with the demo order"} <button type="button" class="tap44" onclick="trackQuery='DEMO-1001';render()">DEMO-1001</button></p></div>
    <form class="panel" style="display:flex;gap:8px;margin:16px 0" onsubmit="event.preventDefault();trackQuery=this.q.value;render()">
      <label class="sr-only" for="trackInput" style="position:absolute;left:-9999px">${S.lang === "bn" ? "Order নম্বর বা মোবাইল নম্বর" : "Order ID or mobile number"}</label>
      <input id="trackInput" name="q" autocomplete="off" value="${esc(q)}" placeholder="${S.lang === "bn" ? "Order নম্বর বা 01XXXXXXXXX" : "Order ID or 01XXXXXXXXX"}"
        style="flex:1;border:1.5px solid var(--border);border-radius:11px;padding:12px 12px;min-width:0;outline:none">
      <button class="btn tap44" type="submit">${S.lang === "bn" ? "খুঁজুন" : "Track"}</button></form>
    ${q && !found.length ? `<div class="empty"><div class="big" aria-hidden="true">${IC.pin}</div>
      <h2 style="color:#034746;font-size:var(--fs-4);margin-bottom:4px">${S.lang === "bn" ? "এই নম্বরে কোনো order পাওয়া যায়নি" : "No order found"}</h2>
      <p>${S.lang === "bn" ? "নম্বরটা আবার দেখে চেষ্টা করুন।" : "Please check the number and try again."}</p></div>` : ""}
    ${found.map(o => `<div class="panel" style="margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px">
        <h2 style="font-size:20px">${o.id} ${o.demo ? '<span class="demo-badge">DEMO</span>' : ""}</h2>
        <span class="pill ${o.status >= 3 ? "done" : "warn"}">${statusLabel(o)}</span></div>
      <p style="color:var(--muted);font-size:14px;margin:4px 0 4px">${esc(demoName(o))} • ${esc(demoAddr(o))} •
        ${t("total")} ${money(o.total)} (${PAY[o.pay][S.lang]})</p>
      <div class="timeline">${STATUS.map((s, i) => `
        <div class="tl-step ${i < o.status ? "done" : i === o.status ? "now" : "pending"}">
          <div class="tl-dot" aria-hidden="true">${i < o.status ? IC.check : s.ic}</div>
          <div><b>${s[S.lang]}</b><small>${i <= o.status
            ? (S.lang === "bn" ? "সম্পন্ন / চলমান" : "Done / in progress")
            : (S.lang === "bn" ? "এখনো হয়নি" : "Pending")}</small></div>
        </div>`).join("")}</div></div>`).join("")}
  </div>`;
}

/* ---------- Wishlist / Account ---------- */
function wishlistHTML(){
  const list = S.wishlist.map(findP).filter(Boolean);
  return `<div class="wrap"><div class="page-title"><h1>${headIc(IC.heart)}${t("wishlist")}</h1>
    <p>${list.length} ${t("results")}</p></div>
    ${list.length ? `<div class="grid" style="padding-bottom:28px">${list.map(cardHTML).join("")}</div>`
      : `<div class="empty"><div class="big" aria-hidden="true">${IC.heart}</div><h2 style="color:#034746;font-size:var(--fs-4);margin-bottom:4px">${S.lang === "bn" ? "পছন্দের তালিকা খালি" : "Wishlist is empty"}</h2>
         <p style="margin-top:12px"><button class="btn tap44" onclick="openShop('all')">${t("startShop")}</button></p></div>`}
  </div>`;
}
let authTab = "login";
function accountHTML(){
  if (S.user){
    const mine = S.orders.filter(o => o.phone === S.user.phone);
    return `<div class="wrap"><div class="page-title"><h1>${headIc(IC.user)}${esc(S.user.name)}</h1>
      <p>${esc(S.user.phone)} ${S.user.email ? "• " + esc(S.user.email) : ""} <span class="demo-badge">DEMO ACCOUNT</span></p></div>
      <div class="two-col">
        <div class="panel"><h2>${S.lang === "bn" ? "আমার অর্ডার" : "My Orders"} (${mine.length})</h2>
          ${mine.length ? mine.map(o => `<div class="sum-row"><span><b>${o.id}</b> • ${o.date}</span>
            <span><span class="pill ${o.status >= 3 ? "done" : "warn"}">${statusLabel(o)}</span>
            <b> ${money(o.total)}</b></span></div>`).join("")
            : `<p style="color:var(--muted)">${S.lang === "bn"
              ? "এই মোবাইল নম্বরে এখনো order নেই। Order করার সময় একই নম্বর দিলে এখানে দেখা যাবে।"
              : "No orders with this mobile number yet."}</p>`}
          <p style="margin-top:16px"><button class="btn ghost tap44" onclick="go('track')"> ${t("track")}</button></p></div>
        <aside class="panel"><h2>${t("account")}</h2>
          <div class="points-card"><small>${S.lang === "bn" ? "লয়্যালটি পয়েন্ট (Demo)" : "Loyalty Points (Demo)"}</small><b>${S.points} ${S.lang === "bn" ? "পয়েন্ট" : "points"}</b>
            <span>${S.lang === "bn" ? "100 টাকায় 1 পয়েন্ট, checkout-এ 1 পয়েন্ট = 1 টাকা ছাড় (সর্বোচ্চ 200)" : "1 point per ৳100, 1 point = ৳1 off at checkout (max 200)"}</span></div>
          <p style="display:grid;gap:8px">
            <button class="btn ghost block tap44" onclick="go('wishlist')"> ${t("wishlist")} (${S.wishlist.length})</button>
            <button class="btn ghost block tap44" onclick="openDrawer()"> ${t("cart")} (${cartCount()})</button>
            <button class="btn block tap44" onclick="S.user=null;saveAll();toast(S.lang === 'bn' ? 'লগআউট হয়েছে' : 'Logged out');render()">${S.lang === "bn" ? "লগআউট" : "Logout"}</button></p>
          <div class="demo-note">${S.lang === "bn"
            ? "Demo account — তথ্য শুধু এই browser-এ থাকে। আসল account-এর জন্য backend লাগবে।"
            : "Demo account — data stays in this browser only."}</div></aside>
      </div></div>`;
  }
  return `<div class="wrap"><div class="auth-box panel">
    <h1 style="font-size:24px;text-align:center;margin-bottom:4px"> ${t("account")}</h1>
    <p style="text-align:center;color:var(--muted);margin-bottom:16px">${S.lang === "bn"
      ? "Demo login — যেকোনো নাম ও মোবাইল দিলেই হবে, password লাগবে না।"
      : "Demo login — any name and mobile works, no password."}</p>
    <div class="tabs">
      <button class="tap44 ${authTab === "login" ? "active" : ""}" aria-pressed="${authTab === "login"}" onclick="authTab='login';render()">${S.lang === "bn" ? "লগইন" : "Login"}</button>
      <button class="tap44 ${authTab === "register" ? "active" : ""}" aria-pressed="${authTab === "register"}" onclick="authTab='register';render()">${S.lang === "bn" ? "রেজিস্টার" : "Register"}</button></div>
    <form class="form-grid" onsubmit="doAuth(event)">
      <div class="field"><label for="authName">${S.lang === "bn" ? "নাম" : "Name"} *</label>
        <input id="authName" name="name" autocomplete="name" required placeholder="${S.lang === "bn" ? "আপনার নাম" : "Your name"}"></div>
      <div class="field"><label for="authPhone">${S.lang === "bn" ? "মোবাইল নম্বর" : "Mobile"} *</label>
        <input id="authPhone" name="phone" type="tel" autocomplete="tel" required inputmode="tel" placeholder="01XXXXXXXXX / +8801XXXXXXXXX"></div>
      ${authTab === "register" ? `<div class="field"><label for="authEmail">Email</label>
        <input id="authEmail" name="email" type="email" autocomplete="email" placeholder="your@email.com"></div>` : ""}
      <button class="btn block tap44" type="submit" style="padding:12px">
        ${authTab === "login" ? (S.lang === "bn" ? "লগইন" : "Login") : (S.lang === "bn" ? "Account খুলুন" : "Create Account")} (Demo)</button>
    </form></div></div>`;
}
function doAuth(e){
  e.preventDefault();
  const f = e.target, phone = normalizePhone(f.phone.value);
  if (!validPhone(phone)){
    toast(S.lang === "bn" ? "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX বা +8801XXXXXXXXX)" : "Enter a valid mobile number");
    f.phone.focus(); return;
  }
  if (f.email && f.email.value.trim() && !validEmail(f.email.value)){
    toast(S.lang === "bn" ? "Email-এর ধরন ঠিক নয়" : "Email looks wrong"); f.email.focus(); return;
  }
  S.user = { name: f.name.value.trim(), phone, email: f.email ? f.email.value.trim() : "" };
  saveAll(); toast(S.lang === "bn" ? "স্বাগতম!  (Demo)" : "Welcome!  (Demo)"); render();
}

/* ---------- Info page (about/contact/terms/privacy/return) ---------- */
const INFO = {
  about:{ bn:["আমাদের সম্পর্কে","<p>আমরা বিশ্বাস করি, ভালো পোশাক মানেই শুধু সুন্দর রং নয় — কাপড়ের মান, বুননের কাজ আর সঠিক দাম, তিনটাই একসঙ্গে।</p><p>প্রতিটা পণ্য পাঠানোর আগে আমরা নিজে দেখে নিই, যাতে ছবিতে যা দেখেছেন, হাতে পেয়েও তাই পান। সারা দেশে ক্যাশ অন ডেলিভারি, বিকাশ, নগদ ও কার্ডে payment-এর ব্যবস্থা আছে।</p><p>শাড়ি, থ্রি পিস, পাঞ্জাবি, গেঞ্জি, হুডি ও প্যান্ট — মহিলা ও পুরুষ, দুজনের জন্যই সংগ্রহ রাখি। Delivery-র সামনে পণ্য দেখে টাকা দেওয়ার সুযোগ থাকে, যাতে নিশ্চিন্তে কেনা যায়।</p><p><b>নোট:</b> এটি Demo website — আসল দোকানের গল্প, বছর ও ঠিকানা এখানে বসবে।</p>"],
          en:["About Us","<p>Good clothing means fabric quality, weaving and a fair price together.</p><p>We check every product before sending. Cash on delivery, bKash, Nagad and card payment nationwide.</p><p><b>Note:</b> This is a Demo website.</p>"] },
  contact:{ bn:["যোগাযোগ করুন",`<p>কল / WhatsApp: <a href="${STORE_INFO.whatsapp}" target="_blank" rel="noopener">${STORE_INFO.phoneDisplay}</a> (${STORE_INFO.phoneNote})<br>Email: ${STORE_INFO.email} (${STORE_INFO.emailNote})<br>ঠিকানা: ${STORE_INFO.addressBn}</p><p>${STORE_INFO.hoursBn}। ${STORE_INFO.socialNoteBn}। অথবা নিচের AI chat-এ প্রশ্ন করুন — সঙ্গে সঙ্গে উত্তর পাবেন।</p>`],
            en:["Contact",`<p>Call / WhatsApp: <a href="${STORE_INFO.whatsapp}" target="_blank" rel="noopener">${STORE_INFO.phoneDisplay}</a> (${STORE_INFO.phoneNoteEn})<br>Email: ${STORE_INFO.email} (${STORE_INFO.emailNote})<br>Address: ${STORE_INFO.addressEn}</p><p>${STORE_INFO.hoursEn}. ${STORE_INFO.socialNoteEn}. Or ask our AI chat.</p>`] },
  terms:{ bn:["অর্ডারের নিয়ম ও শর্ত","<h2>অর্ডার</h2><p>Account ছাড়াই নাম, মোবাইল ও ঠিকানা দিয়ে অর্ডার করা যাবে। অর্ডারের পর ফোনে confirm করা হবে।</p><h2>Delivery</h2><p>ঢাকার ভিতরে ১–২ দিন (চার্জ ৳70), বাইরে ২–৪ দিন (চার্জ ৳120)। ২টা বা তার বেশি পণ্যে delivery ফ্রি।</p><h2>Payment</h2><p>ক্যাশ অন ডেলিভারি, বিকাশ, নগদ ও কার্ড। অগ্রিম payment বাধ্যতামূলক নয়।</p><h2>বাতিল ও টাকা ফেরত</h2><p>Delivery-র আগে কল করে order বাতিল করা যাবে, চার্জ নেই। ত্রুটি/ভুল পণ্যে ৭ দিনে exchange, stock না থাকলে টাকা ফেরত। অগ্রিম payment করা থাকলে একই মাধ্যমে ফেরত যাবে।</p>"],
          en:["Terms","<h2>Order</h2><p>Order without an account; we confirm by phone.</p><h2>Delivery</h2><p>Dhaka 1–2 days (৳70), outside 2–4 days (৳120). Free on 2+ items.</p><h2>Payment</h2><p>COD, bKash, Nagad and card. Advance payment is never compulsory.</p><h2>Cancel & Refund</h2><p>Cancel before delivery by phone at no charge. Defective/wrong items are exchanged within 7 days, or refunded if out of stock.</p>"] },
  privacy:{ bn:["গোপনীয়তা নীতি","<p>আপনার নাম, মোবাইল ও ঠিকানা শুধু অর্ডার পৌঁছে দেওয়ার কাজে ব্যবহার হয়। কারো কাছে বিক্রি বা শেয়ার করা হয় না।</p><p>Email দিলে শুধু অফারের খবর পাঠানো হবে; চাইলে যেকোনো সময় বন্ধ করতে পারবেন।</p><p>Demo website-এ সব তথ্য শুধু আপনার নিজের browser-এ থাকে, কোনো server-এ যায় না। আসল দোকানে তথ্য মুছতে চাইলে কল করলেই হবে।</p>"],
            en:["Privacy Policy","<p>Your name, mobile and address are used only to deliver your order. Never sold or shared.</p><p>Email is used only for offer news, and you can stop it any time.</p><p>In this demo, all data stays in your own browser. In the live store, call us to delete your data.</p>"] },
  journal1:{ bn:["শাড়ি পরার সহজ সাজ — উৎসবের জন্য","<p>জামদানি বা সিল্ক শাড়ির সঙ্গে সোনালি পাড়ের blouse আর হালকা গয়নাই যথেষ্ট। চুল খোঁপা করে ফুল দিলে সাজ সম্পূর্ণ। রং বাছুন অনুষ্ঠান বুঝে: দিনে হালকা, সন্ধ্যায় মেরুন বা গাঢ় সবুজ।</p><p>শাড়ি ১২ হাত হলে আঁচল সুন্দরভাবে ঝুলবে। প্রথমবার পরলে আয়নার সামনে কুঁচি ঠিক করে নিন, safety pin দিয়ে আঁচল কাঁধে আটকে নিলে সারাদিন নিশ্চিন্ত।</p><p>জুতার ক্ষেত্রে হালকা স্যান্ডেল বা নাগরা মানায়। ব্যাগ ছোট রাখুন, শাড়ির রঙের সঙ্গে মিলিয়ে।</p><p>যত্ন: সিল্ক শাড়ি ভাঁজ বদলে রাখুন, জামদানি ছায়ায় শুকান — রং আর বুনন অনেকদিন ভালো থাকবে।</p>"],
            en:["Easy Saree Styling for Festivals","<p>Pair a Jamdani or silk saree with a gold-border blouse and light jewellery. Light colours for daytime, maroon or deep green for evening.</p><p>A 12-haat saree drapes beautifully. If it is your first time, set the pleats in front of a mirror and pin the anchal at the shoulder.</p><p>Light sandals or nagra shoes work best, with a small bag matched to the saree colour.</p><p>Care: refold silk sarees regularly and dry Jamdani in shade to keep colour and weave fresh.</p>"] },
  journal2:{ bn:["পাঞ্জাবির size ঠিকমতো বাছুন",`<p>${JOURNAL_SIZE_TEXT.bn}</p><p>মাপ নেওয়ার নিয়ম: বুকের সবচেয়ে চওড়া জায়গায় ফিতা ঘুরিয়ে মাপুন, টানটান করে নয়। পোশাকের মাপ শরীরের চেয়ে ২ ইঞ্চি বেশি থাকে, সেটাই আরাম।</p><p>লম্বা বাছুন উচ্চতা বুঝে — হাঁটুর একটু উপরে শেষ হলে চলাফেরায় সুবিধা। পাইজামার সঙ্গে পরলে একই রঙের বা হালকা রঙের পাইজামা মানায়।</p><p>Product page-এর Size Guide-এ উচ্চতা-ওজন দিলেও size বলে দেওয়া হয়। সন্দেহ হলে order-এর নোটে মাপ লিখে দিন, আমরা confirm করে পাঠাব।</p>`],
            en:["Choose the Right Panjabi Size",`<p>${JOURNAL_SIZE_TEXT.en}</p><p>Measure around the widest part of your chest, not pulled tight. Garment measurements run about 2 inches above body size — that is the comfort room.</p><p>Length ending just above the knee is easiest to move in. Pair with a matching or light-coloured pajama.</p><p>The Size Guide on the product page also suggests a size from height and weight.</p>`] },
  journal3:{ bn:["শীতের পোশাকের যত্ন","<p>হুডি ও সোয়েটার উল্টে ধুয়ে ছায়ায় শুকান, রং অনেকদিন থাকবে। জ্যাকেট ঝুলিয়ে রাখুন, ভাঁজ করে রাখলে দাগ পড়ে। মৌসুম শেষে পরিষ্কার করে ব্যাগে রাখলে পরের শীতে নতুনের মতো থাকবে।</p><p>ফ্লিস কাপড়ে গরম পানি দেবেন না, নরম ভাব নষ্ট হয়। সোয়েটার ঝুলিয়ে রাখলে কাঁধ বেঁকে যায় — ভাঁজ করে তাকে রাখাই ভালো।</p><p>বৃষ্টিতে ভিজলে আগে ছায়ায় শুকিয়ে তারপর রাখুন, ভেজা অবস্থায় ব্যাগে রাখলে গন্ধ হয়।</p><p>মৌসুমের শুরুতে রোদে দিয়ে নিলে ধুলো-গন্ধ দূর হয়, পরতে আরাম লাগে।</p>"],
            en:["Caring for Winter Clothes","<p>Wash hoodies and sweaters inside-out and dry in shade. Hang jackets instead of folding.</p><p>Avoid hot water on fleece — it ruins the softness. Fold sweaters on a shelf; hanging stretches the shoulders.</p><p>If rain soaks a piece, dry it in shade before storing, or it will smell.</p><p>Air winter clothes in the sun at the start of the season to freshen them up.</p>"] },
  return:{ bn:["Return / Exchange","<p>Delivery-র সামনে পণ্য দেখে নিতে পারবেন। ছেঁড়া/ত্রুটি বা ভুল পণ্য গেলে ৭ দিনের মধ্যে exchange করে দেওয়া হবে (অব্যবহৃত, প্যাকেটসহ)।</p><p>ব্যবহার করা বা ধোয়া পণ্য ফেরত নেওয়া হয় না। মন বদল বা রং পছন্দ না হলে exchange প্রযোজ্য নয়।</p>"],
           en:["Return / Exchange","<p>Check the product at delivery. Defective or wrong items are exchanged within 7 days (unused, with packaging).</p><p>Used or washed items cannot be returned.</p>"] }
};
function goInfo(kind){ S.infoKind = INFO[kind] ? kind : "about"; go("info"); }
function infoHTML(){
  const kind = INFO[S.infoKind] ? S.infoKind : "about";
  let [title, body] = INFO[kind][S.lang];
  body = body.replace(/৳70/g, money(S.settings.deliveryIn)).replace(/৳120/g, money(S.settings.deliveryOut));
  const journalImg = { journal1:"assets/cat-jamdani.jpg", journal2:"assets/men-panjabi-1.jpg", journal3:"assets/men-hoodie-1.jpg" }[kind];
  const isJournal = kind.startsWith("journal");
  const others = ["journal1","journal2","journal3"].filter(k => k !== kind);
  return `<div class="wrap"><div class="page-title"><h1>${title}</h1>
    ${isJournal ? `<p style="color:var(--muted)">${S.lang === "bn"
      ? "Nejjo Fashion টিম • ৩ মিনিটে পড়ুন • Demo লেখা (আসল তারিখ পরে বসবে)"
      : "Nejjo Fashion team • 3 min read • Demo article (real date coming later)"}</p>` : ""}</div>
    <div class="info-body panel">${journalImg ? `<figure class="journal-hero"><img src="${journalImg}"${imgWH(journalImg)} alt="${esc(title)}"></figure>` : ""}${body}
    ${isJournal ? `<h2 style="margin-top:20px">${S.lang === "bn" ? "আরো পড়ুন" : "Read more"}</h2>
      <p>${others.map(k => `<a class="tap44" href="#" onclick="goInfo('${k}');return false">${esc(INFO[k][S.lang][0])} →</a>`).join("<br>")}</p>` : ""}
    <p style="margin-top:20px"><button class="btn tap44" onclick="openShop('all')">${t("startShop")} →</button></p></div></div>`;
}

/* ---------- Admin panel ---------- */
function adminHTML(){
  const tabLabel = { dash:S.lang === "bn" ? "ড্যাশবোর্ড" : "Dashboard",
    products:S.lang === "bn" ? "পণ্য" : "Products", orders:S.lang === "bn" ? "অর্ডার" : "Orders",
    customers:S.lang === "bn" ? "ক্রেতা" : "Customers",
    ai:S.lang === "bn" ? "AI অটোমেশন" : "AI Automation",
    pay:S.lang === "bn" ? "পেমেন্ট সেটিংস" : "Payment Settings" };
  const tabIcon = { dash:IC.chart, products:IC.box, orders:IC.list, customers:IC.users, ai:IC.chat, pay:IC.cash };
  const tabs = ["dash","products","orders","customers","ai","pay"].map(k => [k, tabLabel[k], tabIcon[k]]);
  return `<div class="wrap"><div class="page-title"><h1>${headIc(IC.gear)}${t("admin")} <span class="demo-badge">DEMO</span></h1>
    <p>${S.lang === "bn" ? "এখানে বদল করলে shop-এ সঙ্গে সঙ্গে দেখা যাবে। তথ্য এই browser-এ save থাকে।"
                         : "Changes appear in the shop instantly. Data is saved in this browser."}</p></div>
    ${roleSwitcher("admin")}
    <div class="admin-layout">
      <aside class="admin-side" role="region" aria-label="${S.lang === "bn" ? "অ্যাডমিন মেনু — পাশে স্ক্রল করুন" : "Admin menu — scroll sideways"}">${tabs.map(([k, l, ic]) =>
        `<button class="tap44 ${S.adminTab === k ? "active" : ""}" ${S.adminTab === k ? 'aria-current="page"' : ""} onclick="S.adminTab='${k}';render()">${headIc(ic)}${l}</button>`).join("")}${scrollHint()}</aside>
      <div>${adminTabHTML()}</div>
    </div></div>`;
}
function adminTabHTML(){
  const sales = S.orders.reduce((a, o) => a + o.total, 0);
  const customers = [...new Map(S.orders.map(o => [o.phone, o])).values()];
  if (S.adminTab === "dash"){
    const dayNames = S.lang === "bn" ? ["শনি","রবি","সোম","মঙ্গল","বুধ","বৃহ","শুক্র"] : ["Sat","Sun","Mon","Tue","Wed","Thu","Fri"];
    const bars = dayNames.map((d, i) => [d, [4200,5800,5000,7200,6400,8800,9600][i]]);
    return `<div class="stat-grid">
      <div class="stat-card"><small>${S.lang === "bn" ? "মোট বিক্রি (Demo orderসহ)" : "Total sales"}</small><b>${money(sales)}</b></div>
      <div class="stat-card"><small>${S.lang === "bn" ? "মোট order" : "Orders"}</small><b>${S.orders.length}</b></div>
      <div class="stat-card"><small>${S.lang === "bn" ? "মোট product" : "Products"}</small><b>${S.products.length}</b></div>
      <div class="stat-card"><small>${S.lang === "bn" ? "ক্রেতা" : "Customers"}</small><b>${customers.length}</b></div></div>
    <div class="panel"><h2>${S.lang === "bn" ? "সপ্তাহের বিক্রি (Demo chart)" : "Weekly sales (Demo chart)"}</h2>
      <div class="bars">${bars.map(([d,v]) => `<div class="bar-col"><small>${money(v)}</small><i style="height:${Math.round(v/100)}%"></i><span>${d}</span></div>`).join("")}</div>
      <p style="color:var(--muted);font-size:13px;margin-top:8px">${S.lang === "bn"
        ? "আসল দোকানে এই chart আসল বিক্রির data থেকে তৈরি হবে।" : "Live store chart will use real sales data."}</p></div>
    <div class="panel" style="margin-top:16px"><h2>${S.lang === "bn" ? "সাম্প্রতিক order" : "Recent orders"}</h2>
      ${orderTable(S.orders.slice(0, 5))}</div>`;
  }
  if (S.adminTab === "products"){
    return `<div class="panel"><h2>${headIc(IC.box)}${S.lang === "bn" ? "পণ্য" : "Products"} (${S.products.length})</h2>
      <div class="table-scroll" tabindex="0" role="region" aria-label="${S.lang === "bn" ? "পণ্যের তালিকা — পাশে স্ক্রল করুন" : "Product list — scroll sideways"}"><table><tr><th></th><th>${S.lang === "bn" ? "নাম" : "Name"}</th>
        <th>${S.lang === "bn" ? "দাম ৳" : "Price"}</th><th>${S.lang === "bn" ? "স্টক" : "Stock"}</th><th></th></tr>
      ${S.products.map(p => `<tr><td><img src="${p.img}"${imgWH(p.img)} alt="${esc(pName(p))}"></td>
        <td><b>${esc(pName(p))}</b><br><small style="color:var(--muted)">${esc(catName(p.cat))} • ${esc(p.code)}</small></td>
        <td><input class="mini-input tap44" id="price-${p.id}" name="price-${p.id}" autocomplete="off" type="number" min="1" max="200000" step="1" value="${p.price}"
          aria-label="${S.lang === "bn" ? "দাম" : "Price"}: ${esc(pName(p))}"
          onchange="adminEdit(${p.id},'price',this.value)"></td>
        <td><input class="mini-input tap44" id="stock-${p.id}" name="stock-${p.id}" autocomplete="off" style="width:70px" type="number" min="0" max="9999" step="1" value="${p.stock}"
          aria-label="${S.lang === "bn" ? "স্টক" : "Stock"}: ${esc(pName(p))}"
          onchange="adminEdit(${p.id},'stock',this.value)"></td>
        <td><button class="remove-btn tap44" aria-label="${S.lang === "bn" ? "বাদ দিন" : "Delete"}: ${esc(pName(p))}" onclick="adminDelete(${p.id})"></button></td></tr>`).join("")}
      </table>${scrollHint()}</div></div>
    <form class="panel form-grid" style="margin-top:16px" onsubmit="adminAdd(event)">
      <h2>${headIc(IC.spark)}${S.lang === "bn" ? "নতুন product যোগ করুন" : "Add product"}</h2>
      <div class="field"><label for="addName">${S.lang === "bn" ? "নাম" : "Name"} *</label>
        <input id="addName" name="name" required autocomplete="off" aria-label="${S.lang === "bn" ? "নতুন পণ্যের নাম" : "New product name"}" placeholder="${S.lang === "bn" ? "পণ্যের নাম লিখুন" : "Product name"}"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div class="field"><label for="addPrice">${S.lang === "bn" ? "দাম ৳" : "Price"} *</label>
          <input id="addPrice" name="price" type="number" required min="1" max="200000" step="1" autocomplete="off" aria-label="${S.lang === "bn" ? "নতুন পণ্যের দাম" : "New product price"}" placeholder="0"></div>
        <div class="field"><label for="addOld">${S.lang === "bn" ? "পুরনো দাম ৳ (ছাড় থাকলে)" : "Old price (if discounted)"}</label>
          <input id="addOld" name="old" type="number" min="0" max="200000" step="1" autocomplete="off" placeholder="0"></div>
        <div class="field"><label for="addStock">${S.lang === "bn" ? "স্টক" : "Stock"} *</label>
          <input id="addStock" name="stock" type="number" required min="0" max="9999" step="1" value="0" autocomplete="off"></div>
        <div class="field"><label for="addCat">${S.lang === "bn" ? "ক্যাটাগরি" : "Category"}</label><select id="addCat" name="cat" autocomplete="off">
          ${CATEGORIES.map(c => `<option value="${c.id}">${esc(c[S.lang])}</option>`).join("")}</select></div>
        <div class="field"><label for="addColor">${S.lang === "bn" ? "রং" : "Colour"}</label><select id="addColor" name="color" autocomplete="off">
          ${[...new Set(S.products.flatMap(x => x.colors || []))].map(c =>
            `<option value="${esc(c)}">${esc(colorName(c))}</option>`).join("")}</select></div>
        <div class="field"><label for="addSizes">Size (${S.lang === "bn" ? "কমা দিয়ে" : "comma separated"})</label>
          <input id="addSizes" name="sizes" value="M,L,XL" autocomplete="off"></div>
        <div class="field"><label for="addGender">${S.lang === "bn" ? "কার জন্য" : "For"}</label><select id="addGender" name="gender" autocomplete="off">
          <option value="auto">${S.lang === "bn" ? "Category অনুযায়ী" : "By category"}</option>
          <option value="women">${S.lang === "bn" ? "মহিলাদের" : "Women"}</option>
          <option value="men">${S.lang === "bn" ? "পুরুষদের" : "Men"}</option></select></div>
        <div class="field"><label for="addSeason">${S.lang === "bn" ? "ঋতু" : "Season"}</label><select id="addSeason" name="season" autocomplete="off">
          <option value="all">${S.lang === "bn" ? "সব ঋতু" : "All seasons"}</option>
          <option value="winter">${S.lang === "bn" ? "শীত" : "Winter"}</option>
          <option value="summer">${S.lang === "bn" ? "গরম" : "Summer"}</option></select></div>
      </div>
      <button class="btn tap44" type="submit">${S.lang === "bn" ? "যোগ করুন" : "Add"}</button>
      <p style="color:var(--muted);font-size:13px">${S.lang === "bn"
        ? "নতুন product-এ rating/review থাকবে না — আসল review এলে তখন দেখাবে। Demo-তে category-র ছবি বসবে; আসল দোকানে ছবি upload করা যাবে।"
        : "New products start with no rating/review — real reviews will show when they arrive. Demo uses the category image."}</p></form>`;
  }
  if (S.adminTab === "orders"){
    const list = S.orders.filter(o =>
      (S.orderFilter === "all" || o.status === Number(S.orderFilter)) &&
      (!S.orderSearch || (o.id + o.name + o.phone).toLowerCase().includes(S.orderSearch.toLowerCase())));
    return `<div class="panel"><h2>${headIc(IC.list)}${S.lang === "bn" ? "অর্ডার ব্যবস্থাপনা" : "Order Management"} (${list.length}/${S.orders.length})</h2>
      <div class="toolbar" style="box-shadow:none;margin-bottom:12px">
        <div class="chips">${[["all", S.lang === "bn" ? "সব" : "All"], ...STATUS.map((s, i) => [String(i), s[S.lang]])]
          .map(([k, l]) => `<button class="chip tap44 ${S.orderFilter === k ? "active" : ""}" aria-pressed="${S.orderFilter === k}"
            onclick="S.orderFilter='${k}';render()">${l}</button>`).join("")}</div>
        <label class="sr-only" for="orderSearch" style="position:absolute;left:-9999px">${S.lang === "bn" ? "Order খুঁজুন" : "Search orders"}</label>
        <input id="orderSearch" name="order-search" autocomplete="off" class="mini-input tap44" style="width:190px" placeholder="${S.lang === "bn" ? "অর্ডার নম্বর / মোবাইল খুঁজুন" : "Search order ID / mobile"}"
          value="${esc(S.orderSearch)}" oninput="S.orderSearch=this.value" onchange="render()">
      </div>${orderTable(list)}
      <p style="color:var(--muted);font-size:14px;margin-top:12px">${S.lang === "bn"
        ? "Status বদলালে customer tracking page-এও বদলে যাবে। Test করুন: status বদলে Track page-এ DEMO-1001 খুঁজুন।"
        : "Status changes reflect on the tracking page."}</p></div>`;
  }
  if (S.adminTab === "customers")
    return `<div class="panel"><h2>${headIc(IC.users)}${S.lang === "bn" ? "ক্রেতা" : "Customers"} (${customers.length})</h2>
      <div class="table-scroll" tabindex="0" role="region" aria-label="${S.lang === "bn" ? "ক্রেতার তালিকা — পাশে স্ক্রল করুন" : "Customer list — scroll sideways"}"><table><tr><th>${S.lang === "bn" ? "নাম" : "Name"}</th><th>${S.lang === "bn" ? "মোবাইল" : "Mobile"}</th>
        <th>${S.lang === "bn" ? "ঠিকানা" : "Address"}</th><th>${S.lang === "bn" ? "অর্ডার" : "Orders"}</th></tr>
      ${customers.map(c => `<tr><td><b>${esc(demoName(c))}</b></td><td>${esc(c.phone)}</td>
        <td>${esc(demoAddr(c))}</td><td>${S.orders.filter(o => o.phone === c.phone).length}</td></tr>`).join("")}
      </table>${scrollHint()}</div></div>`;
  if (S.adminTab === "ai")
    return `<div class="panel"><h2>${headIc(IC.chat)}${S.lang === "bn" ? "AI অটোমেশন" : "AI Automation"}</h2>
      <div class="demo-note">${S.lang === "bn"
        ? "Demo AI: website chat-এ নিয়ম-ভিত্তিক উত্তর দেয় (দাম product data থেকে আসল)। আসল WhatsApp/Messenger AI-এর জন্য client-এর API/channel লাগবে।"
        : "Demo AI: rule-based website chat. Real WhatsApp/Messenger AI needs client API/channel."}</div>
      <div class="setting-row"><div><b>${S.lang === "bn" ? "Auto reply চালু" : "Auto reply on"}</b>
        <small>${S.lang === "bn" ? "বন্ধ করলে chat-এ মানুষের সঙ্গে যোগাযোগের কথা বলবে" : "Off = chat asks to contact a human"}</small></div>
        <label class="switch"><input type="checkbox" id="aiOnSwitch" name="ai-on" autocomplete="off" aria-label="${S.lang === "bn" ? "AI auto reply চালু/বন্ধ" : "Toggle AI auto reply"}" ${S.settings.aiOn ? "checked" : ""}
          onchange="S.settings.aiOn=this.checked;saveAll();toast('AI '+(this.checked?'ON':'OFF'))"><i></i></label></div>
      <form class="form-grid" style="margin-top:16px" onsubmit="saveGreeting(event)">
        <div class="field"><label for="aiGreeting">${S.lang === "bn" ? "Chat-এর প্রথম শুভেচ্ছা বার্তা" : "Chat greeting"}</label>
          <textarea id="aiGreeting" name="greeting" autocomplete="off" rows="3" placeholder="${S.lang === "bn" ? "খালি রাখলে সাধারণ বার্তা যাবে" : "Leave empty for default"}">${esc(S.settings.aiGreeting)}</textarea></div>
        <button class="btn tap44" type="submit">${S.lang === "bn" ? "Save করুন" : "Save"}</button></form>
      <p style="margin-top:16px"><button class="btn ghost tap44" onclick="toggleChat(true)"> ${S.lang === "bn" ? "AI chat test করুন" : "Test AI chat"}</button></p>
      <h3 style="margin-top:20px">${S.lang === "bn" ? "বুঝতে না পারা প্রশ্ন" : "Unanswered questions"} (${store.get("aiFallbacks", []).length})</h3>
      <p style="color:var(--muted);font-size:13px">${S.lang === "bn"
        ? "Chat যেসব প্রশ্ন বুঝতে পারেনি, সেগুলো এই browser-এই জমা থাকে (Demo) — পরের update-এ এগুলোর উত্তর যোগ করা যাবে।"
        : "Questions the chat could not answer, saved in this browser only (Demo)."}</p>
      ${store.get("aiFallbacks", []).length
        ? `<ul class="ai-fallback-list">${store.get("aiFallbacks", []).slice(-20).reverse()
            .map(x => `<li>${esc(x.q)} <small>${esc(x.at || "")}</small></li>`).join("")}</ul>
           <p><button class="btn ghost tap44" onclick="clearAiFallbacks()">${S.lang === "bn" ? "List মুছুন" : "Clear list"}</button></p>`
        : `<p style="color:var(--muted)">${S.lang === "bn" ? "এখনো এমন প্রশ্ন আসেনি।" : "None yet."}</p>`}
      </div>`;
  // payment settings
  return `<div class="panel"><h2>${headIc(IC.cash)}${S.lang === "bn" ? "পেমেন্ট সেটিংস" : "Payment Settings"}</h2>
    <div class="demo-note">${S.lang === "bn"
      ? "Demo mode: আসল টাকা নেওয়া হয় না। আসল বিকাশ/নগদ/card চালু করতে client-এর merchant/gateway account লাগবে।"
      : "Demo mode: no real money. Live payment needs client merchant/gateway accounts."}</div>
    ${Object.keys(PAY).map(k => `<div class="setting-row">
      <div><b>${PAY[k].ic} ${PAY[k][S.lang]}</b><small>${PAY[k]["d_" + S.lang]}</small></div>
      <label class="switch"><input type="checkbox" id="paySwitch-${k}" name="pay-${k}" autocomplete="off" aria-label="${PAY[k][S.lang]} ON/OFF" ${S.settings.payments[k] ? "checked" : ""}
        onchange="togglePayment('${k}',this)"><i></i></label></div>`).join("")}
    <form class="form-grid" style="margin-top:16px" onsubmit="saveDelivery(event)">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div class="field"><label for="delIn">${t("delivery")} — ${S.lang === "bn" ? "ঢাকায় ৳" : "Dhaka"}</label>
          <input id="delIn" name="din" autocomplete="off" type="number" min="0" max="1000" step="1" required value="${S.settings.deliveryIn}"></div>
        <div class="field"><label for="delOut">${t("delivery")} — ${S.lang === "bn" ? "ঢাকার বাইরে ৳" : "Outside"}</label>
          <input id="delOut" name="dout" autocomplete="off" type="number" min="0" max="1000" step="1" required value="${S.settings.deliveryOut}"></div></div>
      <p style="color:var(--muted);font-size:13px">${S.lang === "bn" ? "Delivery charge ৳0–৳1,000-এর মধ্যে হতে হবে।" : "Delivery charge must be between ৳0 and ৳1,000."}</p>
      <button class="btn tap44" type="submit">${S.lang === "bn" ? "Save করুন" : "Save"}</button></form></div>`;
}
function orderTable(list){
  if (!list.length) return `<p style="color:var(--muted)">${S.lang === "bn" ? "কোনো order নেই" : "No orders"}</p>`;
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${S.lang === "bn" ? "অর্ডারের তালিকা — পাশে স্ক্রল করুন" : "Order list — scroll sideways"}"><table><tr><th>${S.lang === "bn" ? "অর্ডার" : "Order"}</th><th>${S.lang === "bn" ? "ক্রেতা" : "Customer"}</th>
    <th>${t("total")}</th><th>${S.lang === "bn" ? "পেমেন্ট" : "Payment"}</th><th>${S.lang === "bn" ? "অবস্থা" : "Status"}</th></tr>
    ${list.map(o => `<tr><td><b>${o.id}</b><br><small style="color:var(--muted)">${o.date}</small></td>
      <td>${esc(demoName(o))}<br><small style="color:var(--muted)">${esc(o.phone)}</small></td>
      <td><b>${money(o.total)}</b></td><td>${PAY[o.pay][S.lang]}</td>
      <td><select class="tap44" id="status-${o.id}" name="status-${o.id}" autocomplete="off" aria-label="${S.lang === "bn" ? "অবস্থা" : "Status"}: ${o.id}" onchange="adminStatus('${o.id}',this.value)" style="border:1.5px solid var(--border);border-radius:9px;padding:8px">
        ${STATUS.map((s, i) => `<option value="${i}" ${o.status === i ? "selected" : ""}>${s[S.lang]}</option>`).join("")}
      </select><br><button class="invoice-btn tap44" onclick="showInvoice('${o.id}')">${headIc(IC.list)}${S.lang === "bn" ? "ইনভয়েস" : "Invoice"}</button></td></tr>`).join("")}</table>${scrollHint()}</div>`;
}

function showInvoice(id){
  const o = S.orders.find(x => x.id === id); if (!o) return;
  $("#modalWrap").innerHTML = `<div class="modal receipt">
    <div style="text-align:center"><img class="receipt-logo" src="assets/logo-small.png" width="192" height="192" alt="Nejjo Fashion logo">
      <h2>Nejjo Fashion <span class="demo-badge">DEMO</span></h2>
      <p class="muted">${S.lang === "bn" ? "ইনভয়েস" : "Invoice"} • ${o.id} • ${o.date}</p></div>
    <p style="margin:12px 0"><b>${esc(demoName(o))}</b><br>${esc(o.phone)}<br><span class="muted">${esc(demoAddr(o))}</span></p>
    ${o.items.map(i => { const p = findP(i.id); return `<div class="sum-row"><span>${p ? esc(pName(p)) : "Product"} × ${i.qty}</span><b>${money(i.price * i.qty)}</b></div>`; }).join("")}
    ${o.discount ? `<div class="sum-row"><span>${S.lang === "bn" ? "ছাড়" : "Discount"}</span><b>− ${money(o.discount)}</b></div>` : ""}
    <div class="sum-row"><span>${t("delivery")}</span><b>${o.delivery ? money(o.delivery) : t("free")}</b></div>
    <div class="sum-row total"><span>${t("total")}</span><span>${money(o.total)}</span></div>
    <p style="margin-top:8px">${PAY[o.pay][S.lang]} • ${statusLabel(o)}</p>
    <button class="btn block tap44" style="margin-top:16px" onclick="window.print()"> ${S.lang === "bn" ? "ইনভয়েস ছাপুন" : "Print Invoice"}</button>
    <button class="btn ghost block tap44" style="margin-top:8px" onclick="closeModal()">${S.lang === "bn" ? "বন্ধ করুন" : "Close"}</button>
  </div>`;
  showModal();
}
function adminEdit(id, key, val){
  const p = findP(id); if (!p) return;
  const raw = String(val ?? "").trim();
  const n = Number(bnNum(raw));
  const bn = S.lang === "bn";
  // দাম: পূর্ণ সংখ্যা, ৳1–৳2,00,000। খালি/ভুল/অসীম হলে আগের দামই থাকবে।
  if (key === "price"){
    if (!raw || !Number.isFinite(n) || !Number.isInteger(n) || n < 1 || n > 200000){
      toast(bn ? `দাম বদলানো হয়নি — সঠিক দাম দিন (৳1–৳2,00,000)। আগের দাম ${money(p.price)} আছে।`
               : `Price not changed — enter a valid price (৳1–৳200,000). Previous price ${money(p.price)} kept.`);
      render(); return;
    }
    p.price = n; p._edited = true;
    if (p.old && p.old <= p.price) p.old = 0; // ভুল ছাড় দেখাবে না
  } else if (key === "stock"){
    if (!raw || !Number.isFinite(n) || !Number.isInteger(n) || n < 0 || n > 9999){
      toast(bn ? `Stock বদলানো হয়নি — 0–9,999-এর মধ্যে পূর্ণ সংখ্যা দিন। আগের stock ${p.stock} আছে।`
               : `Stock not changed — enter a whole number 0–9,999. Previous stock ${p.stock} kept.`);
      render(); return;
    }
    p.stock = n; p._edited = true;
  } else return;
  saveAll();
  toast(bn ? "Save হয়েছে — Shop-এ দেখা যাবে" : "Saved — visible in the shop");
}
function adminDelete(id){
  if (!confirm(S.lang === "bn" ? "এই product মুছে ফেলবেন?" : "Delete this product?")) return;
  S.products = S.products.filter(p => p.id !== id);
  S.cart = S.cart.filter(i => i.id !== id); saveAll(); toast(t("removed")); render();
}
function adminAdd(e){
  e.preventDefault();
  const f = e.target, bn = S.lang === "bn";
  const name = f.name.value.trim();
  const price = Number(bnNum(f.price.value));
  const old = Number(bnNum(f.old?.value || 0)) || 0;
  const stock = Number(bnNum(f.stock?.value ?? 0));
  if (!name || !Number.isInteger(price) || price < 1 || price > 200000){
    toast(bn ? "সঠিক নাম ও দাম দিন (৳1–৳2,00,000)" : "Enter a name and valid price (৳1–৳200,000)"); return;
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 9999){
    toast(bn ? "Stock 0–9,999-এর মধ্যে পূর্ণ সংখ্যা দিন" : "Stock must be a whole number 0–9,999"); return;
  }
  if (old && (!Number.isInteger(old) || old <= price || old > 200000)){
    toast(bn ? "পুরনো দাম দামের চেয়ে বেশি হতে হবে, নয়তো খালি রাখুন" : "Old price must be higher than price, or leave it empty"); return;
  }
  const id = Math.max(0, ...S.products.map(p => p.id)) + 1;
  const maxCode = Math.max(1000, ...S.products.map(p => Number(String(p.code || "").replace(/\D/g, "")) || 1000));
  const cat = CATEGORIES.find(c => c.id === f.cat.value);
  const img = cat ? cat.img : "assets/product-01.jpg";
  const sizes = (f.sizes?.value || "M,L,XL").split(",").map(x => x.trim()).filter(Boolean);
  const gender = f.gender?.value && f.gender.value !== "auto" ? f.gender.value
    : (typeof WOMEN_CATS !== "undefined" && WOMEN_CATS.includes(f.cat.value) ? "women"
      : typeof MEN_CATS !== "undefined" && MEN_CATS.includes(f.cat.value) ? "men" : "women");
  S.products.unshift({ id, code:"NF-" + (maxCode + 1), cat:f.cat.value, type:f.cat.value, cats:[f.cat.value], bn:name, en:name,
    price, old, rating:0, reviews:0, stock, sold:0, isNew:true, img, gallery:[img],
    colors:[f.color?.value || "সাধারণ"], sizes: sizes.length ? sizes : ["M","L","XL"],
    gender, season: f.season?.value || "all", kw:name });
  saveAll(); toast(bn ? "Product যোগ হয়েছে — rating এখনো নেই, review এলে দেখাবে" : "Product added — no rating yet"); render();
}
function adminStatus(id, val){
  const o = S.orders.find(o => o.id === id); if (!o) return;
  const n = Number(val);
  if (!Number.isInteger(n) || n < 0 || n >= STATUS.length){
    toast(S.lang === "bn" ? "Status ঠিক নয় — বদলানো হয়নি" : "Invalid status — not changed"); render(); return;
  }
  o.status = n; saveAll(); toast(`${id} → ${statusLabel(o)}`); render();
}
function saveGreeting(e){
  e.preventDefault(); S.settings.aiGreeting = e.target.greeting.value.trim();
  saveAll(); chatStarted = false; toast("Save ");
}
function togglePayment(k, el){
  if (!el.checked && Object.values(S.settings.payments).filter(Boolean).length <= 1){
    el.checked = true;
    toast(S.lang === "bn" ? "অন্তত একটা payment চালু রাখতে হবে" : "Keep at least one payment on");
    return;
  }
  S.settings.payments[k] = el.checked; saveAll();
  toast(PAY[k][S.lang] + " " + (el.checked ? "ON" : "OFF"));
}
function saveDelivery(e){
  e.preventDefault();
  const din = Number(bnNum(e.target.din.value)), dout = Number(bnNum(e.target.dout.value));
  const ok = v => Number.isInteger(v) && v >= 0 && v <= 1000;
  if (!ok(din) || !ok(dout)){
    toast(S.lang === "bn" ? "Delivery charge ৳0–৳1,000-এর মধ্যে পূর্ণ সংখ্যা দিন — আগেরটাই আছে"
                          : "Delivery charge must be a whole number ৳0–৳1,000 — previous value kept");
    render(); return;
  }
  S.settings.deliveryIn = din; S.settings.deliveryOut = dout;
  saveAll(); toast(S.lang === "bn" ? "Save হয়েছে" : "Saved"); render();
}


/* ---------- Dashboard গুলো: Host / Delivery Man / Cashier (Demo) ---------- */
function roleSwitcher(active){
  const bn = S.lang === "bn";
  const roles = bn ? [["host","হোস্ট",IC.home],["admin","অ্যাডমিন",IC.grid],["delivery","ডেলিভারি ম্যান",IC.truck],["cashier","ক্যাশিয়ার / POS",IC.cash]]
    : [["host","Host",IC.home],["admin","Admin",IC.grid],["delivery","Delivery Man",IC.truck],["cashier","Cashier / POS",IC.cash]];
  return `<div class="role-switcher" role="region" aria-label="${bn ? "প্যানেল বাছুন — পাশে স্ক্রল করুন" : "Choose panel — scroll sideways"}">
    <span class="role-logo"><img src="assets/logo-small.png" width="192" height="192" alt="Nejjo Fashion logo"></span>
    ${roles.map(([k, l, ic]) => `<button class="tap44 ${active === k ? "active" : ""}" ${active === k ? 'aria-current="page"' : ""} onclick="go('${k}')">${headIc(ic)}${l}</button>`).join("")}${scrollHint()}
    <span class="demo-badge">DEMO PANEL</span>
    <small>${bn ? "আসল site-এ প্রতিটা panel-এ আলাদা login লাগবে" : "Live site needs separate logins"}</small>
  </div>`;
}
function dashStats(){
  const sales = S.orders.reduce((x, o) => x + o.total, 0);
  const delivered = S.orders.filter(o => o.status === 3);
  const pending = S.orders.filter(o => o.status < 3);
  const codDue = pending.filter(o => o.pay === "cod").reduce((x, o) => x + o.total, 0);
  const customers = [...new Map(S.orders.map(o => [o.phone, o])).values()];
  const lowStock = S.products.filter(p => p.stock <= 6);
  return { sales, delivered, pending, codDue, customers, lowStock };
}
function hostHTML(){
  const bn = S.lang === "bn", d = dashStats();
  const byCat = CATEGORIES.map(c => ({ c, n: S.products.filter(p => productInCat(p, c.id)).length,
    sold: S.products.filter(p => productInCat(p, c.id)).reduce((x, p) => x + p.sold, 0) }))
    .sort((x, y) => y.sold - x.sold);
  const maxSold = Math.max(1, ...byCat.map(x => x.sold));
  const payCount = k => S.orders.filter(o => o.pay === k).length;
  return `<div class="wrap dash-page">
    <div class="page-title"><h1>${headIc(IC.home)}${bn ? "Host Dashboard — মালিকের সারাংশ" : "Host Dashboard"} <span class="demo-badge">DEMO</span></h1>
      <p>${bn ? "পুরো ব্যবসার এক নজরে ছবি। সব panel-এর data এখানে একসঙ্গে মেলে।" : "Whole business at a glance."}</p></div>
    ${roleSwitcher("host")}
    <div class="stat-grid">
      <div class="stat-card premium"><small>${bn ? "মোট বিক্রি" : "Total sales"}</small><b>${money(d.sales)}</b><span>${S.orders.length} ${bn ? "অর্ডার" : "orders"}</span></div>
      <div class="stat-card"><small>${bn ? "Delivery সম্পন্ন" : "Delivered"}</small><b>${d.delivered.length}</b><span>${money(d.delivered.reduce((x, o) => x + o.total, 0))}</span></div>
      <div class="stat-card"><small>${bn ? "বাকি order" : "Pending"}</small><b>${d.pending.length}</b><span>COD ${bn ? "পাওনা" : "due"} ${money(d.codDue)}</span></div>
      <div class="stat-card"><small>${bn ? "ক্রেতা" : "Customers"}</small><b>${d.customers.length}</b><span>${S.products.length} ${bn ? "পণ্য" : "products"}</span></div>
    </div>
    <div class="dash-grid">
      <div class="panel"><h2>${bn ? "কোন category বেশি চলছে (Demo বিক্রি)" : "Top categories"}</h2>
        ${byCat.slice(0, 6).map(x => `<div class="hbar-row"><span>${esc(x.c[S.lang])}</span>
          <div class="hbar"><i style="width:${Math.round(x.sold / maxSold * 100)}%"></i></div><b>${x.sold.toLocaleString("en-IN")}</b></div>`).join("")}
        <h3 style="margin:16px 0 8px">${bn ? "Payment অনুযায়ী order" : "Orders by payment"}</h3>
        ${Object.keys(PAY).map(k => `<div class="sum-row"><span>${PAY[k][S.lang]}</span><b>${payCount(k)}</b></div>`).join("")}
      </div>
      <div class="panel"><h2>${bn ? "Panel গুলো" : "Panels"}</h2>
        <div class="panel-cards">
          <button class="tap44" onclick="S.adminTab='dash';go('admin')"><b>${bn ? "অ্যাডমিন" : "Admin"}</b><small>${bn ? "পণ্য, দাম, AI, পেমেন্ট সেটিং" : "Products, prices, settings"}</small></button>
          <button class="tap44" onclick="S.adminTab='orders';go('admin')"><b>${bn ? "অর্ডার ব্যবস্থাপনা" : "Order Management"}</b><small>${d.pending.length} ${bn ? "টা বাকি অর্ডার" : "pending"}</small></button>
          <button class="tap44" onclick="go('delivery')"><b>${bn ? "ডেলিভারি ম্যান" : "Delivery Man"}</b><small>${bn ? "আজকের delivery তালিকা ও আয়" : "Today's deliveries"}</small></button>
          <button class="tap44" onclick="go('cashier')"><b>${bn ? "ক্যাশিয়ার / POS" : "Cashier / POS"}</b><small>${bn ? "দোকানে বসে বিক্রি ও বিল" : "In-store billing"}</small></button>
        </div>
        ${d.lowStock.length ? `<div class="demo-note" style="margin-top:12px"> ${bn ? "স্টক কম" : "Low stock"}:
          ${d.lowStock.slice(0, 4).map(p => `${esc(pName(p))} (${p.stock})`).join(", ")}</div>` : ""}
      </div>
    </div>
    <div class="panel" style="margin-top:16px"><h2>${bn ? "সাম্প্রতিক order" : "Recent orders"}</h2>${orderTable(S.orders.slice(0, 6))}</div>
  </div>`;
}
function deliveryHTML(){
  const bn = S.lang === "bn";
  const mine = S.orders.filter(o => o.status >= 1);
  const done = mine.filter(o => o.status === 3);
  const active = mine.filter(o => o.status < 3);
  const codCollected = done.filter(o => o.pay === "cod").reduce((x, o) => x + o.total, 0);
  const earning = done.length * 60;
  const card = o => `<div class="delivery-card reveal">
    <div class="delivery-head"><b>${o.id}</b><span class="pill ${o.status === 3 ? "done" : "warn"}">${statusLabel(o)}</span></div>
    <p><b>${esc(demoName(o))}</b> • <a class="tap44" href="tel:${esc(o.phone)}"> ${esc(o.phone)}</a></p>
    <p class="muted"> ${esc(demoAddr(o))}${o.slot ? ` •  ${esc(slotLabel(o.slot))}` : ""}</p>
    <p class="muted">${o.items.map(i => { const p = findP(i.id); return p ? esc(pName(p)) + " × " + i.qty : ""; }).join(", ")}</p>
    <div class="delivery-foot">
      <span>${PAY[o.pay][S.lang]}: <b>${money(o.total)}</b>${o.pay === "cod" && o.status < 3 ? ` <small>(${bn ? "টাকা নিতে হবে" : "collect cash"})</small>` : ""}</span>
      ${o.status === 1 ? `<button class="btn tap44" onclick="adminStatus('${o.id}',2)"> ${bn ? "পণ্য তুলেছি" : "Picked up"}</button>` : ""}
      ${o.status === 2 ? `<button class="btn order shine tap44" onclick="adminStatus('${o.id}',3)"> ${bn ? "Delivery সম্পন্ন" : "Delivered"}</button>` : ""}
      ${o.status === 3 ? `<span class="free"> ${bn ? "শেষ" : "Done"}</span>` : ""}
    </div></div>`;
  return `<div class="wrap dash-page">
    <div class="page-title"><h1>${headIc(IC.truck)}${bn ? "ডেলিভারি ম্যান ড্যাশবোর্ড" : "Delivery Dashboard"} <span class="demo-badge">DEMO</span></h1>
      <p>${bn ? "আজকের delivery তালিকা, ঠিকানা, COD টাকা আর দিনের আয় — এক জায়গায়।" : "Today's deliveries, COD cash and earnings."}</p></div>
    ${roleSwitcher("delivery")}
    <div class="stat-grid">
      <div class="stat-card premium"><small>${bn ? "আজকের delivery" : "Deliveries"}</small><b>${mine.length}</b><span>${done.length} ${bn ? "সম্পন্ন" : "done"}</span></div>
      <div class="stat-card"><small>${bn ? "বাকি আছে" : "Remaining"}</small><b>${active.length}</b><span>${bn ? "পথে/confirm" : "active"}</span></div>
      <div class="stat-card"><small>${bn ? "COD টাকা সংগ্রহ" : "COD collected"}</small><b>${money(codCollected)}</b><span>${bn ? "অফিসে জমা দিতে হবে" : "to deposit"}</span></div>
      <div class="stat-card"><small>${bn ? "দিনের আয় (Demo)" : "Earnings (Demo)"}</small><b>${money(earning)}</b><span>${bn ? "প্রতি delivery ৳60" : "৳60 per delivery"}</span></div>
    </div>
    <h2 class="dash-h2">${bn ? "বাকি delivery" : "Remaining deliveries"} (${active.length})</h2>
    ${active.length ? `<div class="delivery-grid">${active.map(card).join("")}</div>`
      : `<div class="empty"><div class="big" aria-hidden="true">${IC.truck}</div><h3>${bn ? "সব delivery শেষ!" : "All delivered!"}</h3></div>`}
    ${done.length ? `<h2 class="dash-h2">${bn ? "সম্পন্ন" : "Completed"} (${done.length})</h2>
      <div class="delivery-grid">${done.map(card).join("")}</div>` : ""}
    <p class="muted" style="margin-top:16px">${bn
      ? "Status বদলালে customer-এর tracking page আর Admin/Host dashboard-এও সঙ্গে সঙ্গে বদলে যাবে। আসল site-এ courier/GPS সংযোগ লাগবে।"
      : "Status changes sync everywhere. Live site needs courier/GPS integration."}</p>
  </div>`;
}
function posTotals(){
  const sub = S.pos.reduce((x, i) => x + (findP(i.id)?.price || 0) * i.qty, 0);
  return { sub, qty: S.pos.reduce((x, i) => x + i.qty, 0) };
}
// POS product খোঁজা: নাম (বাংলা/English), code (NF-1025) বা category দিয়ে
function posFiltered(){
  const q = (S.posQuery || "").trim().toLowerCase();
  return S.products.filter(p => {
    if (S.posCat !== "all" && !productInCat(p, S.posCat)) return false;
    if (!q) return true;
    const cat = CATEGORIES.find(c => c.id === p.cat);
    const hay = (p.bn + " " + p.en + " " + p.code + " " + (p.kw || "") + " "
      + (cat ? cat.bn + " " + cat.en : "")).toLowerCase();
    return q.split(/\s+/).every(w => hay.includes(w)) || productMatchesQuery(p, S.posQuery);
  });
}
function posGridHTML(){
  const bn = S.lang === "bn", list = posFiltered();
  if (!list.length) return `<p class="muted pos-empty">${bn
    ? "এই নামে কোনো product পাওয়া যায়নি। অন্য নাম বা code (যেমন NF-1025) লিখুন।"
    : "No product found. Try another name or code (e.g. NF-1025)."}</p>`;
  return list.map(p => `
          <button class="pos-item tap44" ${p.stock ? "" : "disabled"} onclick="posAdd(${p.id})"
            aria-label="${esc(pName(p))} — ${money(p.price)}, ${bn ? "স্টক" : "Stock"} ${p.stock}">
            <img src="${p.img}"${imgWH(p.img)} alt="${esc(pName(p))}"><b>${esc(pName(p))}</b>
            <span>${money(p.price)} • ${bn ? "স্টক" : "Stock"} ${p.stock}</span>
            <small class="pos-code">${esc(p.code)} • ${esc(catName(p.cat))}</small></button>`).join("");
}
function posSearch(v){
  S.posQuery = v;
  // পুরো page render না করে শুধু grid বদলানো, যাতে লেখার focus না হারায়
  const g = $("#posGrid"), c = $("#posCount");
  if (g) g.innerHTML = posGridHTML();
  if (c) c.textContent = posFiltered().length;
}
function posSetCat(c){ S.posCat = c; render(); }
function cashierHTML(){
  const bn = S.lang === "bn", x = posTotals();
  const cash = Number(S.posCash) || 0;
  const todaySales = S.orders.filter(o => o.pos).reduce((v, o) => v + o.total, 0);
  return `<div class="wrap dash-page">
    <div class="page-title"><h1>${headIc(IC.cash)}${bn ? "ক্যাশিয়ার ড্যাশবোর্ড / POS" : "Cashier / POS"} <span class="demo-badge">DEMO</span></h1>
      <p>${bn ? "দোকানে বসে বিক্রি: product বাছুন, bill করুন, payment নিন (Demo)।" : "In-store billing (Demo)."}</p></div>
    ${roleSwitcher("cashier")}
    <div class="stat-grid">
      <div class="stat-card premium"><small>${bn ? "আজকের POS বিক্রি" : "POS sales"}</small><b>${money(todaySales)}</b><span>${S.orders.filter(o => o.pos).length} ${bn ? "বিল" : "bills"}</span></div>
      <div class="stat-card"><small>${bn ? "চলতি bill" : "Current bill"}</small><b>${money(x.sub)}</b><span>${x.qty} ${bn ? "টা পণ্য" : "items"}</span></div>
      <div class="stat-card"><small>${bn ? "মোট অর্ডার" : "Orders"}</small><b>${S.orders.length}</b><span>${bn ? "অনলাইন + POS" : "Online + POS"}</span></div>
      <div class="stat-card"><small>${bn ? "শিফট" : "Shift"}</small><b>${bn ? "সকাল" : "Morning"}</b><span>${bn ? "Demo ক্যাশিয়ার" : "Demo cashier"}</span></div>
    </div>
    <div class="pos-layout">
      <div class="panel"><h2>${bn ? "পণ্য বাছুন" : "Choose products"}
          <small class="muted">(<span id="posCount">${posFiltered().length}</span>/${S.products.length} ${bn ? "টা পণ্য" : "products"})</small></h2>
        <div class="field pos-search"><label class="sr-only" for="posSearch" style="position:absolute;left:-9999px">${bn ? "POS পণ্য খুঁজুন" : "Search POS products"}</label><input id="posSearch" name="pos-search" autocomplete="off" type="search" value="${esc(S.posQuery)}"
          placeholder="${bn ? "নাম বা code লিখুন — যেমন গেঞ্জি, পাঞ্জাবি, NF-1027" : "Search name or code — e.g. hoodie, NF-1027"}"
          oninput="posSearch(this.value)" aria-label="${bn ? "POS product খুঁজুন" : "Search POS products"}"></div>
        <div class="chips pos-cats" role="group" aria-label="${bn ? "ক্যাটাগরি বাছুন" : "Choose category"}">
          <button class="chip tap44 ${S.posCat === "all" ? "active" : ""}" aria-pressed="${S.posCat === "all"}" onclick="posSetCat('all')">${bn ? "সব" : "All"} (${S.products.length})</button>
          ${CATEGORIES.filter(c => S.products.some(p => productInCat(p, c.id))).map(c =>
            `<button class="chip tap44 ${S.posCat === c.id ? "active" : ""}" aria-pressed="${S.posCat === c.id}" onclick="posSetCat('${c.id}')">${esc(c[S.lang])} (${S.products.filter(p => productInCat(p, c.id)).length})</button>`).join("")}
        </div>
        <div class="pos-grid" id="posGrid">${posGridHTML()}
        </div></div>
      <aside class="panel pos-bill"><h2>${headIc(IC.list)}${bn ? "বিল" : "Bill"}</h2>
        ${S.pos.length ? S.pos.map((i, idx) => { const p = findP(i.id); return p ? `
          <div class="sum-row"><span>${esc(pName(p))}<br><small class="muted">${money(p.price)} × ${i.qty}</small></span>
            <span class="pos-qty"><button class="tap44" aria-label="${bn ? "পরিমাণ কমান" : "Decrease quantity"}: ${esc(pName(p))}" onclick="posQty(${idx},-1)">−</button><b aria-live="polite">${i.qty}</b>
            <button class="tap44" aria-label="${bn ? "পরিমাণ বাড়ান" : "Increase quantity"}: ${esc(pName(p))}" onclick="posQty(${idx},1)">+</button></span><b>${money(p.price * i.qty)}</b></div>` : ""; }).join("")
          : `<p class="muted">${bn ? "বাম থেকে product চাপ দিন, bill এখানে তৈরি হবে।" : "Tap products to build the bill."}</p>`}
        <div class="sum-row total"><span>${t("total")}</span><span>${money(x.sub)}</span></div>
        <div class="opt-label">${bn ? "পেমেন্ট" : "Payment"}</div>
        <div class="chips" role="group" aria-label="${bn ? "পেমেন্ট বাছুন" : "Choose payment"}">${[["cash", bn ? " নগদ টাকা" : " Cash"],["bkash", bn ? " বিকাশ" : " bKash"],["nagad", bn ? " নগদ" : " Nagad"],["card", bn ? " কার্ড" : " Card"]]
          .map(([k, l]) => `<button class="chip tap44 ${S.posPay === k ? "active" : ""}" aria-pressed="${S.posPay === k}" onclick="S.posPay='${k}';render()">${l}</button>`).join("")}</div>
        ${S.posPay === "cash" ? `<div class="field" style="margin-top:12px"><label for="posCashInput">${bn ? "ক্রেতা দিলেন ৳" : "Cash received"}</label>
          <input id="posCashInput" name="pos-cash" autocomplete="off" type="number" min="0" step="1" value="${esc(S.posCash)}" oninput="S.posCash=this.value;saveAll()"
            onchange="render()" placeholder="${x.sub}" aria-describedby="posCashNote">
          <p id="posCashNote" aria-live="polite" style="margin-top:8px">${x.sub && S.posCash !== ""
            ? (cash >= x.sub
              ? `<span class="free">${bn ? "ফেরত দিতে হবে" : "Change"}: ${money(cash - x.sub)}</span>`
              : `<span style="color:#B3261E;font-weight:700">${bn ? `আরো ${money(x.sub - cash)} লাগবে — কম টাকায় বিক্রি হবে না` : `${money(x.sub - cash)} more needed — sale will not complete short`}</span>`)
            : ""}</p></div>` : ""}
        <button class="btn block shine tap44" style="margin-top:16px;padding:12px" ${S.pos.length ? "" : "disabled"}
          onclick="posComplete()"> ${bn ? "বিক্রি সম্পন্ন করুন" : "Complete Sale"} — ${money(x.sub)}</button>
        <button class="btn ghost block tap44" style="margin-top:8px" onclick="S.pos=[];S.posCash='';saveAll();render()">${bn ? "বিল মুছুন" : "Clear bill"}</button>
        <p class="muted" style="font-size:13px;margin-top:12px">${bn
          ? "Demo: আসল টাকা/printer নেই। বিক্রি হলে stock কমবে, order Host/Admin-এ দেখা যাবে।"
          : "Demo: no real money/printer. Sale updates stock and dashboards."}</p>
      </aside>
    </div>
  </div>`;
}
function posAdd(id){
  const p = findP(id); if (!p || !p.stock) return;
  const f = S.pos.find(i => i.id === id);
  if (f) f.qty = Math.min(p.stock, f.qty + 1); else S.pos.push({ id, qty:1 });
  saveAll(); render();
}
function posQty(idx, d){
  const i = S.pos[idx], p = findP(i.id);
  i.qty += d;
  if (i.qty <= 0) S.pos.splice(idx, 1);
  else if (p) i.qty = Math.min(p.stock, i.qty);
  saveAll(); render();
}
function posComplete(){
  const x = posTotals(); if (!x.qty) return;
  const bn = S.lang === "bn";
  // কম cash-এ বিক্রি সম্পন্ন হবে না — bill/stock/order কিছুই বদলাবে না
  let cashGiven = null;
  if (S.posPay === "cash"){
    cashGiven = Number(bnNum(S.posCash));
    if (String(S.posCash).trim() === "" || !Number.isFinite(cashGiven) || cashGiven < x.sub){
      const given = Number.isFinite(cashGiven) ? cashGiven : 0;
      toast(bn ? `বিক্রি হয়নি — আরো ${money(x.sub - given)} লাগবে (bill ${money(x.sub)}, দিলেন ${money(given)})`
               : `Sale blocked — ${money(x.sub - given)} more needed (bill ${money(x.sub)}, given ${money(given)})`);
      render();
      setTimeout(() => $("#posCashInput")?.focus(), 30);
      return;
    }
  }
  const payMap = { cash:"cod", bkash:"bkash", nagad:"nagad", card:"card" };
  const o = { id:newOrderId("POS"), cashGiven, change: cashGiven === null ? 0 : cashGiven - x.sub,
    name:"দোকানের ক্রেতা (POS Demo)", phone:"-", address:"দোকান থেকে কেনা (POS)", area:"in",
    items:S.pos.map(i => ({ id:i.id, qty:i.qty, price:findP(i.id)?.price || 0 })),
    subtotal:x.sub, discount:0, delivery:0, total:x.sub, pay:payMap[S.posPay] || "cod",
    status:3, pos:true, date:new Date().toLocaleDateString("en-GB") };
  o.items.forEach(i => { const p = findP(i.id); if (p){ p.stock = Math.max(0, p.stock - i.qty); p._edited = true; } });
  S.orders.unshift(o); S.pos = []; S.posCash = ""; saveAll();
  $("#modalWrap").innerHTML = `<div class="modal receipt">
    <div style="text-align:center"><img class="receipt-logo" src="assets/logo-small.png" width="192" height="192" alt="Nejjo Fashion logo">
      <h2>Nejjo Fashion <span class="demo-badge">DEMO</span></h2>
      <p class="muted">${S.lang === "bn" ? "রসিদ" : "Receipt"} • ${o.id} • ${o.date}</p></div>
    ${o.items.map(i => { const p = findP(i.id); return `<div class="sum-row"><span>${p ? esc(pName(p)) : ""} × ${i.qty}</span><b>${money(i.price * i.qty)}</b></div>`; }).join("")}
    <div class="sum-row total"><span>${t("total")}</span><span>${money(o.total)}</span></div>
    ${o.cashGiven !== null && o.cashGiven !== undefined ? `<div class="sum-row"><span>${S.lang === "bn" ? "ক্রেতা দিলেন" : "Cash given"}</span><b>${money(o.cashGiven)}</b></div>
    <div class="sum-row"><span>${S.lang === "bn" ? "ফেরত" : "Change"}</span><b>${money(o.change || 0)}</b></div>` : ""}
    <p style="text-align:center;margin-top:8px">${o.pay === "cod" ? (S.lang === "bn" ? "নগদ টাকা" : "Cash") : PAY[o.pay][S.lang]} • ${S.lang === "bn" ? "ধন্যবাদ! আবার আসবেন।" : "Thank you!"}</p>
    <button class="btn block tap44" style="margin-top:16px" onclick="window.print()"> ${S.lang === "bn" ? "ছাপুন" : "Print"}</button>
    <button class="btn ghost block tap44" style="margin-top:8px" onclick="closeModal();render()">${S.lang === "bn" ? "বন্ধ করুন" : "Close"}</button>
  </div>`;
  showModal(); renderChrome();
}

/* ---------- AI chat automation (Demo, নিয়ম-ভিত্তিক) ---------- */
let chatStarted = false;
let chatReturnFocus = null;
const chatCtx = { productId:null, cat:null, budget:null, gender:null,
  lastQ:"", fallbackStreak:0 };
function chatHandoffHTML(bn, msg){
  const wa = STORE_INFO.whatsapp + "?text=" + encodeURIComponent(msg ||
    (bn ? "আসসালামু আলাইকুম, Nejjo Fashion নিয়ে কথা বলতে চাই।"
        : "Hello, I would like to talk about Nejjo Fashion."));
  const tel = "tel:+" + String(STORE_INFO.whatsapp).replace(/\D/g, "");
  return `<span class="chat-actions">
    <a class="mini-btn tap44 chat-wa" href="${wa}" target="_blank" rel="noopener">${headIc(IC.wa)}${bn ? "WhatsApp-এ লিখুন" : "WhatsApp us"} (Demo)</a>
    <a class="mini-btn tap44" href="${tel}">${headIc(IC.phone)}${bn ? "কল করুন" : "Call"} (Demo)</a></span>`;
}
function chatProductCard(p, bn){
  const name = bn ? p.bn : p.en;
  return `<span class="chat-product">
    <img src="${p.img}"${imgWH(p.img)} alt="${esc(name)}" loading="lazy">
    <span class="chat-product-info"><b>${esc(name)}</b>
    <span class="chat-product-price">${money(p.price)}${p.old ? ` <span class="old-price">${money(p.old)}</span>` : ""}</span>
    <small>${p.rating ? "★ " + p.rating + " (" + p.reviews + ")" : (bn ? "নতুন" : "New")} • ${p.stock > 0
      ? (bn ? "স্টকে " + p.stock + "টা" : p.stock + " in stock")
      : (bn ? "স্টক শেষ" : "Out of stock")}</small>
    <span class="chat-product-btns">
      <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${bn ? "বিস্তারিত" : "Details"} →</button>
      <button class="mini-btn tap44" ${p.stock ? "" : "disabled"} onclick="addToCart(${p.id},false,event)">${bn ? "কার্টে নিন" : "Add to Cart"}</button>
    </span></span></span>`;
}
function chatCards(list, bn){ return list.map(p => chatProductCard(p, bn)).join(""); }
function chatFollowHTML(bn, items){
  if (!items || !items.length) return "";
  return `<span class="chat-follow">${items.map(([label, q]) =>
    `<button class="tap44" data-q="${esc(q)}" onclick="askChat(this.dataset.q)">${esc(label)}</button>`).join("")}</span>`;
}
function clearAiFallbacks(){ store.set("aiFallbacks", []); render();
  toast(S.lang === "bn" ? "List মোছা হয়েছে" : "List cleared"); }
function toggleChat(open){
  const box = $("#chatBox"), fab = $("#chatFab");
  const isOpen = box.classList.contains("show") && !box.classList.contains("closing");
  const show = open === true ? true : open === false ? false : !isOpen;
  if (show && !isOpen) chatReturnFocus = document.activeElement;
  clearTimeout(box._closeT);
  if (show){
    box.classList.remove("closing"); box.classList.add("show");
  } else if (isOpen && !reducedMotion()){
    box.classList.add("closing");
    box._closeT = setTimeout(() => box.classList.remove("show", "closing"), 200);
  } else box.classList.remove("show", "closing");
  document.body.classList.toggle("chat-open", show);
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", S.lang === "bn" ? "AI সহকারী" : "AI assistant");
  box.setAttribute("aria-hidden", String(!show));
  if (fab){ fab.setAttribute("aria-expanded", String(show)); fab.setAttribute("aria-controls", "chatBox"); }
  const bottomChat = $("#bottomChatBtn");
  if (bottomChat){ bottomChat.setAttribute("aria-expanded", String(show)); bottomChat.setAttribute("aria-controls", "chatBox"); }
  if (show && !chatStarted) startChat();
  if (show) setTimeout(() => { const i = $("#chatText"); if (i) i.focus(); }, 60);
  else if (chatReturnFocus && document.contains(chatReturnFocus) && box.contains(document.activeElement))
    chatReturnFocus.focus({ preventScroll:true });
}
function startChat(){
  chatStarted = true;
  const bn = S.lang === "bn";
  const chip = (icon, labelBn, labelEn, qBn, qEn) =>
    `<button class="tap44" data-q="${esc(bn ? qBn : qEn)}" onclick="askChat(this.dataset.q)">${headIc(icon)}${bn ? labelBn : labelEn}</button>`;
  $("#chatBox").innerHTML = `
    <div class="chat-head"><span class="ava"><img src="assets/logo-small.png" width="192" height="192" alt="Nejjo Fashion AI"></span>
      <div><b>${bn ? "AI সহকারী" : "AI Assistant"} <span class="demo-badge">DEMO AI</span></b>
      <small>${bn ? "সাধারণত সঙ্গে সঙ্গে উত্তর দেয়" : "Usually replies instantly"}</small></div>
      <button class="chat-human-btn tap44" data-q="${esc(bn ? "মানুষের সঙ্গে কথা বলব" : "Talk to a human")}"
        onclick="askChat(this.dataset.q)" aria-label="${bn ? "মানুষের সঙ্গে কথা বলুন" : "Talk to a human"}">${headIc(IC.user)}<span>${bn ? "মানুষ" : "Human"}</span></button>
      <button class="x-btn tap44" aria-label="${closeLabel()}" onclick="toggleChat(false)"></button></div>
    <div class="chat-msgs" id="chatMsgs" aria-live="polite" aria-label="${bn ? "Chat বার্তা" : "Chat messages"}"></div>
    <div class="chat-start-actions">
      <button class="tap44" data-q="${esc(bn ? "পণ্য খুঁজছি, বেস্ট সেলার দেখান" : "Show me best sellers")}" onclick="askChat(this.dataset.q)">${headIc(IC.grid)}${bn ? "পণ্য খুঁজছি" : "Find products"}</button>
      <button class="tap44" data-q="${esc(bn ? "অর্ডার ট্র্যাক করব" : "Track my order")}" onclick="askChat(this.dataset.q)">${headIc(IC.pin)}${bn ? "অর্ডার কোথায়" : "Track order"}</button>
      <button class="tap44" data-q="${esc(bn ? "মানুষের সঙ্গে কথা বলব" : "Talk to a human")}" onclick="askChat(this.dataset.q)">${headIc(IC.user)}${bn ? "মানুষের সঙ্গে কথা" : "Talk to human"}</button>
    </div>
    <div class="quick-row" role="group" aria-label="${bn ? "তাড়াতাড়ি প্রশ্ন — পাশে স্ক্রল করুন" : "Quick questions — scroll sideways"}">
      ${chip(IC.tag, "দাম জানতে চাই", "Prices", "দাম জানতে চাই", "What are your prices?")}
      ${chip(IC.truck, "ডেলিভারি", "Delivery", "ডেলিভারি চার্জ ও সময় কত?", "Delivery charge and time?")}
      ${chip(IC.cash, "পেমেন্ট", "Payment", "পেমেন্ট কীভাবে করব?", "How can I pay?")}
      ${chip(IC.box, "অর্ডার", "Order", "অর্ডার করব কীভাবে?", "How do I order?")}
      ${chip(IC.undo, "ফেরত", "Return", "ফেরতের নিয়ম কী?", "What is the return policy?")}
      ${chip(IC.ruler, "সাইজ", "Size", "সাইজ কত হবে?", "What sizes are available?")}
      ${chip(IC.gift, "অফার", "Offer", "অফার কী আছে?", "What offers are available?")}
      ${chip(IC.pin, "ট্র্যাক", "Track", "অর্ডার ট্র্যাক করব", "Track my order")}
      ${chip(IC.user, "মানুষ", "Human", "মানুষের সঙ্গে কথা বলব", "Talk to a human")}
      ${scrollHint()}
    </div>
    <form class="chat-input" onsubmit="sendChat(event)">
      <label class="sr-only" for="chatText" style="position:absolute;left:-9999px">${bn ? "আপনার প্রশ্ন লিখুন" : "Type your question"}</label>
      <input id="chatText" name="chat-question" autocomplete="off" placeholder="${bn ? "লিখুন… যেমন: থ্রি পিসের দাম কত?" : "Type… e.g. Three piece price?"}">
      <button type="submit" class="tap44" aria-label="${bn ? "পাঠান" : "Send"}"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21.8 12 3.4 3.6l-.01 6.53L14 12 3.39 13.87z"/></svg></button></form>`;
  markScrollRows();
  const hour = new Date().getHours();
  const offline = hour < 9 || hour >= 22;
  const cc = cartCount();
  const pd = S.view === "product" ? findP(S.productId) : null;
  const returning = !!S.user || S.orders.some(o => !o.demo);
  let greet = S.settings.aiGreeting || (bn
    ? "আসসালামু আলাইকুম! আমি Nejjo Fashion-এর AI সহকারী (Demo)। সাজে সাজুক বাংলাদেশ — পোশাকের দাম, delivery, payment বা অর্ডার নিয়ে যা জানতে চান লিখুন, সঙ্গে সঙ্গে উত্তর দিচ্ছি।"
    : "Hello! I am the Nejjo Fashion AI assistant (Demo). Ask me about prices, delivery, payment or ordering.");
  if (returning) greet = (bn ? "আবার স্বাগতম! " : "Welcome back! ") + greet;
  if (pd) greet += bn
    ? `<br>আপনি এখন <b>${esc(pd.bn)}</b> দেখছেন (${money(pd.price)}) — এর size, stock বা delivery নিয়ে জানতে চাইলে বলুন।`
    : `<br>You are viewing <b>${esc(pd.en)}</b> (${money(pd.price)}) — ask about its size, stock or delivery.`;
  else if (cc) greet += bn
    ? `<br>আপনার কার্টে <b>${cc}টা পণ্য</b> আছে — delivery বা payment নিয়ে প্রশ্ন থাকলে বলুন।`
    : `<br>You have <b>${cc} item(s)</b> in your cart — ask about delivery or payment.`;
  if (offline) greet += bn
    ? "<br>এখন আমাদের টিম অফলাইন (সকাল ৯টা–রাত ১০টা থাকে), তবে আমি আছি — টিম সকালে উত্তর দেবে।"
    : "<br>Our team is offline now (9 AM–10 PM), but I am here — the team will reply in the morning.";
  greet += chatFollowHTML(bn, bn
    ? [["বেস্ট সেলার দেখান", "বেস্ট সেলার কোনটা?"], ["ডেলিভারি চার্জ", "ডেলিভারি চার্জ ও সময় কত?"],
       ["অফার কী আছে", "অফার কী আছে?"]]
    : [["Best sellers", "What is the best seller?"], ["Delivery charge", "Delivery charge and time?"],
       ["Offers", "What offers are available?"]]);
  botSay(greet);
}
function addMsg(text, who){
  const box = $("#chatMsgs"); if (!box) return;
  const d = document.createElement("div");
  d.className = "msg " + who; d.innerHTML = text;
  box.appendChild(d);
  requestAnimationFrame(() => { box.scrollTop = box.scrollHeight; });
  if (who === "bot" && !$("#chatBox").classList.contains("show")){
    const fab = $("#chatFab");
    if (fab && !reducedMotion()){ fab.classList.remove("pulse-once"); void fab.offsetWidth;
      fab.classList.add("pulse-once"); setTimeout(() => fab.classList.remove("pulse-once"), 500); }
  }
}
function botSay(text){
  // AI উত্তরের ভেতরের Demo ফোন/delivery token আসল data/settings থেকে বসে
  text = String(text)
    .replaceAll("01XXX-XXXXXX", STORE_INFO.phoneDisplay)
    .replaceAll("৳70", money(S.settings.deliveryIn))
    .replaceAll("৳120", money(S.settings.deliveryOut));
  const box = $("#chatMsgs");
  const plainLen = text.replace(/<[^>]*>/g, "").length;
  const wait = reducedMotion() ? 0 : Math.min(1100, Math.max(450, 420 + plainLen * 1.1));
  if (box){
    const d = document.createElement("div");
    d.className = "msg bot typing"; d.innerHTML = "<i></i><i></i><i></i>";
    box.appendChild(d);
    requestAnimationFrame(() => { box.scrollTop = box.scrollHeight; });
    setTimeout(() => { d.remove(); addMsg(text, "bot"); }, wait);
  } else setTimeout(() => addMsg(text, "bot"), Math.min(wait, 350));
}
function askChat(q){ toggleChat(true); addMsg(esc(q), "me"); botSay(aiReply(q)); }
function sendChat(e){
  e.preventDefault();
  const input = $("#chatText"), q = input.value.trim();
  if (!q) return;
  input.value = ""; addMsg(esc(q), "me"); botSay(aiReply(q));
}
// aiReply wrapper: fallback গোনা — পরপর ২ বার বুঝতে না পারলে মানুষের কাছে পাঠানোর প্রস্তাব;
// বুঝতে না পারা প্রশ্ন admin panel-এর জন্য localStorage-এ জমা থাকে (Demo)
function aiReply(raw){
  const ans = aiReplyCore(raw);
  if (String(ans).includes("<!--chat-fallback-->")){
    chatCtx.fallbackStreak++;
    try { const list = store.get("aiFallbacks", []);
      list.push({ q:String(raw).slice(0, 200),
        at:new Date().toLocaleString("en-GB") });
      store.set("aiFallbacks", list.slice(-100)); } catch(e){}
    let out = String(ans).replace("<!--chat-fallback-->", "");
    if (chatCtx.fallbackStreak >= 2){
      const isBn = /[\u0980-\u09FF]/.test(raw) || S.lang === "bn";
      out += isBn
        ? `<br><br>মনে হচ্ছে আমি ঠিক বুঝতে পারছি না — টিমের সঙ্গে সরাসরি কথা বলুন (সকাল ৯টা–রাত ১০টা):`
          + chatHandoffHTML(true, "আসসালামু আলাইকুম, আমার প্রশ্ন: " + raw)
        : `<br><br>I may not be understanding — please talk to our team directly (9 AM–10 PM):`
          + chatHandoffHTML(false, "Hello, my question: " + raw);
    }
    return out;
  }
  chatCtx.fallbackStreak = 0;
  return ans;
}
// AI উত্তর: product data থেকে আসল দাম, বাকি নিয়ম-ভিত্তিক
// নির্দিষ্ট product মেলানো: সবচেয়ে বেশি/গুরুত্বপূর্ণ শব্দ মেলা product-টাই নেওয়া হয়,
// "প্রিমিয়াম/সেট" জাতীয় সাধারণ শব্দ ধরা হয় না, category-only প্রশ্নে দামের range দেওয়া হয়।
const bnDigits = str => String(str || "").replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d));
function aiNorm(str){
  let s = bnDigits(str).toLowerCase()
    // ভুল বানান ঠিক রূপে: পাঞ্জাবী/হুডী/থ্রী পিস/শাড়ী/গেন্জি
    .replace(/পাঞ্জাবী/g, "পাঞ্জাবি").replace(/হুডী/g, "হুডি").replace(/থ্রী/g, "থ্রি")
    .replace(/শাড়ী/g, "শারি").replace(/গেন্জি/g, "গেঞ্জি").replace(/কুর্তী/g, "কুর্তি")
    .replace(/পাইজামী/g, "পাইজামা").replace(/সোয়েটারর/g, "সোয়েটার")
    .replace(/খয়েরী/g, "খয়েরি")
    .replace(/শাড়ি|শাড়ি/g, "শারি").replace(/ড়/g, "র").replace(/ঢ়/g, "র")
    .replace(/ছারা/g, "ছাড়া").replace(/(^| )ছার(?= |$)/g, "$1ছাড়")
    .replace(/[।?!,;:()"']/g, " ").replace(/\s+/g, " ").trim();
  // Banglish শব্দকে চেনা রূপে আনা, যাতে "lal silk shari" নির্দিষ্ট পণ্য ধরে
  const banglish = { lal:"লাল", shari:"শারি", sharee:"শারি", saree:"শারি", nil:"নীল",
    sobuj:"সবুজ", shobuj:"সবুজ", kalo:"কালো", sada:"সাদা", holud:"হলুদ", golapi:"গোলাপি",
    merun:"মেরুন", maroon:"মেরুন", sonali:"সোনালি", dhusor:"ধূসর", beguni:"বেগুনি",
    dhakar:"ঢাকার", dhaka:"ঢাকা", baire:"বাইরে", vitore:"ভিতরে", bhitore:"ভিতরে",
    koto:"কত", dam:"দাম", ache:"আছে", ase:"আছে", hobe:"হবে", janaben:"জানাবেন",
    sesh:"শেষ", shesh:"শেষ", age:"আগে", taka:"টাকা", pathate:"পাঠাতে", dite:"দিতে",
    meyeder:"মেয়েদের", cheleder:"ছেলেদের", biyer:"বিয়ের", biye:"বিয়ে",
    mobile:"মোবাইল", number:"নম্বর", phone:"ফোন", char:"ছাড়", chara:"ছাড়া",
    eid:"ঈদ", goromer:"গরমের", gorom:"গরম", halka:"হালকা", poshak:"পোশাক",
    pabo:"পাব", buker:"বুকের", map:"মাপ", cream:"ক্রিম", charcoal:"চারকোল",
    beige:"বেইজ", jamdani:"জামদানি", kapor:"কাপর", jonno:"জন্য", valo:"ভালো",
    boner:"বোনের", mayer:"মায়ের", upohar:"উপহার", suggest:"সাজেস্ট",
    genji:"গেঞ্জি", hoodie:"হুডি", panjabi:"পাঞ্জাবি", kurti:"কুর্তি",
    pajama:"পাইজামা", pant:"প্যান্ট", shiter:"শীতের", shit:"শীত",
    ekshathe:"একসাথে", eksathe:"একসাথে", nile:"নিলে", vul:"ভুল",
    ponno:"পণ্য", asle:"এলে", bodlano:"বদলানো", mille:"মিললে", jabe:"যাবে",
    sokale:"সকালে", bikale:"বিকালে", mot:"মোট", shoho:"সহ", miliye:"মিলিয়ে",
    theke:"থেকে", porjonto:"পর্যন্ত",
    // Round 4 ষষ্ঠ fix: Banglish প্রসঙ্গ/বাক্য (wife/babar/gorome/whatsapp ইত্যাদি)
    wife:"স্ত্রী", husband:"স্বামী", babar:"বাবার", apur:"আপুর", bhai:"ভাই",
    bhaiya:"ভাইয়া", vai:"ভাই", vaiya:"ভাইয়া", ammu:"আম্মু", abbu:"আব্বু",
    gorome:"গরমে", jama:"জামা", chai:"চাই", deya:"দেওয়া", koyta:"কয়টা",
    khola:"খোলা", thake:"থাকে", kaporer:"কাপর", kinbo:"কিনব", dibo:"দেব",
    nebo:"নেব", peye:"পেয়ে", chera:"ছেঁরা", korbo:"করব", charer:"ছারের",
    naki:"নাকি", dile:"দিলে", ki:"কি", porbo:"পরব", dhuye:"ধুয়ে",
    dhowar:"ধোয়ার", blouse:"ব্লাউজ", hisab:"হিসাব", koytay:"কয়টায়",
    // Round 4 সপ্তম fix: উপহার/জেলা Banglish বাক্য
    neya:"নেওয়া", nite:"নিতে", kinte:"কিনতে", debo:"দেব", diben:"দেবেন",
    jay:"যায়", pathano:"পাঠানো", jelay:"জেলায়", jela:"জেলা",
    grame:"গ্রামে", gram:"গ্রাম", pin:"পিন",
    // Round 4 নবম fix: verify8-এর 13 fallback-এর Banglish রূপ
    dokan:"দোকান", dokanta:"দোকানটা", kothay:"কোথায়", kothai:"কোথায়",
    hostele:"হোস্টেলে", hostel:"হোস্টেল", mess:"মেসে", mese:"মেসে",
    couriere:"কুরিয়ারে", courier:"কুরিয়ার", nije:"নিজেরা", nijera:"নিজেরা",
    kashe:"ক্যাশে", cash:"ক্যাশ", somossa:"সমস্যা", shomossha:"সমস্যা",
    holuder:"হলুদের", moddhe:"মধ্যে", modhye:"মধ্যে", vitorei:"মধ্যে",
    notun:"নতুন", asche:"এসেছে", esheche:"এসেছে", ashche:"এসেছে",
    mere:"মেরে", dibenna:"দেবেন না", chobir:"ছবির", motoi:"মতোই",
    moto:"মতো", pore:"পরে", janabo:"জানাব", janaben2:"জানাবেন",
    ovijog:"অভিযোগ", abhijog:"অভিযোগ", janate:"জানাতে",
    booking:"বুকিং", mani:"মানি", money:"মানি", lagbe:"লাগবে",
    accha:"আচ্ছা", thik:"ঠিক", thikache:"ঠিক আছে",
    kotha:"কথা", bola:"বলা", kichu:"কিছু", pathan:"পাঠান",
    takar:"টাকার", gaye:"গায়ে", onusthan:"অনুষ্ঠান",
    // Round 4 দশম fix: verify9-এর 20 fallback-এর Banglish রূপ
    takay:"টাকায়", diye:"দিয়ে", pawa:"পাওয়া", complain:"অভিযোগ",
    korte:"করতে", vebe:"ভেবে", janacchi:"জানাচ্ছি", dekhe:"দেখে",
    bolchi:"বলছি", upokar:"উপকার", holo:"হলো", onek:"অনেক",
    sara:"সারা", deshe:"দেশে", hate:"হাতে", khule:"খুলে",
    asol:"আসল", chobi:"ছবি", pathaben:"পাঠাবেন", pathao:"পাঠাও",
    video:"ভিডিও", puja:"পূজা", pujar:"পূজার", durga:"দুর্গা",
    biswasto:"বিশ্বস্ত", bissosto:"বিশ্বস্ত", biswas:"বিশ্বাস",
    review:"রিভিউ", bebsha:"ব্যবসা", business:"ব্যবসা",
    bochor:"বছর", dhore:"ধরে", korchen:"করছেন", kotodin:"কতদিন",
    flash:"ফ্ল্যাশ", sell:"সেল", kokhon:"কখন", shuvo:"শুভ",
    sokal:"সকাল", dupur:"দুপুর", bikal:"বিকাল", ratri:"রাত্রি",
    abar:"আবার", asbe:"আসবে", ashbe:"আসবে", kobe:"কবে",
    arektu:"আরেকটু", kom:"কম", hole:"হলে", nitam:"নিতাম",
    rakhben:"রাখবেন", real:"আসল", photo:"ছবি", check:"চেক",
    eki:"একই", ponner:"পণ্যের", apnara:"আপনারা", dekha:"দেখা",
    dekhte:"দেখতে", dekhao:"দেখাও", dekhan:"দেখান",
    // Round 5 নবম fix: verify7-এর 18 fallback-এর Banglish রূপ
    kemon:"কেমন", achen:"আছেন", acho:"আছো", apnar:"আপনার", nam:"নাম",
    pohela:"পহেলা", boishakh:"বৈশাখ", boishakher:"বৈশাখের",
    valentine:"ভ্যালেন্টাইন", valentines:"ভ্যালেন্টাইন",
    orna:"ওরনা", ornar:"ওরনার", goj:"গজ", selai:"সেলাই",
    gele:"গেলে", roshid:"রসিদ", deben:"দেবেন", packaging:"প্যাকেজিং",
    packing:"প্যাকেজিং", tiktok:"টিকটক", live:"লাইভ",
    // Round 5 দশম fix: verify8 list-এর Banglish রূপ
    kongulo:"কোনগুলো", kongula:"কোনগুলো", akashi:"আকাশি",
    salwar:"সালোয়ার", shalwar:"সালোয়ার", petticoat:"পেটিকোট", petikot:"পেটিকোট",
    kisti:"কিস্তি", kistite:"কিস্তিতে", hata:"হাতা", kamij:"কামিজ", kamijer:"কামিজের",
    lomba:"লম্বা", dag:"দাগ", onner:"অন্যের",
    // Round 5 একাদশ fix: verify9 list-এর Banglish রূপ
    ronger:"রঙের", rong:"রং", bidesh:"বিদেশ", bideshe:"বিদেশে",
    probash:"প্রবাস", probashe:"প্রবাসে",
    bharot:"ভারত", bharote:"ভারতে", dollare:"ডলারে", dollar:"ডলার",
    pathale:"পাঠালে", pathiyechen:"পাঠিয়েছেন", pathiyechi:"পাঠিয়েছি",
    beshi:"বেশি", malik:"মালিক", ke:"কে", bolo:"বলো", bolen:"বলেন",
    biday:"বিদায়", abohawa:"আবহাওয়া", hasir:"হাসির",
    porar:"পরার", porbo2:"পরব", topi:"টুপি", juta:"জুতা", ghori:"ঘড়ি",
    ator:"আতর", lungi:"লুঙ্গি", gamcha:"গামছা", moja:"মোজা",
    hocche:"হচ্ছে", hochche:"হচ্ছে", add:"যোগ", tarikh:"তারিখ",
    na:"না", nai:"নেই", nei:"নেই", ghori2:"ঘড়ি",
    ojon:"ওজন", bokshish:"বকশিশ", brishti:"বৃষ্টি", hortale:"হরতালে",
    hortal:"হরতাল", choto:"ছোট", boro:"বড়", milche:"মিলছে",
    // Round 5 দ্বাদশ fix: verify10 list-এর Banglish রূপ
    khoyeri:"খয়েরি", khairi:"খয়েরি", brown:"খয়েরি", komla:"কমলা", orange:"কমলা",
    firoza:"ফিরোজা", rupali:"রুপালি", magenta:"ম্যাজেন্টা", sosta:"সস্তা",
    sorasori:"সরাসরি", inshallah:"ইনশাআল্লাহ", nirapod:"নিরাপদ", bodlate:"বদলাতে",
    asbo:"আসব", ashbo:"আসব", aschi:"আসছি", ashchi:"আসছি", ese:"এসে", kena:"কেনা",
    upojelay:"উপজেলায়", upojela:"উপজেলা",
    // Round 5 ত্রয়োদশ fix: verify11 list-এর Banglish রূপ
    amar:"আমার", konta:"কোনটা", panjabir:"পাঞ্জাবি", hoodier:"হুডি",
    sharir:"শারি", kurtir:"কুর্তি", genjir:"গেঞ্জি", panter:"প্যান্ট",
    pajamar:"পাইজামা", uthbe:"উঠবে", uthbena:"উঠবে না", ferot:"ফেরত",
    meyer:"মেয়ের", cheler:"ছেলের", baccha:"বাচ্চা", bacchader:"বাচ্চাদের",
    shishu:"শিশু", dokaner:"দোকানের", mal:"মাল", aro:"আরো", sob:"সব",
    kalekshon:"কালেকশন", talika:"তালিকা", den:"দেন", mota:"মোটা",
    manush:"মানুষ", manusher:"মানুষের", hajar:"হাজার", hazar:"হাজার",
    shukrobar:"শুক্রবার", shukrobare:"শুক্রবারে", ekdine:"একই দিনে",
    screenshot:"স্ক্রিনশট", pathanor:"পাঠানোর", porbe:"পড়বে",
    eksonge:"একসঙ্গে", songe:"সঙ্গে", miliye2:"মিলিয়ে",
    // Round 5 চতুর্দশ fix: verify12 list-এর Banglish রূপ
    basay:"বাসায়", bashay:"বাসায়", barite:"বারিতে", asar:"আসার", likhe:"লিখে",
    alada:"আলাদা", cheye:"চেয়ে", bosabo:"বসাবো", bosate:"বসাতে", bosaben:"বসাবেন",
    sari:"শারি", meyeder2:"মেয়েদের", cheleder2:"ছেলেদের", komor:"কোমর",
    komorer:"কোমরের", ekhajar:"এক হাজার", hajar2:"হাজার",
    ek:"এক", dui:"দুই", tin:"তিন", pach:"পাঁচ", panch:"পাঁচ",
    // Round 5 পঞ্চদশ fix: verify13 list-এর Banglish রূপ
    kalke:"কালকে", kal:"কাল", agamikal:"আগামীকাল", janai:"জানাই",
    dekhiye:"দেখিয়ে", dekhate:"দেখাতে", boyosko:"বয়স্ক", boyoskoder:"বয়স্কদের",
    murubbider:"মুরুব্বিদের", dine:"দিনে", diyechi:"দিয়েছি", pathiye:"পাঠিয়ে",
    nogod:"নগদ", nogode:"নগদে", aramdayok:"আরামদায়ক", dhila:"ঢিলা",
    // Round 5 ষোড়শ fix: verify14 list-এর Banglish রূপ (nagode/eider/koydin/din ইত্যাদি)
    nagade:"নগদে", nagode:"নগদে", nagod:"নগদ", nagader:"নগদের", nogade:"নগদে", bkashe:"বিকাশে", bkash:"বিকাশ",
    pete:"পেতে", koydin:"কয়দিন", koy:"কয়", din:"দিন",
    eider:"ঈদের", eide:"ঈদে", hisebe:"হিসেবে", janbe:"জানবে", janben:"জানবেন",
    borsha:"বর্ষা", borshay:"বর্ষায়", nijeder:"নিজেদের", nijer:"নিজের",
    ekta:"একটা", duita:"দুইটা", duta:"দুইটা", tinta:"তিনটা", ar:"আর", ebong:"এবং",
    charta:"চারটা", pachta:"পাঁচটা",
    // Round 5 সপ্তদশ fix: verify15 list-এর Banglish রূপ
    gham:"ঘাম", ghame:"ঘামে", chobisoho:"ছবিসহ", bhara:"ভাড়া", vara:"ভাড়া",
    leggings:"লেগিংস", dhule:"ধুলে", pani:"পানি", dhukbe:"ঢুকবে",
    golar:"গলার", gola:"গলা", kaj:"কাজ", bohor:"বহর", chain:"চেইন", te:"তে",
    rongin:"রঙিন", eksathe2:"একসাথে", office:"অফিস", party:"পার্টি",
    // Round 5 অষ্টাদশ fix: verify16 list-এর Banglish/English রূপ
    shubheccha:"শুভেচ্ছা", subheccha:"শুভেচ্ছা", barta:"বার্তা", lekha:"লেখা", likhe:"লিখে", jog:"যোগ",
    sarees:"শারি", kurtis:"কুর্তি", hoodies:"হুডি", panjabis:"পাঞ্জাবি", tshirts:"গেঞ্জি",
    pants:"প্যান্ট", gowns:"গাউন", dresses:"ড্রেস", pajamas:"পাইজামা", sweaters:"সোয়েটার", jackets:"জ্যাকেট",
    mother:"মা", mom:"মা", father:"বাবা", dad:"বাবা", sister:"বোন", brother:"ভাই",
    birthday:"জন্মদিন", jonmodin:"জন্মদিন", jonmodine:"জন্মদিনে",
    ucchota:"উচ্চতা", uchchota:"উচ্চতা", keji:"কেজি", kg:"কেজি", kgs:"কেজি",
    feet:"ফুট", ft:"ফুট", inch:"ইঞ্চি", inches:"ইঞ্চি",
    hoyeche:"হয়েছে", hoyechhe:"হয়েছে", hoyese:"হয়েছে", bujhbo:"বুঝব", janbo:"জানব",
    kivabe:"কীভাবে", kibhabe:"কীভাবে", sete:"সেটে",
    // Round 5 ঊনবিংশ fix: verify17-এর Banglish রূপ (বউ/রাত/বয়স)
    bou:"বউ", bouyer:"বউয়ের", stri:"স্ত্রী", rat:"রাত", rate:"রাতে", tay:"টায়",
    boyos:"বয়স", boyosh:"বয়স", shat:"ষাট", ponchash:"পঞ্চাশ", sottor:"সত্তর",
    red:"লাল", black:"কালো", white:"সাদা", green:"সবুজ", blue:"নীল", pink:"গোলাপি",
    yellow:"হলুদ", navy:"নেভি", gray:"ধূসর", grey:"ধূসর", teal:"টিল",
    gold:"সোনালি", golden:"সোনালি", purple:"বেগুনি", ivory:"আইভরি", sage:"সেজ",
    champagne:"শ্যাম্পেন", olive:"অলিভ", sky:"আকাশি",
    // Round 5 বিংশ fix: verify18 list-এর Banglish রূপ
    refer:"রেফার", referral:"রেফার", bondhuke:"বন্ধুকে", bondhu:"বন্ধু", bondhur:"বন্ধুর",
    chalu:"চালু", brishtir:"বৃষ্টির", sale:"সেল", shuru:"শুরু", botam:"বোতাম",
    pocket:"পকেট", tupi:"টুপি", elastic:"ইলাস্টিক", upadan:"উপাদান", fita:"ফিতা",
    thikanay:"ঠিকানায়", thikana:"ঠিকানা", karte:"কার্টে", rekhe:"রেখে", kinle:"কিনলে",
    thakbe:"থাকবে", point:"পয়েন্ট", puro:"পুরো", shonibare:"শনিবারে", robibare:"রবিবারে",
    shonibar:"শনিবার", robibar:"রবিবার", ajkei:"আজকেই", bodlabo:"বদলাব", bodlano2:"বদলানো",
    komano:"কমানো", komate:"কমাতে", upore:"উপরে", onujayi:"অনুযায়ী", sajiye:"সাজিয়ে",
    jonmodiner:"জন্মদিনের", wishlist:"উইশলিস্ট", korle:"করলে", kichu2:"কিছু",
    sesh2:"শেষ", janaben3:"জানাবেন", kokhon2:"কখন", asbe2:"আসবে",
    // Round 5 একবিংশ fix: verify19 list-এর Banglish রূপ
    onno:"অন্য", onner2:"অন্যের", eitar:"এইটার", etar:"এটার", ager:"আগের",
    likhle:"লিখলে", chattograme:"চট্টগ্রামে", sylete:"সিলেটে", khulnay:"খুলনায়",
    instagram:"ইনস্টাগ্রাম", insta:"ইনস্টাগ্রাম", shrink:"ছোট হয়ে যাবে",
    reorder:"আবার order", tomorrow:"আগামীকাল", made:"তৈরি", warm:"গরম", hoye:"হয়ে",
    // Round 5 দ্বাবিংশ fix: verify20-এর 2 আংশিকের Banglish রূপ
    dordam:"দরদাম", maner:"মানের", mansommoto:"মানসম্মত", teksio:"টেকসই", teksoi:"টেকসই",
    // Round 5 শেষ fix: verify22-এর 3 fallback + আংশিকের Banglish রূপ
    dry:"ড্রাই", clean:"ক্লিন", chaiche:"চাইছে", chacche:"চাচ্ছে", dabi:"দাবি",
    shami:"স্বামী", shamir:"স্বামীর", strir:"স্ত্রীর", kora:"করা",
    dhakay: "ঢাকায়", uttara: "উত্তরা", uttaray: "উত্তরায়", mirpur: "মিরপুর",
    mirpure: "মিরপুরে", shirt: "শার্ট", jeans: "জিন্স", blazer: "ব্লেজার",
    coat: "কোট", tops: "টপস", skirt: "স্কার্ট", cashback: "ক্যাশব্যাক",
    franchise: "ফ্র্যাঞ্চাইজি", chakri: "চাকরি", sweater: "সোয়েটার" };
  s = s.split(" ").map(w => banglish[w] || w).join(" ");
  return s;
}
const AI_STOP = new Set(["প্রিমিয়াম","premium","সেট","set","কালেকশন","collection","পোশাক","কাজের","কাজ","men","women","the","for","—","-"]);
const AI_CAT_WORDS = {
  saree:["শারি","saree","জামদানি","jamdani","কাতান","katan"],
  three:["থ্রি","three"], panjabi:["পাঞ্জাবি","panjabi"],
  tshirt:["গেঞ্জি","genji","tshirt","t-shirt","টি-শার্ট"],
  hoodie:["হুডি","hoodie"], pant:["প্যান্ট","pant","trouser"],
  kurti:["কুর্তি","kurti"], gown:["গাউন","gown"],
  bridal:["ব্রাইডাল","bridal","লেহেঙ্গা","lehenga"],
  silk:["সিল্ক","silk"], pajama:["পাইজামা","pajama","pyjama"],
  winter:["শীতের","শীত","winter","সোয়েটার","sweater","জ্যাকেট","jacket"],
  summer:["গরমের","গরম","summer"]
};
function aiCat(q){
  // সবচেয়ে লম্বা/নির্দিষ্ট category শব্দ আগে (শাড়ি+সিল্ক হলে শাড়ি, থ্রি+সিল্ক হলে থ্রি)
  const order = ["pajama","panjabi","hoodie","tshirt","three","saree","kurti","gown","bridal","pant","winter","summer","silk"];
  for (const id of order) if (AI_CAT_WORDS[id].some(w => q.includes(aiNorm(w)))) return CATEGORIES.find(c => c.id === id);
  return null;
}
function aiTokens(q){
  return q.split(/\s+/).map(w => w.replace(/(গুলো|গুলা|টার|টির|এর|টা|টি|র)$/u, "")).filter(w => w.length > 1);
}
function aiScore(p, q, qtoks){
  let score = 0; const name = aiNorm(p.bn + " " + p.en);
  const nameToks = [...new Set(name.split(/[\s—-]+/).filter(w => w.length > 1 && !AI_STOP.has(w)))];
  for (const w of nameToks){
    if (qtoks.some(t => t === w || (w.length > 3 && t.includes(w)) || (t.length > 3 && w.includes(t))))
      score += (AI_CAT_WORDS[p.cat] || []).some(cw => aiNorm(cw) === w) ? 5 : 4;
  }
  // নির্দিষ্ট পোশাকের নাম (জ্যাকেট/সোয়েটার/লেহেঙ্গা) নামে থাকলে বাড়তি পয়েন্ট
  for (const w of ["জ্যাকেট","সোয়েটার","লেহেঙ্গা","jacket","sweater","lehenga"])
    if (qtoks.some(t => t === w || t.startsWith(w)) && name.includes(w)) score += 4;
  // রং: নামে থাকলে উপরে ধরা হয়েছে; colors তালিকায় থাকলে ছোট পয়েন্ট
  for (const c of (p.colors || [])){
    const cw = aiNorm(c);
    if (cw && q.includes(cw) && !name.includes(cw)) score += 1;
  }
  // keyword-এর আলাদা শব্দ (jamdani, eid ইত্যাদি) ছোট পয়েন্ট
  for (const w of [...new Set(aiNorm(p.kw).split(/\s+/).filter(w => w.length > 3 && !AI_STOP.has(w)))])
    if (q.includes(w) && !name.includes(w)) score += 1;
  return score;
}
function aiMatch(q){
  const qtoks = aiTokens(q);
  const scored = S.products.map(p => ({ p, s: aiScore(p, q, qtoks) }))
    .filter(x => x.s >= 5).sort((a, b) => b.s - a.s || b.p.sold - a.p.sold);
  if (!scored.length) return { list: [] };
  const top = scored[0].s;
  // শুধু category শব্দ মিললে (score 5) নির্দিষ্ট product নয় — range/list হবে
  if (top <= 5) return { list: [], weak: scored.map(x => x.p) };
  return { list: scored.filter(x => x.s >= top - 1).map(x => x.p), top };
}
function aiReplyCore(raw){
  const q = aiNorm(raw);
  // English প্রশ্নে English উত্তর (site বাংলা থাকলেও); Banglish হলে বাংলা উত্তরই যাবে
  const rawWords = String(raw).toLowerCase().split(/[^a-z]+/).filter(Boolean);
  const banglishWord = /^(koto|ache|ase|hobe|pabo|dam|jonno|valo|konta|chai|nile|dile|char|ronger|rong|poshak|kinte|dekhan|janai|kalke|kemon|achen|apnar|amar|lagbe|jabe|diben|deben|pathaben|grame|dhakar|baire|vitore|meyeder|cheleder|upohar|naki|ki|na|nai|nei|mot|shoho|theke|porbe|kongulo|notun|bidesh|eider|koydin|ferot|pete|nagode|nagade|nogode|bkashe|akashi|lal|kalo|sada|nil|holud|golapi|merun|sobuj|shobuj|dhusor|beguni|sonali|khoyeri|komla|sosta|sorasori|inshallah|asbo|ese|kena|basay|barite|dekhiye|boyosko|charta|duita|ekta|tinta|ar|ebong|koren|korbo|dibo|nebo|kinbo|dhule|ghame|bhara|vara|golar|bohor|shubheccha|subheccha|barta|lekha|likhe|jonmodin|jonmodine|ucchota|uchchota|keji|hoyechhe|hoyeche|hoyese|bujhbo|janbo|kivabe|kibhabe|mayer|babar|boner|apur|ammu|abbu|bou|bouyer|stri|rat|rate|boyos|boyosh|refer|bondhuke|bondhu|chalu|brishtir|shuru|botam|pocket|tupi|upadan|fita|thikanay|thikana|karte|rekhe|kinle|thakbe|puro|shonibare|robibare|ajkei|bodlabo|komano|komate|upore|onujayi|sajiye|jonmodiner|korle|kichu|er|ponno|sesh|hoye|gele|janaben|dordam|maner|mansommoto|teksio|teksoi|kora|chaiche|chacche|shami|shamir|strir)$/;
  const englishQ = !/[\u0980-\u09FF]/.test(raw) && !rawWords.some(w => banglishWord.test(w))
    && /\b(do|does|did|is|are|can|could|how|what|where|when|which|who|price|cost|deliver|delivery|available|exchange|return|order|buy|want|need|much|many|pay|payment|size|sizes|stock|shop|address|policy|sage|red|green|blue|black|white|pink|yellow|maroon|silk|cotton|winter|summer|party|office|rent|sweat|photo|review|charge|total|discount|offer|gift|wrap|hello|thanks|thank|show|see|greeting|message|mother|mom|father|dad|sister|brother|birthday|height|weight|wrong|included|include|dupatta|feet|inch|under|within|budget|eid|saree|sarees|kurti|kurtis|hoodie|hoodies|panjabi|panjabis|refer|referral|wishlist|rain|rainy|sale|sort|above|colors|colours|change|points|cart|password|saturday|sunday|afternoon|buttons|pockets|sleeves|material|elastic|zip|hood|detachable|drawstring|instagram|shrink|reorder|previous|someone|tomorrow|made|warm|instead|anything|writing|gives|takes|else|another|fabric|washing|will|other|come|with|run|out|long|days|father|mother|bargain|negotiate|quality|durable|english|please|human|membership|member|expensive|safe|secure|final|dry|clean|iron|wife|husband|well|extra|asking|office|shirt|jeans|blazer|skirt|tops|coat|cashback|franchise|popular|seller|best|sell)\b/.test(String(raw).toLowerCase());
  const bn = S.lang === "bn" && !englishQ;
  const t = k => L[bn ? "bn" : "en"][k];
  const pName = p => bn ? p.bn : p.en;
  const COLOR_EN_EXTRA = { "কমলা":"Orange", "খয়েরি":"Brown", "ফিরোজা":"Turquoise", "রুপালি":"Silver", "ম্যাজেন্টা":"Magenta", "বেগুনি":"Purple" };
  const colorName = c => bn ? c : (COLOR_EN_EXTRA[c] || colorEn(c));
  if (!S.settings.aiOn) return (bn
    ? "দুঃখিত, AI auto reply এখন বন্ধ আছে। আমাদের টিম শীঘ্রই উত্তর দেবে (সকাল ৯টা–রাত ১০টা):"
    : "Sorry, AI auto reply is off. Our team will reply soon (9 AM–10 PM):")
    + chatHandoffHTML(bn, bn ? "আসসালামু আলাইকুম, Nejjo Fashion নিয়ে কথা বলতে চাই।"
                              : "Hello, I would like to talk about Nejjo Fashion.");
  // গল্প চাইলে ছোট্ট গল্প (আগে fallback-এ যেত)
  if (/গল্প|story|golpo/.test(q)) return bn
    ? "একটা ছোট্ট গল্প বলি — তাঁতের ঘরে ভোরের আলোয় বুড়ো তাঁতি রহিম মিয়া জামদানির সুতো গুনছিলেন। নাতনি জিজ্ঞেস করল, \"দাদু, একটা শাড়িতে এত সময় কেন?\" তিনি হেসে বললেন, \"বুননে শুধু সুতো থাকে না, থাকে ধৈর্যও — যেটা পরে, সে সেটা টের পায়।\" সেই শাড়িটা ঈদে নাতনির গায়েই উঠল। পোশাক নিয়ে আর কিছু জানতে চাইলে বলুন!"
    : "Here is a short story — at dawn, old weaver Rahim Mia was counting Jamdani threads at his loom. His granddaughter asked why one saree takes so long. He smiled: \"A weave holds patience, not just thread — the wearer can feel it.\" That Eid, she wore that very saree. Ask me anything about our clothes!";
  // ছবির সঙ্গে মিলবে কিনা — সৎ উত্তর (Demo ছবি, আলোতে রং সামান্য বদলাতে পারে)
  if (/ছবির (সঙ্গে|সাথে) মিল|ছবি.*মিলবে|মিলবে তো|same as (the )?(photo|picture)|match the (photo|picture)/.test(q)) return bn
    ? "সৎ করে বলি — ছবিগুলো <b>Demo ছবি</b>, তাই হাতে পাওয়া পণ্যের রং আলোর কারণে ছবির চেয়ে <b>সামান্য এদিক-ওদিক</b> হতে পারে। তবে পণ্য, কাপড় আর কাজ ছবির মতোই থাকবে। নিশ্চিন্ত থাকার উপায়: <b>delivery-র সামনে পণ্য দেখে নিন</b> — ছবির সঙ্গে স্পষ্ট না মিললে বা ত্রুটি থাকলে তখনই ফেরত দিলে টাকা দিতে হবে না, আর ৭ দিনের মধ্যে exchange-ও করা যাবে।"
    : "Honestly — these are <b>demo photos</b>, so the colour may differ <b>slightly</b> in real light. The product, fabric and work will match the photo. For peace of mind, <b>check the item at delivery</b> — if it clearly does not match or has a defect, return it on the spot and pay nothing, or exchange within 7 days.";
  const catHit = aiCat(q);
  const match = aiMatch(q);
  const idRaw = raw.toUpperCase().match(/(DEMO|NF)[\s-]?(\d+)/);
  const idMatch = idRaw ? idRaw[1] + "-" + idRaw[2] : null;
  const phoneMatch = bnDigits(raw).replace(/[\s-]/g, "").match(/01[3-9]\d{8}/);

  /* ============================================================
     ROUND 9 chatbot: আগে bug-fix + professional উত্তর।
     ঢাকা=ভিতরে, টাকার সমস্যা=মানুষ, coupon হিসাব, না-থাকা পোশাকে
     সৎ উত্তর, gift-এ category/gender ঠিক, context, product card,
     follow-up chip। দাম সবসময় data/settings থেকে।
     ============================================================ */
  {
    const rawLow = String(raw).toLowerCase();
    const has9 = (...ws) => ws.some(w => q.includes(w) || rawLow.includes(w));
    const din9 = S.settings.deliveryIn, dout9 = S.settings.deliveryOut;
    const follow9 = (bnItems, enItems) => chatFollowHTML(bn, bn ? bnItems : enItems);
    const cards9 = arr => chatCards(arr.slice(0, 3), bn);
    const topSold9 = (pool, n) => [...pool].filter(p => p.stock > 0)
      .sort((a, b) => b.sold - a.sold || b.rating - a.rating).slice(0, n || 3);
    const qty9 = () => {
      const m = bnDigits(raw).match(/(\d+)\s*(টা|টি|পিস|pcs?|pieces?)/i);
      if (m) return Math.max(1, Math.min(20, Number(m[1])));
      if (/দুইটা|দুটি|দুটো/.test(q)) return 2;
      if (/তিনটা|তিনটি/.test(q)) return 3;
      if (/চারটা/.test(q)) return 4;
      if (/পাঁচটা/.test(q)) return 5;
      return 1;
    };
    const budget9 = () => {
      const m = bnDigits(raw).replace(/,/g, "").match(/(\d{3,6})\s*(টাকা|tk|taka)?/i);
      return (m && /(টাকা|মধ্যে|বাজেট|budget|under|within|৳|tk)/i.test(bnDigits(raw)))
        ? Number(m[1]) : null;
    };
    const gender9 = /(মেয়েদের|মহিলাদের|মায়ের|স্ত্রী|বোন|আপু|বউ|women|ladies|mother|wife|sister)/.test(q)
      ? "women"
      : /(ছেলেদের|পুরুষদের|বাবার|ভাই|স্বামী|men|gents|father|husband|brother)/.test(q)
        ? "men" : null;
    // context মনে রাখা (আগের পণ্য/category/বাজেট)
    if (match.list.length === 1) chatCtx.productId = match.list[0].id;
    if (catHit) chatCtx.cat = catHit.id;
    if (budget9()) chatCtx.budget = budget9();
    if (gender9) chatCtx.gender = gender9;
    chatCtx.lastQ = String(raw);
    const size9 = x => bn ? x : String(x).replace("১২", "12").replace("হাত", "haat");
    // নামের আলাদা প্রথম শব্দ (গুলবাহার/অপরাজিতা) দিয়েও পণ্য চেনা
    const nameHit9 = S.products.find(p => [p.bn, p.en].some(n => {
      const first = aiNorm(n).split(/[\s—-]+/)[0];
      return first.length > 2 && q.includes(first)
        && S.products.filter(x => aiNorm(x.bn + " " + x.en).includes(first)).length === 1;
    })) || null;
    if (nameHit9 && match.list.length !== 1) chatCtx.productId = nameHit9.id;
    const ctxP = () => findP(chatCtx.productId)
      || (S.view === "product" ? findP(S.productId) : null);

    // খালি / emoji / ??? — সুন্দর করে উদাহরণ দেওয়া
    if (!/[\p{L}\p{N}]/u.test(String(raw))) return (bn
      ? "আমি আছি! এভাবে জিজ্ঞেস করে দেখুন: <b>\"থ্রি পিসের দাম কত?\"</b>, <b>\"ঢাকায় ডেলিভারি চার্জ কত?\"</b> বা <b>\"বেস্ট সেলার কোনটা?\"</b>"
      : "I am here! Try asking: <b>\"Three piece price?\"</b>, <b>\"Delivery charge in Dhaka?\"</b> or <b>\"Best seller?\"</b>")
      + follow9([["বেস্ট সেলার", "বেস্ট সেলার কোনটা?"], ["ডেলিভারি চার্জ", "ডেলিভারি চার্জ ও সময় কত?"]],
                [["Best sellers", "What is the best seller?"], ["Delivery", "Delivery charge and time?"]]);

    // হ্যালো / সালাম আলাদা উত্তর
    if (/^(হ্যালো|hello|hi|হাই)$/.test(q)) return (bn
      ? "হ্যালো! কী সাহায্য করতে পারি? পোশাকের দাম, delivery, payment বা অর্ডার — যা জানতে চান বলুন।"
      : "Hello! How can I help? Prices, delivery, payment or ordering — just ask.")
      + follow9([["বেস্ট সেলার", "বেস্ট সেলার কোনটা?"], ["অফার", "অফার কী আছে?"]],
                [["Best sellers", "What is the best seller?"], ["Offers", "What offers are available?"]]);

    // টাকা/অভিযোগের সমস্যা = সরাসরি মানুষ (generic তথ্য কখনো নয়)
    const moneyProblem = /(টাকা কেটেছে|টাকা কেটে|কেটে নিয়েছে|কাটা হয়েছে|দ্বিগুণ টাকা|বেশি টাকা কেট|payment failed|money deducted|deducted|রিফান্ড পাইনি|রিফান্ড পাই নাই|refund.*(not|পাইনি)|পণ্য পাইনি|পার্সেল পাইনি|প্যাকেট খোলা (ছিল|পেয়েছি|পেলাম|এসেছে|অবস্থায়|পাওয়া)|খোলা (প্যাকেট|পার্সেল) (পেয়েছি|পেলাম|এসেছে|ছিল)|পার্সেল খোলা (ছিল|পেয়েছি|পেলাম|এসেছে)|(packet|package|parcel) (was |is )?(open|opened|torn)|প্যাকেট (ছেঁড়া|ছেরা)|ভুল পণ্য (এসেছে|পেয়েছি|দিয়েছে)|wrong (item|product) (received|delivered))/.test(q)
      || (/(ডেলিভারি দেখাচ্ছে|delivered দেখাচ্ছে)/.test(q) && /(পাইনি|পাই নাই|not received)/.test(q));
    if (moneyProblem) return (bn
      ? "দুঃখিত, এটা সত্যিই জরুরি বিষয় — আমি generic তথ্য দিয়ে ঘোরাব না। অনুগ্রহ করে <b>অর্ডার নম্বরটা</b> (যেমন DEMO-1001) আর কোন নম্বর থেকে payment করেছেন সেটা টিমকে জানান; টিম যাচাই করে ব্যবস্থা নেবে। <b>PIN বা OTP কারো সঙ্গে শেয়ার করবেন না</b> — আমাদেরও লাগবে না। টিম থাকে সকাল ৯টা–রাত ১০টা:"
      : "Sorry, this is urgent — I will not give you generic information. Please share your <b>order ID</b> (e.g. DEMO-1001) and the payment number with our team; they will verify and fix it. <b>Never share your PIN or OTP</b> — we never need it. Team hours 9 AM–10 PM:")
      + chatHandoffHTML(bn, (bn ? "আসসালামু আলাইকুম, আমার সমস্যা: " : "Hello, my problem: ") + raw);

    // মানুষের সঙ্গে কথা
    if (/(মানুষের সঙ্গে|মানুষের সাথে|টিমের সঙ্গে কথা|talk to (a )?human|human agent|প্রতিনিধির সঙ্গে)/.test(q))
      return (bn
        ? "অবশ্যই! আমাদের টিমের সঙ্গে সরাসরি কথা বলুন (সকাল ৯টা–রাত ১০টা)। নিচের বোতামে চাপ দিলেই WhatsApp/কল খুলবে:"
        : "Of course! Talk to our team directly (9 AM–10 PM):")
        + chatHandoffHTML(bn, bn ? "আসসালামু আলাইকুম, Nejjo Fashion নিয়ে কথা বলতে চাই।"
                                  : "Hello, I would like to talk about Nejjo Fashion.");

    // ডেলিভারি ম্যানের নম্বর
    if (/(ডেলিভারি ?ম্যানের নম্বর|delivery ?man.*(number|নম্বর)|রাইডারের নম্বর)/.test(q)) return (bn
      ? "ডেলিভারি ম্যানের ব্যক্তিগত নম্বর এখানে দেওয়া নেই — order confirm-এর সময় টিম ফোনে জানিয়ে দেয়, আর ডেলিভারির আগে রাইডার নিজেই কল করেন। জরুরি হলে টিমকে জানান:"
      : "The delivery rider's personal number is not listed here — our team shares it at order confirmation and the rider calls before delivery. For anything urgent:")
      + chatHandoffHTML(bn, (bn ? "আসসালামু আলাইকুম, ডেলিভারি নিয়ে জানতে চাই: " : "Hello, about my delivery: ") + raw);

    // অজানা order নম্বরের ধরন (NJ-1234 জাতীয়)
    const unknownId = String(raw).toUpperCase().match(/\b([A-Z]{2,})[-\s]?(\d{3,})\b/);
    if (unknownId && !["DEMO", "NF"].includes(unknownId[1])
        && /(কোথায়|where|track|ট্র্যাক|অর্ডার|order)/.test(q)) return (bn
      ? `দুঃখিত, <b>${esc(unknownId[1] + "-" + unknownId[2])}</b> নম্বরটা আমাদের order নম্বরের ধরনের সঙ্গে মিলছে না — আমাদের order নম্বর হয় <b>DEMO-1001</b> ধরনের। সঠিক order নম্বরটা বা order-এর মোবাইল নম্বরটা লিখুন, আমি খুঁজে দিচ্ছি। না মিললে টিমকে জানান:`
      : `Sorry, <b>${esc(unknownId[1] + "-" + unknownId[2])}</b> does not match our order ID format (<b>DEMO-1001</b>). Please share the correct order ID or the mobile number used, and I will look it up. Or contact the team:`)
      + chatHandoffHTML(bn, (bn ? "আসসালামু আলাইকুম, অর্ডার নিয়ে জানতে চাই: " : "Hello, about my order: ") + raw);

    // ক্যাশব্যাক / ফ্র্যাঞ্চাইজি / চাকরি / website slow
    if (has9("ক্যাশব্যাক", "cashback")) return (bn
      ? `সৎ উত্তর: এখন <b>ক্যাশব্যাক অফার নেই</b>। তার বদলে coupon আছে — <b>WELCOME10</b>-এ ${COUPONS.WELCOME10}% ছাড়, <b>EID15</b>-এ ${COUPONS.EID15}% ছাড়, আর ২টা+ পণ্যে delivery সম্পূর্ণ ফ্রি।`
      : `Honestly, there is <b>no cashback offer</b> right now. Instead: <b>WELCOME10</b> for ${COUPONS.WELCOME10}% off, <b>EID15</b> for ${COUPONS.EID15}% off, and free delivery on 2+ items.`)
      + follow9([["অফার দেখুন", "অফার কী আছে?"]], [["See offers", "What offers are available?"]]);
    if (has9("ফ্র্যাঞ্চাইজি", "franchise")) return (bn
      ? "এখনো ফ্র্যাঞ্চাইজি দেওয়া হচ্ছে না (Demo দোকান) — তাই ভুল আশা দেব না। ব্যবসায়িক প্রস্তাব থাকলে টিমকে লিখুন:"
      : "We do not offer franchises yet (demo shop). For business proposals, contact the team:")
      + chatHandoffHTML(bn, (bn ? "আসসালামু আলাইকুম, ফ্র্যাঞ্চাইজি নিয়ে জানতে চাই।" : "Hello, about franchise."));
    if (/(চাকরি আছে|চাকরির বিজ্ঞপ্তি|নিয়োগ|job (vacancy|opening)|hiring|vacancy)/.test(q)) return (bn
      ? "এখন কোনো চাকরির বিজ্ঞপ্তি নেই (Demo website)। ভবিষ্যতে সুযোগ এলে website-এই জানানো হবে। CV পাঠাতে চাইলে টিমকে লিখুন:"
      : "There are no job openings right now (demo website). To send a CV, contact the team:")
      + chatHandoffHTML(bn, bn ? "আসসালামু আলাইকুম, চাকরি নিয়ে জানতে চাই।" : "Hello, about jobs.");
    if (/(ওয়েবসাইট স্লো|website slow|সাইট স্লো|পেজ লোড হচ্ছে না|page.*not loading)/.test(q)) return (bn
      ? "দুঃখিত! একবার page refresh করে দেখুন, আর internet connection-টা দেখে নিন। তবু সমস্যা হলে কোন page-এ আটকাচ্ছে লিখে টিমকে জানান — অর্ডার WhatsApp-এও করা যাবে:"
      : "Sorry! Please refresh the page and check your connection. If it persists, tell the team which page is stuck — you can also order on WhatsApp:")
      + chatHandoffHTML(bn, (bn ? "আসসালামু আলাইকুম, website-এ সমস্যা হচ্ছে: " : "Hello, website problem: ") + raw);

    // ফেরত: সরাসরি হ্যাঁ/না আগে
    if (/(৭ দিন পর|7 দিন পর|সাত দিন পর|after 7 days)/.test(q) && /(ফেরত|return|exchange|বদল)/.test(q))
      return bn
        ? "<b>না</b> — ৭ দিন পার হয়ে গেলে সাধারণত ফেরত/বদলি করা যায় না। নিয়ম হলো পণ্য পাওয়ার <b>৭ দিনের মধ্যে</b>, অব্যবহৃত ও প্যাকেটসহ থাকলে exchange করা যাবে। ত্রুটি থাকলে দেরি না করে এখনই জানান।"
        : "<b>No</b> — after 7 days, return/exchange is generally not possible. The rule is <b>within 7 days</b> of delivery, unused with packaging. For defects, tell us right away.";
    if (/(রঙ|রং|colour|color)/.test(q) && /(পছন্দ না|ভালো লাগে না|not like)/.test(q)
        && /(ফেরত|return|exchange|বদল)/.test(q)) return bn
      ? "Delivery-র সামনে পণ্য দেখে রঙ পছন্দ না হলে <b>তখনই ফেরত দিতে পারবেন, টাকা দিতে হবে না</b>। পরে বুঝলে অব্যবহৃত ও প্যাকেটসহ থাকলে <b>৭ দিনের মধ্যে</b> অন্য রঙে exchange করা যাবে (stock থাকা সাপেক্ষে)। ব্যবহার/ধোয়া পণ্য ফেরত নেওয়া হয় না।"
      : "If you dislike the colour at delivery, <b>return it on the spot and pay nothing</b>. Later, unused items with packaging can be exchanged for another colour <b>within 7 days</b> (subject to stock). Used/washed items cannot be returned.";
    if (/(আউট অফ স্টক|out of stock|স্টক শেষ হলে|notify)/.test(q) && /(জানাবেন|জানাব|notify|খবর)/.test(q))
      return bn
        ? "হ্যাঁ — product page-এ stock শেষ থাকলে <b>\"stock এলে জানান\"</b> বোতামে মোবাইল নম্বর রেখে যান; পণ্য আবার এলে জানিয়ে দেওয়া হবে (Demo-তে নম্বর এই browser-এই থাকে)। কোন পণ্যটার কথা বলছেন, নাম বললে page-টা খুলে দিচ্ছি।"
        : "Yes — on the product page, use the <b>notify me</b> button with your mobile number and we will inform you when it is back (demo: saved in this browser). Name the product and I will open its page.";

    // ঢাকা / এলাকা / জেলা delivery — ঢাকা সবসময় ভিতরে
    const dhakaAreas = ["মিরপুর", "উত্তরা", "ধানমন্ডি", "বাড্ডা", "মোহাম্মদপুর", "যাত্রাবাড়ী",
      "গুলশান", "বনানী", "খিলগাঁও", "কেরানীগঞ্জ", "মতিঝিল", "রামপুরা", "শ্যামলী", "পল্লবী",
      "কাফরুল", "তেজগাঁও", "হাজারীবাগ", "কামরাঙ্গীরচর",
      "mirpur", "uttara", "dhanmondi", "badda", "mohammadpur", "gulshan", "banani"];
    const areaHit = dhakaAreas.find(a => q.includes(a) || rawLow.includes(a));
    const deliveryAsk = /(ডেলিভারি|delivery|deliver|চার্জ|charge|কতদিন|কয়দিন|লাগবে|পৌঁছ|কবে পাব)/.test(q);
    const outsideAsk = /(ঢাকার বাইরে|outside (dhaka|ঢাকা)|dhakar baire)/.test(q);
    const insideAsk = areaHit || /(ঢাকায়|ঢাকার ভিতরে|ঢাকার মধ্যে|inside (dhaka|ঢাকা)|dhakay)/.test(q)
      || (/(^|\s)ঢাকা(\s|$)/.test(q) && deliveryAsk && !outsideAsk);
    if (deliveryAsk && (insideAsk || outsideAsk || areaHit)){
      if (outsideAsk && !insideAsk) return (bn
        ? `হ্যাঁ, ঢাকার বাইরে সারা দেশে delivery হয় — <b>২–৪ দিন</b> লাগে, charge <b>${money(dout9)}</b>। আর <b>২টা বা বেশি পণ্য একসঙ্গে নিলে delivery সম্পূর্ণ ফ্রি</b>। ক্যাশ অন ডেলিভারি আছে।`
        : `Yes, we deliver outside Dhaka nationwide — <b>2–4 days</b>, charge <b>${money(dout9)}</b>. <b>Free delivery on 2+ items</b>, cash on delivery available.`)
        + follow9([["অর্ডার করব কীভাবে", "অর্ডার করব কীভাবে?"], ["অফার", "অফার কী আছে?"]],
                  [["How to order", "How do I order?"], ["Offers", "What offers are available?"]]);
      return (bn
        ? `${areaHit && /[ঀ-৿]/.test(areaHit) ? esc(areaHit) + " ঢাকার ভিতরেই পড়ে — " : "ঢাকার ভিতরে "}delivery charge <b>${money(din9)}</b>, সময় <b>১–২ দিন</b>। আর <b>২টা বা বেশি পণ্য একসঙ্গে নিলে delivery সম্পূর্ণ ফ্রি</b>। ক্যাশ অন ডেলিভারি আছে — পণ্য হাতে পেয়ে টাকা দেবেন।`
        : `Inside Dhaka, delivery charge is <b>${money(din9)}</b> and takes <b>1–2 days</b>. <b>Free delivery on 2+ items</b>, cash on delivery available.`)
        + follow9([["অর্ডার করব কীভাবে", "অর্ডার করব কীভাবে?"], ["পেমেন্ট", "পেমেন্ট কীভাবে করব?"]],
                  [["How to order", "How do I order?"], ["Payment", "How can I pay?"]]);
    }
    if (deliveryAsk){
      const distHit = DISTRICTS.find(d => d !== "ঢাকা" && q.includes(aiNorm(d)));
      if (distHit) return (bn
        ? `${esc(distHit)} ঢাকার বাইরে, তাই delivery charge <b>${money(dout9)}</b>, সময় <b>২–৪ দিন</b>। <b>২টা+ পণ্যে delivery ফ্রি</b>, ক্যাশ অন ডেলিভারি আছে।`
        : `${esc(districtLabel(distHit))} is outside Dhaka: delivery <b>${money(dout9)}</b>, <b>2–4 days</b>. <b>Free on 2+ items</b>, cash on delivery available.`)
        + follow9([["অর্ডার করব কীভাবে", "অর্ডার করব কীভাবে?"]], [["How to order", "How do I order?"]]);
    }

    // coupon হিসাব — পণ্য + coupon/ছাড় একসঙ্গে থাকলে ভেঙে হিসাব
    const couponCode = (String(raw).toUpperCase().match(/WELCOME10|EID15|NEJJO5/) || [])[0];
    const discountAsk = /(ছাড়সহ|ছারসহ|কুপনসহ|coupon.*(দিয়ে|সহ|with)|ছাড় দিয়ে|ছার দিয়ে|discount.*(সহ|with))/.test(q);
    if ((couponCode || discountAsk) && (match.list.length || nameHit9 || catHit || ctxP())){
      const p9 = match.list[0] || nameHit9 || ctxP()
        || topSold9(S.products.filter(x => productInCat(x, catHit.id)), 1)[0];
      if (p9){
        const qty = qty9();
        const codes = couponCode ? [couponCode] : ["WELCOME10", "EID15"];
        const sub = p9.price * qty;
        const lines = codes.map(code => {
          const disc = Math.round(sub * COUPONS[code] / 100);
          const after = sub - disc;
          const delTxt = qty >= 2
            ? (bn ? "delivery ফ্রি (২টা+ পণ্য)" : "free delivery (2+ items)")
            : (bn ? `delivery ঢাকায় ${money(din9)} / বাইরে ${money(dout9)}`
                  : `delivery ${money(din9)} in Dhaka / ${money(dout9)} outside`);
          const totalTxt = qty >= 2 ? money(after)
            : `${money(after + din9)}${bn ? " (ঢাকা)" : " (Dhaka)"} / ${money(after + dout9)}${bn ? " (বাইরে)" : " (outside)"}`;
          return bn
            ? `<b>${code}</b> (${COUPONS[code]}% ছাড়): ${money(sub)} − ${money(disc)} = <b>${money(after)}</b>, ${delTxt} — মোট <b>${totalTxt}</b>`
            : `<b>${code}</b> (${COUPONS[code]}% off): ${money(sub)} − ${money(disc)} = <b>${money(after)}</b>, ${delTxt} — total <b>${totalTxt}</b>`;
        }).join("<br>");
        chatCtx.productId = p9.id;
        return (bn
          ? `<b>${esc(pName(p9))}</b> — ${money(p9.price)} × ${qty}টা = <b>${money(sub)}</b><br>${lines}<br>এক order-এ একটি coupon-ই চলবে, checkout-এ code-টা বসাতে হবে।`
          : `<b>${esc(pName(p9))}</b> — ${money(p9.price)} × ${qty} = <b>${money(sub)}</b><br>${lines}<br>One coupon per order; enter the code at checkout.`)
          + chatProductCard(p9, bn)
          + follow9([["অর্ডার করব কীভাবে", "অর্ডার করব কীভাবে?"], ["ডেলিভারি চার্জ", "ডেলিভারি চার্জ ও সময় কত?"]],
                    [["How to order", "How do I order?"], ["Delivery", "Delivery charge and time?"]]);
      }
    }
    if (couponCode && !match.list.length && !catHit){
      const ex = topSold9(S.products, 1)[0];
      const disc = Math.round(ex.price * COUPONS[couponCode] / 100);
      return (bn
        ? `<b>${couponCode}</b> coupon-এ <b>${COUPONS[couponCode]}% ছাড়</b>। উদাহরণ: <b>${esc(pName(ex))}</b> ${money(ex.price)} − ${money(disc)} = <b>${money(ex.price - disc)}</b> (delivery আলাদা, ২টা+ পণ্যে ফ্রি)। কোন পণ্যের হিসাব চান, নাম বললেই করে দিচ্ছি।`
        : `<b>${couponCode}</b> gives <b>${COUPONS[couponCode]}% off</b>. Example: <b>${esc(pName(ex))}</b> ${money(ex.price)} − ${money(disc)} = <b>${money(ex.price - disc)}</b> (delivery extra, free on 2+ items). Name a product for its exact total.`)
        + chatProductCard(ex, bn);
    }

    // না-থাকা পোশাক — সৎ উত্তর + কাছাকাছি যা আছে (gender মিলিয়ে)
    const missing9 = [
      { re: /(^|\s)(শার্ট|shirt)(\s|$|আছে|পাব)/, notTee: true,
        bnName: "শার্ট (ফরমাল শার্ট)", enName: "formal shirts",
        pool: () => S.products.filter(p => ["panjabi", "tshirt"].includes(p.cat)) },
      { re: /(জিন্স|jeans)/, bnName: "জিন্স প্যান্ট", enName: "jeans",
        pool: () => gender9 === "women"
          ? S.products.filter(p => ["kurti", "three"].includes(p.cat))
          : S.products.filter(p => p.cat === "pant") },
      { re: /(ব্লেজার|blazer)/, bnName: "ব্লেজার", enName: "blazers",
        pool: () => S.products.filter(p => ["winter", "panjabi"].includes(p.cat)) },
      { re: /(^|\s)(কোট|coat)(\s|$|আছে|পাব)/, bnName: "কোট", enName: "coats",
        pool: () => S.products.filter(p => ["winter", "hoodie"].includes(p.cat)) },
      { re: /(টপস|tops)/, bnName: "টপস", enName: "tops",
        pool: () => S.products.filter(p => ["kurti", "three"].includes(p.cat)) },
      { re: /(স্কার্ট|skirt)/, bnName: "স্কার্ট", enName: "skirts",
        pool: () => S.products.filter(p => ["gown", "kurti"].includes(p.cat)) }
    ];
    for (const m9 of missing9){
      if (!m9.re.test(q)) continue;
      if (m9.notTee && /(টি-শার্ট|টি শার্ট|t-shirt|tshirt)/.test(q)) continue;
      const alt = topSold9(m9.pool().filter(p => !gender9 || p.gender === gender9), 3);
      const genderNote = gender9 === "women" && /জিন্স|jeans/.test(q)
        ? (bn ? " মেয়েদের প্যান্টও এখন collection-এ নেই, তাই ছেলেদের প্যান্ট দেখিয়ে ভুল বোঝাব না।"
              : " We also have no women's pants yet, so I will not show men's pants instead.")
        : "";
      return (bn
        ? `সৎভাবে বলছি — <b>${m9.bnName} এখন আমাদের ${S.products.length}টা পণ্যের collection-এ নেই</b>, তাই "আছে" বলে ভুল বোঝাব না।${genderNote}<br>কাছাকাছি পছন্দ হতে পারে:`
        : `Honestly, <b>${m9.enName} are not in our ${S.products.length}-product collection</b> yet.${genderNote}<br>Closest alternatives:`)
        + cards9(alt)
        + follow9([["বেস্ট সেলার", "বেস্ট সেলার কোনটা?"], ["অফার", "অফার কী আছে?"]],
                  [["Best sellers", "What is the best seller?"], ["Offers", "What offers are available?"]]);
    }

    // বেস্ট সেলার / most popular
    if (/(বেস্ট সেলার|best seller|bestseller|most popular|সবচেয়ে জনপ্রিয়|সবচেয়ে বেশি বিক্রি|জনপ্রিয় পণ্য কোনটা)/.test(q)){
      const pool = catHit ? S.products.filter(p => productInCat(p, catHit.id))
        : gender9 ? S.products.filter(p => p.gender === gender9) : S.products;
      const top = topSold9(pool, 3);
      if (top[0]) chatCtx.productId = top[0].id;
      return (bn
        ? `বিক্রির হিসেবে সবচেয়ে জনপ্রিয় ${catHit ? esc(catHit.bn) + " " : ""}পণ্যগুলো:`
        : `Our best-selling ${catHit ? esc(catHit.en) + " " : ""}products:`)
        + cards9(top)
        + follow9([["অফার", "অফার কী আছে?"], ["ডেলিভারি চার্জ", "ডেলিভারি চার্জ ও সময় কত?"]],
                  [["Offers", "What offers are available?"], ["Delivery", "Delivery charge and time?"]]);
    }

    // সোয়েটার / জ্যাকেট নির্দিষ্ট পণ্য (winter range নয়)
    if (/(সোয়েটার|sweater|জ্যাকেট|jacket)/.test(q) && match.list.length){
      const p9 = match.list[0]; chatCtx.productId = p9.id;
      return (bn ? `হ্যাঁ, আছে — <b>${esc(pName(p9))}</b>, দাম <b>${money(p9.price)}</b>।`
                 : `Yes — <b>${esc(pName(p9))}</b>, <b>${money(p9.price)}</b>.`)
        + chatProductCard(p9, bn)
        + follow9([["শীতের আরো পোশাক", "শীতের পোশাক কী কী আছে?"]],
                  [["More winter wear", "What winter wear do you have?"]]);
    }

    if (/(gift wrap|গিফট মোড়ক|মোড়ক করে|মোড়ক আছে)/.test(q) && !catHit && !budget9())
      return bn
        ? "হ্যাঁ, checkout-এ <b>গিফট মোড়ক ফ্রি</b> বেছে নেওয়া যায়। শুভেচ্ছা বার্তা থাকলে order-এর note-এ লিখে দিন, কার্ডে লিখে পাঠানো হবে।"
        : "Yes, <b>free gift wrap</b> can be selected at checkout. Add your message in the order note.";
    // gift: category/gender/বাজেট ধরে সাজেশন
    if (/(গিফট|gift|উপহার)/.test(q)){
      const budget = budget9() || chatCtx.budget;
      let pool = S.products.filter(p => p.stock > 0 && !productInCat(p, "bridal"));
      if (catHit) pool = pool.filter(p => productInCat(p, catHit.id));
      if (gender9) pool = pool.filter(p => p.gender === gender9);
      let picks = budget ? pool.filter(p => p.price <= budget) : pool;
      let overNote = "";
      if (budget && !picks.length && pool.length){
        picks = [...pool].sort((a, b) => a.price - b.price).slice(0, 3);
        const cheap = picks[0];
        const withCoupon = Math.round(cheap.price * (1 - COUPONS.WELCOME10 / 100));
        overNote = bn
          ? `<br>${money(budget)} বাজেটে ঠিকমতো মিলছে না — সবচেয়ে কাছেরটা <b>${esc(pName(cheap))}</b> ${money(cheap.price)}, WELCOME10 coupon-এ <b>${money(withCoupon)}</b> পড়বে।`
          : `<br>Nothing fits ${money(budget)} exactly — closest is <b>${esc(pName(cheap))}</b> at ${money(cheap.price)}, or <b>${money(withCoupon)}</b> with WELCOME10.`;
        picks = topSold9(picks, 3);
      } else picks = topSold9(picks, 3);
      if (picks[0]) chatCtx.productId = picks[0].id;
      return (bn
        ? `${catHit ? esc(catHit.bn) + " " : ""}উপহারের জন্য আমার সাজেশন${budget ? " (" + money(budget) + " বাজেটে)" : ""}:`
          + overNote
          + "<br>Checkout-এ <b>গিফট মোড়ক ফ্রি</b>, শুভেচ্ছা বার্তা note-এ লিখে দিলেই হবে। ২টা+ পণ্যে delivery ফ্রি।"
        : `My gift suggestions${catHit ? " in " + esc(catHit.en) : ""}${budget ? " within " + money(budget) : ""}:`
          + overNote
          + "<br><b>Free gift wrap</b> at checkout; add your message in the note. Free delivery on 2+ items.")
        + cards9(picks)
        + follow9([["৳1,500-এর মধ্যে", "১৫০০ টাকার মধ্যে উপহার দেখান"],
                   ["৳3,000-এর মধ্যে", "৩০০০ টাকার মধ্যে উপহার দেখান"],
                   ["অফার", "অফার কী আছে?"]],
                  [["Under ৳1,500", "Gift under 1500 taka"],
                   ["Under ৳3,000", "Gift under 3000 taka"],
                   ["Offers", "What offers are available?"]]);
    }

    // context: আগের পণ্য ধরে প্রশ্ন
    const pronoun9 = /(ওইটা|ওইটার|আগেরটা|আগেরটার|এইটা|এইটার|ওটার|সেটার|এটার|that one|previous one)/.test(q);
    if (pronoun9 || (/^(হ্যাঁ|yes|জি|আচ্ছা)$/.test(q) && ctxP())){
      const p9 = ctxP();
      if (!p9) return (bn
        ? "কোন পণ্যটার কথা বলছেন, নামটা একবার বলুন — তারপর দাম, রং, size সব বলে দিচ্ছি।"
        : "Which product do you mean? Tell me its name and I will share price, colours and sizes.")
        + follow9([["বেস্ট সেলার", "বেস্ট সেলার কোনটা?"]], [["Best sellers", "What is the best seller?"]]);
      if (/(রং|রঙ|colour|color)/.test(q)) return (bn
        ? `<b>${esc(pName(p9))}</b>-এর রং পাবেন: <b>${esc(p9.colors.map(c => colorName(c)).join(", "))}</b>। ছবিতে ${esc(colorName(p9.photoColor || p9.colors[0]))} রং দেখানো হয়েছে।`
        : `<b>${esc(pName(p9))}</b> colours: <b>${esc(p9.colors.map(c => colorName(c)).join(", "))}</b>.`)
        + chatProductCard(p9, bn);
      if (/(সাইজ|size|মাপ)/.test(q)) return (bn
        ? `<b>${esc(pName(p9))}</b>-এর size: <b>${esc(p9.sizes.map(x => size9(x)).join(", "))}</b>। বুকের মাপ জানালে কোনটা মানাবে বলে দিচ্ছি।`
        : `<b>${esc(pName(p9))}</b> sizes: <b>${esc(p9.sizes.map(x => size9(x)).join(", "))}</b>.`)
        + chatProductCard(p9, bn);
      if (/(অর্ডার|নেব|কিনব|order|buy)/.test(q)) return (bn
        ? `দারুণ পছন্দ! <b>${esc(pName(p9))}</b> (${money(p9.price)}) অর্ডার করতে নিচের বোতামে চাপ দিন — নাম, মোবাইল, ঠিকানা দিলেই হবে, account লাগবে না।`
        : `Great choice! Order <b>${esc(pName(p9))}</b> (${money(p9.price)}) with the button below — just name, mobile and address, no account needed.`)
        + chatProductCard(p9, bn)
        + follow9([["ডেলিভারি চার্জ", "ডেলিভারি চার্জ ও সময় কত?"], ["পেমেন্ট", "পেমেন্ট কীভাবে করব?"]],
                  [["Delivery", "Delivery charge and time?"], ["Payment", "How can I pay?"]]);
      return (bn
        ? `আগের পণ্যটা ছিল <b>${esc(pName(p9))}</b> — দাম <b>${money(p9.price)}</b>${p9.old ? " (আগে " + money(p9.old) + ")" : ""}, stock ${p9.stock}টা।`
        : `The previous product was <b>${esc(pName(p9))}</b> — <b>${money(p9.price)}</b>${p9.old ? " (was " + money(p9.old) + ")" : ""}, ${p9.stock} in stock.`)
        + chatProductCard(p9, bn)
        + follow9([["২টা নিলে কত", "ওইটা ২টা নিলে কুপনসহ কত পড়বে?"],
                   ["অন্য রং আছে", "ওইটার অন্য রং আছে?"]],
                  [["Price for 2", "That one, 2 pieces with coupon?"],
                   ["Other colours", "That one, other colours?"]]);
    }
    if (/(এর চেয়ে সস্তা|আরো সস্তা|cheaper)/.test(q)){
      const base = ctxP();
      // আগের category base পণ্যের সঙ্গে না মিললে (যেমন গুলবাহার থ্রি পিস
      // নিয়ে প্রশ্নে "শাড়ি" শব্দ) base-এর নিজের category ধরবে; তাতেও
      // না মিললে একই gender, তারপর সব পণ্যে সস্তা খুঁজবে — ভুল "নেই" নয়
      const cat9 = base
        ? (chatCtx.cat && productInCat(base, chatCtx.cat) ? chatCtx.cat : base.cat)
        : chatCtx.cat;
      const gen9 = gender9 || (base ? base.gender : null);
      let pool = S.products.filter(p => p.stock > 0
        && (!base || (p.id !== base.id && p.price < base.price))
        && (!cat9 || productInCat(p, cat9))
        && (!gen9 || p.gender === gen9));
      if (!pool.length && base) pool = S.products.filter(p => p.stock > 0
        && p.id !== base.id && p.price < base.price && p.gender === base.gender);
      if (!pool.length && base) pool = S.products.filter(p => p.stock > 0
        && p.id !== base.id && p.price < base.price);
      const picks = [...pool].sort((a, b) => b.price - a.price).slice(0, 3);
      if (!picks.length) return bn
        ? "এর চেয়ে সস্তা আর নেই — তবে WELCOME10 coupon-এ ১০% ছাড় পাবেন, আর ২টা+ পণ্যে delivery ফ্রি।"
        : "Nothing cheaper than that — but WELCOME10 gives 10% off and delivery is free on 2+ items.";
      return (bn
        ? (base ? `<b>${esc(pName(base))}</b> (${money(base.price)})-এর চেয়ে সস্তায় এগুলো আছে:`
                : "এর চেয়ে সস্তায় এগুলো আছে:")
        : (base ? `Cheaper than <b>${esc(pName(base))}</b> (${money(base.price)}):`
                : "Cheaper options:"))
        + cards9(picks)
        + follow9([["অফার", "অফার কী আছে?"]], [["Offers", "What offers are available?"]]);
    }
    if (/^(হ্যাঁ|yes|জি)$/.test(q)) return (bn
      ? "বলুন, কী দেখতে চান — শাড়ি, থ্রি পিস, পাঞ্জাবি, হুডি? নাকি দাম/delivery নিয়ে জানতে চান?"
      : "Tell me what you would like — saree, three piece, panjabi, hoodie? Or prices/delivery?")
      + follow9([["বেস্ট সেলার", "বেস্ট সেলার কোনটা?"], ["দাম জানতে চাই", "দাম জানতে চাই"]],
                [["Best sellers", "What is the best seller?"], ["Prices", "What are your prices?"]]);

    // multi-intent: দুই category-র দাম / দাম + delivery একসঙ্গে
    const catsInQ = CATEGORIES.filter(c => (AI_CAT_WORDS[c.id] || [])
      .some(w => q.includes(aiNorm(w))));
    if (catsInQ.length >= 2 && match.list.length !== 1 && /(আর|দুটো|দুইটাই|both|and)/.test(q) && /(দাম|price|কত)/.test(q)){
      const parts = catsInQ.slice(0, 3).map(c => {
        const list = S.products.filter(p => productInCat(p, c.id));
        const prices = list.map(p => p.price);
        return `<b>${esc(bn ? c.bn : c.en)}</b>: ${money(Math.min(...prices))} – ${money(Math.max(...prices))} (${list.length}${bn ? "টা" : " items"})`;
      }).join("<br>");
      return (bn ? "দুটোরই দাম বলছি:<br>" : "Prices for both:<br>") + parts
        + follow9([["ডেলিভারি চার্জ", "ডেলিভারি চার্জ ও সময় কত?"], ["অফার", "অফার কী আছে?"]],
                  [["Delivery", "Delivery charge and time?"], ["Offers", "What offers are available?"]]);
    }
    if (/(দাম|price)/.test(q) && /(ডেলিভারি|delivery|চার্জ|charge)/.test(q)
        && /(আর|দুটো|দুইটাই|both|and)/.test(q)){
      const p9 = match.list[0] || ctxP();
      const pricePart = p9
        ? (bn ? `<b>${esc(pName(p9))}</b>-এর দাম <b>${money(p9.price)}</b>।`
              : `<b>${esc(pName(p9))}</b> is <b>${money(p9.price)}</b>.`)
        : catHit ? (() => { const list = S.products.filter(p => productInCat(p, catHit.id));
            const prices = list.map(p => p.price);
            return bn ? `<b>${esc(catHit.bn)}</b>-এর দাম ${money(Math.min(...prices))} – ${money(Math.max(...prices))}।`
                      : `<b>${esc(catHit.en)}</b> prices: ${money(Math.min(...prices))} – ${money(Math.max(...prices))}.`; })()
        : (bn ? `আমাদের পণ্যের দাম ${money(Math.min(...S.products.map(p => p.price)))} থেকে ${money(Math.max(...S.products.map(p => p.price)))} পর্যন্ত।`
              : `Our prices range ${money(Math.min(...S.products.map(p => p.price)))} – ${money(Math.max(...S.products.map(p => p.price)))}.`);
      return pricePart + (bn
        ? `<br>Delivery: ঢাকায় <b>${money(din9)}</b> (১–২ দিন), ঢাকার বাইরে <b>${money(dout9)}</b> (২–৪ দিন), <b>২টা+ পণ্যে সম্পূর্ণ ফ্রি</b>।`
        : `<br>Delivery: <b>${money(din9)}</b> in Dhaka (1–2 days), <b>${money(dout9)}</b> outside (2–4 days), <b>free on 2+ items</b>.`)
        + (p9 ? chatProductCard(p9, bn) : "")
        + follow9([["অফার", "অফার কী আছে?"], ["অর্ডার করব কীভাবে", "অর্ডার করব কীভাবে?"]],
                  [["Offers", "What offers are available?"], ["How to order", "How do I order?"]]);
    }

    // দুই পণ্যের তুলনা
    if (match.list.length >= 2 && /(কোনটা ভালো|তুলনা|compare|which is better)/.test(q)){
      const [a, b] = match.list;
      const row9 = (label, va, vb) => `${label}: <b>${esc(pName(a))}</b> ${va} • <b>${esc(pName(b))}</b> ${vb}`;
      return (bn ? "পাশাপাশি তুলনা করে দিচ্ছি:<br>" : "Side-by-side comparison:<br>")
        + row9(bn ? "দাম" : "Price", money(a.price), money(b.price)) + "<br>"
        + row9(bn ? "রেটিং" : "Rating", "★ " + (a.rating || "—"), "★ " + (b.rating || "—")) + "<br>"
        + row9(bn ? "বিক্রি" : "Sold", a.sold + (bn ? "টা" : ""), b.sold + (bn ? "টা" : "")) + "<br>"
        + row9(bn ? "কাপড়" : "Fabric",
            esc(bn ? productSpec(a).fabric : productSpec(a).fabricEn),
            esc(bn ? productSpec(b).fabric : productSpec(b).fabricEn))
        + cards9([a, b]);
    }

    // chip-এর সরাসরি প্রশ্ন: দাম / delivery / payment / return / offer / track / order / size
    if (/^(দাম জানতে চাই|what are your prices|prices|দাম কত)$/.test(q)){
      const ranges = ["saree", "three", "panjabi", "tshirt", "hoodie", "pant"].map(id => {
        const c = CATEGORIES.find(x => x.id === id);
        const list = S.products.filter(p => productInCat(p, id));
        const prices = list.map(p => p.price);
        return `<b>${esc(bn ? c.bn : c.en)}</b>: ${money(Math.min(...prices))} – ${money(Math.max(...prices))}`;
      }).join("<br>");
      return (bn ? "category অনুযায়ী দামের ধারণা দিচ্ছি:<br>" : "Price ranges by category:<br>")
        + ranges + (bn ? "<br>জনপ্রিয় কয়েকটা:" : "<br>Popular picks:")
        + cards9(topSold9(S.products, 3))
        + follow9([["শাড়ির দাম", "শাড়ির দাম কত?"], ["থ্রি পিসের দাম", "থ্রি পিসের দাম কত?"],
                   ["পাঞ্জাবির দাম", "পাঞ্জাবির দাম কত?"]],
                  [["Saree prices", "Saree price?"], ["Three piece prices", "Three piece price?"],
                   ["Panjabi prices", "Panjabi price?"]]);
    }
    if (/^(ডেলিভারি চার্জ ও সময় কত|delivery charge and time|ডেলিভারি|delivery)$/.test(q))
      return (bn
        ? `Delivery: ঢাকার ভিতরে <b>${money(din9)}</b> (১–২ দিন), ঢাকার বাইরে <b>${money(dout9)}</b> (২–৪ দিন)। <b>২টা বা বেশি পণ্য একসঙ্গে নিলে delivery সম্পূর্ণ ফ্রি</b>। Order confirm-এর পর ফোনে জানিয়ে পাঠানো হয়, checkout-এ সকাল/বিকাল সময়ও বেছে নেওয়া যায়।`
        : `Delivery: <b>${money(din9)}</b> inside Dhaka (1–2 days), <b>${money(dout9)}</b> outside (2–4 days). <b>Free on 2+ items</b>. We confirm by phone before dispatch; morning/evening slots can be chosen at checkout.`)
        + follow9([["ঢাকায় কত", "ঢাকায় ডেলিভারি চার্জ কত?"], ["ঢাকার বাইরে", "ঢাকার বাইরে ডেলিভারি চার্জ কত?"],
                   ["ক্যাশ অন ডেলিভারি", "ক্যাশ অন ডেলিভারি আছে?"]],
                  [["In Dhaka", "Delivery charge in Dhaka?"], ["Outside Dhaka", "Do you deliver outside Dhaka?"],
                   ["Cash on delivery", "Is cash on delivery available?"]]);
    if (/^(পেমেন্ট কীভাবে করব|how can i pay|পেমেন্ট|payment)$/.test(q))
      return (bn
        ? `তিনভাবে payment করতে পারবেন:<br>১) <b>ক্যাশ অন ডেলিভারি</b> — পণ্য হাতে পেয়ে দেখে টাকা<br>২) <b>বিকাশ / নগদে</b> অগ্রিম<br>৩) <b>কার্ডে</b> online payment<br>আর <b>WELCOME10</b> coupon-এ ${COUPONS.WELCOME10}% ছাড়।`
        : `Pay three ways:<br>1) <b>Cash on Delivery</b> — pay after checking<br>2) <b>bKash / Nagad</b> advance<br>3) <b>Card</b> online<br>Plus <b>WELCOME10</b> for ${COUPONS.WELCOME10}% off.`)
        + follow9([["ক্যাশ অন ডেলিভারি", "ক্যাশ অন ডেলিভারি আছে?"], ["অফার", "অফার কী আছে?"]],
                  [["Cash on delivery", "Is cash on delivery available?"], ["Offers", "What offers are available?"]]);
    if (/^(ফেরতের নিয়ম কী|what is the return policy|ফেরত|return)$/.test(q))
      return (bn
        ? "Delivery-র সামনে পণ্য দেখে নিতে পারবেন — পছন্দ না হলে তখনই ফেরত, টাকা দিতে হবে না। ছেঁড়া/ত্রুটি বা ভুল পণ্য গেলে <b>৭ দিনের মধ্যে exchange</b> করে দেব। ব্যবহার করা বা ধোয়া পণ্য ফেরত নেওয়া হয় না।"
        : "Check the item at delivery — if you do not like it, return it on the spot and pay nothing. Defective/wrong items are <b>exchanged within 7 days</b>. Used/washed items cannot be returned.")
        + follow9([["৭ দিন পর ফেরত", "৭ দিন পর ফেরত দেওয়া যাবে?"], ["মানুষের সঙ্গে কথা", "মানুষের সঙ্গে কথা বলব"]],
                  [["After 7 days", "Can I return after 7 days?"], ["Talk to human", "Talk to a human"]]);
    if (/^(অফার কী আছে|what offers are available|অফার|offer)$/.test(q))
      return (bn
        ? `এখনকার অফার:<br>• <b>WELCOME10</b> — ${COUPONS.WELCOME10}% ছাড়<br>• <b>EID15</b> — ${COUPONS.EID15}% ছাড়<br>• <b>NEJJO5</b> — পুরো সাজ (bundle) সেটে ${COUPONS.NEJJO5}% ছাড়<br>• <b>২টা+ পণ্যে delivery সম্পূর্ণ ফ্রি</b><br>এক order-এ একটি coupon-ই চলবে।`
        : `Current offers:<br>• <b>WELCOME10</b> — ${COUPONS.WELCOME10}% off<br>• <b>EID15</b> — ${COUPONS.EID15}% off<br>• <b>NEJJO5</b> — ${COUPONS.NEJJO5}% off bundle sets<br>• <b>Free delivery on 2+ items</b><br>One coupon per order.`)
        + `<span class="chat-actions"><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button></span>`
        + follow9([["বেস্ট সেলার", "বেস্ট সেলার কোনটা?"]], [["Best sellers", "What is the best seller?"]]);
    if (/^(অর্ডার ট্র্যাক করব|track my order|ট্র্যাক|track)$/.test(q))
      return (bn
        ? "অবশ্যই! আপনার <b>order নম্বরটা</b> (যেমন DEMO-1001) বা order-এর <b>মোবাইল নম্বরটা</b> এখানে লিখুন, আমি অবস্থা বলে দিচ্ছি।"
        : "Of course! Type your <b>order ID</b> (e.g. DEMO-1001) or the <b>mobile number</b> used for the order.")
        + follow9([["DEMO-1001 দেখুন", "DEMO-1001 অর্ডার কোথায়?"]],
                  [["Try DEMO-1001", "Where is order DEMO-1001?"]]);
    if (/^(অর্ডার করব কীভাবে|how do i order|অর্ডার|order)$/.test(q))
      return (bn
        ? "অর্ডার খুব সহজ:<br>১) পছন্দের পণ্যে <b>\"অর্ডার করুন\"</b> চাপুন<br>২) নাম, মোবাইল আর ঠিকানা দিন<br>৩) ব্যস — account লাগবে না, আমরা ফোনে confirm করে পাঠিয়ে দেব।<br>ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দেবেন।"
        : "Ordering is easy:<br>1) Tap <b>Order Now</b> on a product<br>2) Give name, mobile and address<br>3) Done — no account needed, we confirm by phone.<br>Pay cash on delivery after checking.")
        + follow9([["বেস্ট সেলার", "বেস্ট সেলার কোনটা?"], ["ডেলিভারি চার্জ", "ডেলিভারি চার্জ ও সময় কত?"]],
                  [["Best sellers", "What is the best seller?"], ["Delivery", "Delivery charge and time?"]]);
    if (/^(সাইজ কত হবে|what sizes are available|সাইজ|size)$/.test(q) || (/^(size কত হবে)$/.test(q))){
      const sareeSizes = [...new Set(S.products.filter(p => p.cat === "saree").flatMap(p => p.sizes))];
      const pantSizes = [...new Set(S.products.filter(p => p.cat === "pant").flatMap(p => p.sizes))];
      const clothSizes = [...new Set(S.products.filter(p => !["saree", "pant"].includes(p.cat)).flatMap(p => p.sizes))];
      return (bn
        ? `size পোশাক অনুযায়ী আলাদা:<br>• <b>জামা/পাঞ্জাবি/হুডি/গেঞ্জি:</b> ${clothSizes.join(", ")}<br>• <b>শাড়ি:</b> ${sareeSizes.join(", ")}<br>• <b>প্যান্ট (কোমর):</b> ${pantSizes.join(", ")} ইঞ্চি<br>বুকের মাপ জানালে (যেমন বুক ৪২) কোন size মানাবে বলে দিচ্ছি।`
        : `Sizes by garment:<br>• <b>Tops/panjabi/hoodie/tee:</b> ${clothSizes.join(", ")}<br>• <b>Saree:</b> ${sareeSizes.map(x => size9(x)).join(", ")}<br>• <b>Pant waist:</b> ${pantSizes.join(", ")} inch<br>Tell me your chest measurement and I will suggest a size.`)
        + follow9([["বুক ৪২ হলে", "বুক ৪২ হলে কোন size হবে?"], ["পাঞ্জাবির size", "পাঞ্জাবির size কত হবে?"]],
                  [["Chest 42", "Chest 42, what size?"], ["Panjabi sizes", "Panjabi sizes?"]]);
    }

    // gender + category মিল না হলে সৎ উত্তর (মেয়েদের প্যান্ট জাতীয়)
    if (catHit && gender9){
      const pool = S.products.filter(p => productInCat(p, catHit.id));
      if (pool.length && !pool.some(p => p.gender === gender9)){
        const alt = topSold9(S.products.filter(p => p.gender === gender9), 3);
        return (bn
          ? `সৎভাবে বলছি — <b>${gender9 === "women" ? "মেয়েদের" : "ছেলেদের"} ${esc(catHit.bn)} এখন collection-এ নেই</b>। ${gender9 === "women" ? "মেয়েদের" : "ছেলেদের"} জনপ্রিয় পছন্দগুলো দেখুন:`
          : `Honestly, <b>${gender9 === "women" ? "women's" : "men's"} ${esc(catHit.en)} is not in our collection</b> yet. Popular ${gender9 === "women" ? "women's" : "men's"} picks:`)
          + cards9(alt);
      }
    }

    // নির্দিষ্ট পণ্যের দাম = product card উত্তর
    if ((match.list.length === 1 || nameHit9) && /(দাম|price|কত|stock|স্টক)/.test(q)
        && !/(ডেলিভারি|delivery|চার্জ|charge|কুপন|coupon|ছাড়)/.test(q)){
      const p9 = match.list[0] || nameHit9; chatCtx.productId = p9.id;
      return (bn
        ? `<b>${esc(pName(p9))}</b> — দাম <b>${money(p9.price)}</b>${p9.old ? " (আগে " + money(p9.old) + ")" : ""}, stock ${p9.stock}টা।`
        : `<b>${esc(pName(p9))}</b> — <b>${money(p9.price)}</b>${p9.old ? " (was " + money(p9.old) + ")" : ""}, ${p9.stock} in stock.`)
        + chatProductCard(p9, bn)
        + follow9([["২টা নিলে কত", "ওইটা ২টা নিলে কুপনসহ কত পড়বে?"],
                   ["ডেলিভারি চার্জ", "ডেলিভারি চার্জ ও সময় কত?"],
                   ["অন্য রং আছে", "ওইটার অন্য রং আছে?"]],
                  [["Price for 2", "That one, 2 pieces with coupon?"],
                   ["Delivery", "Delivery charge and time?"],
                   ["Other colours", "That one, other colours?"]]);
    }

    // category দেখতে চাইলে card list
    if (catHit && /(দেখান|দেখাও|দেখতে চাই|কী কী আছে|show|list)/.test(q)
        && !/(দাম|price)/.test(q)){
      let pool = S.products.filter(p => productInCat(p, catHit.id));
      if (gender9) pool = pool.filter(p => p.gender === gender9);
      const picks = topSold9(pool, 3);
      if (picks.length) return (bn
        ? `<b>${esc(catHit.bn)}</b> আছে ${pool.length}টা — জনপ্রিয় কয়েকটা:`
        : `We have ${pool.length} <b>${esc(catHit.en)}</b> items — popular picks:`)
        + cards9(picks)
        + `<span class="chat-actions"><button class="mini-btn tap44" onclick="toggleChat(false);openShop('${catHit.id}')">${bn ? "সব দেখুন" : "See all"} →</button></span>`
        + follow9([["দাম কত", esc(catHit.bn) + "-এর দাম কত?"], ["অফার", "অফার কী আছে?"]],
                  [["Prices", catHit.en + " price?"], ["Offers", "What offers are available?"]]);
    }
  }


  /* --- Round 7: আগের fallback ২০ প্রশ্ন (date, relation, 3টা, screenshot,
     invoice/receipt, warranty/guarantee, original/copy, brand, imported,
     button খুলে যাওয়া, zipper, pocket, বোরকা/abaya) --- দাম সব data থেকে --- */
  const has = (...ws) => ws.some(w => q.includes(w));
  const r7List = (arr) => arr.map(p =>
    `• <b>${esc(pName(p))}</b> — ${money(p.price)}`).join("<br>");
  const r7Btns = (arr) => `<br><br>` + arr.map(p =>
    `<button class="mini-btn tap44" onclick="openProduct(${p.id})">${esc(pName(p))}</button>`).join(" ");

  // তারিখ / আজ কয় তারিখ
  if (has("তারিখ", "date", "কয় তারিখ") && !has("ডেলিভারি", "delivery", "অর্ডার", "order", "ঈদ", "eid", "অফার", "offer", "জন্ম")){
    const now = new Date();
    const loc = bn ? "bn-BD" : "en-GB";
    const day = now.toLocaleDateString(loc, { weekday:"long" });
    const full = now.toLocaleDateString(loc, { day:"numeric", month:"long", year:"numeric" });
    return bn
      ? `আজ <b>${day}</b>, তারিখ <b>${full}</b>।<br><br>
         এই তারিখে অর্ডার করলে ডেলিভারি সাধারণত <b>১–২ দিনে</b> (ঢাকার ভিতরে) বা <b>২–৪ দিনে</b> (ঢাকার বাইরে) পৌঁছায় — <b>২টা বা বেশি পণ্য নিলে ডেলিভারি সম্পূর্ণ ফ্রি</b>। ক্যাশ অন ডেলিভারি আছে, তাই আগে টাকা পাঠাতে হয় না।`
      : `Today is <b>${day}</b>, <b>${full}</b>.<br><br>
         Orders placed today usually arrive in <b>1–2 days</b> inside Dhaka or <b>2–4 days</b> outside Dhaka — and <b>delivery is free on 2+ items</b>. Cash on delivery is available, so no advance payment is needed.`;
  }

  // বোরকা / abaya / হিজাব — collection-এ নেই, সৎ উত্তর + বিকল্প
  if (has("বোরকা", "borka", "burqa", "abaya", "আবায়া", "হিজাব", "hijab")){
    const alt = S.products.filter(p => ["gown", "three", "kurti"].includes(p.cat) && p.stock > 0)
      .sort((a, b) => b.rating - a.rating).slice(0, 3);
    return bn
      ? `সৎভাবে বলছি — বোরকা, আবায়া বা হিজাব আমাদের বর্তমান <b>${S.products.length}টা পণ্যের</b> collection-এ <b>এখনো নেই</b>, তাই ভুল করে "আছে" বলব না।<br><br>
         কাছাকাছি পছন্দ হতে পারে:<br>${r7List(alt)}<br>
         থ্রি পিসের সঙ্গে ওড়না থাকে। <b>২টা বা বেশি পণ্যে ডেলিভারি ফ্রি</b>, ক্যাশ অন ডেলিভারি আছে। কোনটা দেখতে চান?${r7Btns(alt)}`
      : `Honestly, borka, abaya and hijab are <b>not in our current ${S.products.length}-product collection</b> yet, so I will not pretend otherwise.<br><br>
         Closest alternatives:<br>${r7List(alt)}<br>
         Three-piece sets include a dupatta. <b>Delivery is free on 2+ items</b> and cash on delivery is available. Which would you like to see?${r7Btns(alt)}`;
  }

  // স্ত্রী/স্বামী/বোন/ভাই-এর জন্য (শুধু relation, category/বাজেট ছাড়া)
  {
    const relF = has("স্ত্রী", "বউ", "wife"), relM = has("স্বামী", "husband", "জামাই");
    const relSis = has("বোন", "sister"), relBro = has("ভাই", "brother");
    const rel = relF || relM || relSis || relBro;
    if (rel && has("জন্য", "for") && !catHit && !has("গিফট", "gift", "উপহার", "বাজেট", "budget", "টাকা", "ঈদ", "eid", "বিয়ে", "wedding", "জন্মদিন", "birthday", "ভালো হবে", "কী কিন", "কি কিন")){
      const forWomen = relF || relSis;
      const picks = S.products
        .filter(p => (forWomen ? p.gender === "women" : p.gender === "men") && !productInCat(p, "bridal") && p.stock > 0)
        .sort((a, b) => b.rating - a.rating).slice(0, 3);
      const whoBn = relF ? "স্ত্রীর" : relSis ? "বোনের" : relM ? "স্বামীর" : "ভাইয়ের";
      const whoEn = relF ? "your wife" : relSis ? "your sister" : relM ? "your husband" : "your brother";
      return bn
        ? `${whoBn} জন্য আমাদের জনপ্রিয় পছন্দগুলো:<br>${r7List(picks)}<br><br>
           <b>২টা বা বেশি পণ্য নিলে ডেলিভারি ফ্রি</b>, আর checkout-এ <b>গিফট মোড়ক</b> বাছলে সুন্দর করে মোড়ক করে পাঠাই (ফ্রি)। কোন ধরনের পণ্য বা কত বাজেট ভাবছেন, বললে ঠিকমতো বাছাই করে দেব।${r7Btns(picks)}`
        : `Popular picks for ${whoEn}:<br>${r7List(picks)}<br><br>
           <b>Delivery is free on 2+ items</b>, and free gift wrap is available at checkout. Tell me the type or budget you have in mind and I will narrow it down.${r7Btns(picks)}`;
    }
  }

  // তিনটা কিনলে
  if (has("তিনটা", "তিনটি", "৩টা", "3টা", "তিন ta", "তিনটি", "three piece কিনলে") && has("কিনলে", "নিলে", "কিনব", "নিব", "কিনি") && !has("থ্রি পিস", "three piece", "থ্রিপিস")){
    const one = match.list.length === 1 ? match.list[0] : null;
    const w10 = { code:"WELCOME10", pct:COUPONS.WELCOME10 }, e15 = { code:"EID15", pct:COUPONS.EID15 };
    const ex = one
      ? (bn ? `<br><br>আপনার পছন্দের <b>${esc(pName(one))}</b> (${money(one.price)}) ৩টা নিলে মোট <b>${money(one.price * 3)}</b>; ${w10.code} কুপনে ${w10.pct}% ছাড়ে <b>${money(Math.round(one.price * 3 * (1 - w10.pct / 100)))}</b>।`
            : `<br><br>Three of <b>${esc(pName(one))}</b> (${money(one.price)} each) total <b>${money(one.price * 3)}</b>; with ${w10.code} (${w10.pct}% off) it is <b>${money(Math.round(one.price * 3 * (1 - w10.pct / 100)))}</b>.`)
      : "";
    return bn
      ? `৩টা পণ্যের জন্য আলাদা কোনো "৩টা কিনলে" অফার তালিকায় নেই — তবে সুবিধা দুইটা ঠিকই পাবেন:<br>
         • <b>২টা বা বেশি পণ্যেই ডেলিভারি সম্পূর্ণ ফ্রি</b> (৩টাতেও ফ্রি)<br>
         • এক অর্ডারে একটা কুপন: <b>${w10.code}</b> দিলে ${w10.pct}% ছাড়, <b>${e15.code}</b> দিলে ${e15.pct}% ছাড়${ex}<br><br>
         কোন ৩টা পণ্য ভাবছেন, নাম বললে মোট হিসাবটা করে দিচ্ছি।`
      : `There is no separate "buy 3" offer listed, but you still get two benefits:<br>
         • <b>Free delivery on 2+ items</b> (so 3 items ship free)<br>
         • One coupon per order: <b>${w10.code}</b> for ${w10.pct}% off or <b>${e15.code}</b> for ${e15.pct}% off${ex}<br><br>
         Tell me which 3 items you are thinking of and I will calculate the total.`;
  }

  // screenshot পাঠানো
  if (has("স্ক্রিনশট", "screenshot")){
    return bn
      ? `এই chat-এ এখনো ছবি/screenshot পাঠানোর সুবিধা নেই (Demo)। Screenshot পাঠাতে হলে আমাদের WhatsApp নম্বরে পাঠান: <b>01XXX-XXXXXX (Demo)</b> — সঙ্গে অর্ডার নম্বরটা লিখে দিলে তাড়াতাড়ি মিলিয়ে দেখতে পারব।<br><br>
         সাবধান: বিকাশ/নগদের <b>PIN বা OTP কারো সঙ্গে, এমনকি আমাদের সঙ্গেও, কখনো শেয়ার করবেন না</b> — পেমেন্ট যাচাইয়ে PIN/OTP লাগে না। পেমেন্টের screenshot হলে শুধু transaction নম্বরটা দেখা গেলেই চলবে।`
      : `This chat cannot receive images or screenshots yet (Demo). Please send the screenshot to our WhatsApp number: <b>01XXX-XXXXXX (Demo)</b> — include your order ID so we can match it quickly.<br><br>
         Important: <b>never share your bKash/Nagad PIN or OTP with anyone, including us</b> — payment verification never needs a PIN/OTP. For a payment screenshot, the transaction ID is enough.`;
  }

  // invoice / receipt
  if (has("ইনভয়েস", "invoice", "রসিদ", "receipt")){
    return bn
      ? `অর্ডার শেষ হলে সফল পেজে <b>অর্ডার নম্বর, মোট টাকা আর পেমেন্টের ধরন</b> দেখায় — ওই নম্বরটাই আপনার প্রমাণ, screenshot রেখে দিন। দোকানে (POS) কিনলে ছাপানো <b>রসিদ</b> দেওয়া হয়।<br><br>
         আলাদা invoice দরকার হলে অর্ডারের note-এ "invoice লাগবে" লিখে দিন, বা অর্ডার নম্বরসহ WhatsApp করুন: <b>01XXX-XXXXXX (Demo)</b> — টিম invoice তৈরি করে পাঠিয়ে দেবে। ইমেইলে অটো invoice এখনো চালু হয়নি (Demo)।`
      : `After ordering, the success page shows your <b>order ID, total and payment method</b> — keep a screenshot of that as proof. In-store (POS) purchases come with a printed <b>receipt</b>.<br><br>
         If you need a separate invoice, write "invoice needed" in the order note, or WhatsApp us with the order ID: <b>01XXX-XXXXXX (Demo)</b> — the team will prepare and send it. Automatic email invoices are not live yet (Demo).`;
  }

  // warranty / guarantee
  if (has("ওয়ারেন্টি", "warranty", "গ্যারান্টি", "guarantee") && !has("রং", "কালার", "colour", "color", "সঙ্কুচিত", "shrink")){
    return bn
      ? `সৎ উত্তর: পোশাকের সঙ্গে আলাদা <b>warranty card বা guarantee card</b> দেওয়া হয় না — এমন কিছু পণ্যের বিবরণেও লেখা নেই, তাই মিথ্যা আশ্বাস দেব না।<br><br>
         তবে সুরক্ষা আছে: ডেলিভারির সময় পণ্য দেখে নিতে পারবেন, আর <b>ত্রুটি, ভুল পণ্য বা সাইজের সমস্যা হলে ৭ দিনের মধ্যে বদলি/ফেরত</b> করা যায়। সেলাই বা বোতামের ত্রুটিও এর মধ্যেই পড়ে।`
      : `Honest answer: there is no separate <b>warranty or guarantee card</b> with our clothing, and none is promised in the product descriptions, so I will not invent one.<br><br>
         You are still protected: you can inspect the item at delivery, and <b>defects, wrong items or size problems can be exchanged/returned within 7 days</b> — stitching or button defects included.`;
  }

  // original / copy / নকল (জামদানি-নির্দিষ্ট প্রশ্ন পুরনো উত্তরে যাবে)
  if (has("original", "অরিজিনাল", "copy product", "কপি পণ্য", "নকল") && !has("জামদানি", "jamdani")){
    return bn
      ? `আমাদের পণ্য <b>Nejjo Fashion-এর নিজস্ব collection</b> — অন্য কোনো brand-এর original পণ্য বলে দাবি করি না, আর copy পণ্যকে original সাজিয়েও বিক্রি করি না। প্রতিটা পণ্যের কাপড়, ফিট আর দাম বিবরণে যেমন লেখা, পণ্য তেমনই।<br><br>
         ডেলিভারির সময় পণ্য হাতে দেখে নিতে পারবেন; বিবরণের সঙ্গে না মিললে বা ত্রুটি থাকলে <b>৭ দিনের মধ্যে বদলি/ফেরত</b> করা যাবে। ক্যাশ অন ডেলিভারি থাকায় আগে টাকা পাঠানোর ঝুঁকিও নেই।`
      : `Our products are <b>Nejjo Fashion's own collection</b> — we do not claim they are another brand's originals, and we do not sell copies dressed up as originals. Fabric, fit and price are as described on each product.<br><br>
         You can inspect the item at delivery; if it does not match the description or has a defect, <b>exchange/return within 7 days</b>. With cash on delivery there is no advance-payment risk either.`;
  }

  // brand
  if (has("ব্র্যান্ড", "brand") && !has("জামদানি", "jamdani")){
    return bn
      ? `Brand-এর নাম <b>Nejjo Fashion</b> — এটা আমাদের নিজস্ব collection (Demo দোকান)। অন্য কোনো brand-এর পণ্য এখানে বিক্রি হয় না, তাই অন্য brand-এর নামে দাবিও করি না।<br><br>
         প্রতিটা পণ্যের পেজে কাপড়, ফিট, সাইজ আর দাম দেওয়া আছে; মোট <b>${S.products.length}টা পণ্য, ${CATEGORIES.length}টা ক্যাটাগরি</b>। কোনো নির্দিষ্ট পণ্যের কথা জানতে চাইলে নামটা বলুন।`
      : `The brand is <b>Nejjo Fashion</b> — our own collection (Demo shop). We do not sell other brands' products here, so we make no other-brand claims.<br><br>
         Each product page lists fabric, fit, sizes and price; there are <b>${S.products.length} products in ${CATEGORIES.length} categories</b>. Ask about any specific item by name.`;
  }

  // imported / আমদানি
  if (has("imported", "আমদানি", "বিদেশি পণ্য", "foreign product") && !has("bangladesh", "বাংলাদেশে তৈরি", "দেশি")){
    return bn
      ? `সৎভাবে বলছি — পণ্যগুলো imported কিনা, সেই তথ্য বিবরণে <b>লেখা নেই</b>, তাই অনুমান করে "imported" বা "দেশি" কোনোটাই বলব না। বিবরণে কাপড়, ফিট, সাইজ আর দাম দেওয়া আছে।<br><br>
         নির্দিষ্ট কোনো পণ্যের উৎস জানা জরুরি হলে পণ্যের নামসহ WhatsApp করুন: <b>01XXX-XXXXXX (Demo)</b> — টিম যাচাই করে জানাবে। ডেলিভারির সময় পণ্য দেখে নেওয়ার সুযোগ তো আছেই।`
      : `Honestly, whether items are imported is <b>not stated in the descriptions</b>, so I will not guess either way. Descriptions list fabric, fit, sizes and price.<br><br>
         If the origin of a specific item matters, WhatsApp us with the product name: <b>01XXX-XXXXXX (Demo)</b> — the team will check and confirm. You can also inspect the item at delivery.`;
  }

  // বোতাম খুলে/ছিঁড়ে যাবে কিনা
  if (has("বোতাম", "button") && has("খুলে", "ছিঁড়ে", "পড়ে", "loose", "টিকবে", "মজবুত")){
    const one = match.list.length === 1 ? match.list[0] : null;
    const extra = one
      ? (bn ? `<br><br>আপনার দেখা <b>${esc(pName(one))}</b> — কাপড়: ${esc(one.fabric[S.lang])}, দাম ${money(one.price)}।`
            : `<br><br>The item you asked about, <b>${esc(pName(one))}</b> — fabric: ${esc(one.fabric[S.lang])}, price ${money(one.price)}.`)
      : "";
    return bn
      ? `বোতাম সাধারণ ব্যবহারে খুলে যাওয়ার কথা নয় — তবে সেলাইয়ের ত্রুটি থাকলে সেটা আমাদের দায়িত্ব। ডেলিভারির সময় বোতাম-সেলাই দেখে নিন; ত্রুটি পেলে <b>৭ দিনের মধ্যে বদলি/ফেরত</b> করা যাবে, বাড়তি খরচ ছাড়াই।${extra}<br><br>
         যত্নের টিপস: ধোয়ার সময় পোশাক উল্টে নিন, বোতাম লাগিয়ে ধুলে সেলাই বেশি দিন টেকে।`
      : `Buttons should not come loose in normal use — and if there is a stitching defect, that is on us. Check buttons and stitching at delivery; any defect can be <b>exchanged/returned within 7 days</b> at no extra cost.${extra}<br><br>
         Care tip: wash inside-out with buttons fastened so the stitching lasts longer.`;
  }

  // zipper (সাধারণ প্রশ্ন; নির্দিষ্ট পণ্য/category হলে পুরনো উত্তর)
  if (has("জিপার", "zipper", "zip") && !catHit && match.list.length !== 1){
    const withZip = S.products.filter(p => /জিপার/.test(p.fabric.bn + " " + p.fit.bn) && p.stock > 0);
    return bn
      ? `হ্যাঁ, জিপারওয়ালা পণ্য আছে। বিবরণে জিপারের কথা লেখা আছে এমন পণ্য:<br>${r7List(withZip)}<br><br>
         বাকি পণ্যে জিপার আছে কিনা বিবরণে লেখা নেই, তাই নিশ্চিত না হয়ে বলছি না। কোনটা দেখতে চান?${r7Btns(withZip)}`
      : `Yes, we have items with zippers. Products whose descriptions mention a zipper:<br>${r7List(withZip)}<br><br>
         Other descriptions do not mention zippers, so I will not claim otherwise. Which would you like to see?${r7Btns(withZip)}`;
  }

  // pocket (সাধারণ প্রশ্ন; নির্দিষ্ট পণ্য/category হলে পুরনো উত্তর)
  if (has("পকেট", "pocket") && !catHit && match.list.length !== 1){
    const withPocket = S.products.filter(p => /পকেট/.test(p.fabric.bn + " " + p.fit.bn) && p.stock > 0);
    return bn
      ? `হ্যাঁ, পকেটওয়ালা পণ্য আছে। বিবরণে পকেটের কথা লেখা আছে এমন পণ্য:<br>${r7List(withPocket)}<br><br>
         হুডিতে সামনে ক্যাঙ্গারু পকেট, জ্যাকেটে দুই পকেট — বাকি পণ্যের বিবরণে পকেটের উল্লেখ নেই। কোনটা দেখতে চান?${r7Btns(withPocket)}`
      : `Yes, we have items with pockets. Products whose descriptions mention pockets:<br>${r7List(withPocket)}<br><br>
         The hoodie has a front kangaroo pocket and the jacket has two pockets; other descriptions do not mention pockets. Which would you like to see?${r7Btns(withPocket)}`;
  }

  // --- Round 5 দ্বাবিংশ fix: verify20-এর 2 আংশিক (দরদাম, কাপড়ের মান) ---
  // দরদাম করা যাবে কিনা (সাধারণ তালিকা নয় — ফিক্সড দাম + coupon-এর হিসাব)
  if (/(দরদাম|bargain|negotiat)/.test(q)
      && !/(পাইকারি|wholesale)/.test(q)){
    const p22 = match.list.length === 1 ? match.list[0] : null;
    const off22 = p22 ? p22.price - Math.round(p22.price * 10 / 100) : 0;
    return (bn
      ? `সোজা কথায় — <b>দরদাম করা যায় না</b>, দাম সবার জন্য একই আর ছাড় দিয়েই দেওয়া আছে (প্রতিটা পণ্যে আগের দাম কেটে এখনকার দাম লেখা)। তবে দরদামের বদলে ছাড়ের ব্যবস্থা আছে: <b>WELCOME10</b> coupon-এ ১০% ছাড়${p22 ? ` — <b>${esc(p22.bn)}</b> ${money(p22.price)}-এর বদলে <b>${money(off22)}</b> পড়বে` : ""}, <b>EID15</b>-এ ১৫% ছাড়, আর ২টা+ পণ্য একসঙ্গে নিলে delivery সম্পূর্ণ ফ্রি।`
      : `Straight answer — <b>we do not bargain</b>; prices are the same for everyone and already discounted (the old price is crossed out on every product). Instead, <b>WELCOME10</b> gives 10% off${p22 ? ` — <b>${esc(p22.en)}</b> becomes <b>${money(off22)}</b> instead of ${money(p22.price)}` : ""}, <b>EID15</b> gives 15% off, and delivery is free on 2+ items.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`
      + (p22 ? ` <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p22.id})">${t("details")} →</button>` : "");
  }
  // কাপড়ের মান কেমন (generic কাপড়ের তালিকা নয় — মানের সৎ উত্তর, rating Demo বলে জানিয়ে)
  if ((((/(কাপর|fabric|cloth|material)/.test(q)
          && /(মান(?![ুা])|quality|\bman\b|টেকসই|durable|ভালো (হবে|কিনা|তো))/.test(q))
        || (/(পোশাক|জামা|clothing)/.test(q)
          && /(মান(?![ুা])|quality|টেকসই|durable)/.test(q)))
      || /(মানসম্মত|মান কেমন|মানের কেমন|ভালো মান|খারাপ মান|quality (is|of|kemon|কেমন|how))/.test(q))
      && !/(জামদানি|jamdani|রং উঠ|রঙ উঠ|ধুলে|shrink|ঘাম|আসল|নকল|original|সেলাই খুলে|ত্রুটি|ছেঁরা|ছেঁড়া)/.test(q)){
    const p22 = match.list.length === 1 ? match.list[0] : null;
    const pool22 = catHit ? S.products.filter(p => productInCat(p, catHit.id) && p.stock > 0) : S.products;
    const top22 = [...pool22].sort((a,b) => b.rating - a.rating || b.sold - a.sold).slice(0, 3);
    const list22 = top22.map(p => `• <b>${esc(pName(p))}</b> — ${esc(bn ? productSpec(p).fabric : productSpec(p).fabricEn)}, ★ ${p.rating} (${p.reviews} review), ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
    if (p22) return (bn
      ? `<b>${esc(p22.bn)}</b>-এর কাপড় <b>${esc(productSpec(p22).fabric)}</b>। Demo data-তে এর rating <b>★ ${p22.rating}</b> (${p22.reviews}টা review) — সত্যি বলতে, এই rating/review এখন <b>Demo তথ্য</b>, আসল ক্রেতার মতামত নয়, বানিয়ে ভালো বলতে চাই না। আসল মান যাচাইয়ের উপায় হলো <b>delivery-র সামনে পণ্য হাতে দেখে নেওয়া</b> — ছবির সঙ্গে না মিললে বা মানে সন্তুষ্ট না হলে তখনই ফেরত দিলে টাকা দিতে হবে না, আর ত্রুটি থাকলে ৭ দিনের মধ্যে exchange করা যাবে। দাম <b>${money(p22.price)}</b>।`
      : `The <b>${esc(p22.en)}</b> is made of <b>${esc(productSpec(p22).fabricEn)}</b>. Its rating in this demo data is <b>★ ${p22.rating}</b> (${p22.reviews} reviews) — honestly, those ratings are <b>demo data</b>, not real customer feedback. The real quality check is at delivery: <b>inspect the product in front of the delivery man</b> and return it without paying if it does not match, or exchange within 7 days for any defect. Price <b>${money(p22.price)}</b>.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p22.id})">${t("details")} →</button>`;
    return (bn
      ? `কাপড়ের মান নিয়ে সৎ উত্তর দিচ্ছি: প্রতিটা পণ্যের কাপড়ের তথ্য product page-এ লেখা আছে (বেশিরভাগই কটন/কটন-মিক্স, হুডিতে ফ্লিস কটন, শাড়ি/গাউনে সিল্ক-মিক্স — সবই Demo বিবরণ)। Website-এ দেখানো rating/review এখন <b>Demo তথ্য</b>, আসল ক্রেতার মতামত নয় — তাই শুধু rating দেখে মানের গ্যারান্টি বানিয়ে বলতে চাই না। আসল যাচাইটা হবে <b>delivery-র সামনে পণ্য হাতে দেখে</b>: ছবির সঙ্গে না মিললে বা মানে সন্তুষ্ট না হলে তখনই ফেরত, টাকা দিতে হবে না; ত্রুটি থাকলে ৭ দিনের মধ্যে exchange। ${catHit ? esc(catHit.bn) + "-এর মধ্যে " : ""}Demo rating-এ উপরের দিকে থাকা কয়েকটা:<br>`
      : `An honest answer on fabric quality: every product page lists its fabric (mostly cotton/cotton-mix, fleece cotton hoodies, silk-mix sarees/gowns — all demo descriptions). The ratings/reviews on this site are <b>demo data</b>, not real customer feedback, so I will not promise quality from ratings alone. The real check is at delivery: <b>inspect the product in front of the delivery man</b> and return it without paying if it does not match, or exchange within 7 days for any defect. Top-rated ${catHit ? esc(catHit.en) + " " : ""}items in the demo data:<br>`)
      + list22
      + (bn ? "<br>নির্দিষ্ট পণ্যের নাম বললে তার কাপড় আর মানের তথ্য আলাদা করে বলে দিচ্ছি।"
            : "<br>Name a product and I will tell you its fabric details.");
  }

  // --- Round 5 শেষ fix (Fix 24): verify22-এর 3 fallback + আংশিক + আগের-দামের 2 ভঙ্গি ---
  const list24 = arr => arr.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  // ভালো আছেন (শুভেচ্ছা — কেমন আছেন-এর মতোই, fallback নয়)
  if (/^(আপনারা |আপনি |তোমরা |তুমি )?(ভালো আছেন|ভালো আছো|ভালো আছ|ভাল আছেন|are you well|hope you are well)/.test(q)
      && q.length <= 40 && !/দাম|price|delivery|ডেলিভারি|order|অর্ডার/.test(q)) return bn
    ? "আলহামদুলিল্লাহ, ভালো আছি — ধন্যবাদ! আপনি ভালো আছেন তো? পোশাকের দাম, delivery, payment বা অর্ডার নিয়ে যা জানতে চান লিখুন, সঙ্গে সঙ্গে উত্তর দিচ্ছি।"
    : "I am well, thank you! Hope you are well too. Ask me about prices, delivery, payment or ordering.";
  if (/^(আমি )?ভালো আছি/.test(q) && q.length <= 40) return bn
    ? "শুনে খুব খুশি হলাম! আজ কী দেখতে চান — শাড়ি, থ্রি পিস, পাঞ্জাবি, হুডি? নাম বা category বললেই দামসহ সাজিয়ে দিচ্ছি।"
    : "Glad to hear that! What would you like to see today — saree, three piece, panjabi, hoodie?";
  // ড্রাই ক্লিন করতে হবে কিনা (Demo বিবরণে বাধ্যতামূলক লেখা নেই — কাপড় ধরে সৎ উত্তর)
  if (/(ড্রাই ?ক্লিন|dry ?clean)/.test(q)){
    const p24 = match.list.length === 1 ? match.list[0] : null;
    const heavy24 = p24 && /(সিল্ক|ব্রাইডাল|জরি|জর্জেট|silk|bridal|zari)/.test(aiNorm(p24.bn + " " + p24.en + " " + productSpec(p24).fabric));
    return (bn
      ? `সত্যি বলতে, <b>ড্রাই ক্লিন বাধ্যতামূলক — এমন কথা Demo বিবরণে লেখা নেই</b>, আর আমাদের নিজেদের dry clean service-ও নেই। ${p24 ? `<b>${esc(p24.bn)}</b>-এর কাপড় <b>${esc(productSpec(p24).fabric)}</b> — ${heavy24 ? "সিল্ক/জরি কাজের পোশাকে বাসায় ধোয়ার বদলে <b>dry clean করালে কাজ আর রং ভালো থাকে</b>, বাসায় ধুলে ঠান্ডা পানিতে আলাদা, হালকা হাতে ধুয়ে ছায়ায় শুকাবেন" : "কটন জাতীয় কাপড় <b>বাসায় ঠান্ডা পানিতে আলাদা ধুলেই চলবে</b>, dry clean লাগবে না"}। দাম ${money(p24.price)}।` : "আমাদের বেশিরভাগ পোশাক কটন/কটন-মিক্স — <b>বাসায় ঠান্ডা পানিতে আলাদা ধুলেই চলবে, dry clean লাগবে না</b>। তবে সিল্ক, ব্রাইডাল আর ভারী জরি কাজের পোশাকে <b>dry clean করালে কাজ আর রং ভালো থাকে</b>। নির্দিষ্ট পণ্যের নাম বললে তার কাপড় ধরে বলে দিচ্ছি।"}`
      : `Honestly, <b>dry cleaning is not listed as compulsory in the demo description</b>, and we do not run a dry-clean service. ${p24 ? `The <b>${esc(p24.en)}</b> is <b>${esc(productSpec(p24).fabricEn)}</b> — ${heavy24 ? "<b>dry cleaning keeps silk/zari work and colour at their best</b>; at home, wash separately in cold water and dry in shade" : "<b>cotton-type fabric washes fine at home</b> in cold water, no dry clean needed"}. Price ${money(p24.price)}.` : "Most items are cotton/cotton-mix and <b>wash fine at home in cold water</b>. For silk, bridal and heavy zari work, <b>dry cleaning keeps the work and colour at their best</b>. Name a product and I will answer for its fabric."}`)
      + (p24 ? `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p24.id})">${t("details")} →</button>` : "");
  }
  // নতুন পণ্য কয়টা (সংখ্যাটাই আগে — কোনগুলো-র তালিকার সঙ্গে গুলিয়ে নয়)
  const gender24 = /(মেয়েদের|মহিলাদের|women|ladies)/.test(q) ? "women"
    : /(ছেলেদের|পুরুষদের|\bmen\b|gents)/.test(q) ? "men" : null;
  if ((/(নতুন পণ্য|নতুনগুলো|নতুন গুলো|নতুন কালেকশন|new products|new items|new arrivals)/.test(q)
        || (/(নতুন|new)/.test(q) && (catHit || gender24)))
      && /(কয়টা|কয়টি|কতগুলো|কতটা|কতটি|how many|সংখ্যা)/.test(q)
      && !/(কবে|কখন|when)/.test(q)){
    let pool24 = S.products.filter(p => p.isNew && p.stock > 0);
    if (gender24) pool24 = pool24.filter(p => p.gender === gender24);
    if (catHit) pool24 = pool24.filter(p => productInCat(p, catHit.id));
    const womenNew24 = S.products.filter(p => p.isNew && p.gender === "women").length;
    const menNew24 = S.products.filter(p => p.isNew && p.gender === "men").length;
    const list24n = [...pool24].sort((a,b) => b.sold - a.sold).slice(0, 4);
    if (!pool24.length) return bn
      ? `সত্যি বলতে, ${gender24 === "women" ? "মেয়েদের" : gender24 === "men" ? "ছেলেদের" : ""}${catHit ? esc(catHit.bn) + "-এ " : ""}নতুন পণ্য এখন <b>একটাও নেই</b>। সব মিলিয়ে নতুন পণ্য আছে <b>${womenNew24 + menNew24}টা</b> (মেয়েদের ${womenNew24}টা, ছেলেদের ${menNew24}টা) — অন্য category দেখতে চাইলে বলুন।`
      : `Honestly, there are <b>no new items</b> in that selection right now. In total we have <b>${womenNew24 + menNew24} new products</b> (${womenNew24} women's, ${menNew24} men's).`;
    return (bn
      ? `${gender24 ? (gender24 === "women" ? "মেয়েদের" : "ছেলেদের") + " " : ""}${catHit ? esc(catHit.bn) + "-এ " : ""}নতুন পণ্য এখন <b>${pool24.length}টা</b> আছে (কার্ডে NEW লেখা)${!gender24 && !catHit ? ` — মেয়েদের ${womenNew24}টা আর ছেলেদের ${menNew24}টা` : ""}। জনপ্রিয় কয়েকটা:<br>`
      : `There are <b>${pool24.length} new products</b> ${gender24 ? "for " + (gender24 === "women" ? "women" : "men") + " " : ""}${catHit ? "in " + esc(catHit.en) + " " : ""}right now (NEW badge)${!gender24 && !catHit ? ` — ${womenNew24} women's and ${menNew24} men's` : ""}. Popular picks:<br>`)
      + list24(list24n)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('${catHit ? catHit.id : "all"}')">${bn ? "সব পণ্য দেখুন" : "See all products"} →</button>`;
  }
  // Delivery man টাকা বেশি চাইছে (অভিযোগের নির্দিষ্ট উত্তর — বাড়তি টাকা দেবেন না)
  if (/(delivery ?man|ডেলিভারি ?ম্যান|ডেলিভারিম্যান)/.test(q)
      && /(বেশি|বাড়তি|অতিরিক্ত|extra)/.test(q)
      && /(টাকা|money|চাই|দাবি|asking|demanding|নিতে চাই)/.test(q)) return bn
    ? `দুঃখিত, এমনটা হওয়ার কথা নয় — <b>বাড়তি টাকা একদম দেবেন না</b>। Delivery charge নির্দিষ্ট: ঢাকায় <b>${money(S.settings.deliveryIn)}</b>, ঢাকার বাইরে <b>${money(S.settings.deliveryOut)}</b>, আর ২টা+ পণ্যে <b>সম্পূর্ণ ফ্রি</b>; বকশিশও বাধ্যতামূলক নয়। Order-এর মোট টাকার বেশি কেউ চাইলে পণ্য না নিয়ে সঙ্গে সঙ্গে আমাদের কল/WhatsApp করুন: <b>01XXX-XXXXXX (Demo)</b>, সকাল ৯টা – রাত ১০টা — order নম্বরটা বললেই টিম যাচাই করে ব্যবস্থা নেবে। আর কেউ PIN/OTP চাইলে কখনোই দেবেন না।`
    : `Sorry, that should not happen — <b>do not pay any extra money</b>. The delivery charge is fixed: <b>${money(S.settings.deliveryIn)}</b> inside Dhaka, <b>${money(S.settings.deliveryOut)}</b> outside, <b>free on 2+ items</b>, and tipping is not required. If anyone asks for more than your order total, do not accept the parcel and call/WhatsApp us at once: <b>01XXX-XXXXXX (Demo)</b>, 9 AM – 10 PM, with your order ID. Never share a PIN/OTP.`;
  // অফিসে delivery দেওয়া যাবে কিনা (বাংলা ভঙ্গিতেও — অফিসে পরার পোশাক নয়)
  if (/(অফিস|office)/.test(q)
      && /(ডেলিভারি|delivery|deliver|পাঠা|পৌঁছে|দেওয়া|দেবেন|যাবে|ঠিকানা)/.test(q)
      && !/(অফিসে পরার|অফিসের জন্য পোশাক|অফিসে যাওয়ার পোশাক|office wear)/.test(q)) return bn
    ? `হ্যাঁ, <b>অফিসে delivery দেওয়া যাবে</b> — order-এর ঠিকানায় অফিসের নাম, ফ্লোর/রুম আর এলাকা স্পষ্ট করে লিখে দেবেন, মোবাইল নম্বরটা নিজেরটাই দেবেন যাতে delivery man ফোন করে পৌঁছে দিতে পারেন। Charge বাসার মতোই: ঢাকায় ${money(S.settings.deliveryIn)}, বাইরে ${money(S.settings.deliveryOut)} (২টা+ পণ্যে ফ্রি), সময় ঢাকায় ১–২ দিন, বাইরে ২–৪ দিন। Checkout-এ সকাল/বিকালের slot বেছে অফিসের সময়ের সঙ্গে মেলাতে পারবেন, ক্যাশ অন ডেলিভারিও চলবে।`
    : `Yes, <b>we can deliver to your office</b> — write the office name, floor/room and area clearly, with your own mobile number so the delivery man can call you. Same charge: Dhaka ${money(S.settings.deliveryIn)}, outside ${money(S.settings.deliveryOut)} (free on 2+ items); 1–2 days in Dhaka, 2–4 days outside. Pick a morning/evening slot at checkout to match office hours; Cash on Delivery works too.`;
  // বাসায় নিজে আয়রন করা যাবে কিনা (পাঠানোর আগের আয়রন নয় — কাপড় ধরে নিয়ম)
  if (/(আয়রন|iron)/.test(q)
      && /(করা যাবে|করতে পারব|করতে পারি|করব|বাসায়|নিজে|কীভাবে|কিভাবে|can i|at home)/.test(q)
      && !/(পাঠাবেন|পাঠানো|পাঠাতে|পাঠিয়ে|before sending)/.test(q)){
    const p24 = match.list.length === 1 ? match.list[0] : null;
    const delicate24 = p24 && /(সিল্ক|ব্রাইডাল|জরি|জর্জেট|silk|bridal|zari)/.test(aiNorm(p24.bn + " " + p24.en + " " + productSpec(p24).fabric));
    const knit24 = p24 && /(নিট|উল|ফ্লিস|knit|wool|fleece)/.test(aiNorm(productSpec(p24).fabric + " " + p24.en));
    return (bn
      ? `হ্যাঁ, <b>বাসায় আয়রন করা যাবে</b>। সত্যি বলতে, আয়রনের তাপের নির্দেশ Demo বিবরণে আলাদা করে লেখা নেই, তাই কাপড় ধরে সাধারণ নিয়মটাই বলছি: ${p24 ? `<b>${esc(p24.bn)}</b> (${esc(productSpec(p24).fabric)}) — ${delicate24 ? "<b>সবচেয়ে কম তাপে, উল্টো করে</b> আয়রন করুন, জরি/কাজের উপর সরাসরি আয়রন বসাবেন না, উপরে পাতলা সুতি কাপড় দিয়ে আয়রন করলে নিরাপদ" : knit24 ? "<b>কম তাপে হালকা করে</b> আয়রন করুন, টেনে ধরবেন না — নিট/ফ্লিস কাপড়ে বেশি তাপে আকার বদলে যেতে পারে" : "<b>মাঝারি তাপে</b> আয়রন করলেই ভাঁজ উঠে যাবে, ছাপা/কাজ থাকলে উল্টো করে নিন"}। দাম ${money(p24.price)}।` : "<b>কটন পোশাকে মাঝারি তাপ</b>, <b>সিল্ক/জরি কাজে সবচেয়ে কম তাপে উল্টো করে</b> (উপরে পাতলা সুতি কাপড় দিয়ে), আর <b>নিট/ফ্লিসে কম তাপে হালকা করে</b> আয়রন করুন। নির্দিষ্ট পণ্যের নাম বললে তার কাপড় ধরে বলে দিচ্ছি।"}`
      : `Yes, <b>you can iron it at home</b>. Honestly, ironing temperatures are not listed in the demo description, so here is the general rule by fabric: ${p24 ? `<b>${esc(p24.en)}</b> (${esc(productSpec(p24).fabricEn)}) — ${delicate24 ? "iron on the <b>lowest heat, inside-out</b>, never directly on zari work; a thin cotton cloth on top is safest" : knit24 ? "iron <b>gently on low heat</b> without stretching — knit/fleece can change shape with high heat" : "<b>medium heat</b> removes folds; turn inside-out if there is print/work"}. Price ${money(p24.price)}.` : "<b>medium heat for cotton</b>, <b>lowest heat inside-out for silk/zari</b> (thin cotton cloth on top), and <b>gentle low heat for knit/fleece</b>. Name a product and I will answer for its fabric."}`)
      + (p24 ? `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p24.id})">${t("details")} →</button>` : "");
  }
  // স্ত্রী/স্বামী/আত্মীয়ের জন্য নির্দিষ্ট category দেখানো (category হিসাব নয় — পণ্যের তালিকা দামসহ)
  const rel24 = /(স্ত্রী|বউ)/.test(q) ? { bn:"স্ত্রীর", en:"your wife", gender:"women" }
    : /(স্বামী)/.test(q) ? { bn:"স্বামীর", en:"your husband", gender:"men" }
    : /(মায়ের|মাকে|আম্মু)/.test(q) ? { bn:"মায়ের", en:"your mother", gender:"women" }
    : /(বাবার|বাবাকে|আব্বু)/.test(q) ? { bn:"বাবার", en:"your father", gender:"men" }
    : /(বোনের|বোনকে|আপুর|আপুকে)/.test(q) ? { bn:"বোনের", en:"your sister", gender:"women" }
    : /(ভাইয়ের|ভাইকে|ভাইয়ার)/.test(q) ? { bn:"ভাইয়ের", en:"your brother", gender:"men" }
    : /\bwife\b/.test(q) ? { bn:"স্ত্রীর", en:"your wife", gender:"women" }
    : /\bhusband\b/.test(q) ? { bn:"স্বামীর", en:"your husband", gender:"men" }
    : /\bmother\b|\bmom\b/.test(q) ? { bn:"মায়ের", en:"your mother", gender:"women" }
    : /\bfather\b|\bdad\b/.test(q) ? { bn:"বাবার", en:"your father", gender:"men" }
    : /\bsister\b/.test(q) ? { bn:"বোনের", en:"your sister", gender:"women" }
    : /\bbrother\b/.test(q) ? { bn:"ভাইয়ের", en:"your brother", gender:"men" } : null;
  if (rel24 && catHit
      && /(দেখান|দেখাও|দেখতে|আছে|চাই|নেব|কিনব|show|want|need)/.test(q)
      && !/(দাম|price|কত|how much|stock|স্টক|size|সাইজ|বাজেট|budget|উপহার|gift|ঈদ|eid|জন্মদিন|birthday|টাকায়|টাকার মধ্যে|under|বিয়ে|wedding)/.test(q)){
    let pool24 = S.products.filter(p => productInCat(p, catHit.id) && p.stock > 0);
    const genderPool24 = pool24.filter(p => p.gender === rel24.gender);
    if (genderPool24.length) pool24 = genderPool24;
    const color24 = [...new Set(S.products.flatMap(p => p.colors || []))]
      .sort((a,b) => b.length - a.length)
      .find(c => q.includes(aiNorm(c)));
    if (color24){
      const colorPool24 = pool24.filter(p => (p.colors || []).some(c => aiNorm(c).includes(aiNorm(color24)) || aiNorm(color24).includes(aiNorm(c))));
      if (!colorPool24.length) return (bn
        ? `সত্যি বলতে, ${rel24.bn} জন্য <b>${esc(color24)} রঙের ${esc(catHit.bn)} এখন সংগ্রহে নেই</b>। ${esc(catHit.bn)}-এর মধ্যে যা আছে:<br>`
        : `Honestly, <b>no ${esc(colorName(color24))} ${esc(catHit.en)} for ${rel24.en}</b> right now. What we do have in ${esc(catHit.en)}:<br>`)
        + list24([...pool24].sort((a,b) => b.sold - a.sold).slice(0, 4))
        + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('${catHit.id}')">${bn ? esc(catHit.bn) + " সব দেখুন" : "See all " + esc(catHit.en)} →</button>`;
      pool24 = colorPool24;
    }
    const prices24 = pool24.map(p => p.price);
    return (bn
      ? `হ্যাঁ, ${rel24.bn} জন্য <b>${color24 ? esc(color24) + " রঙের " : ""}${esc(catHit.bn)} আছে — মোট ${pool24.length}টা</b>, দাম ${money(Math.min(...prices24))} – ${money(Math.max(...prices24))}। জনপ্রিয় কয়েকটা:<br>`
      : `Yes, we have <b>${color24 ? esc(colorName(color24)) + " " : ""}${esc(catHit.en)} for ${rel24.en} — ${pool24.length} item(s)</b>, priced ${money(Math.min(...prices24))} – ${money(Math.max(...prices24))}. Popular picks:<br>`)
      + list24([...pool24].sort((a,b) => b.sold - a.sold).slice(0, 4))
      + (bn ? "<br>Size আর রং product page-এ বেছে নেওয়া যাবে; উপহার হলে checkout-এ gift wrap ফ্রি।"
            : "<br>Choose size and colour on the product page; gift wrap is free at checkout.")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('${catHit.id}')">${bn ? esc(catHit.bn) + " সব দেখুন" : "See all " + esc(catHit.en)} →</button>`;
  }
  // আত্মীয়ের জন্য কী ভালো হবে (category ছাড়া সাধারণ সাজেশন — fallback নয়)
  if (rel24 && !catHit
      && /(কী ভালো|কি ভালো|কোনটা ভালো|কী নেব|কী কিনব|কী দেব|কোনটা নেব|recommend|what.*good)/.test(q)
      && !/(বাজেট|budget|উপহার|gift|ঈদ|eid|জন্মদিন|birthday|বিয়ে|wedding|টাকায়|টাকার মধ্যে|under)/.test(q)){
    let pool24 = S.products.filter(p => p.gender === rel24.gender && p.stock > 0);
    if (rel24.gender === "women") pool24 = pool24.filter(p => !productInCat(p, "bridal"));
    const list24s = [...pool24].sort((a,b) => b.sold - a.sold).slice(0, 4);
    return (bn
      ? `${rel24.bn} জন্য জনপ্রিয় পোশাকগুলো থেকে বেছে দিলাম (${rel24.gender === "women" ? "মেয়েদের" : "ছেলেদের"} পোশাকই):<br>`
      : `Popular picks for ${rel24.en}:<br>`)
      + list24(list24s)
      + (bn ? "<br>কোন ধরনের পোশাক (শাড়ি/থ্রি পিস/পাঞ্জাবি/হুডি) আর বাজেট বললে আরো ঠিকমতো বেছে দিচ্ছি। উপহার হলে checkout-এ gift wrap ফ্রি।"
            : "<br>Tell me the type (saree/three piece/panjabi/hoodie) and budget for a closer pick. Gift wrap is free at checkout.")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openCollection('${rel24.gender}')">${bn ? "সব পোশাক দেখুন" : "See the full collection"} →</button>`;
  }
  // নির্দিষ্ট পণ্যের আগের দাম (ওড়না/ঈদের সাধারণ উত্তরে যাবে না — আগের দাম + এখনকার দাম)
  if (/(আগের দাম|আগে দাম|old price|previous price|আগে কত ছিল|আগে কত টাকা ছিল)/.test(q)
      && !/(আগের order|আগের অর্ডার|previous order)/.test(q)){
    if (match.list.length){
      const picks24 = match.list.slice(0, 3);
      return (bn
        ? picks24.map(p => `<b>${esc(p.bn)}</b>-এর <b>আগের দাম ছিল ${p.old ? money(p.old) : "Demo বিবরণে লেখা নেই"}</b>, এখন ছাড় দিয়ে দাম <b>${money(p.price)}</b>${p.old ? ` (সাশ্রয় ${money(p.old - p.price)})` : ""}।`).join("<br>")
          + "<br>তার উপর WELCOME10 coupon-এ আরো ১০% ছাড়, ২টা+ পণ্যে delivery ফ্রি।"
        : picks24.map(p => `The <b>old price of ${esc(p.en)} was ${p.old ? money(p.old) : "not listed in the demo description"}</b>; now it is <b>${money(p.price)}</b>${p.old ? ` (you save ${money(p.old - p.price)})` : ""}.`).join("<br>")
          + "<br>Plus 10% off with WELCOME10 and free delivery on 2+ items.")
        + `<br>` + picks24.map(p => `<button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`).join(" ");
    }
    const pool24 = catHit ? S.products.filter(p => productInCat(p, catHit.id) && p.old) : S.products.filter(p => p.old);
    const olds24 = pool24.map(p => p.old);
    return bn
      ? `${catHit ? esc(catHit.bn) + "-এর " : "সব পণ্যের "}আগের দাম ছিল <b>${money(Math.min(...olds24))} – ${money(Math.max(...olds24))}</b>, এখন প্রতিটাতেই ছাড় দিয়ে কম দাম রাখা আছে (কার্ডে আগের দাম কেটে লেখা)। নির্দিষ্ট পণ্যের নাম বা code বললে তার আগের দাম আর এখনকার দাম ঠিকঠাক বলে দিচ্ছি।`
      : `Old prices${catHit ? " for " + esc(catHit.en) : ""} were <b>${money(Math.min(...olds24))} – ${money(Math.max(...olds24))}</b>; every item is now discounted (old price crossed out on the card). Name a product or code for its exact old and current price.`;
  }

  // --- Round 5 ত্রয়োবিংশ fix: verify21-এর 4 fallback + আংশিক ---
  const list23 = arr => arr.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  const off23 = p => p.price - Math.round(p.price * 10 / 100);
  // ভাষা বদলে কথা বলা (বাংলায় / English please — fallback নয়, সেই ভাষাতেই উত্তর)
  if (/(বাংলায়|বাংলাতে|banglay|bangla)/.test(q)
      && /(কথা|বলো|বলুন|বলেন|উত্তর|reply|speak|talk|please)/.test(q)
      && !/(দাম|price|কত|how much)/.test(q)) return "ঠিক আছে, <b>এখন থেকে বাংলায়ই কথা বলব</b>। পুরো website-টা বাংলায় দেখতে চাইলে উপরের <b>BN</b> button-এ চাপ দিন। এখন বলুন — পোশাকের দাম, delivery, payment নাকি অর্ডার, কোনটা জানতে চান?";
  if (/(english|ইংরেজি|ingreji)/.test(q)
      && /(please|কথা|বলো|বলুন|বলেন|speak|talk|reply|উত্তর)/.test(q)
      && !/(দাম|price|কত|how much)/.test(q)) return "Sure! <b>I will talk in English</b> from now on. You can also tap the <b>EN</b> button at the top of the website to switch the whole shop to English. Ask me about prices, delivery, payment or ordering.";
  // তুমি কি মানুষ (সরাসরি হ্যাঁ/না — টিমের নম্বর নয়)
  if (((/(তুমি|আপনি|tumi|apni|you)/.test(q) && /(মানুষ|human)/.test(q)
        && /(কি|কিনা|নাকি|are)/.test(q))
      || /(মানুষ কিনা|মানুষ নাকি|human or|are you human)/.test(q))
      && !/(সঙ্গে কথা|সাথে কথা|talk to|কথা বলব|কথা বলতে)/.test(q)) return bn
    ? "না, <b>আমি মানুষ নই — আমি Nejjo Fashion-এর AI সহকারী</b>। তবে দোকানের আসল পণ্য, দাম, stock, size, delivery আর payment-এর তথ্য থেকেই উত্তর দিই, বানিয়ে দাম বলি না। মানুষের সঙ্গে কথা বলতে কল/WhatsApp করুন: <b>01XXX-XXXXXX (Demo)</b>, সকাল ৯টা – রাত ১০টা।"
    : "No, <b>I am not human — I am the Nejjo Fashion AI assistant</b>. But I answer from the shop's real product, price, stock, size, delivery and payment data. To talk to a human, call/WhatsApp <b>01XXX-XXXXXX (Demo)</b>, 9 AM – 10 PM.";
  // রিটার্ন পলিসি (নিয়মটা পুরো — fallback নয়)
  if (/(রিটার্ন|return|ফেরত|exchange|বদলি)/.test(q)
      && /(পলিসি|policy|নীতি|নিয়ম)/.test(q)) return bn
    ? "আমাদের <b>return/exchange policy</b> সহজ: <b>১)</b> ছেঁড়া, ত্রুটিপূর্ণ বা ভুল পণ্য গেলে delivery-র সামনেই ফেরত দিতে পারবেন, টাকা দিতে হবে না; <b>২)</b> পরে ধরা পড়লে <b>৭ দিনের মধ্যে</b> কল/message করুন (01XXX-XXXXXX, Demo) — ভালো পণ্য দিয়ে exchange অথবা টাকা ফেরত (refund) দেওয়া হবে; <b>৩)</b> size না মিললেও ৭ দিনের মধ্যে বদলানো যাবে। শর্ত শুধু একটাই — পণ্য <b>অব্যবহৃত, ধোয়া নয়, প্যাকেটসহ</b> থাকতে হবে; ব্যবহার করা বা ধোয়া পণ্যে return হয় না।"
    : "Our <b>return/exchange policy</b> is simple: <b>1)</b> torn, defective or wrong items can be returned at delivery without paying; <b>2)</b> if found later, contact us within <b>7 days</b> (01XXX-XXXXXX, Demo) for exchange or refund; <b>3)</b> wrong size can also be exchanged within 7 days. Items must be <b>unused, unwashed and with packaging</b>.";
  // মেম্বারশিপ (টাকা দিয়ে membership/card নেই — account ফ্রি, loyalty point আছে)
  if (/(মেম্বারশিপ|membership|মেম্বার কার্ড|member card|মেম্বার হতে|member হতে|মেম্বার হব)/.test(q)) return (bn
    ? `সত্যি বলতে, <b>টাকা দিয়ে কেনা membership বা member card এই Demo-তে নেই</b> — বানিয়ে বলতে চাই না। তবে সদস্যের মতো সুবিধা এমনিতেই আছে: <b>account খোলা ফ্রি</b> (order করতে account লাগবেই না), আর <b>loyalty point</b> জমে — প্রতি 100 টাকার কেনাকাটায় 1 point, checkout-এ 1 point = ১ টাকা ছাড় (এক order-এ সর্বোচ্চ 200)। এখন আপনার <b>${S.points} point</b> আছে (Demo)। ছাড়ের জন্য সবার জন্যই <b>WELCOME10</b>-এ ১০% আর <b>EID15</b>-এ ১৫% coupon আছে।`
    : `Honestly, <b>there is no paid membership or member card in this demo</b>. But member-like benefits are free: <b>accounts are free</b> (and not required to order), and <b>loyalty points</b> earn 1 point per ৳100 spent, worth ৳1 off each at checkout (max 200 per order). You currently have <b>${S.points} points</b> (Demo). Everyone also gets <b>WELCOME10</b> 10% / <b>EID15</b> 15% coupons.`)
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);go('account')">${bn ? "Account / point দেখুন" : "See account / points"} →</button>`;
  // মেয়েদের/ছেলেদের নতুন পণ্য (অন্য লিঙ্গের পণ্য মেশানো নয়)
  const genderNew23 = /(মেয়েদের|মহিলাদের|women|ladies)/.test(q) ? "women"
    : /(ছেলেদের|পুরুষদের|\bmen\b|gents)/.test(q) ? "men" : null;
  if (genderNew23 && /(নতুন|new)/.test(q)
      && !/(ঈদ|eid|উপহার|gift|বাজেট|budget|টাকায়|টাকার মধ্যে)/.test(q)){
    let pool23 = S.products.filter(p => p.isNew && p.gender === genderNew23 && p.stock > 0);
    if (catHit) pool23 = pool23.filter(p => productInCat(p, catHit.id));
    const list23n = [...pool23].sort((a,b) => b.sold - a.sold).slice(0, 4);
    if (!pool23.length) return bn
      ? `সত্যি বলতে, ${genderNew23 === "women" ? "মেয়েদের" : "ছেলেদের"} ${catHit ? esc(catHit.bn) + "-এ " : ""}নতুন পণ্য এখন নেই। অন্য category-র নতুন পণ্য দেখতে চাইলে বলুন, দামসহ সাজিয়ে দিচ্ছি।`
      : `Honestly, no new ${genderNew23 === "women" ? "women's" : "men's"} items in that category right now.`;
    return (bn
      ? `হ্যাঁ, ${genderNew23 === "women" ? "মেয়েদের" : "ছেলেদের"} জন্য <b>নতুন ${pool23.length}টা পণ্য</b> এসেছে (কার্ডে NEW লেখা)${catHit ? ", " + esc(catHit.bn) + "-এর মধ্যে" : ""}। জনপ্রিয় কয়েকটা:<br>`
      : `Yes, <b>${pool23.length} new ${genderNew23 === "women" ? "women's" : "men's"} products</b> have arrived (NEW badge). Popular picks:<br>`)
      + list23(list23n)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openCollection('${genderNew23}')">${bn ? (genderNew23 === "women" ? "মেয়েদের সব পোশাক দেখুন" : "ছেলেদের সব পোশাক দেখুন") : "See the full collection"} →</button>`;
  }
  // ঈদে অফার (collection-এর তালিকা নয় — ছাড়ের হিসাব)
  if (/(ঈদ|eid)/.test(q) && /(অফার|offer|ছার|ছাড়|discount|coupon|কুপন)/.test(q)
      && !/(কবে|কখন|শেষ|মেয়াদ)/.test(q)) return (bn
    ? `হ্যাঁ, <b>ঈদে অফার আছে</b>: <b>EID15</b> coupon-এ <b>১৫% ছাড়</b>, <b>WELCOME10</b>-এ ১০% ছাড়, আর <b>২টা+ পণ্য একসঙ্গে নিলে delivery সম্পূর্ণ ফ্রি</b> (সারা দেশে)। Cart/checkout-এর coupon ঘরে code লিখলেই ছাড় বাদ যাবে — এক order-এ একটাই coupon বসবে, তাই EID15-ই সবচেয়ে লাভের। সত্যি বলতে, অফারের শেষ তারিখ Demo-তে লেখা নেই।${catHit ? ` ${esc(catHit.bn)}-এর দাম এখন ${money(Math.min(...S.products.filter(p => productInCat(p, catHit.id)).map(p => p.price)))} থেকে শুরু, EID15-এ আরো ১৫% কমবে।` : " ঈদের পোশাক দেখতে চাইলে বলুন, দামসহ সাজিয়ে দিচ্ছি।"}`
    : `Yes, <b>Eid offers are on</b>: <b>EID15</b> for <b>15% off</b>, <b>WELCOME10</b> for 10% off, and <b>free delivery on 2+ items</b> nationwide. Enter the code in the cart/checkout coupon box — one coupon per order, so EID15 saves the most. Honestly, no offer end date is listed in this demo.`)
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`;
  // দাম পরে কমবে কিনা (ভবিষ্যতের নিশ্চয়তা নয় — এখনই coupon-এ কম)
  if (/(দাম|price)/.test(q) && /(কমবে|কমে যাবে|কমে যাব|kombe|drop|decrease|go down|come down)/.test(q)
      && !/(সবচেয়ে কম|কম দামি|কম দামের|cheapest|পাইকারি|wholesale)/.test(q)){
    const p23 = match.list.length === 1 ? match.list[0] : null;
    const pool23 = catHit ? S.products.filter(p => productInCat(p, catHit.id) && p.stock > 0) : [];
    const cheap23 = pool23.length ? [...pool23].sort((a,b) => a.price - b.price)[0] : null;
    return (bn
      ? `সত্যি বলতে, <b>পরে দাম কমবে কিনা সেই নিশ্চয়তা দিতে পারি না</b> — দাম ছাড় দিয়েই দেওয়া আছে, সেলের তারিখও Demo-তে লেখা নেই। তবে অপেক্ষা না করে <b>এখনই কমে কেনা যাবে</b>: WELCOME10 coupon-এ ১০% আর EID15-এ ১৫% ছাড়${p23 ? ` — <b>${esc(p23.bn)}</b> ${money(p23.price)}-এর বদলে <b>${money(off23(p23))}</b> (WELCOME10) পড়বে` : cheap23 ? ` — ${esc(catHit.bn)} এখন ${money(Math.min(...pool23.map(p => p.price)))}–${money(Math.max(...pool23.map(p => p.price)))}, সবচেয়ে কমটা <b>${esc(cheap23.bn)}</b> ${money(cheap23.price)}, coupon-এ <b>${money(off23(cheap23))}</b>` : ""}, আর ২টা+ পণ্যে delivery ফ্রি।`
      : `Honestly, <b>we cannot promise prices will drop later</b> — prices are already discounted and no sale date is listed. But you can pay less <b>right now</b>: WELCOME10 for 10% off and EID15 for 15% off${p23 ? ` — <b>${esc(p23.en)}</b> becomes <b>${money(off23(p23))}</b> instead of ${money(p23.price)}` : ""}, plus free delivery on 2+ items.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`
      + (p23 ? ` <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p23.id})">${t("details")} →</button>` : "");
  }
  // দাম বেশি মনে হচ্ছে (সাধারণ তালিকা নয় — coupon + কম দামের বিকল্প)
  if (((/(দাম|price)/.test(q) && /(বেশি|beshi)/.test(q)
        && /(মনে|লাগছে|লাগে|lagche|হচ্ছে|হয়েছে|অনেক|খুব)/.test(q))
      || /(too expensive|very expensive|price is high|prices are high|overpriced)/.test(q)
      || (match.list.length === 1 && /(দাম বেশি|দামটা বেশি)$/.test(q)))
      && !/(সবচেয়ে|কোনটা|কোন পণ্য|পাইকারি|wholesale)/.test(q)){
    const p23 = match.list.length === 1 ? match.list[0] : null;
    const altPool23 = (p23 ? S.products.filter(p => productInCat(p, p23.cat) && p.id !== p23.id && p.price < p23.price)
      : catHit ? S.products.filter(p => productInCat(p, catHit.id))
      : S.products).filter(p => p.stock > 0);
    const alts23 = [...altPool23].sort((a,b) => a.price - b.price).slice(0, 3);
    return (bn
      ? `বুঝতে পারছি — তবে দামগুলো <b>আগের দাম থেকে ছাড় দিয়েই</b> রাখা, তার উপর <b>WELCOME10</b>-এ আরো ১০% আর <b>EID15</b>-এ ১৫% ছাড় আছে${p23 ? `। <b>${esc(p23.bn)}</b> ${money(p23.price)}-এর বদলে coupon-এ <b>${money(off23(p23))}</b> পড়বে` : ""}, ২টা+ পণ্যে delivery-ও ফ্রি।${alts23.length ? " কম দামে মানানসই কয়েকটা:<br>" : ""}`
      : `I understand — prices are <b>already discounted</b> from the old price, plus <b>WELCOME10</b> 10% / <b>EID15</b> 15% off${p23 ? `. <b>${esc(p23.en)}</b> becomes <b>${money(off23(p23))}</b> instead of ${money(p23.price)} with a coupon` : ""}, and delivery is free on 2+ items.${alts23.length ? " Lower-priced picks:<br>" : ""}`)
      + (alts23.length ? list23(alts23) : "")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`;
  }
  // ফাইনাল দাম (সাধারণ তালিকা নয় — নির্দিষ্ট পণ্য/category ধরে হিসাব)
  if (/(ফাইনাল দাম|final দাম|final price|ফাইনাল price)/.test(q)){
    const p23 = match.list.length === 1 ? match.list[0] : null;
    if (p23) return (bn
      ? `<b>${esc(p23.bn)}</b>-এর ফাইনাল দাম <b>${money(p23.price)}</b>${p23.old ? ` (আগের দাম ${money(p23.old)} থেকে ছাড় দিয়ে)` : ""} — দরদামে আর কমে না। তবে <b>WELCOME10</b> coupon-এ ১০% কমে <b>${money(off23(p23))}</b> পড়বে, EID15-এ ১৫% ছাড়, আর ২টা+ পণ্যে delivery ফ্রি।`
      : `The final price of <b>${esc(p23.en)}</b> is <b>${money(p23.price)}</b> — fixed, no bargaining. With <b>WELCOME10</b> it becomes <b>${money(off23(p23))}</b>, EID15 gives 15% off, and delivery is free on 2+ items.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button> <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p23.id})">${t("details")} →</button>`;
    const pool23 = catHit ? S.products.filter(p => productInCat(p, catHit.id) && p.stock > 0) : S.products;
    const prices23 = pool23.map(p => p.price);
    const cheap23 = [...pool23].sort((a,b) => a.price - b.price)[0];
    return (bn
      ? `${catHit ? esc(catHit.bn) + "-এর " : "সব পণ্যের "}ফাইনাল দাম <b>${money(Math.min(...prices23))} – ${money(Math.max(...prices23))}</b> — ছাড় দিয়েই দেওয়া, দরদামে কমে না। সবচেয়ে কমটা <b>${esc(cheap23.bn)}</b> ${money(cheap23.price)}, WELCOME10 coupon-এ <b>${money(off23(cheap23))}</b> পড়বে। নির্দিষ্ট পণ্যের নাম বললে তার ফাইনাল দামটা couponসহ হিসাব করে দিচ্ছি।`
      : `Final prices${catHit ? " for " + esc(catHit.en) : ""} are <b>${money(Math.min(...prices23))} – ${money(Math.max(...prices23))}</b>, already discounted and fixed. The cheapest is <b>${esc(cheap23.en)}</b> at ${money(cheap23.price)}, or <b>${money(off23(cheap23))}</b> with WELCOME10. Name a product for its exact final price.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`;
  }
  // ওয়েবসাইট/online থেকে order নিরাপদ কিনা (সাধারণ order নিয়ম নয় — নিরাপত্তার উত্তর)
  if (/(নিরাপদ|নিরাপত্তা|safe|secure|security|ঝুঁকি)/.test(q)
      && /(অর্ডার|order|ওয়েবসাইট|website|online|অনলাইন|কেনা|কিনতে|payment|পেমেন্ট|কার্ড|card)/.test(q)) return bn
    ? "হ্যাঁ, <b>ওয়েবসাইট থেকে order করা নিরাপদ</b> — সবচেয়ে নিরাপদ উপায় <b>ক্যাশ অন ডেলিভারি</b>: আগে টাকা পাঠাতে হয় না, পণ্য হাতে পেয়ে দেখে মিললেই ডেলিভারি ম্যানকে টাকা দেবেন, না মিললে তখনই ফেরত। বিকাশ/নগদ/কার্ডে দিতে চাইলেও এই Demo website-এ <b>আসল card নম্বর, PIN বা OTP চাওয়া হয় না</b>, Demo payment-এ আসল টাকাও কাটে না। মনে রাখবেন: কেউ ফোন/message-এ PIN/OTP বা বুকিং মানি চাইলে কখনো দেবেন না — আমরা কখনো চাই না। Order confirm-এর ফোনও টিম থেকেই যাবে (সকাল ৯টা – রাত ১০টা)।"
    : "Yes, <b>ordering on this website is safe</b> — the safest way is <b>Cash on Delivery</b>: no advance payment, check the product at delivery and pay only if it matches. Even for bKash/Nagad/card, this demo website <b>never asks for a real card number, PIN or OTP</b> and charges nothing. Never share a PIN/OTP or booking money if anyone asks — we never do.";

  // কী কী পণ্য / কয়টা category আছে (catalog-এর হিসাব — fallback নয়)
  if ((/(কী কী|কি কি|কয়টা|কতগুলো|কতটা|what|how many)/.test(q)
        && /(পণ্য|পোশাক|category|ক্যাটাগরি|collection|কালেকশন|products|items)/.test(q)
        && !catHit && match.list.length !== 1
        && !/(দাম|price|stock|স্টক|উপহার|gift|বাজেট|budget|নতুন|new)/.test(q))){
    const catList22 = CATEGORIES.map(c => {
      const n = S.products.filter(p => productInCat(p, c.id)).length;
      return bn ? `${esc(c.bn)} ${n}টা` : `${esc(c.en)} ${n}`;
    }).join(", ");
    return (bn
      ? `আমাদের সংগ্রহে এখন মোট <b>${S.products.length}টা পণ্য</b> আছে, <b>${CATEGORIES.length}টা category</b>-তে: ${catList22}। মহিলা আর পুরুষ — দুজনের পোশাকই আছে, শীত আর গরমের পোশাকও। কোন category-র পণ্য দেখতে চান বলুন, দামসহ সাজিয়ে দিচ্ছি।`
      : `We currently have <b>${S.products.length} products</b> in <b>${CATEGORIES.length} categories</b>: ${catList22}. Clothing for both women and men, including winter and summer wear. Tell me a category and I will list it with prices.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('all')">${bn ? "সব পণ্য দেখুন" : "See all products"} →</button>`;
  }

  // --- Round 5 একবিংশ fix: verify19-এর 2 variant + দিক-ভুল + আংশিক ---
  const list21 = arr => arr.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  const amt21 = (() => {
    const d = q.match(/(\d{3,6})/); if (d) return Number(d[1]);
    if (/(দেড়|দের) হাজার/.test(q)) return 1500;
    if (/(আড়াই|আরাই) হাজার/.test(q)) return 2500;
    const ones21 = { "এক":1, "দুই":2, "তিন":3, "চার":4, "পাঁচ":5, "ছয়":6, "সাত":7, "আট":8, "নয়":9, "দশ":10 };
    const m = q.match(/(এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ)\s*হাজার/);
    if (m) return ones21[m[1]] * 1000;
    if (/পাঁচশ|পাচশ/.test(q)) return 500;
    return 0;
  })();
  // পকেট কয়টা আছে (stock হিসাব নয় — বৈশিষ্ট্যের উত্তর)
  if (/(পকেট|pocket|pockets)/.test(q) && /(কয়টা|কয়টি|কতটা|কতগুলো|how many)/.test(q)
      && /(প্যান্ট|pant|জ্যাকেট|jacket|হুডি|hoodie)/.test(q)){
    const isJacket21 = /(জ্যাকেট|jacket)/.test(q), isHoodie21 = /(হুডি|hoodie)/.test(q);
    if (isHoodie21 && !isJacket21){
      const sage21 = S.products.find(p => p.id === 27), char21 = S.products.find(p => p.id === 28);
      return bn
        ? `<b>${esc(sage21.bn)}</b> (${money(sage21.price)})-তে সামনে <b>ক্যাঙ্গারু পকেট</b> আছে — দুই পাশ দিয়ে হাত ঢোকানো যায়, মোবাইলও রাখা যায়। <b>${esc(char21.bn)}</b> (${money(char21.price)})-এর বিবরণে পকেটের কথা আলাদা করে লেখা নেই, সত্যি বলতে পকেট কয়টা নিশ্চিত বলা যাচ্ছে না। ছবিতে zoom করে দেখা যাবে, delivery-তে হাতে দেখে না মিললে ফেরত দেওয়া যাবে।`
        : `The <b>${esc(sage21.en)}</b> (${money(sage21.price)}) has a front <b>kangaroo pocket</b>. Pocket details are not listed for the charcoal hoodie (${money(char21.price)}).`;
    }
    const list21p = isJacket21 ? [S.products.find(p => p.id === 36)] : S.products.filter(p => productInCat(p, "pant"));
    return (bn
      ? `সত্যি বলতে, <b>${isJacket21 ? "জ্যাকেটের" : "প্যান্টের"} পকেট কয়টা Demo বিবরণে লেখা নেই</b> — বানিয়ে বলতে চাই না। ${isJacket21 ? "জ্যাকেটে জিপার আছে, প্যাডেড কাপড়ের।" : "প্যান্টের কোমর size 30/32/34/36, স্ট্রেচ কটন।"}<br>`
      : `Honestly, <b>how many pockets ${isJacket21 ? "the jacket" : "the pants"} have is not listed in the demo description</b>.<br>`)
      + list21(list21p)
      + (bn ? "<br>ছবিতে zoom করে দেখা যাবে, delivery-তে হাতে দেখে না মিললে ফেরত দেওয়া যাবে।" : "");
  }
  // সোয়েটার কী দিয়ে তৈরি / গরম হবে কিনা (শীতের সাধারণ তালিকা নয়)
  if (/(সোয়েটার|sweater)/.test(q)
      && /(তৈরি|উপাদান|material|made|কী দিয়ে|কি দিয়ে|গরম|warm|শীত আটকাবে|ঠান্ডা লাগবে)/.test(q)
      && !/(দাম|price|how much|stock|স্টক|ধুলে|ধোয়ার)/.test(q)){
    const sw21 = S.products.find(p => p.id === 35);
    return bn
      ? `<b>${esc(sw21.bn)}</b> তৈরি <b>${esc(productSpec(sw21).fabric)}</b> দিয়ে — শীতের জন্য গরম আর নরম, গোল গলা, Regular fit। সত্যি বলতে, কত ডিগ্রি ঠান্ডায় চলবে সেই তাপমাত্রার rating Demo বিবরণে লেখা নেই; সাধারণ শীতে একটা সোয়েটারেই চলে, বেশি ঠান্ডায় ভেতরে গেঞ্জি/শার্ট পরলে আরো গরম লাগবে। দাম <b>${money(sw21.price)}</b>, রং ${esc(sw21.colors.join(", "))}, size ${esc(sw21.sizes.join(", "))}, stock ${sw21.stock} পিস। আরো গরম চাইলে প্যাডেড শীতের জ্যাকেটও আছে ${money((findP(36) || {}).price || 0)}-এ।`
      : `The <b>${esc(sw21.en)}</b> is made of <b>soft knit wool-mix (Demo)</b> — warm and soft for winter, round neck, regular fit. Honestly, no temperature rating is listed in the demo description. Price <b>${money(sw21.price)}</b>, sizes ${esc(sw21.sizes.join(", "))}, ${sw21.stock} pcs in stock.`;
  }
  // আত্মীয়দের দুই পণ্য একসঙ্গে মোট (বাবার পাঞ্জাবি + মায়ের শাড়ি — উপহার সাজেশন নয়, যোগফল)
  const cats21 = ["saree","three","panjabi","tshirt","hoodie","pant","kurti","gown","bridal","silk","pajama"]
    .map(id => CATEGORIES.find(c => c.id === id))
    .filter(c => c && AI_CAT_WORDS[c.id].some(w => q.includes(aiNorm(w))))
    .sort((a,b) => Math.min(...AI_CAT_WORDS[a.id].map(w => { const i = q.indexOf(aiNorm(w)); return i < 0 ? 999 : i; }))
                 - Math.min(...AI_CAT_WORDS[b.id].map(w => { const i = q.indexOf(aiNorm(w)); return i < 0 ? 999 : i; })));
  if (cats21.length >= 2
      && /(মায়ের|বাবার|বোনের|ভাইয়ের|স্ত্রী|বউয়ের|স্বামী|আম্মু|আব্বু|মা|বাবা|mother|father|sister|brother|wife|husband)/.test(q)
      && /(মোট|সব মিলিয়ে|একসঙ্গে|একসাথে|together|total)/.test(q)
      && /(কত|total|how much|পড়বে)/.test(q)
      && !/(কয়টা|কতটা|stock|স্টক)/.test(q)){
    const picks21 = cats21.slice(0, 2).map(c =>
      [...S.products.filter(p => productInCat(p, c.id) && p.stock > 0)].sort((a,b) => a.price - b.price)[0]);
    if (picks21[0] && picks21[1]){
      const sum21 = picks21[0].price + picks21[1].price;
      return (bn
        ? `${esc(cats21[0].bn)} আর ${esc(cats21[1].bn)} একসঙ্গে নিলে সবচেয়ে কম দামে পড়বে:<br>`
        : `Cheapest ${esc(cats21[0].en)} + ${esc(cats21[1].en)} together:<br>`)
        + list21(picks21)
        + (bn ? `<br><b>দুটো মিলিয়ে মোট ${money(sum21)}</b>, আর ২টা পণ্য বলে <b>delivery সম্পূর্ণ ফ্রি</b>। অন্য মডেল/রং নিলে দাম বদলাবে — কোন দুটো পছন্দ বললে ঠিক যোগফলটা হিসাব করে দিচ্ছি। ঈদের উপহার হলে checkout-এ gift wrap ফ্রি, প্যাকেটে দাম লেখা থাকবে না। WELCOME10 coupon-এ আরো ১০% ছাড়ও পাবেন।`
              : `<br><b>Total ${money(sum21)}</b> with <b>free delivery</b> (2 items). Other models change the total — tell me which ones and I will add them up exactly.`);
    }
  }
  // বিয়ের পোশাক বাজেটে (সাধারণ বাজেট তালিকা নয় — ব্রাইডাল/গাউন/শাড়ি আগে)
  if (/(বিয়ে|বিয়ের|ব্রাইডাল|bridal|wedding)/.test(q) && amt21
      && /(মধ্যে|ভিতরে|under|within|বাজেট|budget|টাকায়|টাকার)/.test(q)
      && !/(ভারা|ভাড়া|rent)/.test(q)){
    const weddingCats21 = catHit && ["panjabi","kurti","three","tshirt","hoodie","pant"].includes(catHit.id)
      ? [catHit.id] : ["bridal","gown","saree"];
    let pool21 = S.products.filter(p => weddingCats21.includes(p.cat) && p.stock > 0 && p.price <= amt21);
    const perCat21 = {}, listW21 = [];
    for (const p of [...pool21].sort((a,b) => b.sold - a.sold)){
      if ((perCat21[p.cat] || 0) >= 2) continue;
      perCat21[p.cat] = (perCat21[p.cat] || 0) + 1; listW21.push(p);
      if (listW21.length >= 4) break;
    }
    const bridalMin21 = Math.min(...S.products.filter(p => productInCat(p, "bridal")).map(p => p.price));
    if (!listW21.length) return bn
      ? `সত্যি বলতে, <b>${money(amt21)}-এর মধ্যে বিয়ের পোশাক এখন নেই</b> — ব্রাইডাল collection শুরুই ${money(bridalMin21)} থেকে। বাজেট একটু বাড়ালে সাজিয়ে দিচ্ছি, WELCOME10 coupon-এ ১০% ছাড়ও আছে।`
      : `Honestly, <b>no wedding outfits within ${money(amt21)}</b> right now — the bridal collection starts at ${money(bridalMin21)}.`;
    return (bn
      ? `হ্যাঁ, <b>${money(amt21)}-এর মধ্যে বিয়ের পোশাক হবে</b> — গাউন আর শাড়ির মধ্যে মানানসই কয়েকটা:<br>`
      : `Yes, <b>wedding outfits within ${money(amt21)}</b> are available:<br>`)
      + list21(listW21)
      + (bn ? `<br>সত্যি বলতে, ভারী ব্রাইডাল লেহেঙ্গা/ব্রাইডাল গাউন ${money(bridalMin21)} থেকে শুরু, এই বাজেটের উপরে। কনের জন্য নাকি বরের জন্য বললে আরো ঠিকমতো বেছে দিচ্ছি। ২টা+ পণ্যে delivery ফ্রি।`
            : `<br>Honestly, heavy bridal lehengas/gowns start at ${money(bridalMin21)}, above this budget. Tell me if it is for the bride or groom for a closer pick.`);
  }
  // Delivery man-কে ক্যাশ না দিয়ে বিকাশে (ব্যক্তিগত নম্বরে নয় — checkout-এ payment)
  if (/(delivery ?man|ডেলিভারি ?ম্যান)/.test(q)
      && /(বিকাশ|নগদ|bkash|nagad|কার্ড|card)/.test(q)
      && /(টাকা|payment|দিলে|দেওয়া|দেব|পাঠা|instead)/.test(q)) return bn
    ? "বিকাশ/নগদ/কার্ডে টাকা দিতে চাইলে <b>order করার সময় checkout-এই payment বেছে নিন</b> — তাহলে delivery man-কে ক্যাশ দিতে হবে না, শুধু পণ্যটা বুঝে নেবেন। সাবধান: <b>delivery man-এর ব্যক্তিগত বিকাশ/নগদ নম্বরে টাকা পাঠাবেন না</b>, আর কেউ ফোনে PIN/OTP চাইলে কখনোই দেবেন না — আমরা PIN/OTP চাই না। ক্যাশ অন ডেলিভারি নিলে পণ্য হাতে পেয়ে দেখে তবেই ক্যাশ দেবেন। Demo-তে আসল টাকা নেওয়া হয় না।"
    : "To pay by bKash/Nagad/card, <b>choose that payment at checkout while ordering</b> — then no cash is needed at delivery. <b>Never send money to the delivery man's personal number</b>, and never share a PIN/OTP with anyone. This demo takes no real money.";
  // জেলায়/ঢাকায় কালকে পাওয়া (নিশ্চয়তা বানানো নয়)
  const district21 = ["চট্টগ্রাম","খুলনা","রাজশাহী","সিলেট","বরিশাল","রংপুর","ময়মনসিংহ","কুমিল্লা","নারায়ণগঞ্জ","গাজীপুর","কক্সবাজার","নোয়াখালী","টাঙ্গাইল","যশোর","দিনাজপুর","বগুড়া","ফেনী","কুষ্টিয়া"]
    .find(d => q.includes(aiNorm(d)))
    || (/chattogram|chittagong/.test(q) ? "চট্টগ্রাম" : /sylhet/.test(q) ? "সিলেট" : /khulna/.test(q) ? "খুলনা" : "");
  if (/(কালকে|আগামীকাল|tomorrow)/.test(q) && /(পাব|পৌঁছ|delivery|deliver|get|আসবে)/.test(q)
      && (district21 || /ঢাকার বাইরে|outside dhaka/.test(q))) return bn
    ? `সত্যি বলতে, <b>${district21 || "ঢাকার বাইরে"} কালকেই পাওয়ার নিশ্চয়তা দেওয়া যায় না</b> — ঢাকার বাইরে order confirm হওয়ার পর সাধারণত <b>২–৪ দিন</b> লাগে। আজই order করে ফোনে confirm-এর সময় জরুরি কথাটা জানালে টিম যত তাড়াতাড়ি সম্ভব পাঠানোর চেষ্টা করবে, তবে কালকের প্রতিশ্রুতি বানিয়ে দিতে চাই না। Delivery charge ${money(S.settings.deliveryOut)} (২টা+ পণ্যে ফ্রি), ক্যাশ অন ডেলিভারি আছে।`
    : `Honestly, <b>delivery to ${district21 || "outside Dhaka"} by tomorrow cannot be guaranteed</b> — outside Dhaka usually takes <b>2–4 days</b> after confirmation. Order today and mention the urgency on the confirmation call; we will try our best.`;
  if (/(কালকে|আগামীকাল|tomorrow)/.test(q) && /(পাব|পৌঁছ|delivery|deliver|get|আসবে)/.test(q)
      && /ঢাকা|dhaka/.test(q) && !/বাইরে|outside/.test(q)) return bn
    ? "ঢাকার ভিতরে order confirm হওয়ার পর <b>১–২ দিনে</b> পাবেন — আজ confirm হলে <b>কালকে পাওয়া সম্ভব, তবে নিশ্চিত বলা যায় না</b>। তাড়া থাকলে আজই order করুন আর confirm কলে জরুরি কথাটা জানিয়ে দেবেন। Delivery charge " + money(S.settings.deliveryIn) + " (২টা+ পণ্যে ফ্রি)।"
    : "Inside Dhaka delivery takes <b>1–2 days</b> after confirmation — <b>tomorrow is possible if confirmed today, but not guaranteed</b>.";
  // Instagram-এ order (Demo-তে Instagram order/link নেই — সৎ উত্তর)
  if (/(instagram|ইনস্টাগ্রাম)/.test(q)
      && /(order|অর্ডার|কিনতে|কেনা|buy|message|মেসেজ|dm)/.test(q)) return bn
    ? "সত্যি বলতে, <b>Instagram থেকে সরাসরি order নেওয়ার ব্যবস্থা এই Demo-তে এখনো নেই</b> — উপরের Instagram icon-টা Demo link, আসল page চালু হলে সেখানে বসবে। এখন order করতে <b>এই website থেকেই</b> পছন্দের পণ্যে \"অর্ডার করুন\" চাপুন (account লাগবে না, ক্যাশ অন ডেলিভারি আছে), অথবা কল/WhatsApp করুন: 01XXX-XXXXXX (Demo), সকাল ৯টা – রাত ১০টা।"
    : "Honestly, <b>ordering directly on Instagram is not available in this demo yet</b> — the Instagram icon is a demo link. Please order <b>on this website</b> (no account needed, Cash on Delivery available), or call/WhatsApp 01XXX-XXXXXX (Demo), 9 AM – 10 PM.";
  // কাপড় ধুলে ছোট হয়ে যাওয়া (shrink-এর গ্যারান্টি বানানো নয়)
  if (/(ধুলে|ধোয়ার পর|ধুয়ে|wash|washing|washed)/.test(q)
      && /(ছোট|সংকুচিত|shrink|smaller)/.test(q)) return bn
    ? "সত্যি বলতে, <b>কাপড় ধুলে একদম ছোট হবে না — এমন গ্যারান্টি Demo বিবরণে লেখা নেই</b>। আমাদের বেশিরভাগ পোশাক কটন/কটন-মিক্স; কটন প্রথম ধোয়ায় সামান্য সংকুচিত হতে পারে, তাই <b>ঠান্ডা পানিতে হালকা detergent-এ আলাদা ধুয়ে ছায়ায় শুকান</b>, গরম পানি আর কড়া রোদ এড়িয়ে চলুন — এতে ছোট হওয়ার ঝুঁকি অনেক কমে। Size নিয়ে দ্বিধা থাকলে এক size বড় নিন; ব্যবহার না করা পণ্য ৭ দিনের মধ্যে exchange করা যাবে। নির্দিষ্ট পণ্যের নাম বললে তার কাপড়ের তথ্য বলে দিচ্ছি।"
    : "Honestly, <b>no shrink-proof guarantee is listed in the demo description</b>. Most items are cotton/cotton-mix; cotton can shrink slightly on the first wash, so <b>wash separately in cold water with mild detergent and dry in shade</b>. If unsure about size, go one size up — unused items can be exchanged within 7 days.";
  // পাঞ্জাবির সঙ্গে পাইজামা আসে কিনা (আলাদা কিনতে হয়)
  if (/(পাঞ্জাবি|panjabi)/.test(q) && /(পাইজামা|pajama)/.test(q)
      && /(সঙ্গে|সাথে|come with|included|সেট|আসে|থাকে)/.test(q)
      && !/(মোট|total|কত পড়বে|কত পরবে)/.test(q)){
    const pj21 = [...S.products.filter(p => productInCat(p, "pajama") && p.stock > 0)].sort((a,b) => a.price - b.price);
    const pan21 = [...S.products.filter(p => productInCat(p, "panjabi") && p.stock > 0)].sort((a,b) => a.price - b.price)[0];
    return (bn
      ? `সত্যি বলতে, <b>পাঞ্জাবির সঙ্গে পাইজামা সেট হিসেবে আসে না — পাইজামা আলাদা করে কিনতে হবে</b>। পাইজামা আছে ${money(pj21[0].price)} থেকে:<br>`
      : `Honestly, <b>the panjabi does not come with a pajama — it is sold separately</b>, from ${money(pj21[0].price)}:<br>`)
      + list21(pj21)
      + (bn ? `<br>সবচেয়ে কম দামে পাঞ্জাবি (${money(pan21.price)}) + পাইজামা (${money(pj21[0].price)}) একসঙ্গে নিলে <b>মোট ${money(pan21.price + pj21[0].price)}</b>, ২টা পণ্য বলে delivery সম্পূর্ণ ফ্রি।`
            : `<br>Cheapest panjabi (${money(pan21.price)}) + pajama (${money(pj21[0].price)}) together: <b>${money(pan21.price + pj21[0].price)}</b> with free delivery.`);
  }
  // অন্যের ঠিকানায় পাঠানো (প্রাপকের তথ্য দিয়ে order)
  if (/(অন্যের|অন্য কারো|অন্য কারও|বন্ধুর|আত্মীয়ের|অন্য ঠিকানায়|someone else|another address|different address)/.test(q)
      && /(ঠিকানা|address|পাঠানো|পাঠাতে|delivery|deliver|send)/.test(q)
      && !/(বদল|change)/.test(q)) return bn
    ? "হ্যাঁ, <b>অন্যের ঠিকানায় পাঠানো যাবে</b> — checkout-এ নিজের নামের বদলে <b>যিনি পণ্য পাবেন তাঁর নাম, মোবাইল নম্বর আর পুরো ঠিকানা</b> লিখে দিন, delivery man ওই নম্বরেই ফোন করে পৌঁছে দেবেন। উপহার হলে gift wrap বেছে note-এ শুভেচ্ছা বার্তা লিখতে পারবেন, প্যাকেটে দাম লেখা থাকবে না; তবে ক্যাশ অন ডেলিভারিতে প্রাপক টাকা দিলে মোটটা জানবেন, তাই উপহারে আগে বিকাশ/নগদ/কার্ডে payment করাই ভালো।"
    : "Yes, <b>we can deliver to someone else's address</b> — at checkout, enter <b>the recipient's name, mobile number and full address</b> instead of yours. Gift wrap with a greeting note is free, with no price on the packet.";
  // Point দিয়ে কত টাকা ছাড় (1 point = ১ টাকা, সর্বোচ্চ 200/order)
  if (/(পয়েন্ট|point|points)/.test(q)
      && /(কত টাকা|কত ছাড়|ছাড় পাবো|ছাড় পাব|how much|discount)/.test(q)
      && !/(পুরো|full|মেয়াদ|expire)/.test(q)) return bn
    ? "Loyalty point-এ <b>1 point = ১ টাকা ছাড়</b>, এক order-এ <b>সর্বোচ্চ 200 point (৳200)</b> পর্যন্ত ব্যবহার করা যায়। এখন আপনার <b>" + S.points + " point</b> আছে (Demo), তাই পরের order-এ checkout-এ point চালু করলে <b>" + money(Math.min(S.points, 200)) + " ছাড়</b> পাবেন। প্রতি 100 টাকার কেনাকাটায় 1 point করে জমে।"
    : "Loyalty points give <b>1 point = ৳1 off</b>, up to <b>200 points (৳200) per order</b>. You have <b>" + S.points + " points</b> (Demo), so <b>" + money(Math.min(S.points, 200)) + " off</b> on your next order at checkout.";
  // Review লিখলে পুরস্কার/ছাড় (Demo-তে নেই — সৎ উত্তর)
  if (/(review|রিভিউ)/.test(q)
      && /(লিখলে|লিখে|দিলে|writing|write|দেওয়া|দিতে)/.test(q)
      && /(কিছু|পুরস্কার|ছাড়|point|পয়েন্ট|anything|reward|discount|পাবো|পাব|get)/.test(q)) return bn
    ? "সত্যি বলতে, <b>review লিখলে ছাড়/point/পুরস্কার পাওয়ার ব্যবস্থা এই Demo-তে এখনো নেই</b> — বানিয়ে বলতে চাই না। তবু আপনার সৎ review অন্য ক্রেতাদের সিদ্ধান্ত নিতে সাহায্য করে, product page-এ নাম, star আর লেখা দিয়ে review দেওয়া যাবে। ছাড় চাইলে <b>WELCOME10</b> coupon-এ ১০% ছাড় সবার জন্যই আছে, আর ২টা+ পণ্যে delivery ফ্রি।"
    : "Honestly, <b>there is no reward, discount or points for writing a review in this demo yet</b>. Your honest review still helps other buyers. For a discount, WELCOME10 gives 10% off to everyone.";
  // আগের order আবার দেওয়া (reorder)
  if ((/(আগের|পূর্বের|previous|last)/.test(q) && /(order|অর্ডার)/.test(q)
        && /(আবার|একই|again|reorder|দিতে চাই|করতে চাই|নিতে চাই)/.test(q))
      || /\breorder\b/.test(q)) return (bn
    ? "হ্যাঁ, <b>আগের order-এর পণ্যগুলো আবার নেওয়া যাবে</b>। সবচেয়ে সহজ উপায়: <b>order নম্বর বা মোবাইল নম্বর দিয়ে Track page-এ</b> আগের order-টা খুলে দেখুন কোন কোন পণ্য ছিল, তারপর সেগুলো আবার cart-এ যোগ করে order করুন। অথবা কল/message-এ (01XXX-XXXXXX, Demo) আগের <b>order নম্বরটা বললেই</b> টিম একই পণ্য সাজিয়ে দেবে। সত্যি বলতে, দাম আর stock বর্তমান অনুযায়ীই হিসাব হবে — আগের দামে lock থাকে না।"
    : "Yes, <b>you can order the same items again</b>. Open your previous order on the Track page with your order ID or mobile number, add those items to the cart again, or call/message us (01XXX-XXXXXX, Demo) with the order ID. Honestly, current prices and stock will apply.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);go('track')">${t("track")} →</button>`;
  // Exchange-এ charge/সময় (delivery-র সামনে ফ্রি, পরে charge নির্দিষ্ট নেই সৎ উত্তর)
  if (/(exchange|বদল)/.test(q)
      && /(charge|চার্জ|খরচ|কয়দিন|কতদিন|কত দিন|সময় লাগবে|how many days|how long)/.test(q)
      && !/(ফেরত|refund|টাকা ফেরত)/.test(q)) return bn
    ? "Size/পণ্য বদলানোর নিয়মটা এমন: <b>delivery man-এর সামনে দেখে না মিললে তখনই ফেরত — কোনো charge লাগবে না</b>, টাকাও দিতে হবে না। বাসায় নেওয়ার পর বদলাতে চাইলে <b>৭ দিনের মধ্যে</b> (অব্যবহৃত, প্যাকেটসহ) কল করে জানাতে হবে (01XXX-XXXXXX, Demo); সত্যি বলতে, পরে exchange-এর courier charge কত সেই নির্দিষ্ট তথ্য Demo-তে লেখা নেই — কলেই টিম জানিয়ে দেবে, বানিয়ে বলতে চাই না। নতুন পণ্য পাঠালে confirm-এর পর ঢাকায় <b>১–২ দিনে</b>, ঢাকার বাইরে <b>২–৪ দিনে</b> পাবেন।"
    : "If the item does not fit <b>at delivery, return it on the spot — no charge</b>. After taking it home, call within <b>7 days</b> (unused, with packaging). Honestly, the exact courier charge for a later exchange is not listed in this demo — the team will confirm on the call. The replacement arrives in 1–2 days in Dhaka, 2–4 days outside.";
  // নির্দিষ্ট রঙের category পণ্য নেই (স্পষ্ট "নেই" + বিকল্প)
  const color21 = ["গাঢ় সবুজ","সেজ সবুজ","লাল","কালো","সাদা","সবুজ","নীল","মেরুন","গোলাপি","হলুদ","ক্রিম","নেভি","ধূসর","টিল","সোনালি","আকাশি","খয়েরি","কমলা","বেগুনি","শ্যাম্পেন","অলিভ","আইভরি","বেইজ","চারকোল"]
    .find(c => q.includes(c));
  if (color21 && catHit && match.list.length !== 1
      && /(আছে|পাব|চাই|দাম|কত|show|available|have|নেব|কিনব)/.test(q)){
    const poolC21 = S.products.filter(p => productInCat(p, catHit.id) && p.stock > 0
      && ((p.colors || []).some(c => aiNorm(c).includes(aiNorm(color21))) || aiNorm(p.bn).includes(aiNorm(color21))));
    if (!poolC21.length){
      const catColors21 = [...new Set(S.products.filter(p => productInCat(p, catHit.id)).flatMap(p => p.colors || []))];
      const alt21 = S.products.filter(p => !productInCat(p, catHit.id) && p.stock > 0
        && ((p.colors || []).some(c => aiNorm(c).includes(aiNorm(color21))) || aiNorm(p.bn).includes(aiNorm(color21))))
        .sort((a,b) => b.sold - a.sold).slice(0, 3);
      return (bn
        ? `সত্যি বলতে, <b>${esc(color21)} রঙের ${esc(catHit.bn)} এখন আমাদের সংগ্রহে নেই</b>। ${esc(catHit.bn)}-তে রং পাবেন: <b>${esc(catColors21.join(", "))}</b>।${alt21.length ? ` ${esc(color21)} রঙের অন্য পোশাক আছে:<br>` : ""}`
        : `Honestly, <b>we have no ${esc(colorName(color21))} ${esc(catHit.en)} right now</b>. ${esc(catHit.en)} colours: <b>${esc(catColors21.map(colorName).join(", "))}</b>.${alt21.length ? ` Other ${esc(colorName(color21))} items:<br>` : ""}`)
        + (alt21.length ? list21(alt21) : "")
        + (bn ? "<br>অন্য রং চললে বলুন, দামসহ সাজিয়ে দিচ্ছি।" : "<br>Tell me another colour and I will line up options with prices.");
    }
  }
  // Stock শেষ হয়ে যাবে কিনা (তাড়া/নিশ্চয়তা বানানো নয়)
  if ((/(stock|স্টক)/.test(q) && /(শেষ হয়ে যাবে|ফুরিয়ে|run out|শেষ হবে)/.test(q))
      || /শেষ হয়ে যাবে নাকি/.test(q)){
    if (match.list.length === 1){
      const pS21 = match.list[0];
      return bn
        ? `<b>${esc(pS21.bn)}</b>-এর stock এখন <b>${pS21.stock} পিস</b>${pS21.stock <= 10 ? " — stock কম, শেষ হয়ে যাওয়ার আগেই order করা ভালো" : ""}, দাম ${money(pS21.price)}। সত্যি বলতে, কবে শেষ হবে বা কার্টে রেখে দিলে আপনার জন্য আটকে থাকবে — এমন নিশ্চয়তা দেওয়া যায় না; order confirm হলেই পণ্যটা আপনার জন্য বরাদ্দ হবে। ক্যাশ অন ডেলিভারিতে আগে টাকাও দিতে হয় না।`
        : `<b>${esc(pS21.en)}</b> has <b>${pS21.stock} pcs</b> in stock${pS21.stock <= 10 ? " — stock is low, order soon" : ""}, price ${money(pS21.price)}. Honestly, we cannot guarantee how long it will last or hold it in the cart; it is reserved once your order is confirmed.`;
    }
    return bn
      ? "Stock সীমিত, তাই জনপ্রিয় পণ্য শেষ হয়ে যেতেই পারে — সত্যি বলতে, <b>কোন পণ্য কবে শেষ হবে বা কার্টে রেখে দিলে আটকে থাকবে, এমন নিশ্চয়তা দেওয়া যায় না</b>। পছন্দের পণ্যের নাম/code বলুন, এখন কয় পিস আছে ঠিকঠাক বলে দিচ্ছি। Stock শেষ হয়ে গেলে product page-এর \"Stock এলে জানান\" ঘরে নম্বর দিয়ে রাখলে আবার এলে জানানো হবে। ক্যাশ অন ডেলিভারিতে আগে টাকাও দিতে হয় না, তাই পছন্দ হলে order করে ফেলাই নিরাপদ।"
      : "Stock is limited and popular items can run out — honestly, <b>we cannot guarantee how long any item will last or hold it in the cart</b>. Tell me the product name/code and I will check the exact stock. If it sells out, use the \"notify when in stock\" box on the product page.";
  }
  // এইটার অন্য size আছে কিনা (নির্দিষ্ট পণ্য হলে তার size, না হলে ধরন অনুযায়ী)
  if (/(অন্য|আরো|আরও|other|more)/.test(q) && /(size|সাইজ|sizes)/.test(q)
      && /(এইটা|এটার|এই পণ্য|this|আছে|available)/.test(q)){
    if (match.list.length === 1){
      const pZ21 = match.list[0];
      return bn
        ? `<b>${esc(pZ21.bn)}</b>-এর size আছে: <b>${esc((pZ21.sizes || []).join(", "))}</b>। দাম ${money(pZ21.price)}, stock ${pZ21.stock} পিস। বুকের মাপ বললে কোন size মানাবে বলে দিচ্ছি; size না মিললে ব্যবহার না করা পণ্য ৭ দিনে বদলে নেওয়া যাবে।`
        : `<b>${esc(pZ21.en)}</b> sizes: <b>${esc((pZ21.sizes || []).join(", "))}</b>. Price ${money(pZ21.price)}, ${pZ21.stock} pcs in stock.`;
    }
    return (bn
      ? "কোন পণ্যটার কথা বলছেন নামটা বললেই তার size ঠিকঠাক বলে দিচ্ছি। সাধারণভাবে: <b>মেয়েদের পোশাক S/M/L/XL</b>, <b>ছেলেদের পাঞ্জাবি/গেঞ্জি/হুডি S/M/L/XL/XXL</b>, <b>প্যান্টের কোমর 28/30/32/34/36</b>, আর <b>শাড়ি একটাই মাপ — ১২ হাত</b> (বহর ৪৬ ইঞ্চি)। 3XL নেই। বুকের মাপ বললে কোন size মানাবে বলে দিচ্ছি।"
      : "Tell me the product name for its exact sizes. In general: <b>women S/M/L/XL</b>, <b>men's panjabi/tee/hoodie S/M/L/XL/XXL</b>, <b>pant waist 28/30/32/34/36</b>, and <b>sarees are one size — 12 haat</b>. No 3XL.")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);sizeGuide()">Size Guide →</button>`;
  }
  // --- নির্দিষ্ট উদ্দেশ্য আগে (সাধারণ দাম/address handler-এর আগে) ---
  // নির্দিষ্ট পণ্যের নাম ধরে stock/রং/size — নামে কটন/হলুদ/ঈদ/গরম থাকলেও
  // কাপড়/রং/ঈদ/গরমের সাধারণ handler যেন প্রশ্নটা কেড়ে না নেয়
  if (match.list.length === 1 && /(কয়টা আছে|কতটা আছে|কয় পিস|কত পিস আছে|stock|স্টক)/.test(q)
      && !/(শেষ|জানাবেন|জানাব|notify|restock|আবার আস)/.test(q)){
    const p19s = match.list[0];
    return bn
      ? `<b>${esc(p19s.bn)}</b> — এখন <b>${p19s.stock} পিস</b> stock-এ আছে, দাম ${money(p19s.price)}। <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p19s.id})">${t("details")} →</button>`
      : `<b>${esc(p19s.en)}</b> — <b>${p19s.stock} pcs</b> in stock, price ${money(p19s.price)}. <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p19s.id})">${t("details")} →</button>`;
  }
  if (match.list.length === 1 && /(রং|কালার|color|colour)/.test(q)
      && /(কোন কোন|কী কী|কি কি|কোনগুলো|what|which)/.test(q)){
    const p19c = match.list[0];
    return bn
      ? `<b>${esc(p19c.bn)}</b>-এর রং আছে: <b>${esc(p19c.colors.join(", "))}</b>। দাম ${money(p19c.price)}, stock ${p19c.stock} পিস। <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p19c.id})">${t("details")} →</button>`
      : `<b>${esc(p19c.en)}</b> colours: <b>${esc(p19c.colors.map(colorName).join(", "))}</b>. Price ${money(p19c.price)}, ${p19c.stock} pcs in stock. <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p19c.id})">${t("details")} →</button>`;
  }
  if (match.list.length === 1 && /(কোন কোন size|কী কী size|কি কি size|size গুলো|what sizes|which sizes)/.test(q)
      && !/(বুক|ইঞ্চি|উচ্চতা|ওজন|chest)/.test(q)){
    const p19z = match.list[0];
    return bn
      ? `<b>${esc(p19z.bn)}</b>-এর size আছে: <b>${esc((p19z.sizes || []).join(", "))}</b>। দাম ${money(p19z.price)}, stock ${p19z.stock} পিস। বুকের মাপ বললে কোন size মানাবে বলে দিচ্ছি।`
      : `<b>${esc(p19z.en)}</b> sizes: <b>${esc((p19z.sizes || []).join(", "))}</b>. Price ${money(p19z.price)}, ${p19z.stock} pcs in stock.`;
  }
  // জেলার নামে delivery (ঢাকার বাইরের জেলা)
  const districtHit = DISTRICTS.find(d => q.includes(aiNorm(d)))
    || (/চট্টগ্রাম|chattogram|chittagong/.test(q) ? "চট্টগ্রাম" : /সিলেট|sylhet/.test(q) ? "সিলেট"
      : /খুলনা|khulna/.test(q) ? "খুলনা" : /রাজশাহী|rajshahi/.test(q) ? "রাজশাহী"
      : /বরিশাল|barishal/.test(q) ? "বরিশাল" : /রংপুর|rangpur/.test(q) ? "রংপুর"
      : /কুমিল্লা|cumilla|comilla/.test(q) ? "কুমিল্লা" : /নারায়ণগঞ্জ|narayanganj/.test(q) ? "নারায়ণগঞ্জ"
      : /গাজীপুর|gazipur/.test(q) ? "গাজীপুর" : /ময়মনসিংহ|mymensingh/.test(q) ? "ময়মনসিংহ"
      : /কক্সবাজার|cox/.test(q) ? "কক্সবাজার" : /নোয়াখালী|noakhali/.test(q) ? "নোয়াখালী"
      : /টাঙ্গাইল|tangail/.test(q) ? "টাঙ্গাইল" : /যশোর|jashore|jessore/.test(q) ? "যশোর"
      : /দিনাজপুর|dinajpur/.test(q) ? "দিনাজপুর" : /বগুড়া|bogura/.test(q) ? "বগুড়া"
      : /ফেনী|feni/.test(q) ? "ফেনী" : /কুষ্টিয়া|kushtia/.test(q) ? "কুষ্টিয়া" : "");
  const DISTRICT_EN = { "চট্টগ্রাম":"Chattogram", "খুলনা":"Khulna", "রাজশাহী":"Rajshahi", "সিলেট":"Sylhet",
    "বরিশাল":"Barishal", "রংপুর":"Rangpur", "ময়মনসিংহ":"Mymensingh", "কুমিল্লা":"Cumilla",
    "নারায়ণগঞ্জ":"Narayanganj", "গাজীপুর":"Gazipur", "কক্সবাজার":"Cox's Bazar", "নোয়াখালী":"Noakhali",
    "টাঙ্গাইল":"Tangail", "যশোর":"Jashore", "দিনাজপুর":"Dinajpur", "বগুড়া":"Bogura", "ফেনী":"Feni", "কুষ্টিয়া":"Kushtia" };
  // মোট হিসাবের প্রশ্নে এই handler নয় — নিচে দাম+charge যোগ করে মোট বলা হবে;
  // নির্দিষ্ট পণ্যের শুধু দাম জিজ্ঞেস করলেও নয় (জেলার নাম থাকলেও দামটাই আগে)
  if (districtHit && !/মোট|সব মিলিয়ে|total/.test(q)
      && /কতদিন|কত দিন|দিন|পাব|পৌঁছ|delivery|deliver|ship|ডেলিভারি|পাঠা|যাবে|লাগবে|charge|চার্জ|খরচ/.test(q)
      && !(match.list.length === 1 && /দাম|price|how much/.test(q) && !/charge|চার্জ|delivery|deliver|ডেলিভারি|পাঠা/.test(q))) return bn
    ? (/charge|চার্জ|খরচ/.test(q)
        ? `${districtHit} ঢাকার বাইরে, তাই delivery charge <b>${money(S.settings.deliveryOut)}</b> (২টা+ পণ্যে সম্পূর্ণ ফ্রি), সময় সাধারণত <b>২–৪ দিন</b>।`
        : `হ্যাঁ, ${districtHit}-এ delivery হয়। ঢাকার বাইরে বলে order confirm হওয়ার পর সাধারণত <b>২–৪ দিনে</b> পাবেন। Delivery charge ${money(S.settings.deliveryOut)} (২টা+ পণ্যে ফ্রি)।`)
    : (/charge|চার্জ|খরচ/.test(q)
        ? `${DISTRICT_EN[districtHit] || districtHit} is outside Dhaka, so the delivery charge is <b>${money(S.settings.deliveryOut)}</b> (free on 2+ items), usually <b>2–4 days</b>.`
        : `Yes, we deliver to ${DISTRICT_EN[districtHit] || districtHit}. It is outside Dhaka, so delivery usually takes <b>2–4 days</b> after confirmation. Charge ${money(S.settings.deliveryOut)} (free on 2+ items).`);
  if (/ঢাকা|dhaka/.test(q) && !/মোট|সব মিলিয়ে|total/.test(q) && /কতদিন|কত দিন|পাব|পৌঁছ|delivery|deliver|ডেলিভারি|charge|চার্জ/.test(q) && !/বাইরে|outside/.test(q)) return bn
    ? `ঢাকার ভিতরে order confirm হওয়ার পর <b>১–২ দিনে</b> পাবেন। Delivery charge ${money(S.settings.deliveryIn)} (২টা+ পণ্যে ফ্রি)।`
    : `Inside Dhaka, delivery takes <b>1–2 days</b> after confirmation. Charge ${money(S.settings.deliveryIn)} (free on 2+ items).`;
  // --- Round 5 বিংশ fix: verify18-এর 6 fallback + আংশিক + একটা পণ্যের মোট ---
  const list20 = arr => arr.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  const amt20 = (() => {
    const d = q.match(/(\d{3,6})/); if (d) return Number(d[1]);
    if (/(দেড়|দের) হাজার/.test(q)) return 1500;
    if (/(আড়াই|আরাই) হাজার/.test(q)) return 2500;
    const ones20 = { "এক":1, "দুই":2, "তিন":3, "চার":4, "পাঁচ":5, "ছয়":6, "সাত":7, "আট":8, "নয়":9, "দশ":10 };
    const m = q.match(/(এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ)\s*হাজার/);
    if (m) return ones20[m[1]] * 1000;
    if (/পাঁচশ|পাচশ/.test(q)) return 500;
    return 0;
  })();
  // Password বদলানো (Demo login-এ password-ই নেই — exchange-এর উত্তর নয়)
  if (/(password|পাসওয়ার্ড|পাসওয়ার্ড)/.test(q)
      && /(বদল|change|ভুলে|মনে নেই|forgot|reset|কীভাবে|কিভাবে|how)/.test(q)) return (bn
    ? "চিন্তা নেই — এই Demo-তে <b>login-এ password-ই লাগে না</b>, তাই বদলানোরও কিছু নেই। যেকোনো নাম ও মোবাইল নম্বর দিলেই account page খুলবে, order করতেও account লাগে না। আসল দোকান চালু হলে password বদল/reset-এর ব্যবস্থা থাকবে।"
    : "No worry — in this demo <b>login needs no password</b>, so there is nothing to change. Any name and mobile number works, and ordering needs no account either.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);go('account')">${bn ? "Account page" : "Account page"} →</button>`;
  // Delivery ঠিকানা বদল (English-এ শব্দের ক্রম উল্টো হলেও — দোকানের ঠিকানা নয়)
  if (((/(ঠিকানা|address)/.test(q) && /(বদল|পরিবর্তন|change|ভুল|wrong)/.test(q))
        || /(change|বদলাতে|বদলাব).*(ঠিকানা|address)/.test(q))
      && !/(দোকান|shop|showroom|শোরুম)/.test(q)) return bn
    ? "Delivery ঠিকানা বদলাতে <b>order নম্বরসহ</b> কল/message করুন: 01XXX-XXXXXX (Demo), সকাল ৯টা – রাত ১০টা। পণ্য পাঠানোর আগেই জানালে নতুন ঠিকানায়ই পাঠানো হবে; পাঠানো হয়ে গেলে delivery man-এর সঙ্গে কথা বলে ঠিক করা যাবে কিনা টিম জানিয়ে দেবে।"
    : "To change your delivery address, call/message with your <b>order ID</b>: 01XXX-XXXXXX (Demo), 9 AM – 10 PM. Tell us before dispatch and we will send it to the new address.";
  // বন্ধুকে রেফার (referral program Demo-তে নেই — coupon ভাগ করে নেওয়া যায়)
  if (/(রেফার|referral|\brefer\b)/.test(q)
      && /(বন্ধু|friend|করলে|করতে|কিছু পাব|ছাড়|discount|point|পয়েন্ট|সুবিধা|আছে|হবে|have|program|কী|কি)/.test(q)) return bn
    ? "সত্যি বলতে, <b>বন্ধুকে রেফার করলে আলাদা point/ছাড় পাওয়ার referral ব্যবস্থা এই Demo-তে এখনো নেই</b> — বানিয়ে বলতে চাই না। তবে বন্ধুকে <b>WELCOME10</b> coupon code-টা পাঠিয়ে দিতে পারেন, তাতে বন্ধু ১০% ছাড় পাবেন (EID15-এ ১৫%), আর ২টা+ পণ্যে delivery ফ্রি। আসল দোকান চালু হলে referral সুবিধা এলে এখানেই জানানো হবে।"
    : "Honestly, <b>there is no referral reward program in this demo yet</b>. You can share the <b>WELCOME10</b> coupon with your friend for 10% off (EID15 for 15%), plus free delivery on 2+ items.";
  // Wishlist-এর পণ্য শেষ হলে জানানো (auto জানানো নেই — back-in-stock ঘর আছে)
  if (/(wishlist|উইশলিস্ট|পছন্দের তালিকা|পছন্দের লিস্ট)/.test(q)
      && /(শেষ|stock|স্টক|জানাবেন|জানাব|notify|restock|আবার আস|খবর)/.test(q)) return (bn
    ? "সত্যি বলতে, <b>wishlist-এ রাখা পণ্য শেষ হয়ে গেলে নিজে থেকে জানিয়ে দেওয়ার ব্যবস্থা এই Demo-তে এখনো নেই</b> — wishlist-টা আপনার browser-এই থাকে। তবে পণ্যটার page-এ গিয়ে <b>\"Stock এলে জানান\"</b> ঘরে মোবাইল নম্বর দিয়ে রাখলে stock আবার এলেই জানানো হবে। এখন wishlist-এ " + S.wishlist.length + "টা পণ্য আছে।"
    : "Honestly, <b>automatic alerts for wishlist items going out of stock are not in this demo yet</b>. Use the <b>\"notify when in stock\"</b> box on the product page with your mobile number instead. Your wishlist currently has " + S.wishlist.length + " item(s).")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);go('wishlist')">${t("wishlist")} →</button>`;
  // সেল কবে শুরু (Flash Sale এখন চলছে — পরের সেলের তারিখ বানানো হবে না)
  if (/(সেল|\bsale\b)/.test(q) && /(কবে|কখন|শুরু|start|when)/.test(q)
      && !/(শেষ|end|কতক্ষণ|চলবে)/.test(q)) return (bn
    ? "<b>সীমিত সময়ের অফার চলছে</b> — ছাড়ের পণ্য homepage-এ countdown-সহ দেখা যায় (countdown-টা Demo, প্রতিদিন রাত ১২টায় নতুন করে শুরু হয়)। পরের অফারের তারিখ বানিয়ে বলতে চাই না। অফার ছাড়াও <b>WELCOME10</b>-এ ১০% ছাড় আর ২টা+ পণ্যে delivery ফ্রি সব সময়ই আছে।"
    : "<b>Limited-time offers are live</b> — discounted items are on the homepage with a countdown (the countdown is a demo and restarts at midnight daily). WELCOME10 (10% off) and free delivery on 2+ items are always available.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openOffer()">${bn ? "অফারের পণ্য দেখুন" : "See offer items"} →</button>`;
  // নতুন পণ্য কবে আসবে (তারিখ জানা নেই — এখনকার নতুনগুলো দেখানো)
  if (/(নতুন|new)/.test(q) && /(পণ্য|কালেকশন|collection|products|items|পোশাক)/.test(q)
      && /(কবে|কখন|আসবে|আসছে|when)/.test(q)
      && !/(কোনগুলো|কোন গুলো|কী কী|কি কি|দেখান|দেখাও|which|show)/.test(q)
      && match.list.length !== 1){
    const newOnes20 = S.products.filter(p => p.isNew && p.stock > 0);
    return (bn
      ? `নতুন পণ্য ঠিক কবে আসবে সেই তারিখটা এখনই নিশ্চিত বলা যাচ্ছে না — বানিয়ে বলতে চাই না। তবে <b>এখনই ${newOnes20.length}টা নতুন পণ্য</b> এসে গেছে, কয়েকটা:<br>`
      : `We cannot confirm the exact date of the next new items yet. But <b>${newOnes20.length} new items</b> are already here:<br>`)
      + list20([...newOnes20].sort((a,b) => b.sold - a.sold).slice(0, 4))
      + (bn ? "<br>Homepage-এর \"নতুন কালেকশন\" অংশে সব নতুন পণ্য দেখা যাবে; নির্দিষ্ট কোনো পণ্য খুঁজলে নামটা বলুন, stock আছে কিনা বলে দিচ্ছি।"
            : "<br>See all new items in the New Collection section on the homepage.");
  }
  // দোকান কবে থেকে চালু (প্রতিষ্ঠার তারিখ Demo তথ্যে নেই)
  if (/(দোকান|shop|store|ব্যবসা|business)/.test(q)
      && /(কবে থেকে|চালু|শুরু|প্রতিষ্ঠা|since|opened|established|কত বছর|কতদিন ধরে)/.test(q)
      && !/(খুল|খোলা|কয়টায়|কখন খোলে|open.*time|hours)/.test(q)) return bn
    ? "সত্যি বলতে, <b>দোকান কবে থেকে চালু সেই তারিখটা এই Demo তথ্যে লেখা নেই</b> — বছর বানিয়ে বলতে চাই না। এটা এখন Nejjo Fashion-এর <b>Demo website</b>; আসল দোকান চালু হলে দোকানের আসল ঠিকানা, নম্বর আর পরিচিতি এখানেই বসবে। এখনকার পণ্য, দাম আর delivery-র নিয়ম website-এই দেখা যাবে, ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে দেখে টাকা দেবেন।"
    : "Honestly, <b>the shop's founding date is not in this demo data</b>, so we will not invent one. This is the Nejjo Fashion demo website; real shop details will appear here at launch.";
  // বৃষ্টির দিনে পরার পোশাক (rainwear/waterproof collection নেই — হালকা কটন সাজেশন)
  if (/(বৃষ্টি|rain|rainy|বর্ষা)/.test(q)
      && /(পরার|পড়ার|পোশাক|জামা|কী পরব|কি পরব|আছে|চাই|wear|clothing|outfit)/.test(q)
      && !/(delivery|ডেলিভারি|দেরি|পাঠা|পাব|charge|চার্জ)/.test(q)){
    const rainList20 = [38, 37, 25, 36].map(id => S.products.find(p => p.id === id)).filter(Boolean);
    return (bn
      ? "সত্যি বলতে, <b>বৃষ্টির জন্য আলাদা rainwear/waterproof পোশাকের collection আমাদের নেই</b> — জ্যাকেটটাও waterproof বলে বিবরণে লেখা নেই। বৃষ্টির দিনে <b>হালকা কটন, গাঢ় রং</b> পরলে ভিজলেও তাড়াতাড়ি শুকায়, দাগও কম বোঝা যায়। মানানসই কয়েকটা:<br>"
      : "Honestly, <b>we have no separate rainwear/waterproof collection</b> — even the jacket is not listed as waterproof. Light cotton in dark colours dries faster and shows marks less:<br>")
      + list20(rainList20)
      + (bn ? "<br>ভিজে গেলে হালকা ডিটারজেন্টে আলাদা ধুয়ে ছায়ায় শুকান। ছাতা/রেইনকোট সংগ্রহে নেই।"
            : "<br>Umbrellas/raincoats are not in our collection.");
  }
  // পণ্যের বৈশিষ্ট্য (বোতাম/পকেট/গলা/হাতা/উপাদান/ফিতা/চেইন/ইলাস্টিক/টুপি — data-তে যা আছে তাই, না থাকলে সৎ উত্তর)
  if (/(বোতাম|button|পকেট|pocket|হাতা|sleeve|উপাদান|material|ফিতা|drawstring|ইলাস্টিক|elastic|টুপি|hood|চেইন|জিপার|zip|zipper)/.test(q)
      && !/(দাম|price|how much|stock|স্টক|কয়টা আছে)/.test(q)
      && (catHit || match.list.length || /(পাঞ্জাবি|প্যান্ট|গেঞ্জি|কুর্তি|জ্যাকেট|সোয়েটার|পাইজামা|গাউন|থ্রি|হুডি|panjabi|pant|kurti|jacket|sweater|pajama|gown|hoodie|hood|detachable)/.test(q))){
    const byId20 = id => S.products.find(p => p.id === id);
    if (/(টুপি|hood)/.test(q) && /(হুডি|hoodie|hood|detachable|খোলা)/.test(q)){
      const sage20 = byId20(27), char20 = byId20(28);
      return bn
        ? `সত্যি বলতে, <b>হুডির টুপি (hood) খোলা যায় কিনা Demo বিবরণে লেখা নেই</b> — বানিয়ে বলতে চাই না। যা লেখা আছে: <b>${esc(sage20.bn)}</b> (${money(sage20.price)})-তে ক্যাঙ্গারু পকেট, <b>${esc(char20.bn)}</b> (${money(char20.price)})-তে হুডে ড্রস্ট্রিং (ফিতা) আছে। ছবিতে zoom করে কাছ থেকে দেখা যাবে, আর delivery-র সময় হাতে দেখে না মিললে তখনই ফেরত দেওয়া যাবে।`
        : `Honestly, <b>whether the hood is detachable is not stated in the demo description</b>. The sage hoodie (${money(sage20.price)}) has a kangaroo pocket; the charcoal one (${money(char20.price)}) has a drawstring hood.`;
    }
    if (/বোতাম|button/.test(q) && /(পাঞ্জাবি|panjabi)/.test(q)){
      const list = S.products.filter(p => productInCat(p, "panjabi"));
      return (bn
        ? "সত্যি বলতে, <b>পাঞ্জাবির বোতামের ধরন/রং Demo বিবরণে আলাদা করে লেখা নেই</b> — যা লেখা আছে তা হলো গলায় এমব্রয়ডারি কাজ আর কাপড়ের তথ্য। পাঞ্জাবি দুটো:<br>"
        : "Honestly, <b>button style is not listed in the demo description</b> — neck embroidery and fabric are. The two panjabis:<br>")
        + list20(list)
        + (bn ? "<br>Product page-এর ছবিতে zoom করে গলা আর বোতামের কাছের অংশ দেখা যাবে; delivery-তে হাতে দেখে না মিললে ফেরত দেওয়া যাবে।"
              : "<br>Zoom the product photo to see the neck and buttons up close.");
    }
    if (/পকেট|pocket/.test(q) && /(প্যান্ট|pant|জ্যাকেট|jacket)/.test(q)){
      const isJacket20 = /(জ্যাকেট|jacket)/.test(q);
      const list = isJacket20 ? [byId20(36)] : S.products.filter(p => productInCat(p, "pant"));
      return (bn
        ? `সত্যি বলতে, <b>${isJacket20 ? "জ্যাকেটের" : "প্যান্টের"} পকেট কয়টা/কেমন Demo বিবরণে লেখা নেই</b> — বানিয়ে বলতে চাই না। ${isJacket20 ? "জ্যাকেটে জিপার আছে, প্যাডেড কাপড়ের।" : "প্যান্টের কোমর size 30/32/34/36, স্ট্রেচ কটন।"}<br>`
        : `Honestly, <b>pocket details are not listed in the demo description</b>. ${isJacket20 ? "The jacket has a zipper and padded fabric." : "Waist sizes 30/32/34/36, stretch cotton."}<br>`)
        + list20(list)
        + (bn ? "<br>ছবিতে zoom করে দেখা যাবে, delivery-তে হাতে দেখে না মিললে ফেরত দেওয়া যাবে।" : "");
    }
    if (/হাতা|sleeve/.test(q) && /(কুর্তি|kurti|থ্রি|কামিজ)/.test(q)){
      const list = S.products.filter(p => productInCat(p, "kurti")).slice(0, 3);
      return (bn
        ? "সত্যি বলতে, <b>কুর্তির হাতার লম্বা/ধরন Demo বিবরণে লেখা নেই</b> — কামিজের লম্বা সাধারণত ৪৪–৪৬ ইঞ্চি (থ্রি পিসে), size S/M/L/XL। কুর্তি কয়েকটা:<br>"
        : "Honestly, <b>sleeve length/style is not listed in the demo description</b> — sizes S/M/L/XL. Some kurtis:<br>")
        + list20(list)
        + (bn ? "<br>ছবিতে zoom করে হাতা দেখা যাবে; নির্দিষ্ট কুর্তির নাম বললে তার মাপ/কাপড় বলে দিচ্ছি।" : "");
    }
    if (/উপাদান|material/.test(q) && /(সোয়েটার|sweater)/.test(q)){
      const sw20 = byId20(35);
      return bn
        ? `<b>${esc(sw20.bn)}</b>-এর উপাদান <b>${esc(productSpec(sw20).fabric)}</b>, মাপ: ${esc(productSpec(sw20).fit)}। দাম <b>${money(sw20.price)}</b>, রং ${esc(sw20.colors.join(", "))}, size ${esc(sw20.sizes.join(", "))}, stock ${sw20.stock} পিস।`
        : `<b>${esc(sw20.en)}</b> material: <b>${esc(productSpec(sw20).fabricEn)}</b>. Price <b>${money(sw20.price)}</b>, sizes ${esc(sw20.sizes.join(", "))}.`;
    }
    if (/ফিতা|drawstring/.test(q) && /(পাইজামা|pajama)/.test(q)){
      const pj20 = byId20(33), pj220 = byId20(34);
      return bn
        ? `হ্যাঁ, <b>${esc(pj20.bn)}</b> (${money(pj20.price)})-তে <b>elastic কোমর আর ড্রস্ট্রিং (ফিতা) দুটোই</b> আছে। <b>${esc(pj220.bn)}</b> (${money(pj220.price)})-এর বিবরণে ফিতার কথা আলাদা করে লেখা নেই, শুধু আরামদায়ক Regular fit বলা আছে।`
        : `Yes, the <b>${esc(pj20.en)}</b> (${money(pj20.price)}) has an <b>elastic waist with drawstring</b>. The navy one (${money(pj220.price)}) does not mention a drawstring in its description.`;
    }
    if (/(চেইন|জিপার|zip|zipper)/.test(q) && /(গাউন|gown)/.test(q)){
      const list = S.products.filter(p => productInCat(p, "gown")).slice(0, 3);
      return (bn
        ? "সত্যি বলতে, <b>গাউনে চেইন/জিপার আছে কিনা Demo বিবরণে লেখা নেই</b> — বানিয়ে বলতে চাই না। গাউনগুলো floor length, size S/M/L/XL। কয়েকটা:<br>"
        : "Honestly, <b>whether the gowns have a zip is not stated in the demo description</b>. Some gowns:<br>")
        + list20(list)
        + (bn ? "<br>ছবিতে zoom করে পেছনের অংশ দেখা যাবে; জিপারসহ পোশাক চাইলে শীতের জ্যাকেটে জিপার আছে।" : "");
    }
    if (/ইলাস্টিক|elastic/.test(q) && /(থ্রি|সালোয়ার|salwar|three)/.test(q)){
      const list = S.products.filter(p => productInCat(p, "three")).slice(0, 3);
      return (bn
        ? "সত্যি বলতে, <b>থ্রি পিসের সালোয়ারে ইলাস্টিক আছে কিনা Demo বিবরণে লেখা নেই</b> — থ্রি পিসে কামিজ + সালোয়ার + ওড়না থাকে, কামিজ লম্বা ৪৪–৪৬ ইঞ্চি, ওড়না ২.৫ গজ। ইলাস্টিক কোমর নিশ্চিতভাবে আছে ছেলেদের কটন পাইজামায়। থ্রি পিস কয়েকটা:<br>"
        : "Honestly, <b>elastic in the salwar is not stated in the demo description</b>. Some three pieces:<br>")
        + list20(list);
    }
  }
  if (/গলা/.test(q) && /(গেঞ্জি|tshirt|t-shirt)/.test(q) && !/(দাম|price|stock)/.test(q)){
    const g20 = S.products.find(p => p.id === 25), g220 = S.products.find(p => p.id === 26), g320 = S.products.find(p => p.id === 38);
    return bn
      ? `<b>${esc(g20.bn)}</b> (${money(g20.price)})-এর গলা <b>গোল গলা</b> — বিবরণে লেখা আছে। <b>${esc(g220.bn)}</b> (${money(g220.price)}) আর <b>${esc(g320.bn)}</b> (${money(g320.price)})-এর বিবরণে গলার ধরন আলাদা করে লেখা নেই, ছবিতে zoom করে দেখা যাবে।`
      : `The <b>${esc(g20.en)}</b> (${money(g20.price)}) has a <b>round neck</b>. Neck style is not listed for the other two tees.`;
  }
  // দুই আলাদা ঠিকানায় পাঠানো (এক order-এ এক ঠিকানা)
  if (/(দুই|দুইটা|দুটো|আলাদা|two|different|separate)/.test(q) && /(ঠিকানা|address)/.test(q)
      && /(পাঠানো|পাঠাতে|delivery|ডেলিভারি|যাবে|দেওয়া|send|deliver)/.test(q)
      && !/(বদল|change)/.test(q)) return bn
    ? "একটা order-এ <b>একটাই delivery ঠিকানা</b> দেওয়া যায়, তাই দুই ঠিকানায় পাঠাতে হলে <b>দুইটা আলাদা order</b> করতে হবে — প্রতিটা order-এর delivery charge আলাদা হিসাব হবে (ঢাকায় " + money(S.settings.deliveryIn) + ", বাইরে " + money(S.settings.deliveryOut) + "; কোনো order-এ ২টা+ পণ্য থাকলে সেই order-এর delivery ফ্রি)। উপহার হলে দ্বিতীয় order-এ gift wrap বেছে note-এ শুভেচ্ছা বার্তা লিখে দিতে পারবেন, প্যাকেটে দাম লেখা থাকবে না।"
    : "One order takes <b>one delivery address</b>, so two addresses need <b>two separate orders</b>, each with its own delivery charge (free if that order has 2+ items).";
  // কার্টে রেখে পরে কেনা (cart থাকে, দাম lock হয় না)
  if (/(কার্ট|cart)/.test(q) && /(রেখে|পরে|থাকবে|একই থাকবে|দাম.*একই|save|later)/.test(q)
      && !/(যোগ হচ্ছে|যোগ হয় না|সমস্যা|কাজ করছে না)/.test(q)) return bn
    ? "কার্টে রেখে পরে কেনা যাবে — <b>কার্টটা এই browser-এই থেকে যায়</b> (একই ফোন/browser-এ আবার খুললে পাবেন)। তবে সত্যি বলতে, <b>দাম বা stock কার্টে lock হয়ে থাকে না</b>: পরে order করার সময়ের দামটাই হিসাব হবে, আর এর মধ্যে stock শেষ হয়ে গেলে সেই পণ্য order করা যাবে না। দাম এখন কম থাকলে বা stock কম দেখলে তাড়াতাড়ি order করাই ভালো; ক্যাশ অন ডেলিভারিতে আগে টাকাও দিতে হয় না।"
    : "You can keep items in the cart — <b>it stays in this browser</b>. But honestly, <b>price and stock are not locked</b>: the price at order time applies, and sold-out items cannot be ordered later.";
  // পয়েন্ট দিয়ে পুরো দাম (সর্বোচ্চ 200/order)
  if (/(পয়েন্ট|point|points)/.test(q) && /(পুরো|সব|full|দিয়ে.*দাম|দাম.*দিয়ে|মেটানো|শোধ)/.test(q)
      && !/(মেয়াদ|expire)/.test(q)) return bn
    ? "না, <b>পয়েন্ট দিয়ে পুরো দাম মেটানো যাবে না</b> — loyalty point-এ <b>1 point = ১ টাকা ছাড়, এক order-এ সর্বোচ্চ 200 point (৳200) পর্যন্ত</b> ব্যবহার করা যায়। এখন আপনার <b>" + S.points + " point</b> আছে (Demo), তাই পরের order-এ সর্বোচ্চ " + money(Math.min(S.points, 200)) + " ছাড় পাবেন; বাকি টাকা ক্যাশ অন ডেলিভারি/বিকাশ/নগদ/কার্ডে দিতে হবে। 100 টাকার কেনাকাটায় 1 point করে জমে।"
    : "No — <b>points cannot pay the full price</b>. 1 point = ৳1 off, max 200 points (৳200) per order. You currently have " + S.points + " points (Demo).";
  // শনিবারে order, রবিবারে পাওয়া (৭ দিনই খোলা, নিশ্চয়তা নেই)
  if (/(শনিবার|রবিবার|saturday|sunday|শুক্রবার|friday)/.test(q)
      && /(order|অর্ডার|পাব|পৌঁছ|delivery|ডেলিভারি|পাঠা)/.test(q)) return bn
    ? "আমাদের delivery <b>সপ্তাহে ৭ দিনই</b> হয়, শুক্রবার/শনিবার/রবিবারেও বন্ধ থাকে না। শনিবারে order confirm হলে <b>ঢাকার ভিতরে ১–২ দিনে</b> পাবেন — রবিবারেই পাওয়া সম্ভব, তবে নিশ্চিত বলা যায় না। <b>ঢাকার বাইরে ২–৪ দিন</b> লাগে, তাই রবিবারে পাওয়া যাবে না। তাড়া থাকলে order-এর পর ফোনে confirm-এর সময় জরুরি কথাটা জানিয়ে দেবেন।"
    : "Delivery runs <b>7 days a week</b>. A Saturday order confirmed in Dhaka arrives in <b>1–2 days</b> — Sunday is possible but not guaranteed. Outside Dhaka takes 2–4 days.";
  // বিকেলে order, আজকেই পাঠানো (same-day নিশ্চয়তা নেই)
  if (/(বিকেল|বিকাল|afternoon|দুপুর)/.test(q) && /(order|অর্ডার)/.test(q)
      && /(আজ|পাঠাবেন|পাঠানো|পাব|today|dispatch|send)/.test(q)) return bn
    ? "বিকেলে order করলে টিম <b>সেদিন রাত ১০টার মধ্যেই ফোনে confirm</b> করার চেষ্টা করবে, তবে <b>আজকেই পাঠিয়ে দেওয়ার নিশ্চয়তা দেওয়া যায় না</b> — বানিয়ে বলতে চাই না। Confirm-এর পর ঢাকায় <b>১–২ দিনে</b>, ঢাকার বাইরে <b>২–৪ দিনে</b> delivery পাবেন। খুব জরুরি হলে order-এর note-এ লিখে দেবেন, confirm কলে টিম জানিয়ে দেবে কবে পাঠানো যাবে।"
    : "An afternoon order will be confirmed by phone by 10 PM, but <b>same-day dispatch is not guaranteed</b>. After confirmation: Dhaka 1–2 days, outside 2–4 days.";
  // একই পণ্য দুই size-এ order
  if (((/(একই পণ্য|একই জামা|একই পোশাক|same)/.test(q) && /(দুই|দুটো|আলাদা|two|different)/.test(q))
        || /(দুই|দুটো|two)\s*(সাইজে|size)/.test(q))
      && /(size|সাইজ)/.test(q) && !/(রং|color|colour)/.test(q)) return bn
    ? "হ্যাঁ, <b>একই পণ্য দুই size-এ order করা যাবে</b> — product page-এ প্রথম size বেছে \"কার্টে যোগ করুন\" চাপুন, তারপর আবার ওই page-এ গিয়ে দ্বিতীয় size বেছে যোগ করুন; কার্টে দুটো আলাদা লাইনে থাকবে। দুটো পণ্য এক order-এ থাকলে <b>delivery সম্পূর্ণ ফ্রি</b>। কোন size মানাবে বুঝতে বুকের মাপটা বলুন, বলে দিচ্ছি।"
    : "Yes, <b>the same product can be ordered in two sizes</b> — add one size to the cart, then add the other size from the product page; they appear as separate cart lines, and delivery is free on 2 items.";
  // আত্মীয়ের জন্য বাজেটে কিছু দেখান (লিঙ্গ ধরে — মায়ের তালিকায় ছেলেদের পণ্য নয়)
  const relGender20 = /(মায়ের|মাকে|আম্মু|বোনের|আপুর|স্ত্রী|বউয়ের|বউ|দাদী|নানী|খালা|ফুপি|শাশুড়ি|mother|mom|sister|wife)/.test(q)
      || /(^| )মা(র|কে|য়ের)?( জন্য|কে|র জন্য| |$)/.test(q) ? "women"
    : /(বাবার|বাবাকে|আব্বু|ভাইয়ের|ভাইয়া|স্বামী|দাদা|নানা|চাচা|মামা|শ্বশুর|father|dad|brother|husband)/.test(q)
      || /(^| )বাবা(র|কে)?( জন্য|কে|র জন্য| |$)/.test(q) ? "men" : null;
  if (relGender20 && amt20 && /(মধ্যে|ভিতরে|under|within|বাজেট|budget|টাকার|টাকায়|taka)/.test(q)
      && /(দেখান|দেখাও|কিছু|চাই|কিনব|নেব|show|কী|কি|ভালো|সাজেশন|suggest|উপহার|gift|জন্য)/.test(q)
      && !/(মোট|সব মিলিয়ে|total|বয়স|age)/.test(q)){
    let pool20 = S.products.filter(p => p.gender === relGender20 && p.stock > 0 && p.price <= amt20);
    if (catHit){ const f = pool20.filter(p => productInCat(p, catHit.id)); if (f.length) pool20 = f; }
    const who20 = relGender20 === "women" ? "মায়ের/মেয়েদের" : "বাবার/ছেলেদের";
    if (!pool20.length){
      const cheapest20 = S.products.filter(p => p.gender === relGender20 && p.stock > 0)
        .sort((a,b) => a.price - b.price)[0];
      return bn
        ? `সত্যি বলতে, <b>${money(amt20)}-এর মধ্যে ${who20} পোশাক এখন নেই</b>${cheapest20 ? ` — সবচেয়ে কম দামেরটা <b>${esc(cheapest20.bn)}</b>, ${money(cheapest20.price)}` : ""}। বাজেট একটু বাড়ালে সাজিয়ে দিচ্ছি, WELCOME10 coupon-এ ১০% ছাড়ও আছে।`
        : `Honestly, <b>nothing for ${relGender20 === "women" ? "women" : "men"} within ${money(amt20)}</b> right now${cheapest20 ? ` — the cheapest is <b>${esc(cheapest20.en)}</b> at ${money(cheapest20.price)}` : ""}.`;
    }
    const perCat20 = {}, listRel20 = [];
    for (const p of [...pool20].sort((a,b) => b.sold - a.sold)){
      if (!catHit && (perCat20[p.cat] || 0) >= 2) continue;
      perCat20[p.cat] = (perCat20[p.cat] || 0) + 1; listRel20.push(p);
      if (listRel20.length >= 4) break;
    }
    return (bn
      ? `${money(amt20)}-এর মধ্যে <b>${who20} জন্য</b> ভালো কয়েকটা (সবগুলোই বাজেটের মধ্যে):<br>`
      : `Good picks <b>for ${relGender20 === "women" ? "her" : "him"} within ${money(amt20)}</b>:<br>`)
      + list20(listRel20)
      + (bn ? "<br>উপহার হলে checkout-এ gift wrap ফ্রি, প্যাকেটে দাম লেখা থাকবে না। ২টা+ পণ্যে delivery ফ্রি।"
            : "<br>Gift wrap is free at checkout, no price on the packet. Free delivery on 2+ items.");
  }
  // বাজেটে উপহার (কার জন্য বলা নেই — English "gift under 2000"-সহ)
  if (/(উপহার|gift|গিফট)/.test(q) && amt20
      && /(মধ্যে|ভিতরে|under|within|বাজেট|budget|টাকায়|টাকার|taka)/.test(q)
      && !relGender20 && !/(wrap|মোড়ক|মোরক|প্যাকেট|কার্ড|card|বার্তা)/.test(q)){
    let poolG20 = S.products.filter(p => p.stock > 0 && p.price <= amt20
      && !["pajama"].includes(p.cat));
    if (catHit){ const f = poolG20.filter(p => productInCat(p, catHit.id)); if (f.length) poolG20 = f; }
    if (!poolG20.length){
      const cheapestG20 = [...S.products].filter(p => p.stock > 0).sort((a,b) => a.price - b.price)[0];
      return bn
        ? `সত্যি বলতে, <b>${money(amt20)}-এর মধ্যে উপহার দেওয়ার মতো পণ্য এখন নেই</b> — সবচেয়ে কম দামেরটা <b>${esc(cheapestG20.bn)}</b>, ${money(cheapestG20.price)}। বাজেট একটু বাড়ালে সাজিয়ে দিচ্ছি।`
        : `Honestly, <b>no gift items within ${money(amt20)}</b> right now — the cheapest item is <b>${esc(cheapestG20.en)}</b> at ${money(cheapestG20.price)}.`;
    }
    const perCatG20 = {}, listG20 = [];
    for (const p of [...poolG20].sort((a,b) => b.sold - a.sold)){
      if (!catHit && (perCatG20[p.cat] || 0) >= 2) continue;
      perCatG20[p.cat] = (perCatG20[p.cat] || 0) + 1; listG20.push(p);
      if (listG20.length >= 4) break;
    }
    return (bn
      ? `${money(amt20)}-এর মধ্যে উপহারের জন্য ভালো কয়েকটা:<br>`
      : `Good gift picks <b>within ${money(amt20)}</b>:<br>`)
      + list20(listG20)
      + (bn ? "<br>Checkout-এ gift wrap ফ্রি, শুভেচ্ছা বার্তা note-এ লেখা যাবে, প্যাকেটে দাম থাকবে না। কার জন্য বললে আরো ঠিকমতো বেছে দিচ্ছি।"
            : "<br>Gift wrap is free at checkout with your message in the note, no price on the packet. Tell me who it is for and I will narrow it down.");
  }
  // Category ধরে কোন কোন রং আছে (English "What colors for kurtis?"-সহ)
  if (/(রং|রঙ|color|colour|colors|colours)/.test(q) && catHit && match.list.length !== 1
      && /(কী কী|কি কি|কোন কোন|কোনগুলো|what|which|available|আছে|পাব|list|তালিকা)/.test(q)
      && !/(দাম|price|how much)/.test(q)){
    const listC20 = S.products.filter(p => productInCat(p, catHit.id) && p.stock > 0);
    const uniq20 = [...new Set(listC20.flatMap(p => p.colors || []))];
    return (bn
      ? `${esc(catHit.bn)}-তে রং পাবেন: <b>${esc(uniq20.join(", "))}</b>। পণ্য অনুযায়ী:<br>`
      : `${esc(catHit.en)} colours available: <b>${esc(uniq20.map(colorName).join(", "))}</b>. By product:<br>`)
      + listC20.slice(0, 5).map(p => `• <b>${esc(pName(p))}</b> — ${esc((p.colors || []).map(colorName).join(", "))}, ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // নির্দিষ্ট দামের উপরে পণ্য দেখান
  if (amt20 && /(উপরে|বেশি দাম|above|over|more than|থেকে বেশি)/.test(q)
      && /(দেখান|দেখাও|আছে|চাই|show|শাড়ি|শারি|পাঞ্জাবি|কুর্তি|থ্রি|গাউন|হুডি|পণ্য|পোশাক|saree|kurti|panjabi)/.test(q)
      && !/(মধ্যে|under|within)/.test(q)){
    let poolA20 = S.products.filter(p => p.stock > 0 && p.price > amt20);
    if (catHit) poolA20 = poolA20.filter(p => productInCat(p, catHit.id));
    poolA20.sort((a,b) => a.price - b.price);
    if (!poolA20.length) return bn
      ? `সত্যি বলতে, <b>${money(amt20)}-এর উপরে ${catHit ? esc(catHit.bn) + " " : ""}পণ্য এখন নেই</b>। কম দামের মধ্যে দেখতে চাইলে বলুন, সাজিয়ে দিচ্ছি।`
      : `Honestly, <b>no ${catHit ? esc(catHit.en) + " " : ""}items above ${money(amt20)}</b> right now.`;
    return (bn
      ? `${money(amt20)}-এর উপরে ${catHit ? esc(catHit.bn) + " " : ""}আছে <b>${poolA20.length}টা</b>, কম দাম থেকে সাজিয়ে:<br>`
      : `<b>${poolA20.length} ${catHit ? esc(catHit.en) + " " : ""}items above ${money(amt20)}</b>, lowest first:<br>`)
      + list20(poolA20.slice(0, 5));
  }
  // দাম অনুযায়ী সাজিয়ে দেখান
  if (/(দাম অনুযায়ী|দামে সাজা|দাম.*সাজিয়ে|sort by price|price.*sort|কম দাম থেকে|বেশি দাম থেকে|low to high|high to low)/.test(q)
      && /(দেখান|দেখাও|show|সাজিয়ে|সাজা|sort|তালিকা|list)/.test(q)){
    const desc20 = /(বেশি দাম থেকে|বেশি থেকে কম|high to low|দামি আগে)/.test(q);
    let poolS20 = S.products.filter(p => p.stock > 0);
    if (catHit) poolS20 = poolS20.filter(p => productInCat(p, catHit.id));
    poolS20.sort((a,b) => desc20 ? b.price - a.price : a.price - b.price);
    return (bn
      ? `${catHit ? esc(catHit.bn) + " " : "পণ্য "}দাম অনুযায়ী সাজিয়ে দিলাম (${desc20 ? "বেশি থেকে কম" : "কম থেকে বেশি"}):<br>`
      : `Sorted by price (${desc20 ? "high to low" : "low to high"}):<br>`)
      + list20(poolS20.slice(0, 5))
      + (bn ? "<br>Shop page-এও উপরে \"দাম: কম থেকে বেশি / বেশি থেকে কম\" বেছে সব পণ্য সাজিয়ে দেখা যাবে।"
            : "<br>You can also sort everything on the Shop page.");
  }
  // জন্মদিনের উপহার সাজেশন (কার জন্য বলা নেই — জনপ্রিয় গেঞ্জি/পাইজামা আগে নয়, মেয়ে+ছেলে মিলিয়ে)
  if (/(জন্মদিন|birthday)/.test(q) && /(উপহার|gift|সাজেশন|সাজেস্ট|suggest|কী দেব|কি দেব|কী কিনব|কি কিনব)/.test(q)
      && !relGender20 && !amt20 && !catHit){
    const pickB20 = [9, 23, 10, 27].map(id => S.products.find(p => p.id === id)).filter(Boolean);
    return (bn
      ? "জন্মদিনের উপহারে মেয়ে আর ছেলে দুজনের জন্যই মানানসই কয়েকটা সাজেস্ট করছি:<br>"
      : "Birthday gift picks for her and for him:<br>")
      + list20(pickB20)
      + (bn ? "<br>কার জন্য আর বাজেট কত বললে ঠিকমতো বেছে দিচ্ছি। Checkout-এ gift wrap ফ্রি, শুভেচ্ছা বার্তা note-এ লেখা যাবে, প্যাকেটে দাম থাকবে না।"
            : "<br>Tell me who it is for and your budget for a closer pick. Gift wrap is free at checkout.");
  }
  // দরদাম Banglish/ভঙ্গি (dam ki komano jabe)
  if (/(দাম|dam)/.test(q) && /(কমানো|কমাতে|কম হবে|কম রাখা|কমিয়ে|komano|komate)/.test(q)
      && !/(কম দামি|কম দামের|সবচেয়ে কম|cheapest)/.test(q)){
    const pB20 = match.list.length === 1 ? match.list[0] : null;
    const offB20 = pB20 ? Math.round(pB20.price * 0.9) : 0;
    return (bn
      ? `দামটা সবার জন্য একই রাখা হয়, দরদামে কমানো হয় না — তবে ছাড়ের ব্যবস্থা আছে: <b>WELCOME10</b> coupon-এ ১০% ছাড়${pB20 ? `, <b>${esc(pB20.bn)}</b> ${money(pB20.price)}-এর বদলে <b>${money(offB20)}</b> পড়বে` : ""}, EID15-এ ১৫% ছাড়, আর ২টা+ পণ্যে delivery ফ্রি।`
      : `Prices are the same for everyone and cannot be bargained down, but <b>WELCOME10</b> gives 10% off${pB20 ? ` — <b>${esc(pB20.en)}</b> becomes <b>${money(offB20)}</b>` : ""}, EID15 gives 15% off, and delivery is free on 2+ items.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`;
  }
  // একটা নির্দিষ্ট পণ্যের মোট (দাম + delivery charge যোগ করে)
  if (match.list.length === 1 && /(মোট|সব মিলিয়ে|total)/.test(q)
      && /(নিলে|কিনলে|পড়বে|ঢাকায়|ঢাকার|বাইরে|delivery|ডেলিভারি|charge|চার্জ|একটা|একটি)/.test(q)
      && !/(coupon|কুপন|ছাড়|discount|দুইটা|দুটো|তিনটা|চারটা|পাঁচটা|একসঙ্গে|একসাথে)/.test(q)){
    const pT20 = match.list[0];
    const outside20 = /(ঢাকার বাইরে|বাইরে|outside)/.test(q) || !!districtHit;
    const inside20 = /(ঢাকায়|ঢাকার ভিতরে|ভিতরে|inside)/.test(q) && !outside20;
    const totIn20 = pT20.price + S.settings.deliveryIn;
    const totOut20 = pT20.price + S.settings.deliveryOut;
    return (bn
      ? `<b>${esc(pT20.bn)}</b> একটা নিলে দাম ${money(pT20.price)} + delivery charge ${inside20 ? money(S.settings.deliveryIn) + " (ঢাকায়)" : outside20 ? money(S.settings.deliveryOut) + " (ঢাকার বাইরে)" : money(S.settings.deliveryIn) + " (ঢাকায়) / " + money(S.settings.deliveryOut) + " (বাইরে)"} = <b>মোট ${inside20 ? money(totIn20) : outside20 ? money(totOut20) : money(totIn20) + " (ঢাকায়) / " + money(totOut20) + " (বাইরে)"}</b> পড়বে। ২টা+ পণ্য একসঙ্গে নিলে delivery সম্পূর্ণ ফ্রি, WELCOME10 coupon-এ আরো ১০% ছাড়।`
      : `One <b>${esc(pT20.en)}</b> is ${money(pT20.price)} + delivery ${inside20 ? money(S.settings.deliveryIn) + " (Dhaka)" : outside20 ? money(S.settings.deliveryOut) + " (outside Dhaka)" : money(S.settings.deliveryIn) + " (Dhaka) / " + money(S.settings.deliveryOut) + " (outside)"} = <b>total ${inside20 ? money(totIn20) : outside20 ? money(totOut20) : money(totIn20) + " (Dhaka) / " + money(totOut20) + " (outside)"}</b>. Delivery is free on 2+ items.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${pT20.id})">${t("details")} →</button>`;
  }
  // --- Round 5 ঊনবিংশ fix: verify17-এর 1 fallback + আংশিক ---
  // ঢাকার বাইরে delivery হয় কিনা (English "deliver" শব্দেও — "delivery" নয় বলে আগে fallback যেত)
  if (/(বাইরে|outside)/.test(q) && /(ঢাকা|dhaka)/.test(q)
      && /(deliver|ship|ডেলিভারি|পাঠা|charge|চার্জ|খরচ|কত|দিন|days|হয়|যাবে|পাব|করা)/.test(q)
      && !/(মোট|সব মিলিয়ে|total|বিদেশ|ভারত|india)/.test(q)
      && !(match.list.length === 1 && /দাম|price|how much/.test(q) && !/charge|চার্জ|deliver|ডেলিভারি|পাঠা/.test(q))) return bn
    ? (/charge|চার্জ|খরচ/.test(q)
        ? `ঢাকার বাইরে delivery charge <b>${money(S.settings.deliveryOut)}</b> (২টা+ পণ্যে সম্পূর্ণ ফ্রি), সময় সাধারণত <b>২–৪ দিন</b>।`
        : /(কয়দিন|কয় দিন|কতদিন|কত দিন|দিন লাগ|সময় লাগ|days|how long)/.test(q)
          ? `ঢাকার বাইরে order confirm হওয়ার পর সাধারণত <b>২–৪ দিন</b> লাগে। Delivery charge ${money(S.settings.deliveryOut)} (২টা+ পণ্যে ফ্রি)। ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দেবেন।`
          : `হ্যাঁ, <b>ঢাকার বাইরেও delivery হয়</b> — সারা দেশের সব জেলায় পাঠানো হয়। Order confirm হওয়ার পর সাধারণত <b>২–৪ দিনে</b> পাবেন। Delivery charge ${money(S.settings.deliveryOut)} (২টা+ পণ্যে ফ্রি), ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দেবেন।`)
    : (/charge|চার্জ|খরচ/.test(q)
        ? `Outside Dhaka delivery is <b>${money(S.settings.deliveryOut)}</b> (free on 2+ items), usually <b>2–4 days</b>.`
        : /(কয়দিন|কয় দিন|কতদিন|কত দিন|দিন লাগ|সময় লাগ|days|how long)/.test(q)
          ? `Outside Dhaka, delivery usually takes <b>2–4 days</b> after confirmation. Charge ${money(S.settings.deliveryOut)} (free on 2+ items).`
          : `Yes, <b>we deliver outside Dhaka</b> — to every district nationwide. Usually <b>2–4 days</b> after confirmation. Charge ${money(S.settings.deliveryOut)} (free on 2+ items), Cash on Delivery available.`);
  // একটা (মাত্র) নিলে charge কত (পণ্যের তালিকা নয় — এক পণ্যের delivery charge)
  if (/(charge|চার্জ)/.test(q) && /(কত|how much|কী|কি)/.test(q)
      && !/(\bcod\b|ক্যাশ অন|extra|বাড়তি|বিদেশ|ভারত|india)/.test(q)
      && !/(মোট|সব মিলিয়ে|total)/.test(q)){
    const qtyWords19 = { "এক":1, "দুই":2, "দু":2, "তিন":3, "চার":4, "পাঁচ":5, "one":1, "two":2, "three":3 };
    const qtyM19 = q.match(/(এক|দুই|দু|তিন|চার|পাঁচ|one|two|three|\d+)\s*(টা|টি|পিস|item|items|product|products)?/)
      && /(একটা|একটি|এক পিস|দুইটা|দুইটি|তিনটা|চারটা|পাঁচটা|one item|1 item|single|শুধু এক|মাত্র এক|\d+\s*(টা|টি|পিস|items?))/.test(q)
      ? q.match(/(এক|দুই|দু|তিন|চার|পাঁচ|one|two|three|\d+)\s*(টা|টি|পিস|item|items|product|products)?/) : null;
    {
      const qty19 = qtyM19 ? (qtyWords19[qtyM19[1]] || Number(qtyM19[1]) || 1) : 1;
      const p19 = match.list.length === 1 ? match.list[0] : null;
      if (qty19 >= 2) return bn
        ? `<b>${String(qty19).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d])}টা পণ্য একসঙ্গে নিলে delivery সম্পূর্ণ ফ্রি</b> — ঢাকার ভিতরে হোক বা বাইরে, আলাদা charge লাগবে না। শুধু পণ্যের দামটাই দিতে হবে।`
        : `<b>Delivery is completely free on ${qty19} items together</b> — inside or outside Dhaka, no separate charge. You only pay for the products.`;
      return bn
        ? `<b>একটা পণ্য নিলে delivery ফ্রি নয়</b> — charge ঢাকার ভিতরে <b>${money(S.settings.deliveryIn)}</b>, ঢাকার বাইরে <b>${money(S.settings.deliveryOut)}</b>${p19 ? `। <b>${esc(p19.bn)}</b> (${money(p19.price)}) একটা নিলে সব মিলিয়ে ঢাকায় <b>${money(p19.price + S.settings.deliveryIn)}</b>, বাইরে <b>${money(p19.price + S.settings.deliveryOut)}</b>` : ""}। <b>২টা+ পণ্য একসঙ্গে নিলেই delivery সম্পূর্ণ ফ্রি</b> — তাই দুটো নিলে charge-এর টাকাটা বেঁচে যাবে।`
        : `<b>For a single item, delivery is not free</b> — <b>${money(S.settings.deliveryIn)}</b> inside Dhaka, <b>${money(S.settings.deliveryOut)}</b> outside${p19 ? `. One <b>${esc(p19.en)}</b> (${money(p19.price)}) totals <b>${money(p19.price + S.settings.deliveryIn)}</b> in Dhaka, <b>${money(p19.price + S.settings.deliveryOut)}</b> outside` : ""}. <b>Delivery is free on 2+ items together.</b>`;
    }
  }
  // বয়স ধরে আরামদায়ক পোশাক (মায়ের বয়স ৬০ — জনপ্রিয় তালিকা/ব্রাইডাল নয়, নরম ঢিলা কটন)
  const ageWord19 = { "পঞ্চাশ":50, "ষাট":60, "সত্তর":70, "আশি":80 };
  const ageM19 = q.match(/(?:বয়স|age)\s*(?:হলো|হচ্ছে|:)?\s*(\d{2,3})/)
    || q.match(/(\d{2,3})\s*(?:বছর|years?\s*old|yrs?\s*old)/)
    || (() => { const m = q.match(/বয়স\s*(পঞ্চাশ|ষাট|সত্তর|আশি)/);
        return m ? [m[0], ageWord19[m[1]]] : null; })();
  const elderWho19 = /(মায়ের|মাকে|মা-র|আম্মু|দাদী|নানী|শাশুড়ি|খালা|ফুপি|mother|mom)/.test(q)
      || /(^| )মা(র|কে|য়ের)?( জন্য|কে|র জন্য| |$)/.test(q) ? "women"
    : /(বাবার|বাবাকে|আব্বু|দাদা|নানা|শ্বশুর|চাচা|মামা|father|dad)/.test(q)
      || /(^| )বাবা(র|কে)?( জন্য|কে|র জন্য| |$)/.test(q) ? "men" : null;
  if (((ageM19 && Number(ageM19[1]) >= 50 && elderWho19)
        || (/(বয়স্ক|বৃদ্ধ|মুরুব্বি|elderly|senior)/.test(q) && elderWho19)
        || (/(দাদী|নানী|দাদা|নানা)/.test(q) && /(আরাম|ঢিলা|নরম)/.test(q)))
      && /(আরাম|ঢিলা|নরম|পোশাক|জামা|সাজেশন|সাজেস্ট|suggest|ভালো|চাই|কী|কি|comfortable)/.test(q)
      && !/(উপহার|gift|গিফট|ঈদ|eid|বাজেট|budget|জন্মদিন|বিয়ে|wedding)/.test(q)
      && !(match.list.length === 1 && /(দাম|price|how much|stock|স্টক)/.test(q))){
    const age19 = ageM19 ? Number(ageM19[1]) : 0;
    const pool19 = S.products.filter(p => p.gender === elderWho19 && p.stock > 0
      && (elderWho19 === "women" ? ["three","kurti","summer"].includes(p.cat)
                                 : ["panjabi","pajama","tshirt"].includes(p.cat)));
    const list19 = [...pool19].sort((a,b) => b.sold - a.sold).slice(0, 4);
    const whoBn19 = /দাদী/.test(q) ? "দাদীর" : /নানী/.test(q) ? "নানীর"
      : /দাদা/.test(q) ? "দাদার" : /নানা/.test(q) ? "নানার"
      : elderWho19 === "women" ? "মায়ের" : "বাবার";
    return (bn
      ? `${age19 ? `${whoBn19} বয়স ${String(age19).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d])} হলে ` : `${whoBn19} জন্য `}<b>নরম কটনের ঢিলা পোশাকই সবচেয়ে আরামদায়ক</b> হবে — সত্যি বলতে, বয়স্কদের আলাদা category আমাদের নেই, তবে ${elderWho19 === "women" ? "থ্রি পিস আর হালকা কুর্তি" : "পাঞ্জাবি, পাইজামা আর হালকা গেঞ্জি"} পরতে সহজ, গায়ে ঘামে কম। আরামদায়ক কয়েকটা:<br>`
      : `${age19 ? `At age ${age19}, ` : ""}<b>soft, loose cotton</b> is the most comfortable for your ${elderWho19 === "women" ? "mother" : "father"} — honestly, we have no separate elderly category, but ${elderWho19 === "women" ? "three pieces and light kurtis" : "panjabi, pajama and light t-shirts"} are easy to wear. Comfortable picks:<br>`)
      + list19.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? `<br>ঢিলা চাইলে এক size বড় নিন (${elderWho19 === "women" ? "XL পর্যন্ত" : "XXL পর্যন্ত"} আছে), রং হালকা নিলে গরমে আরাম বেশি। বাজেট বা পছন্দের রং বললে ঠিকমতো বেছে দিচ্ছি। ২টা+ পণ্যে delivery ফ্রি।`
            : `<br>Go one size up for a loose fit (${elderWho19 === "women" ? "up to XL" : "up to XXL"}); light colours feel cooler. Free delivery on 2+ items.`);
  }
  // --- Round 5 অষ্টাদশ fix: verify16-এর 2 fallback + আংশিক ---
  // শুভেচ্ছা বার্তা লেখা/যোগ করা (কার্ড শব্দ ছাড়াও — gift wrap note-এ)
  if ((/(শুভেচ্ছা বার্তা|শুভেচ্ছা কার্ড|greeting (message|card|note)|message card)/.test(q)
      && /(লেখা|লিখে|লিখতে|যোগ|দেওয়া|দেবেন|দিতে|add|write|include|যাবে|পারব|হবে|চাই|আছে)/.test(q))
      && !/(কী কিনব|কি কিনব|কোনটা ভালো|কোনটা নেব|সাজেস্ট|suggest)/.test(q)) return bn
    ? "হ্যাঁ, যাবে — checkout-এ <b>gift wrap</b> বেছে note-এর ঘরে যার নামে দিতে চান তাঁর নাম আর <b>শুভেচ্ছা বার্তাটা লিখে দিলেই হবে</b>, প্যাকেটের বাইরে দাম লেখা থাকবে না। সত্যি বলতে, আলাদা ছাপানো কার্ডের কথা Demo তথ্যে দেওয়া নেই — বার্তাটা note থেকেই পৌঁছে দেওয়া হবে। Demo-তে gift wrap ফ্রি।"
    : "Yes — select <b>gift wrap</b> at checkout and write the name and <b>greeting message</b> in the note; no price is written on the packet. Honestly, a separate printed card is not listed in this demo — the message is passed on from your note. Gift wrap is free in this demo.";
  // Order confirm হয়েছে কিনা বুঝব কীভাবে (order করার নিয়ম নয় — অবস্থা বোঝার উপায়)
  if (!idMatch && !phoneMatch
      && ((/(confirm|কনফার্ম)/.test(q)
          && /(হয়েছে|হলো|হয়নি|কিনা|বুঝব|জানব|কীভাবে|কিভাবে|পাইনি|আসেনি|message|মেসেজ)/.test(q))
        || (/(order|অর্ডার)/.test(q) && /(হয়েছে কিনা|হলো কিনা|ঠিকমতো হয়েছে|সফল হয়েছে)/.test(q)))
      && !/(কতক্ষণ|কত সময়|কখন লাগবে|sms|এসএমএস)/.test(q)) return (bn
    ? "বোঝার উপায় তিনটা: <b>১)</b> order শেষ হলে screen-এ <b>order নম্বর</b> দেখা যাবে; <b>২)</b> আমাদের টিম order-এর মোবাইল নম্বরে <b>ফোন করে confirm</b> করবে (সকাল ৯টা – রাত ১০টার মধ্যে order হলে সেদিনই, রাতে হলে পরদিন সকালে) — ওই কলটা পেলেই বুঝবেন confirm হয়েছে; <b>৩)</b> website-এর <b>Track page</b>-এ order নম্বর বা মোবাইল নম্বর দিয়ে অবস্থা দেখা যাবে। কল না পেলে মোবাইলটা চালু রেখে একটু অপেক্ষা করুন, তবু না এলে order নম্বরসহ কল করুন: 01XXX-XXXXXX (Demo)। সত্যি বলতে, Demo-তে আসল SMS পাঠানোর ব্যবস্থা এখনো নেই।"
    : "Three ways to know: <b>1)</b> an <b>order ID</b> appears on screen after ordering; <b>2)</b> our team <b>calls your mobile to confirm</b> (same day for orders between 9 AM and 10 PM, next morning for night orders) — that call means it is confirmed; <b>3)</b> check the status on the <b>Track page</b> with your order ID or mobile number. Honestly, this demo does not send real SMS yet.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);go('track')">${t("track")} →</button>`;
  // মোবাইল নম্বর ভুল হয়েছে/দিয়েছি (দোকানের নম্বর নয় — order-এর নম্বর ঠিক করা)
  if (/(মোবাইল|ফোন|নম্বর|mobile|phone|number)/.test(q) && /(ভুল|wrong|mistake|incorrect)/.test(q)
      && !/(আপনাদের|দোকানের|shop)/.test(q)
      && !/(বিকাশ|নগদ|bkash|nagad|টাকা পাঠি|টাকা পাঠা)/.test(q)) return bn
    ? "সমস্যা নেই — <b>order নম্বরটা নিয়ে কল বা WhatsApp করুন: 01XXX-XXXXXX (Demo)</b>, সকাল ৯টা – রাত ১০টা। পণ্য পাঠানোর আগেই জানালে ভুল নম্বরটা ঠিক করে নতুন নম্বর বসিয়ে দেওয়া হবে, confirm-এর ফোনটাও নতুন নম্বরেই যাবে। Order নম্বর মনে না থাকলে যে নাম/ঠিকানায় order করেছেন সেটা বললেই টিম খুঁজে বের করবে।"
    : "No problem — <b>call or WhatsApp 01XXX-XXXXXX (Demo)</b> with your order ID, 9 AM – 10 PM. If you tell us before dispatch, the wrong number will be corrected and the confirmation call will go to the new number. If you do not remember the order ID, the name/address used for the order is enough for the team to find it.";
  // থ্রি পিসে ওড়না আছে তো (category হিসাব নয় — হ্যাঁ/না স্পষ্ট)
  if (/(থ্রি|three)/.test(q) && /(ওরনা|ওড়না|dupatta)/.test(q)
      && /(আছে|থাকে|সহ|included|include|পাব|হবে|তো|নাকি)/.test(q)
      && !/(গজ|লম্বা|মাপ|কয়|কুর্তি|kurti)/.test(q)){
    const p = match.list.length === 1 && productInCat(match.list[0], "three") ? match.list[0] : null;
    const list = p ? [p] : [...S.products.filter(x => productInCat(x, "three"))].sort((a,b) => b.sold - a.sold).slice(0, 3);
    return (bn
      ? `হ্যাঁ, <b>থ্রি পিসে ওড়না আছেই</b> — থ্রি পিস মানেই <b>কামিজ + সালোয়ার + ওড়না</b> তিনটাই একসঙ্গে, ready-made সেলাই করা সেট${p ? `। <b>${esc(p.bn)}</b>-তেও ওড়না থাকবে, দাম <b>${money(p.price)}</b>, stock ${p.stock} পিস` : ""}। ওড়না সাধারণত <b>২.৫ গজ</b> হয় (সব পণ্যের ওড়নার মাপ Demo data-তে আলাদা করে দেওয়া নেই)। কয়েকটা থ্রি পিস দামসহ:<br>`
      : `Yes, <b>a three piece includes a dupatta</b> — kameez + salwar + dupatta together, ready-made and stitched${p ? `. <b>${esc(p.en)}</b> includes one too, <b>${money(p.price)}</b>` : ""}. The dupatta is usually <b>2.5 yards</b>. A few three pieces:<br>`)
      + list.map(x => `• <b>${esc(pName(x))}</b> — ${money(x.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${x.id})">${t("details")}</button>`).join("<br>")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('three')">${bn ? "সব থ্রি পিস দেখুন" : "See all three pieces"} →</button>`;
  }
  // কোন কোন size আছে (stock হিসাব নয় — size তালিকা, ধরন ধরে)
  if (/(what sizes|which sizes|sizes (are )?(available|do you have)|size (কী কী|কি কি|কোন কোন|তালিকা|list)|কোন কোন size|কী কী size|কি কি size|সাইজ (কী কী|কি কি|কোন কোন|তালিকা))/.test(q)){
    const pool = catHit ? S.products.filter(p => productInCat(p, catHit.id) && p.stock > 0)
                        : S.products.filter(p => p.stock > 0);
    const counts = {};
    pool.forEach(p => (p.sizes || []).forEach(s => { counts[s] = (counts[s] || 0) + 1; }));
    const order = ["M","L","XL","XXL","30","32","34","36","১২ হাত"];
    const lines = order.filter(s => counts[s]).map(s => `<b>${s}</b> (${counts[s]}টা পণ্যে)`);
    if (catHit) return (bn
      ? `${esc(catHit.bn)}-এর size আছে: ${lines.join(", ")}।${catHit.id === "saree" ? " শাড়িতে M/L/XL হয় না, মাপ ১২ হাত।" : catHit.id === "pant" ? " এগুলো কোমরের মাপ (ইঞ্চি)।" : " 3XL size আমাদের সংগ্রহে নেই।"} বুকের মাপ${catHit.id === "pant" ? "/কোমরের মাপ" : ""} জানালে কোন size মানাবে বলে দিতে পারি। Product page-এ Size Guide-ও আছে।`
      : `${esc(catHit.en)} sizes: ${lines.join(", ")}.${catHit.id === "saree" ? " Sarees are 12 haat, not M/L/XL." : catHit.id === "pant" ? " These are waist sizes in inches." : " 3XL is not available."} Share your chest${catHit.id === "pant" ? "/waist" : ""} measurement and I can suggest a size.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);sizeGuide()">Size Guide →</button>`;
    return (bn
      ? `আমাদের size তালিকা ধরন ধরে এমন:<br>• <b>মেয়েদের পোশাক</b> (থ্রি পিস/কুর্তি/গাউন/ব্রাইডাল/সিল্ক): <b>S, M, L, XL</b> — ${counts["M"] || 0}টা পণ্যে<br>• <b>ছেলেদের পোশাক</b> (পাঞ্জাবি/গেঞ্জি/হুডি/পাইজামা/সোয়েটার/জ্যাকেট): <b>S, M, L, XL, XXL</b> — XXL আছে ${counts["XXL"] || 0}টা পণ্যে<br>• <b>প্যান্ট</b>: কোমর <b>28, 30, 32, 34, 36</b> ইঞ্চি<br>• <b>শাড়ি</b>: <b>১২ হাত</b> (M/L/XL হয় না)<br>সত্যি বলতে, <b>3XL size আমাদের সংগ্রহে নেই</b>। বুকের মাপ জানালে কোন size মানাবে বলে দিতে পারি।`
      : `Our sizes by type:<br>• <b>Women's wear</b> (three piece/kurti/gown/bridal/silk): <b>S, M, L, XL</b><br>• <b>Men's wear</b> (panjabi/t-shirt/hoodie/pajama/sweater/jacket): <b>S, M, L, XL, XXL</b> — XXL in ${counts["XXL"] || 0} products<br>• <b>Pants</b>: waist <b>28, 30, 32, 34, 36</b> inches<br>• <b>Sarees</b>: <b>12 haat</b> (no M/L/XL)<br>Honestly, <b>3XL is not available</b>. Share your chest measurement and I can suggest a size.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);sizeGuide()">Size Guide →</button>`;
  }
  // উচ্চতা/ওজন ধরে size পরামর্শ (শুধু উচ্চতা/ওজনে নিশ্চিত নয় — সৎভাবে, বুক/কোমর লাগবে)
  const heightM = q.match(/(\d)\s*(?:ফুট|feet|ft|')\s*(\d{1,2})?/)
    || (() => { const wm = { "চার":4, "পাঁচ":5, "ছয়":6, "সাত":7, "four":4, "five":5, "six":6, "seven":7 };
        const inchW = { "এক":1, "দুই":2, "তিন":3, "চার":4, "পাঁচ":5, "ছয়":6, "সাত":7, "আট":8, "নয়":9, "দশ":10, "এগারো":11,
          "one":1, "two":2, "three":3, "four":4, "five":5, "six":6, "seven":7, "eight":8, "nine":9, "ten":10, "eleven":11 };
        const m = q.match(/(চার|পাঁচ|ছয়|সাত|four|five|six|seven)\s*(?:ফুট|feet|ft)\s*(এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ|এগারো|one|two|three|four|five|six|seven|eight|nine|ten|eleven|\d{1,2})?/);
        return m ? [m[0], wm[m[1]], m[2] ? (inchW[m[2]] ?? m[2]) : ""] : null; })();
  const weightM = q.match(/(\d{2,3})\s*(?:কেজি|kg|kgs|kilogram)/);
  if ((heightM && /(উচ্চতা|height|ফুট|feet|ft|size|সাইজ|কোন|নেব|হবে|মানাবে|লম্বা)/.test(q)
        && !/(কামিজ|ওরনা|ওড়না|হাতা|শারি|শাড়ি)/.test(q))
      || (weightM && /(ওজন|weight|size|সাইজ|কোন|নেব|হবে|মানাবে|হুডি|hoodie|পাঞ্জাবি|গেঞ্জি|কুর্তি|থ্রি)/.test(q)
        && !/(পণ্যের ওজন|জামার ওজন|শারির ওজন|শাড়ির ওজন|হুডির ওজন কত|ওজন কত)/.test(q))){
    const feet = heightM ? Number(heightM[1]) : 0;
    const inch = heightM && heightM[2] ? Number(heightM[2]) : 0;
    const totalInch = feet * 12 + inch;
    const kg = weightM ? Number(weightM[1]) : 0;
    const womenAsk = /(মেয়ে|মহিলা|women|ladies|কুর্তি|থ্রি|গাউন|শারি|শাড়ি)/.test(q)
      && !/(ছেলে|পুরুষ|men|হুডি|পাঞ্জাবি|গেঞ্জি)/.test(q);
    let suggest = "", suggestEn = "";
    if (kg){
      if (kg >= 90){ suggest = womenAsk ? "XL" : "XL/XXL"; suggestEn = suggest; }
      else if (kg >= 80){ suggest = womenAsk ? "L/XL" : "XL"; suggestEn = suggest; }
      else if (kg >= 68){ suggest = "L"; suggestEn = "L"; }
      else if (kg >= 55){ suggest = "M/L"; suggestEn = "M/L"; }
      else { suggest = "M"; suggestEn = "M"; }
    } else if (totalInch){
      if (totalInch >= 71){ suggest = womenAsk ? "XL" : "XL/XXL"; suggestEn = suggest; }
      else if (totalInch >= 68){ suggest = womenAsk ? "L/XL" : "XL"; suggestEn = suggest; }
      else if (totalInch >= 64){ suggest = "L"; suggestEn = "L"; }
      else if (totalInch >= 60){ suggest = "M/L"; suggestEn = "M/L"; }
      else { suggest = "M"; suggestEn = "M"; }
    }
    const sageH = findP(27), charH = findP(28);
    const hoodieNote = /(হুডি|hoodie)/.test(q) && sageH && charH
      ? (bn ? ` হুডির মধ্যে <b>সেজ সবুজ হুডিতে XXL আছে</b> (${money(sageH.price)}), চারকোল হুডি XL পর্যন্ত (${money(charH.price)})।`
            : ` Among hoodies, the <b>sage green hoodie has XXL</b> (${money(sageH.price)}); the charcoal hoodie goes up to XL (${money(charH.price)}).`) : "";
    const panjabiNote = /(পাঞ্জাবি|panjabi)/.test(q)
      ? (bn ? " পাঞ্জাবিতে S–XXL আছে, তবে পাঞ্জাবির লম্বা মাপ (ইঞ্চি) Demo data-তে আলাদা করে লেখা নেই।"
            : " Panjabis come in S–XXL, though panjabi length in inches is not listed in this demo.") : "";
    const who = [totalInch ? (bn ? `উচ্চতা ${feet} ফুট${inch ? " " + inch + " ইঞ্চি" : ""}` : `height ${feet} ft${inch ? " " + inch + " in" : ""}`) : "",
                 kg ? (bn ? `ওজন ${kg} কেজি` : `weight ${kg} kg`) : ""].filter(Boolean).join(", ");
    return (bn
      ? `${who} হলে গড় গড়নে সাধারণত <b>${suggest} size</b> থেকে শুরু করা ভালো${kg && !totalInch ? " — তবে শুধু ওজনে size নিশ্চিত হয় না, উচ্চতা আর বুকের মাপের উপরও নির্ভর করে" : !kg ? " — তবে শুধু উচ্চতায় size নিশ্চিত হয় না, বুকের মাপের উপরও নির্ভর করে" : ""}।${hoodieNote}${panjabiNote} ঠিকমতো বলতে <b>বুকের মাপটা (ইঞ্চি)</b> জানান — শরীরের বুক ৩৬ হলে S, ৩৮ হলে M, ৪০ হলে L, ৪২ হলে XL, ৪৪ হলে XXL মানায় (মেয়েদের পোশাক S–XL, ছেলেদের S–XXL; 3XL নেই)। ঢিলা পছন্দ হলে এক size বড় নিন, size না মিললে ব্যবহার না করা পণ্য ৭ দিনে বদলে নেওয়া যাবে।`
      : `At ${who}, an average build usually starts at <b>size ${suggestEn}</b>${kg && !totalInch ? " — but weight alone does not fix a size; height and chest matter too" : !kg ? " — but height alone does not fix a size; chest measurement matters too" : ""}.${hoodieNote}${panjabiNote} For an exact suggestion, share your <b>chest measurement (inches)</b> — body chest 36 fits S, 38 M, 40 L, 42 XL, 44 XXL (women S–XL, men S–XXL; no 3XL). Go one size up for a loose fit; unused items can be exchanged within 7 days.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);sizeGuide()">Size Guide →</button>`;
  }
  // সম্পর্ক ধরে উপহার/অনুষ্ঠান/বাজেট সাজেশন (মায়ের ঈদ বাজেটে ছেলেদের পণ্য নয়)
  const relWomen = /(মায়ের|মাকে|মা-র|আম্মু|বোন|আপু|স্ত্রী|বউ|খালা|ফুপি|নানী|দাদী|শাশুড়ি)/.test(q)
    || /(^| )মা(র|কে|য়ের)?( জন্য|কে|র জন্য| |$)/.test(q);
  const relMen = /(বাবার|বাবাকে|আব্বু|ভাই|স্বামী|চাচা|মামা|দাদা|নানা)/.test(q)
    || /(^| )বাবা(র|কে)?( জন্য|কে|র জন্য| |$)/.test(q);
  if ((relWomen || relMen)
      && /(উপহার|gift|গিফট|জন্মদিন|ঈদ|eid|বিয়ে|wedding|কী কিনব|কি কিনব|কী দেব|কি দেব|কী নেব|কি নেব|কিনতে চাই|দিতে চাই|বাজেট|budget)/.test(q)
      && !/(ছোট মেয়ে|ছোট ছেলে|বাচ্চা|শিশু|বছরের মেয়ে|বছরের ছেলে)/.test(q)
      && !(match.list.length === 1 && /(দাম কত|price|how much|stock|স্টক)/.test(q))
      && !((/(দাম কত|price কত|how much)/.test(q)) && !/(উপহার|gift|জন্মদিন|ঈদ|বাজেট|budget)/.test(q))){
    const gender = relWomen ? "women" : "men";
    const relWhoBn = /(বোন|আপু)/.test(q) ? "বোনের" : /(স্ত্রী|বউ)/.test(q) ? "স্ত্রীর"
      : /ভাই/.test(q) ? "ভাইয়ের" : /স্বামী/.test(q) ? "স্বামীর"
      : gender === "women" ? "মায়ের" : "বাবার";
    const relWhoEn = /(বোন|আপু)/.test(q) ? "sister" : /(স্ত্রী|বউ)/.test(q) ? "wife"
      : /ভাই/.test(q) ? "brother" : /স্বামী/.test(q) ? "husband"
      : gender === "women" ? "mother" : "father";
    const relBn = /জন্মদিন/.test(q) ? relWhoBn + " জন্মদিনের"
      : /ঈদ|eid/.test(q) ? relWhoBn + " ঈদের"
      : relWhoBn + " জন্য";
    const relEn = /জন্মদিন/.test(q) ? "birthday" : /ঈদ|eid/.test(q) ? "Eid" : "";
    const amtM = q.match(/(?:বাজেট|budget|under|within|মধ্যে)\s*(?:হলো|হচ্ছে|:)?\s*(\d{3,6})/)
      || q.match(/(\d{3,6})\s*(?:টাকায়|টাকাতে|টাকার মধ্যে|টাকা দিয়ে|টাকার|টাকা|taka)/)
      || q.match(/(\d{3,6})\s*(?:মধ্যে|ভিতরে|নিচে)/);
    const wordAmt2 = (() => {
      const ones = { "এক":1, "দুই":2, "তিন":3, "চার":4, "পাঁচ":5, "ছয়":6, "সাত":7, "আট":8, "নয়":9, "দশ":10 };
      if (/(দেড়|দের) হাজার/.test(q)) return 1500;
      if (/(আড়াই|আরাই) হাজার/.test(q)) return 2500;
      const m = q.match(/(এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ|\d+)\s*হাজার/);
      return m ? (ones[m[1]] || Number(m[1])) * 1000 : 0;
    })();
    const amt = amtM ? Number(amtM[1]) : wordAmt2;
    const colorWord = ["লাল","কালো","সাদা","সবুজ","নীল","মেরুন","গোলাপি","হলুদ","ক্রিম","নেভি","ধূসর","টিল","সোনালি","আকাশি"]
      .find(c => q.includes(c));
    let pool = S.products.filter(p => p.gender === gender && p.stock > 0);
    if (catHit) pool = pool.filter(p => productInCat(p, catHit.id));
    if (colorWord){
      const cp = pool.filter(p => aiNorm(p.bn).includes(colorWord)
        || (p.colors || []).some(c => aiNorm(c).includes(colorWord)));
      if (cp.length) pool = cp;
    }
    if (amt) pool = pool.filter(p => p.price <= amt);
    const catWeight = gender === "women"
      ? { saree:5, three:5, kurti:4, silk:3, summer:2, gown:1, bridal:0 }
      : (/ঈদ|eid|জন্মদিন/.test(q)
          ? { panjabi:6, tshirt:3, hoodie:3, pant:2, winter:2, summer:2, pajama:1 }
          : { panjabi:4, tshirt:3, hoodie:3, pant:3, winter:2, summer:2, pajama:1 });
    const ranked = [...pool].sort((a,b) =>
      ((catWeight[b.cat] || 0) * 1000 + b.sold) - ((catWeight[a.cat] || 0) * 1000 + a.sold));
    // একই ধরনের পোশাকই সব নয় — category মিলিয়ে বৈচিত্র্য (মায়ের তালিকায় শাড়িও আসবে)
    const list = [], perCat = {};
    for (const p of ranked){
      if (list.length >= 4) break;
      if ((perCat[p.cat] || 0) >= 2 && !catHit) continue;
      list.push(p); perCat[p.cat] = (perCat[p.cat] || 0) + 1;
    }
    for (const p of ranked){ if (list.length >= 4) break; if (!list.includes(p)) list.push(p); }
    if (!list.length){
      const cheapest = [...S.products.filter(p => p.gender === gender && (!catHit || productInCat(p, catHit.id)))]
        .sort((a,b) => a.price - b.price)[0];
      return bn
        ? `সত্যি বলতে, <b>${amt ? money(amt) + " বাজেটে " : ""}${relBn} উপহার দেওয়ার মতো ${catHit ? esc(catHit.bn) + " " : ""}পণ্য এখন নেই</b>${cheapest ? ` — সবচেয়ে কম দামেরটা <b>${esc(cheapest.bn)}</b>, ${money(cheapest.price)}` : ""}। বাজেট একটু বাড়ালে বা অন্য ধরনের পোশাক দেখলে সাজিয়ে দিচ্ছি। WELCOME10 coupon-এ ১০% ছাড়ও আছে।`
        : `Honestly, <b>nothing fits ${amt ? "a " + money(amt) + " " : "that "}${relEn ? relEn + " " : ""}gift budget</b> right now${cheapest ? ` — the cheapest is <b>${esc(cheapest.en)}</b>, ${money(cheapest.price)}` : ""}. WELCOME10 gives 10% off.`;
    }
    return (bn
      ? `${relBn} উপহার হিসেবে ${amt ? `<b>${money(amt)} বাজেটের মধ্যে</b> ` : ""}${catHit ? esc(catHit.bn) + "-এর মধ্যে " : ""}এগুলো সবচেয়ে মানানসই (${gender === "women" ? "মেয়েদের" : "ছেলেদের"} পোশাকই বেছে দিলাম):<br>`
      : `Best ${relEn ? relEn + " " : ""}gift picks ${amt ? `within <b>${money(amt)}</b> ` : ""}for your ${relWhoEn}${catHit ? " in " + esc(catHit.en) : ""}:<br>`)
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? `<br>Checkout-এ gift wrap বেছে শুভেচ্ছা বার্তা note-এ লিখে দিতে পারবেন, প্যাকেটে দাম লেখা থাকবে না।${catHit && catHit.id === "panjabi" ? " পাঞ্জাবির size S–XXL আছে — " + relWhoBn + " বুকের মাপ জানালে size-টাও বলে দিচ্ছি।" : ""} ২টা+ পণ্যে delivery ফ্রি, WELCOME10 coupon-এ ১০% ছাড়।`
            : `<br>Gift wrap is available at checkout with a greeting note and no price on the packet.${catHit && catHit.id === "panjabi" ? " Panjabi sizes run S–XXL — share his chest measurement for a size suggestion." : ""} Free delivery on 2+ items, 10% off with WELCOME10.`);
  }
  // --- Round 5 সপ্তদশ fix: verify15-এর 3 fallback + বৈশিষ্ট্য/পরিমাণ/আংশিক ---
  // ঘামের দাগ (গ্যারান্টি বানানো নয় — কাপড়/ধোয়ার সৎ উত্তর)
  if (/ঘাম|\bsweat\b|sweaty/.test(q)){
    const teeMin = Math.min(...S.products.filter(p => productInCat(p, "tshirt")).map(p => p.price));
    const kurtiMin = Math.min(...S.products.filter(p => productInCat(p, "kurti")).map(p => p.price));
    return bn
    ? `ঘামের দাগ নিয়ে সত্যি বলতে, <b>কোনো পোশাকেই ঘামের দাগ একদম পড়বে না — এমন গ্যারান্টি Demo তথ্যে নেই</b>। তবে আমাদের বেশিরভাগ পোশাক কটন/কটন-মিক্স, ঘাম শোষণ করে বলে দাগ কম বোঝা যায়, আর হালকা রঙে (সাদা/ক্রিম/হালকা সবুজ) দাগ সবচেয়ে কম চোখে পড়ে। পরার পর ঠান্ডা পানিতে হালকা detergent-এ ধুয়ে ছায়ায় শুকালে সাধারণত দাগ থাকে না; ঘামে ভিজিয়ে অনেকক্ষণ ফেলে রাখলে দাগ বসতে পারে। গরমের জন্য হালকা কটন গেঞ্জি (${money(teeMin)} থেকে) আর হালকা কুর্তি (${money(kurtiMin)} থেকে) আছে।`
    : `Honestly, <b>no garment comes with a guarantee against sweat stains</b> in this demo. Most of our clothes are cotton or cotton-mix, which absorbs sweat, and stains show least on light colours (white/cream/light green). Wash in cold water with mild detergent after wearing and dry in shade; leaving sweat-soaked clothes unwashed can set stains. Light summer cotton t-shirts start at ${money(teeMin)}, light kurtis at ${money(kurtiMin)}.`;
  }
  // ছবিসহ review (form-এ ছবি upload নেই — সৎ উত্তর, লেখা review আছে)
  if (/(ছবিসহ|ছবি সহ|ছবি দিয়ে|photo)/.test(q) && /(review|রিভিউ)/.test(q)) return bn
    ? "সত্যি বলতে, <b>ছবিসহ রিভিউ (review) দেওয়ার ব্যবস্থা এখন website-এ নেই</b> — product page-এর review form-এ নাম, star আর লেখা অভিজ্ঞতা দেওয়া যায়, ছবি upload-এর ঘর নেই। চাইলে পণ্য হাতে পেয়ে ছবি তুলে WhatsApp-এ পাঠাতে পারেন (01XXX-XXXXXX, Demo), টিম দেখে নেবে। লেখা review দিলে সেটা product page-এই দেখা যাবে।"
    : "Honestly, <b>photo reviews are not supported yet</b> — the review form on each product page takes your name, stars and written experience, with no photo upload. You can send a photo on WhatsApp (01XXX-XXXXXX, Demo) after delivery. Written reviews appear on the product page.";
  // review লিখলে ছাড় (review-এর বদলে ছাড়ের অফার নেই — সৎ উত্তর)
  if (/(review|রিভিউ)/.test(q) && /(ছাড়|discount|অফার|offer)/.test(q)) return bn
    ? "সত্যি বলতে, <b>review লিখলে ছাড় পাওয়ার কোনো অফার এখন নেই</b> — review সবার জন্য খোলা, ছাড়ের সঙ্গে জোড়া নয়। তবে সবার জন্যই WELCOME10 coupon-এ ১০% ছাড়, EID15-এ ১৫% ছাড় আর ২টা+ পণ্যে delivery ফ্রি আছে। পণ্য ভালো লাগলে product page-এ review লিখে জানাবেন, খুশি হব।"
    : "Honestly, <b>there is no discount for writing a review</b>. Everyone can use WELCOME10 for 10% off, EID15 for 15% off, and free delivery on 2+ items. A written review on the product page is still very welcome.";
  // review দেওয়া যাবে কিনা (product page-এর form-এ লেখা review)
  if (/(review|রিভিউ)/.test(q) && /(দেওয়া|দিতে|লেখা|লিখতে|write|give|post)/.test(q)) return bn
    ? "হ্যাঁ, <b>review দেওয়া যাবে</b> — যে পণ্যটা কিনেছেন তার product page-এর নিচে review form আছে, সেখানে নাম, star আর লেখা অভিজ্ঞতা দিলেই review-টা ওই page-এ দেখা যাবে। ছবিসহ review-এর ঘর এখন নেই, চাইলে ছবি WhatsApp-এ পাঠাতে পারেন (01XXX-XXXXXX, Demo)।"
    : "Yes, <b>you can write a review</b> — each product page has a review form for your name, stars and written experience, and it appears on that page. Photo reviews are not supported yet; you can send a photo on WhatsApp (01XXX-XXXXXX, Demo).";
  // order-এর ছবি পাঠানো (প্যাকেটের ছবির ব্যবস্থা নেই — tracking/gallery)
  if (/(order|অর্ডার)/.test(q) && /ছবি|photo/.test(q) && /(পাঠা|দেখ|আমার|send)/.test(q)) return bn
    ? "সত্যি বলতে, <b>আপনার order-এর প্যাকেটের ছবি তুলে পাঠানোর ব্যবস্থা Demo-তে নেই</b>। Order কোন অবস্থায় আছে সেটা Track page-এ order নম্বর বা মোবাইল নম্বর দিয়ে দেখা যাবে, আর পণ্যের ছবি product page-এর gallery-তে বড় করে (zoom করেও) দেখা যায় — delivery-র সময় পণ্য সেই ছবির সঙ্গে মিলিয়ে দেখে তারপর টাকা দেবেন।"
    : "Honestly, <b>we do not send photos of your packed order</b> in this demo. Track its status on the Track page with your order ID or mobile number, and see product photos (with zoom) in the gallery on the product page — check the item against the photo at delivery before paying.";
  // ভাড়া (ভাড়া দেওয়া হয় না — শুধু বিক্রি, স্পষ্ট উত্তর)
  if (/(ভারা|ভাড়া|rent|rental)/.test(q) && (catHit || match.list.length || /(পোশাক|শাড়ি|শারি|লেহেঙ্গা|ব্রাইডাল|গাউন|পাঞ্জাবি|কুর্তি|থ্রি|হুডি|dress|outfit)/.test(q))){
    const list = S.products.filter(p => productInCat(p, "bridal")).sort((a,b) => a.price - b.price).slice(0, 3);
    return (bn ? "স্পষ্ট করে বলছি — <b>আমরা পোশাক ভাড়া দিই না, শুধু বিক্রি করি</b>। তাই লেহেঙ্গা/ব্রাইডাল পোশাকও কিনেই নিতে হবে। ব্রাইডাল collection-এর কয়েকটা দামসহ:<br>"
               : "To be clear — <b>we do not rent clothes, we only sell them</b>, including bridal outfits. Some bridal prices:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>ক্যাশ অন ডেলিভারিতে পণ্য দেখে টাকা দিতে পারবেন, WELCOME10 coupon-এ ১০% ছাড়ও আছে।"
            : "<br>Pay cash on delivery after checking, with 10% off using WELCOME10.");
  }
  // থ্রি পিস/পোশাক সেলাই করা নাকি শুধু কাপড় (ready-made সেলাই করা)
  if (/(সেলাই করা|সেলাই করানো|ready|রেডি|থান কাপড়|শুধু কাপড়)/.test(q) && (catHit || /(থ্রি|কুর্তি|পাঞ্জাবি|পোশাক|জামা)/.test(q))) return bn
    ? "আমাদের পোশাক <b>ready-made, সেলাই করাই থাকে</b> — শুধু থান কাপড় নয়, আলাদা করে সেলাই করাতে হবে না। থ্রি পিসে কামিজ+সালোয়ার+ওড়না তিনটাই সেলাই করা সেট হিসেবে আসে, শুধু নিজের size-টা (S/M/L/XL) বেছে order করলেই হবে। শাড়ির সঙ্গে blouse piece থাকে, সেটা নিজের মাপে সেলাই করিয়ে নিতে হয়।"
    : "Our clothes are <b>ready-made and already stitched</b> — not loose fabric. A three piece comes as a stitched kamiz+salwar+dupatta set; just pick your size (S/M/L/XL). Sarees include a blouse piece to stitch to your own measurement.";
  // পণ্যের বৈশিষ্ট্য: পাঞ্জাবির গলার কাজ
  if (/গলা/.test(q) && (catHit && catHit.id === "panjabi" || match.list.some(p => productInCat(p, "panjabi")) || /পাঞ্জাবি/.test(q))){
    const list = S.products.filter(p => productInCat(p, "panjabi"));
    return (bn ? "পাঞ্জাবির গলার কাজের কথা বললে — <b>আইভরি সোনালি এমব্রয়ডারি পাঞ্জাবিতে</b> গলায় সোনালি এমব্রয়ডারি কাজ আছে, আর <b>গাঢ় সবুজ প্রিমিয়াম পাঞ্জাবির</b> বিবরণেও গলায় এমব্রয়ডারি কাজের কথা লেখা আছে (Demo তথ্য)। দুটোই প্রিমিয়াম কটন, Regular fit:<br>"
               : "About the neck work — the <b>ivory gold-embroidery panjabi</b> has gold embroidery at the neck, and the <b>deep green premium panjabi</b> also lists neck embroidery (demo details). Both are premium cotton, regular fit:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (stock ${p.stock} পিস) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // পণ্যের বৈশিষ্ট্য: শাড়ির বহর/প্রস্থ
  if (/(বহর|প্রস্থ|চওরা|চওড়া|width)/.test(q) && (catHit && catHit.id === "saree" || /শাড়ি|শারি|saree/.test(q))) return bn
    ? "আমাদের সব শাড়ির <b>বহর ৪৬ ইঞ্চি</b>, লম্বা <b>১২ হাত</b>, সঙ্গে blouse piece থাকে — জামদানি, লাল সিল্ক আর ব্রাইডাল শাড়ি, তিনটারই মাপ একই লেখা আছে product page-এ (Demo মাপ)।"
    : "All our sarees are <b>46 inches wide</b> and <b>12 haat long</b>, with a blouse piece included — Jamdani, red silk and bridal alike (demo measurements).";
  // পণ্যের বৈশিষ্ট্য: জ্যাকেটে জিপার / হুডিতে চেইন-জিপার
  if (/(চেইন|জিপার|zipper|zip)/.test(q) && /জ্যাকেট|jacket/.test(q)){
    const p = S.products.find(x => x.id === 36);
    return (bn ? `হ্যাঁ, <b>${esc(p.bn)}</b>-এ <b>জিপারসহ</b> বলে বিবরণে লেখা আছে — প্যাডেড জ্যাকেট কাপড়, Regular fit, দাম <b>${money(p.price)}</b>, stock ${p.stock} পিস।`
               : `Yes, the <b>${esc(p.en)}</b> is listed <b>with a zipper</b> — padded jacket fabric, regular fit, <b>${money(p.price)}</b>.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`;
  }
  if (/(চেইন|জিপার|zipper|zip)/.test(q) && (catHit && catHit.id === "hoodie" || /হুডি|hoodie/.test(q))){
    const list = S.products.filter(p => productInCat(p, "hoodie"));
    const jacketP = findP(36);
    return (bn ? `সত্যি বলতে, <b>হুডিতে চেইন/জিপার আছে বলে Demo বিবরণে লেখা নেই</b> — সেজ হুডিতে ক্যাঙ্গারু পকেট আর চারকোল হুডিতে হুডে ড্রস্ট্রিংয়ের কথা লেখা আছে, দুটোই মাথা গলিয়ে পরার (pullover) ধরনের। জিপারসহ গরম পোশাক চাইলে শীতের জ্যাকেটটা দেখতে পারেন (${jacketP ? money(jacketP.price) : ""})।<br>`
               : `Honestly, <b>the demo details do not mention a chain/zipper on the hoodies</b> — the sage hoodie lists a kangaroo pocket and the charcoal one a drawstring hood; both are pullover style. For a zipper, see the winter jacket (${jacketP ? money(jacketP.price) : ""}).<br>`)
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // পণ্যের বৈশিষ্ট্য: প্যান্টে বেল্ট (বেল্ট আলাদা বিক্রি নয় — প্যান্টের সঙ্গে আসে না)
  if (/(বেল্ট|belt)/.test(q) && (catHit && catHit.id === "pant" || /প্যান্ট|pant/.test(q))){
    const list = S.products.filter(p => productInCat(p, "pant"));
    return (bn ? "সত্যি বলতে, <b>প্যান্টের সঙ্গে বেল্ট দেওয়া হয় না</b>, আর আলাদা বেল্টও আমাদের সংগ্রহে নেই — Nejjo Fashion-এ শুধু পোশাক বিক্রি হয়। প্যান্ট দুটোর কোমর size 30/32/34/36, ঠিক কোমরেরটা নিলে বেল্ট ছাড়াই বসবে:<br>"
               : "Honestly, <b>a belt is not included with the pants</b>, and belts are not sold separately — we sell clothing only. Both pants come in waist 30/32/34/36:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // লেগিংস (আলাদা লেগিংস সংগ্রহে নেই)
  if (/লেগিংস|leggings/.test(q)){
    const list = S.products.filter(p => productInCat(p, "kurti")).sort((a,b) => a.price - b.price).slice(0, 3);
    return (bn ? "সত্যি বলতে, <b>আলাদা লেগিংস আমাদের সংগ্রহে এখন নেই</b>, কুর্তির সঙ্গেও লেগিংস সেট হিসেবে আসে না। কুর্তির সঙ্গে পরার জন্য সালোয়ারসহ থ্রি পিস নিতে পারেন, অথবা শুধু কুর্তি:<br>"
               : "Honestly, <b>leggings are not in our collection yet</b> and do not come as a set with kurtis. A three piece includes a salwar, or see kurtis on their own:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // গাউন পার্টিতে / কুর্তি অফিসে পরা যাবে কিনা
  if (catHit && catHit.id === "gown" && /(পার্টি|party|অনুষ্ঠান|দাওয়াত)/.test(q)
      && !(match.list.length === 1 && /(দাম|price|how much|stock|স্টক|কত টাকা)/.test(q))){
    const list = S.products.filter(p => productInCat(p, "gown")).sort((a,b) => b.sold - a.sold).slice(0, 3);
    return (bn ? "হ্যাঁ, গাউন পার্টি/অনুষ্ঠানের জন্যই — লম্বা ঝুল আর সুন্দর fall, বিশেষ দিনে চোখে পড়বে। টিল সবুজটা তো নামেই <b>পার্টি গাউন</b>:<br>"
               : "Yes, gowns are made for parties and occasions — long length with a beautiful fall. The teal one is literally a <b>party gown</b>:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  if (catHit && catHit.id === "kurti" && /(অফিস|office|ক্লাস|class|কাজে)/.test(q)
      && !(match.list.length === 1 && /(দাম|price|how much|stock|স্টক|কত টাকা)/.test(q))){
    const list = S.products.filter(p => productInCat(p, "kurti")).sort((a,b) => a.price - b.price).slice(0, 3);
    return (bn ? "হ্যাঁ, কুর্তি অফিসে পরার জন্য খুবই মানানসই — হালকা কটন, আরামদায়ক, সারাদিন পরে থাকা যায়। অফিসের জন্য হালকা রঙেরগুলো আগে দেখুন:<br>"
               : "Yes, kurtis work very well for the office — light cotton and comfortable all day. Lighter colours first:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // পাইজামা বাইরে পরে যাওয়া
  if (catHit && catHit.id === "pajama" && /(বাইরে|বাইরের|রাস্তা|বাজার|outside)/.test(q)){
    const list = S.products.filter(p => productInCat(p, "pajama"));
    const chinoP = findP(29), formalP = findP(30);
    return (bn ? `পাইজামা মূলত <b>বাসায় আরামের জন্য</b> — নরম কটন, elastic কোমর। কাছাকাছি বাইরে (বাজার/হাঁটতে) পরে যাওয়া যাবে, তবে অফিস/দাওয়াতের মতো জায়গায় প্যান্টই মানাবে (চিনো ${chinoP ? money(chinoP.price) : ""}, ফরমাল ${formalP ? money(formalP.price) : ""})। পাইজামা দুটো:<br>`
               : `Pajamas are mainly <b>for comfort at home</b> — soft cotton, elastic waist. Fine for nearby errands, but pants suit office/invitations better (chino ${chinoP ? money(chinoP.price) : ""}, formal ${formalP ? money(formalP.price) : ""}). The pajamas:<br>`)
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // সোয়েটার ধুলে বড়/ঢিলা হয়ে যাওয়া
  if (/সোয়েটার|sweater/.test(q) && /(ধুলে|ধোয়ার|ধুয়ে|wash)/.test(q) && /(বর|বড়|ঢিলা|লম্বা|stretch|টান)/.test(q)){
    const p = S.products.find(x => x.id === 35);
    return (bn ? `নিট সোয়েটার <b>গরম পানিতে ধুলে বা ঝুলিয়ে শুকালে ঢিলা/বড় হয়ে যেতে পারে</b> — এটা নিট কাপড়ের সাধারণ ধর্ম। ঠান্ডা পানিতে হালকা detergent-এ হাতে আলতো করে ধুয়ে, পানি ঝরিয়ে সমান করে (flat) ছায়ায় শুকালে মাপ ঠিক থাকবে। সত্যি বলতে, মাপ একদম বদলাবে না এমন গ্যারান্টি Demo তথ্যে নেই। <b>${esc(p.bn)}</b> — ${money(p.price)}।`
               : `A knit sweater <b>can stretch if washed in hot water or hung to dry</b> — that is normal for knit fabric. Hand-wash gently in cold water with mild detergent and dry flat in shade to keep the shape. Honestly, there is no no-stretch guarantee in this demo. <b>${esc(p.en)}</b> — ${money(p.price)}.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`;
  }
  // জ্যাকেটে পানি ঢোকা / waterproof
  if (/জ্যাকেট|jacket/.test(q) && /(পানি|waterproof|বৃষ্টি|ভিজ)/.test(q)){
    const p = S.products.find(x => x.id === 36);
    return (bn ? `সত্যি বলতে, <b>${esc(p.bn)}</b>-কে <b>waterproof বলে Demo বিবরণে লেখা নেই</b> — এটা প্যাডেড জ্যাকেট কাপড়ের, শীত আটকানোর জন্য। হালকা বৃষ্টি/কুয়াশায় চলবে, কিন্তু ভারী বৃষ্টিতে অনেকক্ষণ ভিজলে পানি ঢুকতে পারে। দাম <b>${money(p.price)}</b>, জিপারসহ, stock ${p.stock} পিস।`
               : `Honestly, the <b>${esc(p.en)}</b> is <b>not listed as waterproof</b> in the demo details — it is padded jacket fabric for warmth. Light rain or fog is fine, but heavy rain for long can soak through. <b>${money(p.price)}</b>, with zipper.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`;
  }
  // গরমে থ্রি পিসে আরাম
  if (catHit && catHit.id === "three" && /(গরমে|গরমের|গরম)/.test(q) && /(আরাম|পরতে|পরব|হবে|চলবে)/.test(q)){
    const p = S.products.find(x => x.id === 18), k = S.products.find(x => x.id === 37);
    return (bn ? `গরমে থ্রি পিস পরা যাবে, তবে কাপড় বুঝে নিন — <b>${esc(p.bn)}</b> কটন বলে গরমে তুলনামূলক আরামদায়ক (${money(p.price)})। জর্জেট-মিক্সেরগুলো গরমে একটু ভারী লাগতে পারে। খুব গরমের দিনের জন্য <b>${esc(k.bn)}</b> (${money(k.price)}) আরো হালকা।`
               : `Three pieces work in summer if you pick the fabric — the <b>${esc(p.en)}</b> is cotton, so comparatively comfortable (${money(p.price)}). Georgette-mix ones can feel heavier in heat. For very hot days the <b>${esc(k.en)}</b> (${money(k.price)}) is lighter.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>
         <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${k.id})">${t("details")} →</button>`;
  }
  // রঙিন আর সাদা পোশাক একসঙ্গে ধোয়া
  if (/সাদা|white/.test(q) && /(ধোয়া|ধুতে|ধুয়ে|wash)/.test(q) && /(রঙিন|রঙের|অন্য রং|একসঙ্গে|একসাথে|together)/.test(q)) return bn
    ? "না, <b>রঙিন পোশাক সাদা পোশাকের সঙ্গে একসঙ্গে ধোবেন না</b> — রঙিন কাপড় থেকে রং উঠে সাদাটা নষ্ট হতে পারে, বিশেষ করে প্রথম কয়েক ধোয়ায়। সাদা আলাদা, রঙিন আলাদা করে ঠান্ডা পানিতে হালকা detergent-এ ধুয়ে ছায়ায় শুকান — তাহলেই দুটোরই রং ঠিক থাকবে।"
    : "No, <b>do not wash coloured clothes together with white ones</b> — colour can transfer onto the white fabric, especially in the first few washes. Wash whites and colours separately in cold water with mild detergent and dry in shade.";
  // শীতে শাড়ির সঙ্গে কী পরা যায়
  if (/শীত|winter/.test(q) && /শাড়ি|শারি|saree/.test(q) && /(সঙ্গে|সাথে|কী পরব|কি পরব|কী পরা|কি পরা|উপরে)/.test(q)){
    const list = S.products.filter(p => productInCat(p, "saree")).sort((a,b) => a.price - b.price);
    return (bn ? "শীতে শাড়ির উপরে সাধারণত <b>শাল, হালকা সোয়েটার বা জ্যাকেট</b> পরা হয়। সত্যি বলতে, আমাদের শীতের collection-এ এখন ছেলেদের হুডি/সোয়েটার/জ্যাকেট আছে, <b>মেয়েদের শাল আলাদা করে সংগ্রহে নেই</b>। শাড়ি তিনটা দামসহ:<br>"
               : "In winter people usually wear a <b>shawl, light sweater or jacket</b> over a saree. Honestly, our winter collection currently has men's hoodies/sweaters/jackets and <b>no women's shawl yet</b>. The sarees:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // বিয়েতে পাঞ্জাবির রং সাজেশন
  if (/বিয়ে|বিয়ের|wedding/.test(q) && /পাঞ্জাবি|panjabi/.test(q) && /(রং|রঙ|কোনটা|কোন|ভালো|মানাবে)/.test(q)){
    const list = S.products.filter(p => productInCat(p, "panjabi"));
    return (bn ? "বিয়েতে পাঞ্জাবির রং হিসেবে <b>আইভরি/সাদা সোনালি কাজেরটা</b> সবচেয়ে মানানসই — ছবিতেও সুন্দর আসে। গাঢ় রং পছন্দ হলে <b>গাঢ় সবুজটাও</b> বিয়ের সাজে ভালো লাগবে:<br>"
               : "For a wedding, the <b>ivory/white panjabi with gold work</b> suits best and photographs well. If you prefer a deep colour, the <b>deep green</b> also works:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (রং: ${esc(p.colors.join(", "))}) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // এক category / নির্দিষ্ট পণ্য পরিমাণসহ মোট (চারটা গেঞ্জি নিলে কত পড়বে)
  const qtyTotalM = q.match(/(এক|দুই|দু|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ|\d+)\s*(টা|টি|পিস)/);
  const catsPresent = ["saree","three","panjabi","tshirt","hoodie","pant","kurti","gown","bridal","silk","pajama"]
    .filter(id => AI_CAT_WORDS[id].some(w => q.includes(aiNorm(w))));
  if (qtyTotalM && (catHit || match.list.length === 1) && catsPresent.length <= 1
      && /(নিলে|কিনলে|নেওয়া|কিনতে|নেব|কিনব)/.test(q)
      && /(কত পড়বে|কত পরবে|কত হবে|কত টাকা|কত লাগবে|মোট)/.test(q)
      && !/(ছাড়|discount|delivery.*ফ্রি|ফ্রি.*delivery|পাইকারি)/.test(q)){
    const qtyWords = { "এক":1, "দুই":2, "দু":2, "তিন":3, "চার":4, "পাঁচ":5, "ছয়":6, "সাত":7, "আট":8, "নয়":9, "দশ":10 };
    const qty = qtyWords[qtyTotalM[1]] || Number(qtyTotalM[1]) || 1;
    if (qty >= 2 || match.list.length === 1){
      const delFree = qty >= 2;
      if (match.list.length === 1){
        const p = match.list[0];
        return (bn ? `<b>${esc(p.bn)}</b> ${qty}টা নিলে পড়বে ${money(p.price)} × ${qty} = <b>মোট ${money(p.price * qty)}</b>${delFree ? ", আর ২টা+ পণ্য বলে <b>delivery সম্পূর্ণ ফ্রি</b>" : `, delivery ঢাকায় ${money(S.settings.deliveryIn)} / বাইরে ${money(S.settings.deliveryOut)} আলাদা`}। WELCOME10 coupon-এ আরো ১০% ছাড় পাবেন।`
                   : `${qty}× <b>${esc(p.en)}</b> = ${money(p.price)} × ${qty} = <b>total ${money(p.price * qty)}</b>${delFree ? ", with <b>free delivery</b> (2+ items)" : ""}. WELCOME10 gives another 10% off.`)
          + `<br><button class="mini-btn tap44" onclick="toggleChat(false);orderNow(${p.id})">${t("orderNow")}</button>`;
      }
      const list = S.products.filter(p => productInCat(p, catHit.id) && p.stock > 0).sort((a,b) => a.price - b.price);
      return (bn ? `${esc(catHit.bn)} ${qty}টা নিলে মডেল অনুযায়ী মোট পড়বে (২টা+ পণ্যে <b>delivery ফ্রি</b>):<br>`
                 : `${qty}× ${esc(catHit.en)} totals by model (<b>free delivery</b> on 2+ items):<br>`)
        + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} × ${qty} = <b>মোট ${money(p.price * qty)}</b> <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
        + (bn ? "<br>একই মডেলের আলাদা রং মিলিয়েও নেওয়া যাবে, WELCOME10 coupon-এ আরো ১০% ছাড়।"
              : "<br>You can mix colours of the same model; WELCOME10 gives another 10% off.");
    }
  }
  // delivery-র খুঁটিনাটি: বাসা চিনতে না পারলে / চর-পাহাড়ি / বাসায় না থাকলে / অফিসের ঠিকানা
  if (/(চিনতে|খুঁজে)/.test(q) && /(না পার|পারবে না|পারেন না|সমস্যা|কী হবে|কি হবে)/.test(q)) return bn
    ? "চিন্তা নেই — <b>delivery man বাসা চিনতে/খুঁজে না পেলে আপনার মোবাইলে ফোন করে</b> ঠিকানা বুঝে নেবেন। Order-এর সময় ঠিকানায় বাসা/হোল্ডিং নম্বর, রোড আর কাছের পরিচিত জায়গা (landmark) note-এ লিখে দিলে আরো সহজ হবে। মোবাইলটা চালু রাখবেন, পণ্য হাতে পেয়ে দেখে তারপর টাকা দেবেন।"
    : "No worry — <b>if the delivery man cannot find your home, he will call your mobile</b> for directions. Adding house/holding number, road and a nearby landmark in the order note helps. Keep your phone on; pay after checking the product.";
  if (/(চর|পাহারি|পাহাড়ি|পার্বত্য|দুর্গম|হাওর|দ্বীপ)/.test(q) && /(delivery|ডেলিভারি|পাঠা|পাব|হয়|যাবে)/.test(q)) return bn
    ? `হ্যাঁ, <b>সারা দেশেই delivery হয়</b> — চর/পাহাড়ি/দুর্গম এলাকাতেও পাঠানো হয়। তবে সত্যি বলতে, ওসব এলাকায় পৌঁছাতে সাধারণ ২–৪ দিনের চেয়ে <b>একটু বেশি সময় লাগতে পারে</b>, নির্দিষ্ট দিনের গ্যারান্টি Demo-তে নেই। Delivery charge ঢাকার বাইরের হিসেবে <b>${money(S.settings.deliveryOut)}</b> (২টা+ পণ্যে ফ্রি)। Order confirm-এর ফোনে এলাকার কথা জানালে সময়টা বলে দেওয়া হবে।`
    : `Yes, <b>we deliver nationwide</b>, including char/hilly/remote areas. Honestly, those areas can take <b>a bit longer than the usual 2–4 days</b> and there is no fixed-day guarantee in this demo. Charge is the outside-Dhaka rate <b>${money(S.settings.deliveryOut)}</b> (free on 2+ items).`;
  if (/(বাসায় না থাক|বাসায় না থাক|কেউ না থাক|না থাকলে)/.test(q) && /(delivery|ডেলিভারি|পণ্য|order|অর্ডার|কী হবে|কি হবে)/.test(q)) return bn
    ? "Delivery-র দিন <b>বাসায় না থাকলে</b> delivery man আগে ফোন করবেন — তখন সময় বদলে নেওয়া যাবে, অথবা বাসার অন্য কেউ পণ্য দেখে টাকা দিয়ে নিতে পারবেন (COD হলে)। সত্যি বলতে, কয়বার আবার আসা হবে সেই নির্দিষ্ট নিয়ম Demo তথ্যে লেখা নেই, তাই order-এর সময় note-এ সুবিধাজনক সময়টা লিখে দিলে ভালো হয়। Checkout-এ delivery-র সময় (সকাল/বিকাল) বেছে নেওয়াও যায়।"
    : "If you are <b>not home on the delivery day</b>, the delivery man calls first — you can reschedule, or someone else at home can check and pay (for COD). Honestly, the exact number of re-attempts is not listed in this demo, so note a convenient time in your order. You can also pick a delivery slot at checkout.";
  if (/(অফিসের ঠিকানা|অফিসে delivery|অফিসে পাঠা|office)/.test(q) && /(delivery|ডেলিভারি|পাঠা|দেওয়া|যাবে|ঠিকানা)/.test(q)
      && !/(কুর্তি|kurti|পোশাক|পরার|পরব)/.test(q)) return bn
    ? `হ্যাঁ, <b>অফিসের ঠিকানায়ও delivery দেওয়া যাবে</b> — order-এর ঠিকানায় অফিসের নাম, ফ্লোর/রুম আর এলাকা স্পষ্ট করে লিখে দেবেন, মোবাইল নম্বরটা নিজেরটাই দেবেন যাতে delivery man ফোন করে পৌঁছে দিতে পারেন। Charge একই: ঢাকায় ${money(S.settings.deliveryIn)}, বাইরে ${money(S.settings.deliveryOut)} (২টা+ পণ্যে ফ্রি)। Checkout-এ সকাল/বিকালের slot বেছে অফিসের সময়ের সঙ্গে মেলাতে পারবেন।`
    : `Yes, <b>delivery to an office address is fine</b> — write the office name, floor/room and area clearly, with your own mobile number. Same charge: Dhaka ${money(S.settings.deliveryIn)}, outside ${money(S.settings.deliveryOut)} (free on 2+ items). Pick a morning/evening slot at checkout to match office hours.`;
  // payment-এর খুঁটিনাটি: অর্ধেক অগ্রিম / ভুল নম্বরে বিকাশ / delivery-র সময় কার্ড
  if (/(অর্ধেক|আংশিক|half)/.test(q) && /(বিকাশ|নগদ|bkash|nagad|payment|টাকা|অগ্রিম)/.test(q)) return bn
    ? "সত্যি বলতে, <b>অর্ধেক এখন বাকি পরে — এই ভাগ করে payment-এর ব্যবস্থা Demo checkout-এ নেই</b>। হয় পুরোটা <b>ক্যাশ অন ডেলিভারি</b> (পণ্য হাতে পেয়ে টাকা, অগ্রিম লাগবে না), নয়তো পুরোটা বিকাশ/নগদ/কার্ডে অগ্রিম। অগ্রিম ছাড়াই নিশ্চিন্তে নিতে চাইলে COD-ই সবচেয়ে সহজ।"
    : "Honestly, <b>split payment (half now, half later) is not available</b> in this demo checkout. Either pay fully by <b>Cash on Delivery</b> (no advance needed) or fully in advance by bKash/Nagad/card.";
  if (/ভুল নম্বরে/.test(q) && /(বিকাশ|নগদ|bkash|nagad|টাকা)/.test(q)) return bn
    ? "ভুল নম্বরে বিকাশ/নগদ করে ফেললে <b>সঙ্গে সঙ্গে</b> ওই নম্বরে কল করে টাকা ফেরত চান, আর বিকাশ/নগদের helpline-এও জানান — যত তাড়াতাড়ি জানাবেন, ফেরত পাওয়ার সম্ভাবনা তত বেশি। সত্যি বলতে, টাকাটা আমাদের কাছে আসেনি বলে <b>আমরা সরাসরি ফেরত দিতে পারব না</b>; তবে আমাদের টিমকে জানিয়ে রাখুন (01XXX-XXXXXX, Demo), order-টা ততক্ষণ COD হিসেবে রাখা যাবে কিনা দেখে জানানো হবে। পরের বার পাঠানোর আগে নম্বরটা দুবার মিলিয়ে নেবেন।"
    : "If you sent bKash/Nagad money to a <b>wrong number</b>, call that number immediately and contact the bKash/Nagad helpline — the sooner, the better the chance of recovery. Honestly, since the money never reached us, <b>we cannot refund it directly</b>; still inform our team (01XXX-XXXXXX, Demo) and we will see if the order can be kept as COD meanwhile.";
  if (/(কার্ড|card)/.test(q) && /(delivery-র সময়|deliveryর সময়|হাতে পেয়ে|delivery man|ডেলিভারি ম্যান|দরজায়)/.test(q)) return bn
    ? "সত্যি বলতে, <b>delivery-র সময় delivery man-এর কাছে কার্ডে টাকা দেওয়ার ব্যবস্থা Demo তথ্যে লেখা নেই</b> — কার্ডে payment করতে হলে checkout-এ online-এই করতে হবে। পণ্য হাতে পেয়ে টাকা দিতে চাইলে <b>ক্যাশ অন ডেলিভারি</b> বেছে নিন, অথবা delivery-র সময় বিকাশ/নগদে পাঠানোর কথা confirm-এর ফোনে বলে রাখুন। Demo-তে আসল card নম্বর/PIN/OTP কখনো চাওয়া হয় না।"
    : "Honestly, <b>paying by card to the delivery man is not listed</b> in this demo — card payment happens online at checkout. To pay on delivery, choose <b>Cash on Delivery</b>, or arrange bKash/Nagad at delivery time during the confirmation call. We never ask for card number/PIN/OTP in this demo.";
  // coupon দুইটা একসঙ্গে / point-এর মেয়াদ
  if (/(coupon|কুপন)/.test(q) && /(দুইটা|দুটো|দুইটি|একসঙ্গে|একসাথে|both|two)/.test(q)) return bn
    ? "না, <b>এক order-এ একটাই coupon</b> ব্যবহার করা যাবে — দুইটা একসঙ্গে বসবে না। সবচেয়ে লাভেরটা বেছে নিন: <b>EID15-এ ১৫% ছাড়</b> সবচেয়ে বেশি, তারপর WELCOME10-এ ১০%, NEJJO5-এ ৫%। তবে coupon-এর সঙ্গে <b>২টা+ পণ্যে delivery ফ্রি</b> — এই অফারটা একসঙ্গেই পাবেন।"
    : "No, <b>only one coupon per order</b>. Pick the best: <b>EID15 (15% off)</b>, then WELCOME10 (10%), NEJJO5 (5%). Free delivery on 2+ items still applies together with a coupon.";
  if (/(point|পয়েন্ট)/.test(q) && /(কতদিন|মেয়াদ|expire|থাকে|থাকবে|শেষ)/.test(q)) return bn
    ? `সত্যি বলতে, <b>loyalty point-এর মেয়াদ Demo তথ্যে লেখা নেই</b> — কতদিন থাকবে সেটা আসল দোকান চালু হলে জানানো হবে। এখন আপনার <b>${S.points} point</b> আছে (Demo), checkout-এ ছাড়ে ব্যবহার করা যায়। মেয়াদ শেষ হওয়ার ভয় থাকলে পরের order-এই ব্যবহার করে ফেলুন।`
    : `Honestly, <b>loyalty point expiry is not listed</b> in this demo. You currently have <b>${S.points} points</b> (Demo), usable for a checkout discount.`;
  // --- Round 5 চতুর্দশ fix: verify12-এর 1 fallback + আংশিক ---
  // বাসায় এসে দেখে কেনা (বাসায় দেখানোর service নেই — দোকানে এসে / delivery-তে দেখে)
  if (/(বাসায়|বারিতে|বাড়িতে)/.test(q) && /(এসে|গিয়ে|আসবেন|আসবে|যাবেন|যাবে)/.test(q)
      && /(দেখে|দেখতে|দেখিয়ে|দেখাতে|দেখাবেন|কেনা|কিনতে|কিনব|trial|ট্রায়াল)/.test(q)) return bn
    ? "সত্যি বলতে, <b>বাসায় গিয়ে পণ্য দেখিয়ে আসার service আমাদের নেই</b>। তবে দুইভাবে দেখে কিনতে পারবেন: <b>১) সরাসরি দোকানে এসে</b> হাতে দেখে কেনা যাবে (ঢাকা, Demo ঠিকানা, সকাল ৯টা – রাত ১০টা, ছাপানো রসিদও পাবেন); <b>২) online order-এ home delivery</b> হলে delivery man-এর সামনে পণ্য দেখে, মিললেই টাকা দেবেন — না মিললে তখনই ফেরত, টাকা দিতে হবে না।"
    : "Honestly, <b>we do not bring products to your home for viewing</b>. You can either <b>visit the shop</b> (Dhaka, Demo address, 9 AM – 10 PM) and check in hand, or order online and <b>check the product in front of the delivery man</b> before paying — return it on the spot without paying if it does not match.";
  // Delivery man আসার আগে কল দেবে কিনা (COD উত্তর নয় — কল-এর উত্তর)
  if (/(ডেলিভারি ?ম্যান|delivery ?man|কুরিয়ার.*(লোক|ভাই)|যিনি.*(আনবেন|দিয়ে যাবেন))/.test(q)
      && /(কল|ফোন|call)/.test(q)
      && /(আগে|আসার|পৌঁছ|দেবে|দেবেন|করবে|করবেন|হবে|যাবে)/.test(q)
      && !/(টাকা চাই|পিন|otp|বিকাশে পাঠাতে)/.test(q)) return bn
    ? "হ্যাঁ — <b>order করার পর প্রথমে আমাদের টিম ফোন করে confirm করবে</b> (সকাল ৯টা – রাত ১০টার মধ্যে order হলে সেদিনই, রাতে হলে পরদিন সকালে)। তারপর <b>delivery-র দিন পৌঁছানোর আগে/কাছাকাছি এলে delivery man আপনার মোবাইল নম্বরে ফোন করে</b> জানিয়ে দেবেন, ঠিকানা খুঁজে না পেলেও ফোন করবেন। তাই order-এর মোবাইলটা চালু রাখবেন। পণ্য হাতে পেয়ে দেখে তারপর টাকা দেবেন।"
    : "Yes — <b>our team first calls to confirm the order</b> (same day for orders between 9 AM and 10 PM, next morning for night orders). Then <b>on the delivery day the delivery man calls your mobile before arriving</b> (and if he cannot find the address). Please keep your phone on. You pay only after checking the product.";
  // শুভেচ্ছা কার্ডে নাম/বার্তা লিখে দেওয়া (payment কার্ড নয়)
  if (/(কার্ড|card)/.test(q) && /(নাম|বার্তা|শুভেচ্ছা|message)/.test(q)
      && /(লিখে|লেখা|লিখতে|দেওয়া|দেবেন|দিতে|যোগ|write|add)/.test(q)
      && !/(payment|পেমেন্ট|নিরাপদ|নম্বর|pin|otp|টাকা)/.test(q)) return bn
    ? "হ্যাঁ, যাবে — এটা payment কার্ড নয়, <b>শুভেচ্ছা বার্তার কথা</b>: checkout-এ <b>gift wrap</b> বেছে note-এর ঘরে যার নামে দিতে চান তাঁর নাম আর শুভেচ্ছা বার্তাটা লিখে দিলেই হবে, প্যাকেটের বাইরে দাম লেখা থাকবে না। সত্যি বলতে, আলাদা ছাপানো কার্ডের কথা Demo তথ্যে দেওয়া নেই — বার্তাটা note থেকেই পৌঁছে দেওয়া হবে। Demo-তে gift wrap ফ্রি।"
    : "Yes — this is about a <b>greeting message</b>, not a payment card: select <b>gift wrap</b> at checkout and write the name and message in the note; no price is written on the packet. Honestly, a separate printed card is not listed in this demo — the message is passed on from your note. Gift wrap is free in this demo.";
  // শব্দে লেখা বাজেটে উপহার (এক হাজার টাকায় উপহার হবে — তালিকা, gift wrap নয়)
  const giftWordAmt = (() => {
    const ones = { "এক":1, "দুই":2, "তিন":3, "চার":4, "পাঁচ":5, "ছয়":6, "সাত":7, "আট":8, "নয়":9, "দশ":10 };
    if (/(দেড়|দের) হাজার/.test(q)) return 1500;
    if (/(আড়াই|আরাই) হাজার/.test(q)) return 2500;
    const m = q.match(/(এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ|\d+)\s*হাজার/);
    if (m) return (ones[m[1]] || Number(m[1])) * 1000;
    const sh = { "একশ":100, "দুইশ":200, "তিনশ":300, "চারশ":400, "পাঁচশ":500, "ছয়শ":600, "সাতশ":700, "আটশ":800, "নয়শ":900 };
    for (const k in sh) if (q.includes(k)) return sh[k];
    return 0;
  })();
  if (giftWordAmt && /(উপহার|gift|গিফট)/.test(q)
      && /(টাকায়|টাকাতে|টাকার|টাকা|হাজারে|মধ্যে|বাজেট|হবে|পাব)/.test(q)){
    const base = catHit ? S.products.filter(p => productInCat(p, catHit.id) && p.stock > 0)
                        : S.products.filter(p => p.stock > 0);
    const pool = base.filter(p => p.price <= giftWordAmt).sort((a,b) => b.sold - a.sold);
    if (!pool.length){
      const cheapest = [...base].sort((a,b) => a.price - b.price)[0];
      return bn
        ? `সত্যি বলতে, <b>${money(giftWordAmt)}-এর মধ্যে ${catHit ? esc(catHit.bn) + " " : ""}উপহার দেওয়ার মতো পণ্য এখন নেই</b> — সবচেয়ে কম দামেরটা <b>${esc(cheapest.bn)}</b>, দাম ${money(cheapest.price)}। বাজেট একটু বাড়ালে বা কার জন্য বললে ঠিকমতো বেছে দিচ্ছি। WELCOME10 coupon-এ ১০% ছাড়ও আছে।`
        : `Honestly, <b>nothing fits a ${money(giftWordAmt)} gift budget yet</b> — the cheapest is <b>${esc(cheapest.en)}</b> at ${money(cheapest.price)}. WELCOME10 gives 10% off.`;
    }
    return (bn ? `হ্যাঁ, <b>${money(giftWordAmt)}-এর মধ্যে উপহার হবে</b>। এই বাজেটে পাবেন (জনপ্রিয় আগে):<br>`
               : `Yes, <b>gifts within ${money(giftWordAmt)}</b> (popular first):<br>`)
      + pool.slice(0, 4).map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>Checkout-এ gift wrap বেছে শুভেচ্ছা বার্তা note-এ লিখে দিতে পারবেন, দাম লেখা থাকবে না। কার জন্য বললে আরো ঠিকমতো বেছে দিচ্ছি।"
            : "<br>Gift wrap is available at checkout with no price written on the packet.");
  }
  // ক্যাশে/নগদে/বিকাশে টাকা দিলে ছাড় আছে কিনা (স্পষ্ট "ছাড় নেই" + coupon)
  if (/(ক্যাশ|cash|নগদ|বিকাশ|bkash|nagad|হাতে টাকা)/.test(q)
      && /(ছার|ছাড়|discount|অফার|কম হবে|কম পাব)/.test(q)
      && /(আছে|হবে|পাব|দিলে|দেব|নিলে|কিনলে)/.test(q)
      && !/(নম্বর|number|পাঠিয়েছি|পাঠিয়ে দিয়েছি)/.test(q)) return bn
    ? "স্পষ্ট করে বলছি — <b>ক্যাশ, বিকাশ, নগদ বা কার্ড — যেভাবেই টাকা দিলে আলাদা কোনো ছাড় নেই</b>, দাম সব payment-এই একই, delivery charge-ও কমে না (ঢাকায় ৳70, বাইরে ৳120)। ছাড় পেতে <b>WELCOME10 coupon-এ ১০% ছাড়</b> আছে সবার জন্য, আর ২টা+ পণ্য একসঙ্গে নিলে delivery সম্পূর্ণ ফ্রি। ক্যাশ অন ডেলিভারির সুবিধা হলো পণ্য হাতে পেয়ে দেখে তারপর টাকা দেওয়া।"
    : "To be clear — <b>cash, bKash, Nagad or card — no payment method gives an extra discount</b>; the price and delivery charge (Dhaka ৳70, outside ৳120) are the same for every payment method. Use <b>WELCOME10 for 10% off</b>, and delivery is free on 2+ items. Cash on Delivery simply lets you pay after checking the product.";
  // রং ছবির চেয়ে আলাদা হলে (বদলি/refund — রং বাছাইয়ের উত্তর নয়)
  if (((/(রং|রঙ|colour|color)/.test(q) && /(ছবি|photo|picture)/.test(q)
      && /(আলাদা|মিল|ভিন্ন|different|হলে|হয়|এলে|পেলে)/.test(q))
      || /(রং মিলল না|রং মেলে না|রং মিলছে না|ভুল রং)/.test(q))) return bn
    ? "ছবির রঙের সঙ্গে আসল পণ্যের রং <b>আলোর কারণে সামান্য এদিক-ওদিক হতে পারে</b>, সেটুকুই — তবে রং যদি <b>স্পষ্ট আলাদা</b> হয় বা ছবির সঙ্গে না মেলে, তাহলে <b>বদলে (exchange) নেওয়া যাবে</b>: delivery-র সামনে দেখে তখনই ফেরত দিলে টাকা দিতে হবে না। পরে বুঝলে <b>৭ দিনের মধ্যে</b> কল/WhatsApp করুন (01XXX-XXXXXX, Demo) — ব্যবহার/ধোয়া না হলে আর প্যাকেট থাকলে ঠিক রঙেরটা পাঠিয়ে দেওয়া হবে, stock-এ না থাকলে টাকা ফেরত বা অন্য পণ্য নিতে পারবেন।"
    : "Colour may vary <b>slightly with light</b> from the photo — but if the colour is <b>clearly different</b> or does not match the photo, it can be <b>exchanged</b>: return it at delivery without paying, or contact us <b>within 7 days</b> (01XXX-XXXXXX, Demo) if unused and in its packet; if out of stock, take a refund or another product.";
  // হুডি শীতে গরম হবে কিনা (category হিসাব নয় — কাপড় ধরে নির্দিষ্ট উত্তর)
  if (/(হুডি|hoodie)/.test(q) && /(গরম|শীত|ঠান্ডা|warm)/.test(q)
      && /(হবে|লাগবে|কেমন|আছে|পাব|তো)/.test(q) && !/(দাম কত|price)/.test(q)){
    const hoodies = S.products.filter(p => productInCat(p, "hoodie"));
    return (bn ? "হ্যাঁ, শীতের জন্য আমাদের হুডি দুটোই <b>ফ্লিস কটনের</b> — ভেতরের ফ্লিস গরম ধরে রাখে, শীতের সকাল-সন্ধ্যায় আরাম হবে:<br>"
               : "Yes, both our hoodies are <b>fleece cotton</b> — the inner fleece keeps warmth in for winter mornings and evenings:<br>")
      + hoodies.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (${bn ? esc(p.fabric || "ফ্লিস কটন (Demo)") : "fleece cotton (Demo)"}, stock ${p.stock} পিস) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>সত্যি বলতে, কত ডিগ্রি ঠান্ডা পর্যন্ত চলবে সেই তাপমাত্রার rating Demo data-তে দেওয়া নেই — খুব বেশি ঠান্ডায় ভেতরে আরেকটা পোশাক পরে নিলে ভালো হবে। আরো গরম চাইলে শীতের সোয়েটার/জ্যাকেটও আছে।"
            : "<br>Honestly, no temperature rating is listed in this demo data — layer up in severe cold. Sweaters and jackets are also available.");
  }
  // প্যান্টের কোমর / waist 32 (category হিসাব নয় — কোমর size ধরে উত্তর)
  const waistAsk = q.match(/(?:কোমর|waist)\s*(\d{2})/) || q.match(/(\d{2})\s*(?:কোমর|waist)/);
  if ((/(প্যান্ট|pant)/.test(q) && /(কোমর|waist)/.test(q))
      || (waistAsk && /(প্যান্ট|pant|আছে|হবে)/.test(q))){
    const pants = S.products.filter(p => productInCat(p, "pant"));
    if (waistAsk){
      const list = pants.filter(p => (p.sizes || []).includes(waistAsk[1]));
      if (list.length) return (bn ? `হ্যাঁ, <b>কোমর ${waistAsk[1]} size-এর প্যান্ট আছে</b>:<br>` : `Yes, <b>waist ${waistAsk[1]} pants</b> are available:<br>`)
        + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (কোমর size: ${esc(p.sizes.join(", "))}, stock ${p.stock} পিস) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
        + (bn ? "<br>Product page-এ কোমর size বেছে order করুন।" : "<br>Choose the waist size on the product page.");
      return bn ? `দুঃখিত, কোমর ${waistAsk[1]} size-এর প্যান্ট এখন নেই — আমাদের প্যান্টের কোমর size পাবেন <b>30, 32, 34, 36</b>। এর মধ্যে কোনটা চলবে বলুন, সাজিয়ে দিচ্ছি।`
                : `Sorry, waist ${waistAsk[1]} is not available — our pant waist sizes are <b>30, 32, 34, 36</b>.`;
    }
    return (bn ? "আমাদের প্যান্টের <b>কোমর size 30, 32, 34, 36</b> — দুটো প্যান্টেই এই sizeগুলো পাবেন:<br>"
               : "Our pant <b>waist sizes are 30, 32, 34, 36</b> in both styles:<br>")
      + pants.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (${bn ? esc(p.fit || "") : "waist 30–36"}, stock ${p.stock} পিস) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>আপনার কোমরের মাপ বললে কোন sizeটা মানাবে বলে দিচ্ছি।" : "<br>Tell me your waist measurement for the right size.");
  }
  // Coupon code কোথায় বসাবো (অফার তালিকা নয় — কোথায় বসাতে হয়)
  if (/(coupon|কুপন)/.test(q)
      && /(কোথায়|কীভাবে|কিভাবে|বসাবো|বসাতে|বসাবেন|দেব|দিতে|ব্যবহার|apply|where|how)/.test(q)
      && !/(কাজ করছে না|কাজ করে না|ভুল|invalid|সমস্যা)/.test(q)){
    const hit = Object.keys(COUPONS).find(c => q.includes(c.toLowerCase()));
    return (bn ? `${hit ? `<b>${hit}</b> coupon-এ <b>${COUPONS[hit]}% ছাড়</b> পাবেন। ` : ""}Coupon বসাবেন এভাবে: পণ্য cart-এ যোগ করুন → <b>cart বা checkout page-এর coupon ঘরে</b> code-টা লিখুন (যেমন WELCOME10) → <b>Apply</b> চাপুন — ছাড়ের টাকা হিসাব থেকে সঙ্গে সঙ্গে বাদ যাবে, মোট দামে দেখতে পাবেন। Order confirm করার আগেই বসাতে হবে, পরে বসানো যায় না।`
               : `${hit ? `<b>${hit}</b> gives <b>${COUPONS[hit]}% off</b>. ` : ""}To use a coupon: add items to cart → type the code (e.g. WELCOME10) in the <b>coupon box on the cart/checkout page</b> → tap <b>Apply</b> — the discount comes off the total immediately. Apply it before confirming the order.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 এখনই চালু করুন" : "Apply WELCOME10 now"} →</button>`;
  }
  // ছেলেদের/মেয়েদের গরমের পোশাক (সব পণ্যের তালিকা নয় — ঋতু ধরে)
  const genderSummer = /(ছেলেদের|পুরুষদের|cheleder|men|male)/.test(q) ? "men"
    : /(মেয়েদের|মহিলাদের|meyeder|women|ladies|female)/.test(q) ? "women" : null;
  if (genderSummer && /(গরম|summer)/.test(q)
      && /(পোশাক|জামা|কী|কি|আছে|চাই|দেখান)/.test(q) && !/(শীত|winter)/.test(q)){
    const pool = S.products.filter(p => p.gender === genderSummer && productInCat(p, "summer") && p.stock > 0)
      .sort((a,b) => b.sold - a.sold);
    return (bn ? `${genderSummer === "men" ? "ছেলেদের" : "মেয়েদের"} গরমের জন্য হালকা কটনের পোশাক আছে <b>${pool.length}টা</b>:<br>`
               : `Light cotton summer wear for ${genderSummer === "men" ? "men" : "women"} — <b>${pool.length} item(s)</b>:<br>`)
      + pool.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (${bn ? esc(p.fabric || "হালকা কটন (Demo)") : "light cotton (Demo)"}) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? `<br><button class="mini-btn tap44" onclick="toggleChat(false);openCollection('summer')">${bn ? "গরমের সব পোশাক দেখুন" : "See all summer wear"} →</button>`
            : `<br><button class="mini-btn tap44" onclick="toggleChat(false);openCollection('summer')">See all summer wear →</button>`);
  }
  // Category ধরে কেনার সাজেশন (sari kinte chai, konta valo — শাড়ির সাজেশনই যাবে)
  if (catHit && match.list.length !== 1
      && /(কিনতে চাই|কিনতে|কিনব|নিতে চাই|নেব)/.test(q)
      && /(কোনটা|কোন|ভালো|সাজেস্ট|suggest|মানাবে|হবে)/.test(q)
      && !/(দাম কত|price|কত টাকা|size|সাইজ|মাপ)/.test(q)){
    const pool = S.products.filter(p => productInCat(p, catHit.id) && p.stock > 0)
      .sort((a,b) => b.sold - a.sold);
    const prices = pool.map(p => p.price);
    return (bn ? `${esc(catHit.bn)} কিনতে চাইলে জনপ্রিয়গুলো আগে সাজেস্ট করছি (দাম ${money(Math.min(...prices))} – ${money(Math.max(...prices))}):<br>`
               : `Popular ${esc(catHit.en)} picks first (${money(Math.min(...prices))} – ${money(Math.max(...prices))}):<br>`)
      + pool.slice(0, 4).map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (রেটিং ${p.rating}, stock ${p.stock} পিস) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? `<br>কার জন্য আর বাজেট কত বললে আরো ঠিকমতো বেছে দিচ্ছি।<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('${catHit.id}')">সব ${esc(catHit.bn)} দেখুন →</button>`
            : `<br>Tell me who it is for and your budget for a closer pick.`);
  }
  // --- Round 5 পঞ্চদশ fix: verify13-এর 3 fallback + আংশিক ---
  // নির্দিষ্ট পণ্যের নাম ধরে stock জিজ্ঞেস (নামে কটন/হলুদ/ঈদ থাকলেও stock-এর উত্তরই যাবে)
  if (match.list.length === 1 && /(stock|স্টক)/.test(q)
      && /(কত|আছে|কয়টা|কয় পিস|বাকি|available)/.test(q)){
    const p = match.list[0];
    return (bn ? `<b>${esc(p.bn)}</b> — এখন <b>${p.stock} পিস</b> stock-এ আছে, দাম ${money(p.price)}।`
               : `<b>${esc(p.en)}</b> — <b>${p.stock} pcs</b> in stock, ${money(p.price)}.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`;
  }
  // বয়স্কদের জন্য আরামদায়ক পোশাক (আলাদা category নেই — নরম ঢিলা কটন সাজেশন)
  if (/(বয়স্ক|বৃদ্ধ|বুড়ো|মুরুব্বি|elderly|senior citizen)/.test(q)
      && /(পোশাক|জামা|আরাম|ঢিলা|ভালো|আছে|চাই|জন্য|কী|কি)/.test(q)){
    const pool = S.products.filter(p => p.stock > 0 && /কটন|সুতি/.test(p.fabric || ""))
      .sort((a,b) => b.sold - a.sold).slice(0, 4);
    return (bn ? "বয়স্কদের জন্য আলাদা category আমাদের নেই, তবে <b>নরম কটনের ঢিলা পোশাকই সবচেয়ে আরামদায়ক</b> হবে — গায়ে ঘামে না, পরতেও সহজ। জনপ্রিয় আরামদায়ক কয়েকটা:<br>"
               : "We have no separate elderly category, but <b>soft, loose cotton</b> is the most comfortable. Popular comfortable picks:<br>")
      + pool.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (${bn ? esc(p.fabric || "কটন (Demo)") : "cotton (Demo)"}) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>মায়ের জন্য হলে থ্রি পিস/কুর্তি, বাবার জন্য হলে পাঞ্জাবি-পাইজামা ভালো হবে; ঢিলা চাইলে এক size বড় (XL/XXL) নিন। কার জন্য আর বাজেট বললে ঠিকমতো বেছে দিচ্ছি।"
            : "<br>Three piece/kurti for mother, panjabi-pajama for father; go one size up (XL/XXL) for a loose fit.");
  }
  // বিকাশে/নগদে টাকা পাঠিয়ে দিয়েছি — এখন কী করব (payment তালিকা নয়, পরের ধাপ)
  if ((/(বিকাশ|নগদ|bkash|nagad)/.test(q)
        && /(পাঠিয়েছি|পাঠিয়ে দিয়েছি|দিয়ে দিয়েছি|পাঠানো হয়েছে|payment হয়ে গেছে|paid)/.test(q))
      || /(টাকা পাঠিয়ে দিয়েছি|টাকা পাঠিয়েছি|payment করে দিয়েছি|পেমেন্ট করে দিয়েছি)/.test(q)) return bn
    ? "ধন্যবাদ — এখন <b>order নম্বরসহ স্ক্রিনশটটা WhatsApp-এ পাঠিয়ে দিন</b> (01XXX-XXXXXX, Demo), সঙ্গে যে নম্বর থেকে পাঠিয়েছেন সেটা আর transaction নম্বরটা লিখে দেবেন। টিম টাকা <b>যাচাই করে order confirm</b> করে ফোন করবে (সকাল ৯টা – রাত ১০টা; রাতে হলে পরদিন সকালে), তারপর ঢাকায় ১–২ দিন, বাইরে ২–৪ দিনে delivery পাবেন। স্ক্রিনশট না থাকলে transaction নম্বরটা বললেই হবে। মনে রাখবেন, এই Demo website-এ আসল টাকা পাঠানো হয় না — আসল payment নম্বর order confirm-এর সময় দোকান থেকে জানানো হয়; ভুল নম্বরে পাঠিয়ে থাকলে সঙ্গে সঙ্গে কল করুন।"
    : "Thank you — now <b>send the screenshot with your order ID on WhatsApp</b> (01XXX-XXXXXX, Demo), with the number you paid from and the transaction ID. The team will <b>verify and call to confirm</b> (9 AM – 10 PM), then deliver in 1–2 days in Dhaka, 2–4 days outside. This demo website takes no real money — the real payment number is shared at confirmation.";
  // ছাড়/অফার কতদিন চলবে (মেয়াদ Demo-তে নেই — সৎ উত্তর, flash sale আলাদা)
  if (/(ছার|ছাড়|অফার|offer|discount|coupon|কুপন|welcome10|eid15|nejjo5)/.test(q)
      && /(কতদিন|কত দিন|কয়দিন|কয় দিন|মেয়াদ|কবে শেষ|শেষ হবে|কতক্ষণ চলবে|চলবে|থাকবে|valid|expiry|expire)/.test(q)
      && !/(ফ্ল্যাশ|flash)/.test(q)) return (bn
    ? "সত্যি বলতে, <b>ছাড়ের নির্দিষ্ট মেয়াদ বা শেষ তারিখ Demo-তে দেওয়া নেই</b> — বানিয়ে তারিখ বলতে চাই না। এখন যা চলছে: <b>WELCOME10 coupon-এ ১০% ছাড়</b>, <b>EID15-এ ১৫% ছাড়</b>, আর <b>২টা+ পণ্যে delivery সম্পূর্ণ ফ্রি</b>। আসল দোকান চালু হলে অফারের মেয়াদ website-এই লিখে দেওয়া হবে। পছন্দের পণ্য থাকলে এখনই order করে ছাড়টা নিয়ে নিন।"
    : "Honestly, <b>no fixed offer expiry date is listed in this demo</b>. Running now: <b>WELCOME10 for 10% off</b>, <b>EID15 for 15% off</b>, and <b>free delivery on 2+ items</b>.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`;
  // উপহারের জন্য প্যাকেট করে দেওয়া (gift wrap — উপহার সাজেশন নয়)
  if ((/(উপহার|gift|গিফট)/.test(q) && /(প্যাকেট|প্যাকেজিং|মোড়ক|মোরক|wrap)/.test(q))
      || /(প্যাকেট করে|মোড়ক করে|gift wrap|গিফট র‍্যাপ)/.test(q)) return bn
    ? "হ্যাঁ, <b>উপহারের জন্য প্যাকেট করে দেওয়া যাবে</b> — checkout-এ <b>gift wrap</b> বেছে নিলেই পণ্য সুন্দর করে মোড়ক করে পাঠানো হবে, প্যাকেটের বাইরে <b>দাম লেখা থাকবে না</b>। শুভেচ্ছা বার্তা দিতে চাইলে note-এর ঘরে নামসহ লিখে দিন। Demo-তে gift wrap সম্পূর্ণ ফ্রি।"
    : "Yes, <b>gift wrapping is available</b> — select <b>gift wrap</b> at checkout and the item is wrapped neatly with <b>no price written on the packet</b>. Add a greeting message in the note. Gift wrap is free in this demo.";
  // দাম লেখা থাকবে প্যাকেটে কিনা (দামের range নয় — প্যাকেটের কথা)
  if (/(দাম|price|ট্যাগ|tag)/.test(q) && /(লেখা|লাগানো|থাকবে|আছে|দেখা যাবে)/.test(q)
      && /(প্যাকেট|প্যাকেজ|packet|বাইরে|ট্যাগ)/.test(q)) return bn
    ? "না, <b>প্যাকেটের বাইরে দাম লেখা থাকে না</b> — দাম শুধু order-এর হিসাব আর রসিদে থাকে। উপহারের জন্য হলে checkout-এ <b>gift wrap</b> বেছে note-এ \"দাম লেখা যাবে না\" লিখে দিলেই হবে, শুভেচ্ছা বার্তাও ওই note-এই লিখতে পারবেন। Demo-তে gift wrap ফ্রি।"
    : "No, <b>no price is written on the outside of the packet</b> — the price appears only in the order total and receipt. For gifts, select <b>gift wrap</b> at checkout and write \"no price tag\" in the note. Gift wrap is free in this demo.";
  // উপহার হিসেবে পাঠালে প্রাপক দাম জানবে কিনা (দামের range নয় — প্যাকেট/payment-এর কথা)
  if (/(উপহার|gift|গিফট)/.test(q) && /(দাম|price)/.test(q)
      && /(জানবে|জানবেন|জানতে|জানা যাবে|বুঝবে|দেখবে|দেখতে|লেখা|থাকবে)/.test(q)
      && !/(কত|বাজেট|budget|টাকায়|টাকার মধ্যে)/.test(q)) return bn
    ? "না, <b>প্যাকেটের বাইরে দাম লেখা থাকে না</b>, তাই উপহার যিনি পাবেন তিনি প্যাকেট দেখে দাম জানতে পারবেন না — checkout-এ <b>gift wrap</b> বেছে note-এ শুভেচ্ছা বার্তা লিখে দিলে আরো সুন্দর হবে (Demo-তে gift wrap ফ্রি)। একটা কথা: <b>ক্যাশ অন ডেলিভারি হলে যিনি পণ্য নেবেন তাঁকেই টাকা দিতে হবে, তখন মোট টাকাটা তিনি জানবেন</b> — উপহার হলে তাই আগে <b>বিকাশ/নগদ/কার্ডে payment করে দেওয়াই ভালো</b>, তাহলে প্রাপককে টাকাও দিতে হবে না, দামও জানতে হবে না।"
    : "No, <b>no price is written on the packet</b>, so the receiver will not know the price from the parcel — select <b>gift wrap</b> at checkout and add a greeting note (free in this demo). One thing: <b>with Cash on Delivery the receiver pays, so they would see the total</b> — for a gift, pay in advance by <b>bKash/Nagad/card</b> so they neither pay nor learn the price.";
  // ঈদের দিন delivery হবে কিনা (Demo তথ্যে নির্দিষ্ট নেই — সৎ উত্তর, আগে order পরামর্শসহ)
  if (/ঈদ/.test(q) && /(ঈদের দিন|দিনে|দিন delivery|দিন ডেলিভারি|eid day)/.test(q)
      && /(delivery|ডেলিভারি|পাব|হবে|খোলা|পৌঁছ)/.test(q)) return bn
    ? "সত্যি বলতে, <b>ঈদের দিন delivery হবে কিনা সেই কথা Demo তথ্যে নির্দিষ্ট করে দেওয়া নেই</b> — বানিয়ে হ্যাঁ বলতে চাই না। আমাদের দোকান আর support সাধারণত সপ্তাহে ৭ দিন সকাল ৯টা – রাত ১০টা খোলা, তবে ঈদের দিনের ব্যবস্থা আলাদা হতে পারে। নিরাপদ হলো <b>ঈদের আগেই order করা</b> — ঢাকায় ১–২ দিন, ঢাকার বাইরে ২–৪ দিন লাগে, ঈদের ঠিক আগের দিনগুলোতে ভিড় বাড়ে।"
    : "Honestly, <b>Eid-day delivery is not specified in this demo data</b> — we will not invent a yes. The shop and support normally run 7 days, 9 AM – 10 PM, but Eid day may differ. Safest is to <b>order before Eid</b> — Dhaka 1–2 days, outside 2–4 days.";
  // --- Round 5 ত্রয়োদশ fix: verify11-এর দিক-ভুল + 5 fallback + আংশিক ---
  // ফেরত দিলে টাকা কবে পাবো — refund-এর সময় (delivery সময় নয়; "কবে পাব" যেন ওদিকে না যায়)
  if ((/(ফেরত|রিফান্ড|refund)/.test(q) && /(টাকা|money|রিফান্ড|refund)/.test(q)
      && /(কবে|কখন|কতদিন|কত দিন|কয়দিন|কয় দিন|কতক্ষণ|সময়|পাব|আসবে|when|how long)/.test(q))
      || (/(ফেরত|রিফান্ড|refund)/.test(q) && /পেতে/.test(q)
      && /(কয়দিন|কয় দিন|কতদিন|কত দিন|কতক্ষণ)/.test(q))) return bn
    ? "টাকা ফেরতের নিয়মটা এমন: <b>ক্যাশ অন ডেলিভারি হলে টাকা দেওয়ার আগেই পণ্য ফেরত দিতে পারবেন, তাই টাকা ফেরত পাওয়ার অপেক্ষাই নেই</b>। বিকাশ/নগদ/কার্ডে অগ্রিম দিয়ে থাকলে পণ্য ফেরত পৌঁছে যাচাই হওয়ার পর <b>যে নম্বর থেকে পাঠিয়েছেন সেই নম্বরেই টাকা ফেরত</b> পাঠানো হবে। সত্যি বলতে, Demo তথ্যে refund-এর নির্দিষ্ট দিন বেঁধে দেওয়া নেই — বানিয়ে দিন বলতে চাই না। Order নম্বরসহ কল/WhatsApp করুন (01XXX-XXXXXX, Demo), সকাল ৯টা – রাত ১০টা, টিম ঠিক সময়টা জানিয়ে দেবে।"
    : "How refunds work: <b>with Cash on Delivery you return the item before paying, so there is no refund to wait for</b>. If you paid in advance by bKash/Nagad/card, the money is sent back <b>to the same number you paid from</b> after the returned item is received and checked. Honestly, no fixed refund days are listed in this demo — call/WhatsApp 01XXX-XXXXXX (Demo) with your order ID for the exact timing.";
  // ছোট মেয়ে/ছেলে/বাচ্চাদের জামা (সংগ্রহে নেই — সৎ উত্তর)
  if (/(ছোট মেয়ে|ছোট ছেলে|বাচ্চা|শিশু|kids|baby|children|child)/.test(q)
      || /(\d|এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ)\s*বছরের?\s*(মেয়ে|ছেলে|বাচ্চা)/.test(q)) return (bn
    ? "সত্যি বলতে, <b>ছোট মেয়ে/ছেলে বা বাচ্চাদের পোশাক এখন আমাদের সংগ্রহে নেই</b> — Nejjo Fashion-এ শুধু বড়দের (মহিলা ও পুরুষদের) পোশাক আছে, size শুরু S থেকে। বড় মেয়ের জন্য হলে শাড়ি, থ্রি পিস, কুর্তি আর গাউন দেখতে পারেন, দামসহ সাজিয়ে দিচ্ছি।"
    : "Honestly, <b>we do not have children's clothing yet</b> — Nejjo Fashion sells adult women's and men's wear only, sizes from M. For an older girl, see saree, three piece, kurti and gown.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openCollection('women')">${bn ? "মেয়েদের পোশাক দেখুন" : "See women's collection"} →</button>`;
  // দোকানের জন্য মাল / পাইকারি ভঙ্গি (wholesale শব্দ ছাড়াও)
  if (/(পাইকারি|wholesale|দোকানের জন্য|দোকানে বিক্রির জন্য|বিক্রির জন্য|মাল নেব|মাল নিতে|মাল কিনতে|bulk)/.test(q)
      && /(মাল|পণ্য|পোশাক|নেব|নিতে|কিনতে|দাম|price|জন্য)/.test(q)
      && !/(কোথায়|ঠিকানা|খোলা|where)/.test(q)) return bn
    ? "হ্যাঁ, <b>দোকানের জন্য পাইকারি দামে মাল নেওয়া যাবে</b> — তবে পাইকারি দাম website-এর খুচরা দামের মতো নির্দিষ্ট নয়, কোন পণ্য কয় পিস নেবেন তার উপর নির্ভর করে। পণ্যের নাম/code আর পরিমাণ জানিয়ে কল/WhatsApp করুন: <b>01XXX-XXXXXX (Demo)</b>, সকাল ৯টা – রাত ১০টা — টিম পাইকারি দাম জানিয়ে দেবে। সত্যি বলতে, Demo-তে পাইকারি দামের তালিকা দেওয়া নেই, বানিয়ে ছাড়ের হিসাব বলতে চাই না।"
    : "Yes, <b>wholesale buying for your shop is available</b> — wholesale price depends on the product and quantity, it is not the retail price shown here. Call/WhatsApp <b>01XXX-XXXXXX (Demo)</b>, 9 AM – 10 PM, with product names/codes and quantities. No wholesale price list is given in this demo.";
  // আমার জন্য কোনটা ভালো হবে (amar jonno konta valo hobe — নিজের জন্য সাজেশন)
  if (/(আমার জন্য|নিজের জন্য|for me)/.test(q)
      && /(কোনটা|কী|কি|ভালো|suggest|সাজেস্ট|নেব|কিনব|মানাবে)/.test(q)
      && !/(উপহার|gift|গিফট)/.test(q)){
    const pool = catHit ? S.products.filter(p => productInCat(p, catHit.id)) : S.products;
    const list = [...pool].sort((a,b) => b.sold - a.sold).slice(0, 4);
    return (bn ? `আপনার জন্য সবচেয়ে জনপ্রিয় ${catHit ? esc(catHit.bn) + " " : ""}কয়েকটা সাজেস্ট করছি:<br>`
               : "Here are popular picks for you:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>ছেলেদের না মেয়েদের, কোন অনুষ্ঠানের জন্য আর বাজেট কত — বললে আরো ঠিকমতো বেছে দিচ্ছি।"
            : "<br>Tell me men/women, the occasion and your budget for a closer pick.");
  }
  // আরো কালেকশন দেখান / সব পণ্যের তালিকা (category ধরে হিসাব + দাম)
  if ((/(আরো|আরও|সব|পুরো|সম্পূর্ণ)/.test(q) && /(কালেকশন|collection|পণ্য|পোশাক)/.test(q)
      && /(দেখান|দেখাও|দেখতে|তালিকা|list|দেন|দিন|আছে|চাই)/.test(q)
      || /(সব পণ্যের তালিকা|পণ্যের তালিকা|price list|দামের তালিকা|সব পণ্য দেখান|সব পণ্য দেখাও)/.test(q))
      && !/(নতুন|ঈদ|পূজা|পুজা|বৈশাখ|ভ্যালেন্টাইন|মেয়েদের|ছেলেদের|শীত|গরম|coupon|কুপন|size|সাইজ)/.test(q)){
    const lines = CATEGORIES.map(c => {
      const pool = S.products.filter(p => productInCat(p, c.id));
      if (!pool.length) return "";
      const prices = pool.map(p => p.price);
      return `• <b>${bn ? esc(c.bn) : esc(c.en)}</b> — ${pool.length}টা, ${money(Math.min(...prices))} – ${money(Math.max(...prices))}`;
    }).filter(Boolean).join("<br>");
    return (bn ? `আমাদের পুরো কালেকশনে মোট <b>${S.products.length}টা পণ্য</b> আছে। Category ধরে তালিকা:<br>${lines}<br>কোন category দেখতে চান বলুন, ছবিসহ সাজিয়ে দিচ্ছি।`
               : `Our full collection has <b>${S.products.length} products</b>:<br>${lines}<br>Tell me which category you want to see.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('all')">${bn ? "সব পণ্য দেখুন" : "See all products"} →</button>`;
  }
  // শব্দে লেখা বাজেট + category (দুই হাজার টাকার মধ্যে শাড়ি হবে — না থাকলে স্পষ্ট "নেই")
  const wordAmt = (() => {
    const ones = { "এক":1, "দুই":2, "তিন":3, "চার":4, "পাঁচ":5, "ছয়":6, "সাত":7, "আট":8, "নয়":9, "দশ":10 };
    if (/(দেড়|দের) হাজার/.test(q)) return 1500;
    if (/(আড়াই|আরাই) হাজার/.test(q)) return 2500;
    const m = q.match(/(এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ|\d+)\s*হাজার/);
    if (m) return (ones[m[1]] || Number(m[1])) * 1000;
    const sh = { "একশ":100, "দুইশ":200, "তিনশ":300, "চারশ":400, "পাঁচশ":500, "ছয়শ":600, "সাতশ":700, "আটশ":800, "নয়শ":900 };
    for (const k in sh) if (q.includes(k)) return sh[k];
    return 0;
  })();
  if (wordAmt && /(মধ্যে|ভিতরে|নিচে|কমে|বাজেট|budget|টাকার|টাকায়)/.test(q)
      && !/(উপহার|gift|গিফট|মোট|সব মিলিয়ে|total)/.test(q)){
    const base = catHit ? S.products.filter(p => productInCat(p, catHit.id) && p.stock > 0)
                        : S.products.filter(p => p.stock > 0);
    const pool = base.filter(p => p.price <= wordAmt);
    if (pool.length){
      const list = [...pool].sort((a,b) => b.sold - a.sold).slice(0, 4);
      return (bn ? `হ্যাঁ, <b>${money(wordAmt)}-এর মধ্যে</b> ${catHit ? esc(catHit.bn) + " " : ""}পাবেন — মোট <b>${pool.length}টা</b>:<br>`
                 : `Yes, <b>${pool.length} item(s)</b> within <b>${money(wordAmt)}</b>:<br>`)
        + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
        + (bn ? "<br>২টা+ পণ্যে delivery ফ্রি, WELCOME10 coupon-এ আরো ১০% ছাড়।" : "<br>Free delivery on 2+ items, plus 10% off with WELCOME10.");
    }
    const cheapest = [...base].sort((a,b) => a.price - b.price)[0];
    return (bn ? `সত্যি বলতে, <b>${money(wordAmt)}-এর মধ্যে ${catHit ? esc(catHit.bn) + " " : "পণ্য "}এখন নেই</b>। সবচেয়ে কম দামের ${catHit ? esc(catHit.bn) : "পণ্য"} হলো <b>${esc(cheapest.bn)}</b> — <b>${money(cheapest.price)}</b>। WELCOME10 coupon-এ ১০% ছাড় আছে, তবু বাজেটের একটু উপরে থাকবে। বাজেট বাড়ালে বা অন্য category দেখলে সাজিয়ে দিচ্ছি।`
               : `Honestly, <b>nothing ${catHit ? "in " + esc(catHit.en) + " " : ""}fits ${money(wordAmt)}</b> right now. The cheapest is <b>${esc(cheapest.en)}</b> — <b>${money(cheapest.price)}</b>.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${cheapest.id})">${t("details")} →</button>`;
  }
  // দুই category একসঙ্গে নিলে কত পড়বে (হুডি আর প্যান্ট একসঙ্গে — যোগফল, delivery ফ্রি)
  const twoCats = ["saree","three","panjabi","tshirt","hoodie","pant","kurti","gown","bridal","silk","pajama"]
    .map(id => CATEGORIES.find(c => c.id === id))
    .filter(c => c && AI_CAT_WORDS[c.id].some(w => q.includes(aiNorm(w))))
    .sort((a,b) => Math.min(...AI_CAT_WORDS[a.id].map(w => { const i = q.indexOf(aiNorm(w)); return i < 0 ? 999 : i; }))
                 - Math.min(...AI_CAT_WORDS[b.id].map(w => { const i = q.indexOf(aiNorm(w)); return i < 0 ? 999 : i; })));
  if (twoCats.length >= 2 && /(একসঙ্গে|একসাথে|এক সঙ্গে|সঙ্গে|সাথে|আর|এবং|plus|\+|(^| )ও( |$)|(^| )and( |$))/.test(q)
      && /(নিলে|কিনলে|নেওয়া|কিনতে|নেব|কিনব|মিলিয়ে|দুটো|দুইটা|তিনটা|চারটা|পাঁচটা|একটা|একটি|একসঙ্গে|একসাথে|মোট|total)/.test(q)
      && /(কত পরবে|কত পড়বে|কত হবে|মোট কত|মোট|কত টাকা|দাম কত|কত|total|price|how much)/.test(q)
      && !/(কয়টা|কতটা|কতগুলো|কয় পিস|stock|স্টক)/.test(q)
      && !/(delivery|ডেলিভারি).*(ফ্রি|free|charge|চার্জ)/.test(q)){
    const picks = twoCats.slice(0, 2).map(c =>
      [...S.products.filter(p => productInCat(p, c.id) && p.stock > 0)].sort((a,b) => a.price - b.price)[0]);
    if (picks[0] && picks[1]){
      // প্রতিটা category-র পরিমাণ: category শব্দের ঠিক আগে ("দুইটা হুডি") বা ঠিক পরে ("হুডি দুইটা")
      const qtyOf = c => {
        const ones = { "এক":1, "দুই":2, "দু":2, "তিন":3, "চার":4, "পাঁচ":5, "ছয়":6, "সাত":7, "আট":8, "নয়":9, "দশ":10 };
        let pos = -1, wlen = 0;
        for (const w of AI_CAT_WORDS[c.id]){
          const nw = aiNorm(w), i = q.indexOf(nw);
          if (i >= 0 && (pos < 0 || i < pos)){ pos = i; wlen = nw.length; }
        }
        if (pos < 0) return 1;
        const qtyRe = /(এক|দুই|দু|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ|\d+)\s*(টা|টি|টো|পিস)/g;
        const before = q.slice(Math.max(0, pos - 14), pos);
        const bm = [...before.matchAll(qtyRe)];
        if (bm.length){
          const m = bm[bm.length - 1];
          if (m.index + m[0].length >= before.length - 1) return ones[m[1]] || Number(m[1]) || 1;
        }
        const am = q.slice(pos + wlen).match(/^\s*(এক|দুই|দু|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ|\d+)\s*(টা|টি|টো|পিস)/);
        if (am) return ones[am[1]] || Number(am[1]) || 1;
        return 1;
      };
      const qtys = twoCats.slice(0, 2).map(qtyOf);
      const totalItems = qtys[0] + qtys[1];
      const sum = picks[0].price * qtys[0] + picks[1].price * qtys[1];
      const multi = qtys[0] > 1 || qtys[1] > 1;
      return (bn ? (multi
                   ? `${esc(twoCats[0].bn)} ${qtys[0]}টা আর ${esc(twoCats[1].bn)} ${qtys[1]}টা একসঙ্গে নিলে সবচেয়ে কম দামে পড়বে:<br>`
                   : `${esc(twoCats[0].bn)} আর ${esc(twoCats[1].bn)} একসঙ্গে নিলে সবচেয়ে কম দামে পড়বে:<br>`)
                 : (multi
                   ? `Cheapest ${qtys[0]}× ${esc(twoCats[0].en)} + ${qtys[1]}× ${esc(twoCats[1].en)} together:<br>`
                   : `Cheapest ${esc(twoCats[0].en)} + ${esc(twoCats[1].en)} together:<br>`))
        + picks.map((p, i) => qtys[i] > 1
            ? `• <b>${esc(pName(p))}</b> — ${money(p.price)} × ${qtys[i]}টা = <b>${money(p.price * qtys[i])}</b> <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`
            : `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
        + (bn ? (multi
              ? `<br><b>সব মিলিয়ে মোট ${money(sum)}</b>, আর ${totalItems}টা পণ্য বলে <b>delivery সম্পূর্ণ ফ্রি</b>${/ঢাকা/.test(q) ? " — ঢাকায় হলেও মোট একই থাকবে, আলাদা delivery charge লাগবে না" : ""}। অন্য মডেল/রং নিলে দাম বদলাবে — কোনগুলো পছন্দ বললে ঠিক যোগফলটা হিসাব করে দিচ্ছি। WELCOME10 coupon-এ আরো ১০% ছাড়ও পাবেন।`
              : `<br><b>দুটো মিলিয়ে মোট ${money(sum)}</b>, আর ২টা পণ্য বলে <b>delivery সম্পূর্ণ ফ্রি</b>${/ঢাকা/.test(q) ? " — ঢাকায় হলেও মোট একই থাকবে, আলাদা delivery charge লাগবে না" : ""}। অন্য মডেল/রং নিলে দাম বদলাবে — কোন দুটো পছন্দ বললে ঠিক যোগফলটা হিসাব করে দিচ্ছি। WELCOME10 coupon-এ আরো ১০% ছাড়ও পাবেন।`)
              : `<br><b>Total ${money(sum)}</b> with <b>free delivery</b> (${totalItems} items). Other models change the total — tell me which ones and I will add them up exactly.`);
    }
  }
  // কুর্তির সঙ্গে ওড়না মিলিয়ে নেওয়া যাবে কিনা (আলাদা ওড়না নেই, সেট আছে)
  if (/(কুর্তি|kurti)/.test(q) && /(ওরনা|ওড়না|dupatta)/.test(q)
      && /(সঙ্গে|সাথে|মিলিয়ে|আছে|পাব|নেওয়া|যাবে|চাই|সেট)/.test(q)
      && !/(গজ|কয় হাত|লম্বা কত)/.test(q)){
    const set = S.products.find(p => p.id === 4);
    return (bn ? `সত্যি বলতে, <b>আলাদা ওড়না আমাদের সংগ্রহে নেই</b>, আর সাধারণ কুর্তির সঙ্গে ওড়না সেট হিসেবে আসে না। তবে ওড়নাসহ সেট চাইলে <b>${esc(set.bn)}</b> আছে — দাম <b>${money(set.price)}</b>, stock ${set.stock} পিস। এছাড়া সব <b>থ্রি পিসে কামিজ+সালোয়ার+ওড়না</b> একসঙ্গে থাকে।`
               : `Honestly, <b>dupattas are not sold separately</b> and plain kurtis do not come with one. For a set with dupatta, see <b>${esc(set.en)}</b> — <b>${money(set.price)}</b>. All three pieces include kamiz, salwar and dupatta.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${set.id})">${t("details")} →</button>
         <button class="mini-btn tap44" onclick="toggleChat(false);openShop('three')">${bn ? "থ্রি পিস দেখুন" : "See three pieces"} →</button>`;
  }
  // Order করার পর কতক্ষণে কল আসবে (confirm call-এর সময়)
  if (/(কল|ফোন|call)/.test(q) && /(কতক্ষণে|কখন|কবে|কত সময়|আসবে|পাব|করবেন|দেবেন|হবে)/.test(q)
      && /(order|অর্ডার|করার পর|করলে|confirm|কনফার্ম)/.test(q)) return bn
    ? "Order করার পর আমাদের টিম <b>ফোন করে confirm</b> করে — সকাল ৯টা – রাত ১০টার মধ্যে order করলে সাধারণত <b>সেদিনই</b> কল আসে, রাতে order করলে <b>পরদিন সকালে</b>। কলটা order-এর মোবাইল নম্বরেই যাবে, তাই নম্বরটা চালু রাখবেন। Confirm হওয়ার পর ঢাকায় ১–২ দিন, ঢাকার বাইরে ২–৪ দিনে delivery পাবেন।"
    : "After ordering, our team <b>calls to confirm</b> — usually <b>the same day</b> for orders between 9 AM and 10 PM, <b>next morning</b> for night orders. Keep your mobile on. After confirmation: Dhaka 1–2 days, outside 2–4 days.";
  // শুক্রবারে delivery হয় কিনা
  if (/(শুক্রবার|friday|জুমা)/.test(q) && /(delivery|ডেলিভারি|পাব|পৌঁছ|হয়|আসবে|পাঠানো|খোলা)/.test(q)) return bn
    ? "হ্যাঁ, <b>শুক্রবারেও delivery হয়</b> — আমাদের দোকান আর support সপ্তাহে ৭ দিনই সকাল ৯টা – রাত ১০টা খোলা। সময় একই: ঢাকায় ১–২ দিন, ঢাকার বাইরে ২–৪ দিন (order confirm হওয়ার পর থেকে)। এলাকাভেদে শুক্রবারে একটু দেরি হলে confirm-এর ফোনে আগেই জানিয়ে দেওয়া হবে।"
    : "Yes, <b>delivery runs on Fridays too</b> — shop and support are open 7 days, 9 AM – 10 PM. Dhaka 1–2 days, outside 2–4 days after confirmation.";
  // একই দিনে delivery সম্ভব কিনা (নিশ্চয়তা নয় — সৎ উত্তর)
  if (/(একই দিনে|আজই|same day|আজকের মধ্যে|আজ পাব)/.test(q)
      && /(delivery|ডেলিভারি|পাব|পৌঁছ|সম্ভব|হবে|আসবে)/.test(q)) return bn
    ? "সত্যি বলতে, <b>একই দিনে delivery-র নিশ্চয়তা দেওয়া যায় না</b> — ঢাকার ভিতরে সাধারণত <b>১–২ দিন</b>, ঢাকার বাইরে <b>২–৪ দিন</b> লাগে (order confirm হওয়ার পর থেকে)। সকালে order করে confirm হলে ঢাকায় পরদিন পাওয়া সম্ভব, তবে আজই পাবেন এমন কথা বানিয়ে বলতে চাই না। জরুরি হলে সরাসরি দোকানে এসে কিনতে পারবেন (ঢাকা, Demo ঠিকানা, সকাল ৯টা – রাত ১০টা)।"
    : "Honestly, <b>same-day delivery cannot be guaranteed</b> — Dhaka usually <b>1–2 days</b>, outside <b>2–4 days</b> after confirmation. For urgent needs, buy directly at the shop (Dhaka, Demo address, 9 AM – 10 PM).";
  // বিকাশে পাঠানোর পর স্ক্রিনশট দিতে হবে কিনা
  if (/(বিকাশ|নগদ|bkash|nagad)/.test(q)
      && /(স্ক্রিনশট|screenshot|প্রমাণ|transaction|ট্রান্স্যাকশন|রসিদ পাঠাতে)/.test(q)) return bn
    ? "স্ক্রিনশট <b>পাঠালে ভালো, তবে বাধ্যতামূলক নয়</b>। বিকাশ/নগদে টাকা পাঠানোর পর order নম্বরসহ স্ক্রিনশটটা WhatsApp-এ পাঠিয়ে দিলে (01XXX-XXXXXX, Demo) টিম তাড়াতাড়ি যাচাই করে confirm করতে পারে। স্ক্রিনশট না থাকলে যে নম্বর থেকে পাঠিয়েছেন সেটা আর transaction নম্বরটা বললেই হবে। মনে রাখবেন, এই Demo website-এ আসল টাকা পাঠানো হয় না — আসল payment নম্বর order confirm-এর সময় দোকান থেকে জানানো হবে, ভুল নম্বরে পাঠাবেন না।"
    : "A screenshot <b>helps but is not mandatory</b>. Send it on WhatsApp (01XXX-XXXXXX, Demo) with your order ID for faster verification, or just share the number you paid from and the transaction ID. This demo website takes no real money — the real payment number is shared at confirmation.";
  // জামদানি আসল তো (Demo তথ্যের সীমা সৎভাবে)
  if (/(জামদানি|jamdani)/.test(q) && /(আসল|নকল|original|খাঁটি|ভালো মান|মান কেমন)/.test(q)
      && !/(ছবি|photo)/.test(q)){
    const list = S.products.filter(p => aiNorm(p.bn + " " + p.kw).includes("জামদানি"));
    const prices = list.map(p => p.price);
    return (bn ? `আমাদের জামদানি শাড়ির কাপড় Demo তথ্যে <b>সুতি জামদানি</b> লেখা আছে, দাম ${money(Math.min(...prices))} – ${money(Math.max(...prices))}। সত্যি বলতে, <b>হাতে বোনা আসল ঢাকাই জামদানি কিনা সেই নিশ্চয়তা Demo তথ্যে দেওয়া নেই</b> — বানিয়ে "আসল" বলতে চাই না। Delivery-র সামনে পণ্য দেখে নিতে পারবেন, পছন্দ না হলে তখনই ফেরত দিলে টাকা দিতে হবে না।`
               : `Our Jamdani sarees are listed as <b>cotton Jamdani</b> in this demo, ${money(Math.min(...prices))} – ${money(Math.max(...prices))}. Honestly, <b>handwoven authentic Dhakai Jamdani is not certified in this demo data</b>. You can check the product at delivery and return it without paying if not satisfied.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('saree')">${bn ? "শাড়ি দেখুন" : "See sarees"} →</button>`;
  }
  // লম্বা মানুষের জন্য পাঞ্জাবি (লম্বা মাপ data-তে নেই — সৎ + size)
  if (/(লম্বা মানুষ|লম্বা লোক|tall|উচ্চতা বেশি|বেশি লম্বা)/.test(q)
      || (/(লম্বা)/.test(q) && /(পাঞ্জাবি|panjabi)/.test(q) && /(মানুষ|জন্য|হবে|আছে|size|সাইজ|কত)/.test(q)
          && !/(কামিজ|ওরনা|ওড়না|হাতা)/.test(q))){
    const list = S.products.filter(p => productInCat(p, "panjabi"));
    return (bn ? `লম্বা মানুষের জন্য পাঞ্জাবির <b>XL/XXL size</b> নেওয়াই ভালো — আমাদের পাঞ্জাবিতে S থেকে <b>XXL</b> পর্যন্ত আছে। সত্যি বলতে, পাঞ্জাবির <b>লম্বা মাপ (ইঞ্চি) Demo data-তে আলাদা করে লেখা নেই</b>, শুধু বুকের মাপ আছে (XL বুক ৪৪, XXL বুক ৪৬ ইঞ্চি)। আপনার উচ্চতা আর বুকের মাপ বললে কোন size মানাবে বলে দিচ্ছি। পাঞ্জাবিগুলো:<br>`
               : `For a tall person, take panjabi size <b>XL/XXL</b> — ours go up to <b>XXL</b>. Honestly, panjabi <b>length in inches is not listed</b> in this demo, only chest (XL 44, XXL 46 inches). Share height and chest for a size suggestion:<br>`)
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (size ${esc((p.sizes || []).join(", "))}) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // মোটা মানুষের size (XXL পর্যন্ত ছেলেদের, মেয়েদের XL — 3XL নেই সৎভাবে)
  if (/(মোটা|স্বাস্থ্যবান|plus size|ভারী শরীর)/.test(q)
      || (/(বড় size|বর size|বড় সাইজ|বর সাইজ)/.test(q) && /(মানুষ|জন্য|পাওয়া|আছে|হবে)/.test(q))){
    const xxl = S.products.filter(p => (p.sizes || []).includes("XXL") && p.stock > 0);
    const list = [...xxl].sort((a,b) => b.sold - a.sold).slice(0, 4);
    return (bn ? `মোটা/স্বাস্থ্যবান মানুষের জন্য <b>XXL size</b> আছে — ছেলেদের পাঞ্জাবি, গেঞ্জি, হুডি, পাইজামা, সোয়েটার আর জ্যাকেটে (মোট <b>${xxl.length}টা পণ্যে</b> XXL পাবেন; পোশাকের বুক ৪৬ ইঞ্চি, শরীরের বুক ৪৪ ইঞ্চি হলে মানাবে)। মেয়েদের পোশাকে size <b>XL পর্যন্ত</b> (বুক ৪৪ ইঞ্চি)। সত্যি বলতে, <b>3XL/XXXL size এখন নেই</b>। বুকের মাপ বললে ঠিক size-টা বলে দিচ্ছি। XXL-এর জনপ্রিয় কয়েকটা:<br>`
               : `For a heavier build, <b>XXL</b> is available in men's panjabi, t-shirt, hoodie, pajama, sweater and jacket (<b>${xxl.length} products</b>; garment chest 46 inches). Women's sizes go up to <b>XL</b> (chest 44). Honestly, <b>3XL is not available</b>. Share your chest measurement for an exact size:<br>`)
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);sizeGuide()">Size Guide →</button>`;
  }
  // শেষ দাম কত (দরদাম নয় — ছাড়ের দামই দেওয়া, coupon-এ আরো কমবে)
  if (/(শেষ দাম|final price|last price|একদম শেষ|ফিক্সড দাম|fixed price)/.test(q)){
    if (match.list.length === 1){
      const p = match.list[0];
      const after = p.price - Math.round(p.price * 10 / 100);
      return (bn ? `<b>${esc(p.bn)}</b>-এর দাম এখন <b>${money(p.price)}</b>${p.old ? ` (আগের দাম ${money(p.old)} থেকে ছাড় দিয়ে)` : ""} — এটাই আমাদের দেওয়া দাম, দরদামে আর কমে না। তবে <b>WELCOME10</b> coupon ব্যবহার করলে আরো ১০% কমে <b>${money(after)}</b> পড়বে, আর ২টা+ পণ্যে delivery ফ্রি।`
                 : `<b>${esc(p.en)}</b> is <b>${money(p.price)}</b> — that is our fixed price, no bargaining. With <b>WELCOME10</b> it becomes <b>${money(after)}</b>, and delivery is free on 2+ items.`)
        + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>
           <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`;
    }
    const prices = S.products.map(p => p.price);
    return (bn ? `আমাদের দামগুলো <b>ছাড় দিয়েই দেওয়া</b> (প্রতিটা পণ্যে আগের দাম কেটে এখনকার দাম লেখা আছে), দরদামে আর কমে না। সব পণ্যের দাম ${money(Math.min(...prices))} – ${money(Math.max(...prices))}। তার উপর <b>WELCOME10</b> coupon-এ ১০% আর <b>EID15</b>-এ ১৫% ছাড়, ২টা+ পণ্যে delivery ফ্রি। কোন পণ্যটার শেষ দাম জানতে চান, নামটা বলুন — couponসহ হিসাব করে দিচ্ছি।`
               : `Our prices are <b>already discounted</b> and fixed — no bargaining. Range ${money(Math.min(...prices))} – ${money(Math.max(...prices))}, plus <b>WELCOME10</b> 10% / <b>EID15</b> 15% off and free delivery on 2+ items. Name a product for its final price with coupon.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`;
  }
  // রং উঠবে কিনা (rong uthbe na to — রং বাছাইয়ের উত্তর নয়, রং ওঠার উত্তর)
  if (/(রং উঠ|রঙ উঠ|রং যাবে|রং ছাড়বে|colour fade|color fade|রং পাকা)/.test(q)) return bn
    ? "ভালো মানের রং ব্যবহার করা হয়, তবু <b>প্রথম ২–৩ বার আলাদা করে ঠান্ডা পানিতে হালকা detergent-এ ধোবেন</b>, গরম পানি/bleach আর কড়া রোদে শুকানো এড়িয়ে চলবেন — তাহলে রং উঠবে না, ঠিক থাকবে। তবু রং ওঠার সমস্যা হলে <b>৭ দিনের মধ্যে</b> জানাবেন, exchange করে দেব।"
    : "Good quality dye is used; still, <b>wash separately in cold water with mild detergent for the first 2–3 washes</b> and avoid hot water, bleach and harsh sun — the colour will stay. If colour fades, tell us within <b>7 days</b> for exchange.";
  // --- Round 5 একাদশ fix: verify9-এর 24 fallback + আংশিক (আকাশি/বিদেশ/ভুল size আগে) ---
  // বিদেশ / ভারত / ডলার — স্পষ্ট "হয় না" (সাধারণ delivery/payment উত্তরে ভুল বোঝাবুঝি নয়)
  if (/(বিদেশ|প্রবাস|ভারত|india|আমেরিকা|america|লন্ডন|london|দুবাই|dubai|সৌদি|saudi|মালয়েশিয়া|malaysia|কাতার|qatar|ইতালি|italy|কানাডা|canada|অস্ট্রেলিয়া|australia|সিঙ্গাপুর|singapore|জাপান|japan|কোরিয়া|korea|ইংল্যান্ড|england|uk|usa)/.test(q)
      && /(order|অর্ডার|delivery|ডেলিভারি|পাঠানো|পাঠাতে|কিনতে|কেনা|payment|পেমেন্ট|টাকা|যাবে|হবে|পাব|থেকে|তে )/.test(q)
      || /(ডলার|dollar|usd|পাউন্ড|pound|ইউরো|euro)/.test(q)
      && /(payment|পেমেন্ট|টাকা|দাম|price|দেওয়া|দেব|কিনতে|order|অর্ডার|হবে|যাবে)/.test(q)) return bn
    ? "স্পষ্ট করে বলছি — <b>বিদেশ থেকে order, বিদেশে/ভারতে delivery, আর ডলারে payment — কোনোটাই এখন হয় না</b>। Nejjo Fashion এখন শুধু <b>বাংলাদেশের ভিতরে</b> delivery দেয় (ঢাকায় ১–২ দিন ৳70, বাইরে ২–৪ দিন ৳120, ২টা+ পণ্যে ফ্রি), আর payment হয় টাকায় — ক্যাশ অন ডেলিভারি, বিকাশ, নগদ বা কার্ডে। বাংলাদেশে থাকা কারো ঠিকানায় পাঠাতে চাইলে সেই নাম-মোবাইল-ঠিকানা দিয়ে order করা যাবে, payment-টা দেশের ভিতর থেকেই করতে হবে।"
    : "To be clear — <b>ordering from abroad, delivery outside Bangladesh (including India), and payment in dollars are not available</b>. We deliver only <b>inside Bangladesh</b> (Dhaka 1–2 days ৳70, outside 2–4 days ৳120, free on 2+ items) and payment is in taka — Cash on Delivery, bKash, Nagad or card. You can order to an address inside Bangladesh, but payment must be made from within the country.";
  // ভুল size পাঠালে / size মিলছে না — exchange-এর উত্তর (size তালিকা নয়)
  if (((/(exchange|change)/.test(q) && /(size|fit)/.test(q))
      || (/(ভুল|wrong)/.test(q) && /(size|সাইজ|মাপ)/.test(q))
      || /(size|সাইজ).*(মিলছে না|মিলল না|না মিললে|না মিলে|হচ্ছে না|ছোট হয়েছে|বড় হয়েছে|ছোট লাগছে|বড় লাগছে)/.test(q)
      || /(ছোট|বড়) (size|সাইজ) (পাঠালে|পাঠিয়েছেন|এলে|পেলে|হলে)/.test(q))
      && !/(কোন size|কোনটা|বুকের মাপ|chest)/.test(q)) return bn
    ? "চিন্তা নেই — <b>ভুল size গেলে বা size না মিললে বদলে (exchange) নেওয়া যাবে</b>। Delivery-র সামনে বুঝতে পারলে তখনই ফেরত দেবেন, টাকা দিতে হবে না। পরে বুঝলে <b>৭ দিনের মধ্যে</b> কল/WhatsApp করুন (01XXX-XXXXXX, Demo) — পণ্য ব্যবহার/ধোয়া না হলে আর প্যাকেট থাকলে ঠিক size-টা পাঠিয়ে দেওয়া হবে, সেই size stock-এ না থাকলে টাকা ফেরত বা অন্য পণ্য নিতে পারবেন। Order নম্বরটা হাতের কাছে রাখবেন।"
    : "No worry — <b>if the wrong size arrives or the size does not fit, it can be exchanged</b>. Return it at delivery without paying, or contact us <b>within 7 days</b> (01XXX-XXXXXX, Demo) if unused and in its packet; if that size is out of stock you can take a refund or another product. Keep your order ID handy.";
  // সংগ্রহে নেই এমন জিনিস (টুপি/জুতা/ব্যাগ/ঘড়ি/আতর/লুঙ্গি/গামছা/মোজা/বেল্ট/সানগ্লাস)
  const NOT_IN_SHOP = [
    [/(নামাজের টুপি|টুপি|topi|cap)/, "টুপি", "caps"],
    [/(জুতা|জুতো|স্যান্ডেল|sandal|shoe|shoes|স্নিকার|sneaker)/, "জুতা", "shoes"],
    [/(^| )(ব্যাগ|bag|handbag|হ্যান্ডব্যাগ|পার্স|purse)( |$|আছে|চাই|কিন)/, "ব্যাগ", "bags"],
    [/(ঘড়ি|ঘরি|watch|wristwatch)/, "ঘড়ি", "watches"],
    [/(আতর|attar|perfume|পারফিউম)/, "আতর/পারফিউম", "attar/perfume"],
    [/(লুঙ্গি|lungi)/, "লুঙ্গি", "lungis"],
    [/(গামছা|gamcha)/, "গামছা", "gamchas"],
    [/(মোজা|moja|socks|sock)/, "মোজা", "socks"],
    [/(বেল্ট|belt)/, "বেল্ট", "belts"],
    [/(সানগ্লাস|sunglass|sunglasses|চশমা)/, "সানগ্লাস/চশমা", "sunglasses"],
    [/(গয়না|jewellery|jewelry|চুড়ি|দুল|নেকলেস)/, "গয়না", "jewellery"],
    [/(মেকআপ|makeup|লিপস্টিক|lipstick|ক্রিম কিনতে|ফেসওয়াশ)/, "মেকআপ/কসমেটিকস", "makeup/cosmetics"]
  ];
  const notInHit = NOT_IN_SHOP.find(([re]) => re.test(q));
  if (notInHit && /(আছে|পাব|কিনতে|কিনব|চাই|দাম|price|বিক্রি|পাওয়া যাবে|নেব|দেখান|order|অর্ডার)/.test(q)
      && !/(ব্যাগে করে|প্যাকেটে|প্যাকেজিং)/.test(q)) return (bn
    ? `সত্যি বলতে, <b>${notInHit[1]} আমাদের সংগ্রহে এখন নেই</b> — Nejjo Fashion-এ শুধু পোশাক পাবেন: শাড়ি, থ্রি পিস, কুর্তি, গাউন, ব্রাইডাল, পাঞ্জাবি, গেঞ্জি, হুডি, প্যান্ট, পাইজামা আর শীত/গরমের পোশাক (মোট ${S.products.length}টা Demo পণ্য)। পোশাকের মধ্যে কিছু দেখতে চাইলে বলুন, দামসহ সাজিয়ে দিচ্ছি।`
    : `Honestly, <b>${notInHit[2]} are not in our collection yet</b> — Nejjo Fashion sells clothing only: saree, three piece, kurti, gown, bridal, panjabi, t-shirt, hoodie, pant, pajama and seasonal wear (${S.products.length} demo products). Tell me if you would like to see clothes instead.`)
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('all')">${bn ? "সব পোশাক দেখুন" : "See all clothes"} →</button>`;
  // রং একা বা রং+category (আকাশি রঙের পোশাক / akashi ronger poshak / আকাশি থ্রি পিসের দাম)
  const AI_COLORS_EARLY = ["আকাশি","শ্যাম্পেন","অলিভ","কমলা","খয়েরি","ফিরোজা","রুপালি","ম্যাজেন্টা","লাল","কালো","সাদা","সবুজ","নীল","মেরুন","গোলাপি","হলুদ","ক্রিম","নেভি","ধূসর","চারকোল","বেইজ","টিল","সোনালি","বেগুনি","আইভরি","সেজ"];
  const earlyColor = /আকাশি/.test(q) ? "আকাশি" : AI_COLORS_EARLY.find(c => q.includes(c));
  // "Show me red sarees" জাতীয় তালিকা চাইলে নির্দিষ্ট পণ্য মিললেও রং+category তালিকাই যাবে
  const colorListIntent = /(show|see|list|দেখান|দেখাও|তালিকা)/.test(q)
    || /\b(sarees|kurtis|hoodies|panjabis|tshirts|pants|gowns|dresses|pajamas|sweaters|jackets)\b/.test(String(raw).toLowerCase());
  if (earlyColor && (match.list.length !== 1 || colorListIntent)
      && /(আছে|চাই|দেখান|দেখাও|পাব|নেব|কিনব|দাম|price|কত|রঙের|রং|পোশাক|কোনটা|কোন|হবে|পাওয়া যাবে|show|see|want|looking|available|list|have|any)/.test(q)
      && !/(উপহার|gift|বাজেট|budget|সাজেস্ট|suggest|বিয়ের|ঈদ)/.test(q)){
    const pool = S.products.filter(p => (!catHit || productInCat(p, catHit.id))
      && (aiNorm(p.bn).includes(earlyColor) || (p.colors || []).some(c => aiNorm(c).includes(earlyColor))));
    if (pool.length === 1){
      const p = pool[0];
      return (bn ? `হ্যাঁ, ${earlyColor} রঙের পোশাক আছে — <b>${esc(p.bn)}</b>, দাম <b>${money(p.price)}</b>${p.old ? ` (আগের দাম ${money(p.old)})` : ""}, রং পাবেন: ${esc(p.colors.join(", "))}, stock-এ ${p.stock} পিস। Delivery: ঢাকায় ${money(S.settings.deliveryIn)}, বাইরে ${money(S.settings.deliveryOut)} (২টা+ পণ্যে ফ্রি)।`
                 : `Yes — <b>${esc(p.en)}</b> in that colour, <b>${money(p.price)}</b>${p.old ? ` (was ${money(p.old)})` : ""}, colours: ${esc(p.colors.map(colorEn).join(", "))}, ${p.stock} pcs in stock.`)
        + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>
           <button class="mini-btn tap44" onclick="toggleChat(false);orderNow(${p.id})">${t("orderNow")}</button>`;
    }
    if (pool.length > 1 && (catHit || /(রঙের|রং|পোশাক|show|see|list)/.test(q))){
      const list = [...pool].sort((a,b) => b.sold - a.sold).slice(0, 4);
      return (bn ? `হ্যাঁ, ${earlyColor} রঙের${catHit ? " " + esc(catHit.bn) : " পোশাক"} আছে — ${pool.length}টা:<br>`
                 : `Yes, ${pool.length} ${catHit ? esc(catHit.en) + " item(s)" : "item(s)"} in ${esc(colorName(earlyColor))}:<br>`)
        + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (${bn ? "রং" : "colours"}: ${esc(p.colors.map(colorName).join(", "))}) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
        + (bn ? "<br>কোনটা চান বলুন।" : "<br>Tell me which one you want.");
    }
    if (!pool.length && (catHit || /(রঙের|রং|পোশাক|আছে|চাই|দেখান|পাব|নেব|কিনব|দাম|price|কত|show|see|list|available)/.test(q))) return bn
      ? `দুঃখিত, ${earlyColor} রঙের${catHit ? " " + esc(catHit.bn) : " পোশাক"} এখন আমাদের সংগ্রহে নেই। অন্য রং বা অন্য পোশাক দেখতে চাইলে বলুন, দামসহ সাজিয়ে দিচ্ছি।`
      : `Sorry, ${esc(colorName(earlyColor))} ${catHit ? esc(catHit.en) : "clothing"} is not in our collection right now. Tell me another colour or item and I will list options with prices.`;
  }
  // বাজেটে উপহার (২০০০ টাকায় উপহার কী পাব — তালিকা দামসহ)
  const giftBudget = q.match(/(\d{3,6})\s*(?:টাকায়|টাকাতে|টাকার মধ্যে|টাকা দিয়ে|taka)/)
    || q.match(/(?:বাজেট|budget)\s*(?:হলো|হচ্ছে|:)?\s*(\d{3,6})/);
  if (giftBudget && /(উপহার|gift|গিফট)/.test(q)){
    const amt = Number(giftBudget[1]);
    const pool = S.products.filter(p => p.price <= amt).sort((a,b) => b.sold - a.sold);
    if (!pool.length){
      const cheapest = [...S.products].sort((a,b) => a.price - b.price)[0];
      return bn
        ? `সত্যি বলতে, <b>${money(amt)}-এর মধ্যে উপহার দেওয়ার মতো পণ্য এখন নেই</b> — সবচেয়ে কম দামের পণ্য <b>${esc(cheapest.bn)}</b>, দাম ${money(cheapest.price)}। বাজেট একটু বাড়ালে বা কার জন্য বললে ঠিকমতো বেছে দিচ্ছি। WELCOME10 coupon-এ ১০% ছাড়ও আছে।`
        : `Honestly, <b>nothing fits a ${money(amt)} gift budget yet</b> — the cheapest item is <b>${esc(cheapest.en)}</b> at ${money(cheapest.price)}. WELCOME10 gives 10% off.`;
    }
    return (bn ? `${money(amt)} বাজেটে উপহার হিসেবে এগুলো পাবেন (জনপ্রিয় আগে):<br>`
               : `Gift options within ${money(amt)} (popular first):<br>`)
      + pool.slice(0, 4).map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>Checkout-এ gift wrap বেছে শুভেচ্ছা বার্তা note-এ লিখে দিতে পারবেন, দাম লেখা থাকবে না। কার জন্য বললে আরো ঠিকমতো বেছে দিচ্ছি।"
            : "<br>Gift wrap is available at checkout with no price written on the packet.");
  }
  // অফিস / ইন্টারভিউর পোশাক
  if (/(অফিস|office|ইন্টারভিউ|interview|formal|ফরমাল)/.test(q)
      && /(পোশাক|পরার|পরব|চাই|আছে|দেখান|কী|কি|জন্য|মানানসই)/.test(q) && match.list.length !== 1){
    const ids = /(মেয়ে|মহিলা|women|ladies|আপু)/.test(q) ? [9, 18, 20, 4]
      : /(ছেলে|পুরুষ|men|ভাই)/.test(q) ? [30, 23, 29, 24] : [30, 9, 23, 18];
    const list = ids.map(id => S.products.find(p => p.id === id)).filter(Boolean);
    return (bn ? "অফিস/ইন্টারভিউর জন্য পরিষ্কার, হালকা রঙের আর ঠিকঠাক fit-এর পোশাক সবচেয়ে মানানসই। আমাদের সংগ্রহ থেকে কয়েকটা:<br>"
               : "For office/interview, clean light colours with a proper fit work best. A few from our collection:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>ছেলেদের না মেয়েদের জন্য, আর বাজেট বললে আরো ঠিকমতো বেছে দিচ্ছি।"
            : "<br>Tell me men/women and your budget for a closer pick.");
  }
  // একই পণ্য দুই রঙে নেওয়া যাবে কিনা
  if (/(একই পণ্য|একই জামা|একই পোশাক|same)/.test(q)
      && /(দুই রং|দুই রঙে|দুটি রং|দুইটা রং|two colou?r|আলাদা রং)/.test(q)) return bn
    ? "হ্যাঁ, যাবে — <b>একই পণ্য দুই রঙে নিতে product page-এ প্রথম রংটা বেছে cart-এ যোগ করুন, তারপর দ্বিতীয় রং বেছে আবার cart-এ যোগ করুন</b>। দুটো আলাদা লাইনে cart-এ থাকবে, এক order-এই যাবে, আর ২টা পণ্য বলে delivery-ও ফ্রি হবে। কোন পণ্যটা বললে রংগুলো সাজিয়ে দিচ্ছি।"
    : "Yes — <b>pick the first colour on the product page and add to cart, then pick the second colour and add again</b>. Both stay in one order, and delivery is free on 2 items.";
  // আয়রন করে পাঠানো / আয়রন আছে কিনা
  if (/(আয়রন|iron)/.test(q) && /(করে|আছে|পাঠাবেন|পাঠানো|হবে|করা|লাগবে|চাই)/.test(q)) return bn
    ? "পণ্য পরিষ্কার করে ভাঁজ দিয়ে প্যাকেটে পাঠানো হয়। সত্যি বলতে, <b>আলাদা করে আয়রন করে পাঠানোর কথা Demo তথ্যে দেওয়া নেই</b> — তাই বানিয়ে হ্যাঁ বলতে চাই না। পথে ভাঁজের দাগ পড়লে বাসায় হালকা আয়রন করে নিলেই ঠিক হয়ে যাবে (সিল্ক/জরি কাজে কম তাপে, উল্টো করে)। দরকার হলে order confirm-এর ফোনে কথাটা বলে দেবেন।"
    : "Items are sent clean and folded in a packet. Honestly, <b>separate ironing before dispatch is not listed in this demo</b>, so I will not promise it. A light iron at home (low heat, inside-out for silk/zari) removes fold marks.";
  // ভুল করে বেশি টাকা পাঠালে
  if (/(বেশি টাকা|বেশি পাঠিয়ে|বেশি পাঠালে|extra টাকা|overpay|দুইবার টাকা|দুবার টাকা)/.test(q)
      || (/(ভুল করে|ভুলে)/.test(q) && /(টাকা পাঠিয়ে|টাকা পাঠালে|payment করে)/.test(q))) return bn
    ? "চিন্তা নেই, <b>বেশি টাকা পাঠালে বাড়তি টাকাটা ফেরত দেওয়া হবে</b>। যেখান থেকে পাঠিয়েছেন সেই নম্বর আর order নম্বর নিয়ে কল/WhatsApp করুন (01XXX-XXXXXX, Demo), সকাল ৯টা – রাত ১০টা — টিম যাচাই করে বাড়তি টাকা একই বিকাশ/নগদ নম্বরে ফেরত পাঠাবে। প্রমাণ হিসেবে transaction-এর screenshotটা রেখে দেবেন। নিজে থেকে অন্য কারো নম্বরে আবার টাকা পাঠাবেন না।"
    : "No worry — <b>any extra money sent by mistake will be refunded</b>. Call/WhatsApp 01XXX-XXXXXX (Demo), 9 AM – 10 PM, with your order ID and the number you paid from; keep the transaction screenshot as proof.";
  // কার্টে যোগ হচ্ছে না
  if (/(কার্ট|cart)/.test(q) && /(যোগ হচ্ছে না|যোগ হয় না|যোগ করতে পারছি না|add হচ্ছে না|add হয় না|কাজ করছে না|সমস্যা|হচ্ছে না)/.test(q)) return (bn
    ? "দুঃখিত, এভাবে চেষ্টা করুন: <b>১)</b> পণ্যের page-এ রং আর size বেছে \"কার্টে নিন\" চাপুন; <b>২)</b> না হলে page-টা একবার reload/refresh করুন; <b>৩)</b> পণ্য stock-এ আছে কিনা দেখুন — stock শেষ হলে cart-এ যোগ হবে না; <b>৪)</b> তবু না হলে \"অর্ডার করুন\" চেপে সরাসরি order করা যাবে, cart লাগবে না। তারপরও সমস্যা হলে পণ্যের নাম/code নিয়ে কল/WhatsApp করুন: 01XXX-XXXXXX (Demo)।"
    : "Sorry — try: <b>1)</b> choose colour/size on the product page and tap Add to Cart; <b>2)</b> reload the page once; <b>3)</b> check stock; <b>4)</b> or tap Order Now directly. Still stuck? Call/WhatsApp 01XXX-XXXXXX (Demo) with the product name/code.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('all')">${bn ? "পণ্য দেখুন" : "See products"} →</button>`;
  // কুপন / ভাউচার কাজ করছে না + ভাউচার আছে কিনা
  if (/(কুপন|coupon|ভাউচার|voucher|promo)/.test(q)
      && /(কাজ করছে না|কাজ করে না|হচ্ছে না|নিচ্ছে না|invalid|ভুল দেখাচ্ছে|সমস্যা)/.test(q)) return bn
    ? "এগুলো দেখুন: <b>১)</b> code হুবহু বড় হাতের অক্ষরে লিখুন — <b>WELCOME10</b> (১০%), <b>EID15</b> (১৫%), <b>NEJJO5</b> (৫%); <b>২)</b> আগে-পরে ফাঁকা জায়গা (space) রাখবেন না; <b>৩)</b> এক order-এ একটাই coupon চলবে; <b>৪)</b> cart/checkout-এর coupon ঘরে লিখে Apply/প্রয়োগ চাপুন। তবু না হলে order নম্বরসহ কল করুন: 01XXX-XXXXXX (Demo)।"
    : "Check: <b>1)</b> type the code exactly in capitals — <b>WELCOME10</b> 10%, <b>EID15</b> 15%, <b>NEJJO5</b> 5%; <b>2)</b> no spaces; <b>3)</b> one coupon per order; <b>4)</b> apply it in the cart/checkout coupon box.";
  if (/(ভাউচার|voucher|promo code|প্রোমো)/.test(q) && /(আছে|পাব|চাই|কী|কি|দিন|দেবেন)/.test(q)) return (bn
    ? "হ্যাঁ, ভাউচার/coupon আছে: <b>WELCOME10</b>-এ ১০% ছাড়, <b>EID15</b>-এ ১৫% ছাড়, <b>NEJJO5</b>-এ ৫% ছাড়। Cart বা checkout-এ code লিখলেই ছাড় বসবে, আর ২টা+ পণ্যে delivery ফ্রি।"
    : "Yes — vouchers/coupons: <b>WELCOME10</b> 10% off, <b>EID15</b> 15% off, <b>NEJJO5</b> 5% off, applied in cart/checkout; delivery free on 2+ items.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`;
  // Student discount (আলাদা নেই)
  if (/(student|স্টুডেন্ট|ছাত্র|ছাত্রী|শিক্ষার্থী)/.test(q)
      && /(discount|ছাড়|অফার|সুবিধা|আছে|পাব)/.test(q)) return (bn
    ? "সত্যি বলতে, <b>আলাদা student discount এখন নেই</b> — তবে সবার জন্য coupon আছে: <b>WELCOME10</b>-এ ১০%, <b>EID15</b>-এ ১৫% ছাড়, আর ২টা+ পণ্যে delivery ফ্রি। ছাত্র-ছাত্রীসহ সবাই একই coupon ব্যবহার করতে পারবেন।"
    : "Honestly, <b>there is no separate student discount</b> — but everyone can use <b>WELCOME10</b> 10% off / <b>EID15</b> 15% off, with free delivery on 2+ items.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`;
  // প্রি-অর্ডার
  if (/(প্রি-অর্ডার|প্রি অর্ডার|pre-order|preorder|pre order|আগে বুকিং|আগাম অর্ডার)/.test(q)) return bn
    ? "সত্যি বলতে, <b>প্রি-অর্ডারের ব্যবস্থা এখন নেই</b> — stock-এ থাকা পণ্যই order করা যায়, আগে টাকাও দিতে হয় না (ক্যাশ অন ডেলিভারি)। পছন্দের পণ্য stock-এ না থাকলে product page-এর \"Stock এলে জানান\" ঘরে মোবাইল নম্বর দিলে stock এলেই জানানো হবে।"
    : "Honestly, <b>pre-orders are not available</b> — only in-stock items can be ordered, with no advance payment (Cash on Delivery). Use \"notify when in stock\" on the product page instead.";
  // ফোনে অর্ডার
  if (/(ফোনে|কল করে|phone|call করে|whatsapp|হোয়াটসঅ্যাপ)/.test(q)
      && /(order|অর্ডার|কিনতে|করা যাবে|করতে পারব)/.test(q)) return bn
    ? "হ্যাঁ, <b>ফোনে/WhatsApp-এও order করা যাবে</b>: 01XXX-XXXXXX (Demo), সকাল ৯টা – রাত ১০টা — পণ্যের নাম/code, size, নাম, মোবাইল আর ঠিকানা বললেই হবে। Website থেকে order করলে আরো সহজ, account লাগে না; দুই ক্ষেত্রেই পণ্য হাতে পেয়ে টাকা দেওয়া যাবে (ক্যাশ অন ডেলিভারি)।"
    : "Yes, <b>you can order by phone/WhatsApp</b>: 01XXX-XXXXXX (Demo), 9 AM – 10 PM — product name/code, size, your name, mobile and address. Website ordering needs no account; Cash on Delivery either way.";
  // বর্ষা / বৃষ্টি / হরতালে delivery
  if (/(বর্ষা|বৃষ্টি|হরতাল|বন্যা|ঝড়|অবরোধ|monsoon)/.test(q)
      && /(delivery|ডেলিভারি|পাব|পৌঁছ|দেরি|হবে|আসবে|পাঠানো)/.test(q)) return bn
    ? "বর্ষা/বৃষ্টি বা হরতালে delivery-তে <b>একটু দেরি হতে পারে</b> — রাস্তার অবস্থা বুঝে টিম পাঠায়, আর দেরি হলে order confirm-এর ফোনে আগেই জানিয়ে দেওয়া হয়। সাধারণ সময় ঢাকায় ১–২ দিন, বাইরে ২–৪ দিন। টাকা পণ্য হাতে পেয়েই দেবেন, তাই দেরি হলেও টাকা আটকে থাকার ভয় নেই।"
    : "Monsoon rain or hartal can <b>delay delivery a little</b> — the team will tell you on the confirmation call. Normal time: Dhaka 1–2 days, outside 2–4 days, and you pay only after receiving the product.";
  // Delivery man-কে বকশিশ
  if (/(বকশিশ|tip)/.test(q) && /(delivery|ডেলিভারি|man|ম্যান|দিতে হবে|লাগবে|দেব|চাইবে)/.test(q)) return bn
    ? "না, <b>delivery man-কে বকশিশ দেওয়া বাধ্যতামূলক নয়</b> — delivery charge নির্দিষ্ট (ঢাকায় ৳70, বাইরে ৳120, ২টা+ পণ্যে ফ্রি), এর বাইরে কিছু দিতে হবে না। নিজের ইচ্ছায় খুশি হয়ে দিলে সেটা আপনার সিদ্ধান্ত, কিন্তু কেউ দাবি করে চাইলে কল করে জানাবেন: 01XXX-XXXXXX (Demo)।"
    : "No, <b>tipping the delivery man is not required</b> — the delivery charge is fixed (Dhaka ৳70, outside ৳120, free on 2+ items). If anyone demands extra, call 01XXX-XXXXXX (Demo).";
  // হুডির পকেট
  if (/(হুডি|hoodie)/.test(q) && /(পকেট|pocket)/.test(q)){
    const p = match.list.length === 1 ? match.list[0] : S.products.find(x => x.id === 27);
    return (bn ? `হ্যাঁ, <b>${esc(p.bn)}</b>-তে সামনে ক্যাঙ্গারু পকেট আছে (হাত ঢোকানো/মোবাইল রাখার মতো), দাম ${money(p.price)}। অন্য হুডির পকেটের কথা Demo data-তে আলাদা করে লেখা নেই, তাই নির্দিষ্ট হুডির নাম/code বললে যাচাই করে জানাচ্ছি।`
               : `Yes, <b>${esc(p.en)}</b> has a front kangaroo pocket, ${money(p.price)}. Pocket details for other hoodies are not listed separately in this demo.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`;
  }
  // গেঞ্জি shrink / ছোট হয়ে যাবে কিনা
  if (/(গেঞ্জি|tshirt|t-shirt|কটন|জামা|পোশাক)/.test(q)
      && /(shrink|ছোট হয়ে যাবে|ছোট হবে|সংকুচিত|ধুলে ছোট|ধোয়ার পর ছোট)/.test(q)) return bn
    ? "গেঞ্জি কটন কাপড়ের — <b>ঠিকমতো ধুলে সাধারণত তেমন shrink/ছোট হয় না, তবে একদমই হবে না এমন গ্যারান্টি Demo তথ্যে দেওয়া নেই</b>, বানিয়ে বলতে চাই না। ঠান্ডা/হালকা গরম পানিতে হালকা ডিটারজেন্টে ধুয়ে ছায়ায় শুকালে রং আর মাপ দুটোই ভালো থাকে; গরম পানি আর কড়া রোদে কটন ছোট হতে পারে। Size নিয়ে দ্বিধা থাকলে এক size বড় নেওয়াই নিরাপদ।"
    : "Cotton t-shirts <b>usually do not shrink much if washed properly, but no shrink-free guarantee is listed in this demo</b>. Wash in cool water with mild detergent and dry in shade; hot water and harsh sun can shrink cotton. If unsure, take one size larger.";
  // পণ্যের ওজন
  if (/(ওজন|weight)/.test(q) && /(পণ্য|জামা|শারি|শাড়ি|হুডি|কত|kg|কেজি|গ্রাম|gram)/.test(q)
      && !/(আমার ওজন|নিজের ওজন|বুকের মাপ|size)/.test(q)) return bn
    ? "সত্যি বলতে, <b>প্রতিটা পণ্যের ওজন Demo data-তে দেওয়া নেই</b> — বানিয়ে বলতে চাই না। তবে delivery charge ওজন অনুযায়ী নয়, নির্দিষ্ট: ঢাকায় ৳70, ঢাকার বাইরে ৳120, আর ২টা+ পণ্যে সম্পূর্ণ ফ্রি — ভারী পণ্য হলেও বাড়তি charge লাগবে না। নির্দিষ্ট পণ্যের নাম/code বললে টিম যাচাই করে জানাবে (01XXX-XXXXXX, Demo)।"
    : "Honestly, <b>individual product weights are not listed in this demo data</b>. Delivery charge is fixed, not weight-based: Dhaka ৳70, outside ৳120, free on 2+ items.";
  // ওয়েবসাইটের মালিক কে
  if (/(মালিক|owner|প্রতিষ্ঠাতা|founder)/.test(q)
      && /(কে|কার|নাম|who|কী|কি)/.test(q) && !/(দাম|price)/.test(q)) return bn
    ? "এটা <b>Nejjo Fashion</b>-এর Demo website — দোকানের মালিকের নাম এই Demo-তে দেওয়া নেই, তাই বানিয়ে বলতে চাই না। আসল দোকান চালু হলে মালিক/যোগাযোগের আসল তথ্য website-এই বসবে। এখন পোশাক, দাম, delivery বা order নিয়ে যা জানতে চান বলুন।"
    : "This is the <b>Nejjo Fashion</b> demo website — the owner's name is not given in this demo, so I will not invent one. Real owner/contact details will be added at launch.";
  // তুমি কি রোবট
  if (/(রোবট|robot|মানুষ নাকি|মানুষ তো|ai নাকি|এআই নাকি)/.test(q)) return bn
    ? "হ্যাঁ, আমি <b>Nejjo Fashion-এর AI সহকারী</b> — মানুষ নই, তবে দোকানের আসল পণ্য, দাম, stock, size, delivery আর payment-এর তথ্য থেকেই উত্তর দিই, বানিয়ে দাম বলি না। মানুষের সঙ্গে কথা বলতে কল/WhatsApp করুন: <b>01XXX-XXXXXX (Demo)</b>, সকাল ৯টা – রাত ১০টা।"
    : "Yes, I am the <b>Nejjo Fashion AI assistant</b>, not a human — but I answer from the shop's real product, price, stock, size, delivery and payment data. To talk to a human, call/WhatsApp <b>01XXX-XXXXXX (Demo)</b>, 9 AM – 10 PM.";
  // English-এ কথা বলো
  if (/(english|ইংরেজি)/.test(q) && /(কথা বলো|কথা বলুন|বলো|বলুন|talk|speak|reply|উত্তর দাও|উত্তর দিন)/.test(q)) return "Sure! I can talk in English. You can also tap the <b>EN</b> button at the top of the website to switch the whole shop to English. Ask me about prices, delivery, payment or ordering.";
  // এখন কয়টা বাজে / আজকের তারিখ (device-এর সময় — বানানো নয়)
  if (/(কয়টা বাজে|কটা বাজে|সময় কত|time now|what time)/.test(q)){
    const now = new Date();
    const timeText = now.toLocaleTimeString(bn ? "bn-BD" : "en-GB", { hour:"numeric", minute:"2-digit" });
    return bn ? `আপনার device অনুযায়ী এখন <b>${esc(timeText)}</b>। আমাদের টিম সকাল ৯টা – রাত ১০টা পর্যন্ত ফোনে পাওয়া যায় (01XXX-XXXXXX, Demo), তবে website থেকে order ২৪ ঘণ্টাই করা যাবে।`
              : `By your device clock it is <b>${esc(timeText)}</b>. Our team answers calls 9 AM – 10 PM (01XXX-XXXXXX, Demo); website ordering is open 24 hours.`;
  }
  if (/(আজকের তারিখ|আজ কত তারিখ|তারিখ কত|কোন তারিখ|today.*date|date today)/.test(q)){
    const now = new Date();
    const dateText = now.toLocaleDateString(bn ? "bn-BD" : "en-GB", { weekday:"long", day:"numeric", month:"long", year:"numeric" });
    return bn ? `আপনার device অনুযায়ী আজ <b>${esc(dateText)}</b>। Order করলে confirm-এর পর ঢাকায় ১–২ দিন, ঢাকার বাইরে ২–৪ দিনে delivery পাবেন।`
              : `By your device calendar, today is <b>${esc(dateText)}</b>. After confirmation, delivery takes 1–2 days in Dhaka and 2–4 days outside.`;
  }
  // আবহাওয়া (live তথ্য নেই — সৎ উত্তর)
  if (/(আবহাওয়া|weather|আজ গরম নাকি|আজ ঠান্ডা নাকি|বৃষ্টি হবে)/.test(q)
      && !/(delivery|ডেলিভারি|পোশাক|জামা|পরব|পরার)/.test(q)) return bn
    ? "সত্যি বলতে, <b>live আবহাওয়ার তথ্য আমার কাছে নেই</b> — বানিয়ে বলতে চাই না, phone-এর weather app-এ দেখে নিন। তবে গরমে পরার হালকা পোশাক বা শীতে পরার গরম জামা চাইলে দামসহ সাজিয়ে দিচ্ছি, শুধু বলুন কোনটা।"
    : "Honestly, <b>I do not have live weather data</b> — please check your phone's weather app. But I can list light summer clothes or warm winter wear with prices if you like.";
  // জোকস
  if (/(জোকস|joke|jokes|হাসির কথা|হাসাও|মজার কথা)/.test(q)) return bn
    ? "একটা ছোট্ট হাসির কথা: ক্রেতা বললেন, \"এই শাড়িটা কি ধুলে রং উঠবে?\" দোকানদার বললেন, \"না আপা, রং এত পাকা যে গতবার একজন ধুয়ে রোদে দিয়েছিলেন — রোদটাই রঙিন হয়ে গেছে!\" 😄 আর কিছু জানতে চাইলে বলুন — দাম, delivery বা order।"
    : "A small one: a customer asked, \"Will this saree lose colour when washed?\" The shopkeeper said, \"No — last time someone dried it in the sun, the sun turned colourful!\" 😄 Ask me anything about prices, delivery or ordering.";
  // বিদায়
  if ((/^(বিদায়|biday|goodbye|bye|আল্লাহ হাফেজ|খোদা হাফেজ|আসি তাহলে|আজ আসি|আজ রাখি|রাখি তাহলে|ভালো থাকবেন|see you)/.test(q)
      || /(আবার আসব(?![ে])|পরে আসব(?![ে])|আবার আসছি|আবার দেখা হবে|ইনশাআল্লাহ আবার|আসব ইনশাআল্লাহ)/.test(q))
      && q.length <= 40 && !/পণ্য|stock|স্টক|দাম|price/.test(q)) return bn
    ? "বিদায়, ভালো থাকবেন! Nejjo Fashion-এ আসার জন্য ধন্যবাদ। পোশাক, দাম বা order নিয়ে দরকার হলে আবার আসবেন — আমি এখানেই আছি। আল্লাহ হাফেজ।"
    : "Goodbye, take care! Thank you for visiting Nejjo Fashion. Come back any time for prices or ordering.";
  // Upay/Rocket payment (hyphen-সহ লিখলেও: "Upay-তে payment হবে?")
  if (/(upay|উপায়|rocket|রকেট)/.test(q) && /(payment|পেমেন্ট|টাকা|হবে|যাবে|দেওয়া|পাঠানো|করা)/.test(q)
      && !/(উপায় কী|কী উপায়|কি উপায়|কোনো উপায়)/.test(q)) return bn
    ? `সত্যি বলতে, <b>${/rocket|রকেট/.test(q) ? "Rocket" : "Upay"}-তে payment এখন নেওয়া হয় না</b>। Payment করা যাবে ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে টাকা), <b>বিকাশ, নগদ</b> অথবা কার্ডে।`
    : `Honestly, <b>${/rocket|রকেট/.test(q) ? "Rocket" : "Upay"} payment is not accepted yet</b>. Pay by Cash on Delivery, <b>bKash, Nagad</b> or card.`;
  // কুরিয়ারে পাঠানো হবে কিনা (নিজেদের লোক নাকি কুরিয়ার — সেই প্রশ্ন নিচের handler-এ)
  if (/(কুরিয়ার|courier)/.test(q) && /(পাঠাবেন|পাঠানো|পাঠাতে|হবে|যাবে|দেবেন|আসবে|delivery|ডেলিভারি)/.test(q)
      && !/(নিজেদের|নিজেরা|নিজের লোক|নাকি)/.test(q)) return bn
    ? "হ্যাঁ, order confirm হওয়ার পর <b>কুরিয়ার/home delivery-তে পাঠানো হয়</b> — ঢাকায় ১–২ দিন (charge ৳70), ঢাকার বাইরে ২–৪ দিন (charge ৳120), ২টা+ পণ্যে delivery ফ্রি। পণ্য হাতে পেয়ে দেখে তারপর টাকা দেবেন (ক্যাশ অন ডেলিভারি)। কোন কুরিয়ার কোম্পানি যাবে সেটা Demo তথ্যে নির্দিষ্ট করা নেই।"
    : "Yes, after confirmation parcels go by <b>courier/home delivery</b> — Dhaka 1–2 days (৳70), outside 2–4 days (৳120), free on 2+ items, Cash on Delivery. The courier company is not specified in this demo.";
  // উপহার সাজেশন (বাজেট ছাড়া: "বোনের জন্য উপহার চাই" / "উপহারের জন্য কী ভালো হবে?")
  if (/(উপহার|gift|গিফট)/.test(q) && /(চাই|ভালো|জন্য|কী|কি|suggest|সাজেস্ট|দেব|দিতে)/.test(q)
      && !/(wrap|র‍্যাপ|দাম লেখা|ট্যাগ|টাকায়|টাকার মধ্যে|বাজেট|budget)/.test(q)){
    const women = /(বোন|মা|আপু|স্ত্রী|মেয়ে|মহিলা|wife|boner|mayer)/.test(q);
    const men = /(বাবা|ভাই|স্বামী|ছেলে|পুরুষ|husband|babar)/.test(q);
    const pool = S.products.filter(p => women ? p.gender === "women" : men ? p.gender === "men" : true);
    const list = [...pool].sort((a,b) => b.sold - a.sold).slice(0, 4);
    return (bn ? `উপহার হিসেবে জনপ্রিয় কয়েকটা সাজেস্ট করছি${women ? " (মেয়েদের)" : men ? " (ছেলেদের)" : ""}:<br>`
               : "Popular gift suggestions:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>Checkout-এ gift wrap বেছে শুভেচ্ছা বার্তা note-এ লিখে দিতে পারবেন। বাজেট বললে সেই অনুযায়ী বেছে দিচ্ছি।"
            : "<br>Gift wrap is available at checkout. Tell me a budget for a closer pick.");
  }
  // --- Round 5 দশম fix: verify8-এর 13 fallback + 16 আংশিক + শীতের দিক ---
  // শীতে পরার গরম জামা = শীতের পোশাক (গরমের হালকা পোশাক নয় — শীত শব্দ আগে)
  if (/(শীত|winter)/.test(q) && /(গরম জামা|গরম পোশাক|পরার|পড়ার|জামা|পোশাক|আছে|চাই|দেখান|কী|কি)/.test(q)
      && !/(মেয়ে|মহিলা|women|ladies|ছেলে|পুরুষ|men|দাম|price)/.test(q) && match.list.length !== 1){
    const list = S.products.filter(p => productInCat(p, "winter"));
    const menW = list.filter(p => p.gender === "men");
    const womenW = list.filter(p => p.gender === "women");
    const rowW = p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`;
    return (bn ? `শীতে পরার গরম জামা আছে — মোট <b>${list.length}টা</b>: ছেলেদের ${menW.length}টা (হুডি, সোয়েটার, জ্যাকেট) আর মেয়েদের ${womenW.length}টা (ভেলভেট থ্রি পিস, গাউন, ব্রাইডাল গাউন)।<br><b>ছেলেদের:</b><br>`
               : `Yes, warm clothes for winter — <b>${list.length} items</b>: ${menW.length} for men (hoodies, sweater, jacket) and ${womenW.length} for women (velvet three piece, gown, bridal gown).<br><b>Men:</b><br>`)
      + menW.map(rowW).join("<br>")
      + (bn ? "<br><b>মেয়েদের:</b><br>" : "<br><b>Women:</b><br>")
      + womenW.map(rowW).join("<br>")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openCollection('winter')">${bn ? "শীতের সব পোশাক" : "All winter wear"} →</button>`;
  }
  // একটা কিনলে আরেকটা ফ্রি (BOGO অফার নেই — সৎ উত্তর + আসল অফার)
  if (/(একটা|একটি|১টা|1টা).*(কিনলে|নিলে).*(আরেকটা|আরেকটি|আর একটা).*(ফ্রি|free)/.test(q)
      || /(buy one get one|bogo|একটার সঙ্গে আরেকটা ফ্রি|একটা কিনলে একটা ফ্রি)/.test(q)) return (bn
    ? "সত্যি বলতে, <b>একটা কিনলে আরেকটা ফ্রি — এমন অফার এখন নেই</b>। এখনকার অফার হলো: <b>WELCOME10</b> coupon-এ ১০% ছাড়, <b>EID15</b>-এ ১৫% ছাড়, আর <b>২টা+ পণ্যে delivery সম্পূর্ণ ফ্রি</b>।"
    : "Honestly, there is <b>no buy-one-get-one-free offer</b> right now. Current offers: <b>WELCOME10</b> 10% off, <b>EID15</b> 15% off, and <b>free delivery on 2+ items</b>.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`;
  // দুইটা/তিনটা কিনলে ছাড় (delivery ফ্রি + coupon — পণ্যের দামে আলাদা ছাড় নয়)
  if (/(দুইটা|দুটা|দুটি|২টা|তিনটা|তিনটি|৩টা|চারটা|৪টা).*(কিনলে|নিলে).*(ছাড়|discount|কম|অফার|সুবিধা)/.test(q)
      || /(ছাড়|discount).*(দুইটা|দুটা|২টা|তিনটা|৩টা).*(কিনলে|নিলে)/.test(q)) return (bn
    ? "হ্যাঁ, সুবিধা আছে: <b>২টা বা তার বেশি পণ্য একসঙ্গে নিলে delivery সম্পূর্ণ ফ্রি</b> (ঢাকায় ৳70 / বাইরে ৳120 বাঁচবে)। পণ্যের দামে ছাড়ের জন্য coupon আছে — <b>WELCOME10</b>-এ ১০% আর <b>EID15</b>-এ ১৫% ছাড়, দুটোই cart/checkout-এ লেখা যায়।"
    : "Yes: <b>delivery is completely free on 2+ items</b> together. For price discount use coupons — <b>WELCOME10</b> 10% off, <b>EID15</b> 15% off.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`;
  // একসঙ্গে নিলে delivery ফ্রি কিনা (শাড়ি আর থ্রি পিস একসঙ্গে / কয়টা কিনলে ফ্রি)
  if ((/(delivery|ডেলিভারি)/.test(q) && /(ফ্রি|free)/.test(q)
      && /(একসঙ্গে|একসাথে|একই order|এক order|দুইটা|দুটা|দুটি|২টা|দুটো|দুইটাই|কয়টা|কতটা|কয়টি)/.test(q))
      || /(কয়টা|কতটা|কয়টি).*(কিনলে|নিলে).*(delivery|ডেলিভারি).*(ফ্রি|free)/.test(q)) return bn
    ? "হ্যাঁ, <b>২টা বা তার বেশি পণ্য একসঙ্গে একই order-এ নিলেই delivery সম্পূর্ণ ফ্রি</b> — শাড়ি আর থ্রি পিস একসঙ্গে নিলেও ফ্রি, যেকোনো দুটো পণ্য হলেই হবে (ঢাকায় ৳70 / বাইরে ৳120 বাঁচবে)। শুধু ১টা পণ্য নিলে delivery charge লাগবে। তার সঙ্গে WELCOME10 coupon-এ ১০% ছাড়ও আছে।"
    : "Yes, <b>delivery is completely free when you take 2 or more items together in one order</b> — any two items, e.g. a saree and a three piece. A single item pays the delivery charge. WELCOME10 also gives 10% off.";
  // সালোয়ারসহ আছে কিনা (থ্রি পিস = কামিজ + সালোয়ার + ওড়না)
  if (/(সালোয়ার|salwar|shalwar)/.test(q)){
    const p = match.list.length === 1 ? match.list[0] : null;
    return (bn
      ? `হ্যাঁ, থ্রি পিস মানেই <b>কামিজ + সালোয়ার + ওড়না</b> একসঙ্গে থাকে${p ? ` — <b>${esc(p.bn)}</b>-তেও সালোয়ারসহই পাবেন, দাম ${money(p.price)}` : ""}। প্রতিটা থ্রি পিসের product page-এ মাপ লেখা আছে (কামিজ লম্বা সাধারণত ৪৪–৪৬ ইঞ্চি, ওড়না ২.৫ গজ)। আলাদা করে শুধু সালোয়ার বিক্রি হয় না।`
      : `Yes, a three piece includes <b>kameez + salwar + dupatta</b> together${p ? ` — including <b>${esc(p.en)}</b> at ${money(p.price)}` : ""}. Salwars are not sold separately.`)
      + (p ? `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`
           : `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('three')">${bn ? "থ্রি পিস দেখুন" : "See three pieces"} →</button>`);
  }
  // পেটিকোট লাগবে কিনা / পাওয়া যাবে কিনা (আলাদা পেটিকোট সংগ্রহে নেই)
  if (/(পেটিকোট|petticoat|petikot)/.test(q)) return (bn
    ? "শাড়ি পরতে পেটিকোট লাগে, তবে সত্যি বলতে <b>আলাদা পেটিকোট আমাদের সংগ্রহে এখন নেই</b> — শাড়ির সঙ্গে blouse piece থাকে, পেটিকোটটা নিজের মতো করে কিনে নিতে হবে (রং মিলিয়ে নিলেই হবে)। শাড়ি দেখতে চাইলে বলুন, দামসহ সাজিয়ে দিচ্ছি।"
    : "You will need a petticoat with a saree, but honestly <b>we do not sell separate petticoats yet</b> — sarees include a blouse piece; please buy a matching petticoat separately.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('saree')">${bn ? "শাড়ি দেখুন" : "See sarees"} →</button>`;
  // ব্লাউজ সেলাই করে দেবেন কিনা (সেলাই service নেই — blouse piece সেলাই ছাড়া)
  if (/(ব্লাউজ|blouse)/.test(q) && /(সেলাই|বানিয়ে|বানানো|তৈরি করে|সেলাই করে|stitch)/.test(q)) return bn
    ? "সত্যি বলতে, <b>ব্লাউজ সেলাই করে দেওয়ার service আমাদের নেই</b> — শাড়ির সঙ্গে blouse piece-টা সেলাই ছাড়া (কাপড় হিসেবে) থাকে, নিজের মাপে দর্জি/tailor দিয়ে বানিয়ে নিতে হবে। শাড়ি ১২ হাত, বহর ৪৬ ইঞ্চি — blouse-এর কাপড় যথেষ্ট থাকে।"
    : "Honestly, <b>we do not offer blouse stitching</b> — the blouse piece comes unstitched with the saree; please have it made by your tailor.";
  // ছবি পাঠালে সেই রকম বানানো যাবে কিনা (custom বানানো হয় না)
  if ((/(ছবি পাঠালে|ছবি দিলে|ছবি দেখে|photo পাঠালে)/.test(q) && /(বানানো|বানিয়ে|তৈরি|সেলাই|মতো)/.test(q))
      || /(ছবির মতো বানানো|ছবির মত বানানো|design দেখে বানানো|ডিজাইন দেখে বানানো)/.test(q)) return (bn
    ? "সত্যি বলতে, <b>ছবি দেখে সেই রকম বানিয়ে দেওয়ার ব্যবস্থা আমাদের নেই</b> — আমরা তৈরি (ready-made) পোশাকই বিক্রি করি। তবে ছবিটা WhatsApp-এ পাঠালে (01XXX-XXXXXX, Demo) কাছাকাছি রং/কাজের পোশাক থাকলে টিম সাজিয়ে দেখাতে পারবে।"
    : "Honestly, <b>we cannot make clothes from a photo</b> — we sell ready-made items only. Send the photo on WhatsApp (01XXX-XXXXXX, Demo) and the team will suggest the closest match.");
  // Tailor / দর্জি আছে কিনা (tailoring service নেই)
  if (/(^| )tailor( |$)|tailoring|টেইলার|দর্জি/.test(q)
      && /(আছে|হবে|করা|service|সার্ভিস|দিয়ে|কাছে|পাব|যাবে)/.test(q) && !/(দাম|price)/.test(q)) return bn
    ? "সত্যি বলতে, <b>দোকানে tailor/দর্জির service নেই</b> — পোশাক তৈরি (ready-made) অবস্থায় বিক্রি হয়, size বাছাই করে নিতে হয়। শাড়ির blouse piece সেলাই ছাড়া থাকে, সেটা নিজের দর্জি দিয়ে বানাতে হবে। Size নিয়ে দ্বিধা থাকলে বুকের মাপ বলুন, কোন size মানাবে বলে দিচ্ছি।"
    : "Honestly, <b>we have no in-shop tailor service</b> — clothes are ready-made in set sizes. Tell me your chest measurement and I will suggest a size.";
  // Custom size / নিজের মাপে বানানো যাবে কিনা (হয় না — ready size)
  if (/(custom size|কাস্টম size|কাস্টম সাইজ|নিজের মাপে|নিজের মাপ অনুযায়ী|মাপ দিয়ে বানানো|মাপমতো বানানো|বানিয়ে দেওয়া যাবে|বানানো যাবে)/.test(q)) return bn
    ? "সত্যি বলতে, <b>নিজের মাপে custom size বানানো হয় না</b> — তৈরি size-ই আছে (বেশিরভাগ পোশাকে S/M/L/XL, ছেলেদের পোশাকে XXL পর্যন্ত)। Product page-এ Size Guide আছে; বুকের মাপটা বললে কোন size মানাবে এখনই বলে দিচ্ছি। Size না মিললে ব্যবহার না করা পণ্য ৭ দিনে বদলে নেওয়া যাবে।"
    : "Honestly, <b>custom sizes are not made</b> — ready sizes only (mostly S/M/L/XL, up to XXL for men). Share your chest measurement for a size suggestion; unused items can be exchanged within 7 days.";
  // কিস্তি / EMI (নেই — পুরো payment, COD আছে)
  if (/(কিস্তি|\bemi\b|installment|মাসে মাসে টাকা|ভেঙে ভেঙে টাকা)/.test(q)) return bn
    ? "সত্যি বলতে, <b>কিস্তি বা EMI-তে কেনার ব্যবস্থা এখন নেই</b> — payment একবারেই করতে হয়। তবে আগে টাকা পাঠাতে হয় না: <b>ক্যাশ অন ডেলিভারিতে</b> পণ্য হাতে পেয়ে দেখে টাকা দেবেন। বিকাশ/নগদ/কার্ডেও পুরো টাকা একবারে দেওয়া যায়, আর WELCOME10 coupon-এ ১০% ছাড় আছে।"
    : "Honestly, <b>installments/EMI are not available</b> — payment is one-time. But you never pay first: <b>Cash on Delivery</b> after checking the product. bKash/Nagad/card also accepted, WELCOME10 gives 10% off.";
  // Bank transfer (checkout-এ option নেই)
  if (/(bank transfer|ব্যাংক ট্রান্সফার|ব্যাংকে টাকা পাঠানো|ব্যাংক একাউন্টে|bank account)/.test(q)) return bn
    ? "সত্যি বলতে, এই website-এর checkout-এ <b>bank transfer-এর option এখন নেই</b>। Payment করা যাবে ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে টাকা), বিকাশ, নগদ অথবা কার্ডে। কারো ব্যক্তিগত ব্যাংক একাউন্টে টাকা পাঠাবেন না — আমরা কখনো সেভাবে টাকা চাই না।"
    : "Honestly, <b>bank transfer is not an option</b> at checkout yet. Pay by Cash on Delivery, bKash, Nagad or card. Never send money to a personal bank account — we never ask for that.";
  // Upay / Rocket (নেই — স্পষ্ট উত্তর)
  if (/(^| )upay( |$)|উপায়ে (payment|পেমেন্ট|টাকা)|উপায় (আছে|হবে|দেওয়া যাবে)/.test(q)) return bn
    ? "সত্যি বলতে, <b>Upay-তে payment এখন নেওয়া হয় না</b>। Payment করা যাবে ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে টাকা), <b>বিকাশ, নগদ</b> অথবা কার্ডে।"
    : "Honestly, <b>Upay payment is not accepted yet</b>. Pay by Cash on Delivery, <b>bKash, Nagad</b> or card.";
  if (/(rocket|রকেট)/.test(q) && /(payment|পেমেন্ট|টাকা|আছে|হবে|দেওয়া|পাঠানো|করা|যাবে)/.test(q)) return bn
    ? "সত্যি বলতে, <b>Rocket-এ payment এখন নেওয়া হয় না</b>। Payment করা যাবে ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে টাকা), <b>বিকাশ, নগদ</b> অথবা কার্ডে।"
    : "Honestly, <b>Rocket payment is not accepted yet</b>. Pay by Cash on Delivery, <b>bKash, Nagad</b> or card.";
  // Rating সবচেয়ে ভালো কোনটার (data থেকে আসল rating)
  if (/(rating|রেটিং)/.test(q) && /(সবচেয়ে|সবচেয়ে|সেরা|ভালো|বেশি|highest|best|কোনটা|কোন)/.test(q)
      && match.list.length !== 1){
    const list = [...S.products].sort((a,b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 4);
    return (bn ? "Rating সবচেয়ে ভালো পণ্যগুলো:<br>" : "Highest-rated products:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ★ ${p.rating} (${p.reviews}টা রিভিউ), দাম ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>রিভিউগুলো Demo রিভিউ — আসল দোকান চালু হলে আসল ক্রেতার রিভিউ বসবে।"
            : "<br>These are demo reviews for now.");
  }
  // Password ভুলে গেলে (Demo login-এ password-ই লাগে না)
  if (/(password|পাসওয়ার্ড|পাসওয়ার্ড)/.test(q)
      && /(ভুলে|মনে নেই|মনে পড়ছে না|forgot|reset|বদলাতে|হারিয়ে|কী হবে|কি হবে)/.test(q)) return (bn
    ? "চিন্তা নেই — এই Demo-তে <b>login-এ password-ই লাগে না</b>, যেকোনো নাম ও মোবাইল নম্বর দিলেই account page খুলবে। Order করতেও account লাগে না — নাম, মোবাইল, ঠিকানা দিলেই হবে। আসল দোকান চালু হলে password reset-এর ব্যবস্থা থাকবে।"
    : "No worry — in this demo <b>login needs no password</b>, any name and mobile number works. Ordering needs no account either.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);go('account')">${bn ? "Account page" : "Account page"} →</button>`;
  // Trial দেওয়া যাবে কিনা (বাসায় trial নেই — delivery-তে দেখে নেওয়া)
  if (/(trial|ট্রায়াল|ট্রাই করে দেখা|পরে দেখা যাবে|পরিয়ে দেখা|বাসায় পরে দেখা)/.test(q)) return bn
    ? "সত্যি বলতে, <b>বাসায় নিয়ে trial/পরে দেখার আলাদা service নেই</b>। তবে delivery-র সময় পণ্য হাতে নিয়ে রং, size আর কাজ দেখে নিতে পারবেন — না মিললে তখনই ফেরত, টাকা দিতে হবে না। ব্যবহার/ধোয়া না হলে ৭ দিনের মধ্যে size বদলেও নেওয়া যাবে।"
    : "Honestly, there is <b>no home trial service</b>. But you can check colour, size and work at delivery and return it without paying if it does not match; unused items can be size-exchanged within 7 days.";
  // উপহারে দাম লেখা থাকবে কিনা
  if (/(উপহার|gift|গিফট)/.test(q) && /(দাম লেখা|দামের ট্যাগ|price tag|ট্যাগ থাকবে|দাম দেখা যাবে|রসিদ থাকবে)/.test(q)) return bn
    ? "না, <b>gift wrap নিলে প্যাকেটের বাইরে দাম লেখা থাকে না</b> — checkout-এ gift wrap বেছে note-এ \"দাম লেখা যাবে না\" লিখে দিলেই হবে, শুভেচ্ছা বার্তাও ওই note-এই লিখতে পারবেন। Demo-তে gift wrap ফ্রি।"
    : "No, with <b>gift wrap no price is written on the packet</b> — select gift wrap at checkout and write \"no price tag\" in the note. Gift wrap is free in this demo.";
  // হাতা / কামিজের লম্বা (data-তে থাকলে সেটাই, হাতার মাপ আলাদা নেই — সৎ)
  if (/(হাতা|কামিজ|জামা|কুর্তি)/.test(q) && /(লম্বা|length|কত ইঞ্চি|মাপ কত)/.test(q)
      && !/(ওরনা|ওড়না|দাম|price)/.test(q)){
    const p = match.list.length === 1 ? match.list[0] : null;
    if (/হাতা/.test(q)) return (bn
      ? `সত্যি বলতে, <b>হাতার লম্বার মাপ Demo data-তে আলাদা করে দেওয়া নেই</b>${p ? ` — <b>${esc(p.bn)}</b>-এর মাপ: ${esc(productSpec(p).fit)}` : ""}। নির্দিষ্ট পণ্যের নাম/code বললে টিম যাচাই করে জানাবে (01XXX-XXXXXX, Demo)। Size অনুযায়ী হাতা সামান্য এদিক-ওদিক হয়।`
      : `Honestly, <b>sleeve length is not listed separately in this demo data</b>${p ? ` — <b>${esc(p.en)}</b>: ${esc(productSpec(p).fitEn)}` : ""}. Tell me the product name/code and the team will check (01XXX-XXXXXX, Demo).`)
      + (p ? `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>` : "");
    if (p) return (bn
      ? `<b>${esc(p.bn)}</b>-এর মাপ: ${esc(productSpec(p).fit)}। দাম ${money(p.price)}, stock-এ ${p.stock} পিস আছে।`
      : `Measurements for <b>${esc(p.en)}</b>: ${esc(productSpec(p).fitEn)}. Price ${money(p.price)}, ${p.stock} pcs in stock.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`;
    return bn
      ? "থ্রি পিসের <b>কামিজ সাধারণত ৪৪–৪৬ ইঞ্চি লম্বা</b> হয়, ওড়না ২.৫ গজ — প্রতিটা পণ্যের page-এ মাপ লেখা আছে। নির্দিষ্ট পণ্যের নাম বা code বললে ঠিক মাপটা বলে দিচ্ছি।"
      : "Three-piece <b>kameez are usually 44–46 inches long</b>, dupatta 2.5 yards — measurements are on each product page. Tell me the product name or code for the exact measurement.";
  }
  // কাপড়ে দাগ থাকলে (ত্রুটি = exchange/refund)
  if (/দাগ/.test(q) && /(কাপর|কাপড়|পণ্য|জামা|শারি|থাকলে|এলে|পেলে|হলে|দেখলে|পড়লে)/.test(q)) return bn
    ? "কাপড়ে দাগ থাকা পণ্যের ত্রুটি — চিন্তা নেই। Delivery-র সামনে দেখলে তখনই ফেরত দিতে পারবেন, টাকা দিতে হবে না। পরে ধরা পড়লে <b>৭ দিনের মধ্যে</b> কল/message করুন (01XXX-XXXXXX, Demo) — ভালো পণ্য দিয়ে <b>exchange অথবা টাকা ফেরত</b> দেওয়া হবে। ব্যবহার করা বা ধোয়া পণ্যে এই নিয়ম খাটে না।"
    : "A stain counts as a defect. Return it at delivery without paying, or contact us <b>within 7 days</b> (01XXX-XXXXXX, Demo) for <b>exchange or refund</b>. Used/washed items are excluded.";
  // Order confirm করতে কতক্ষণ লাগবে
  if (/(confirm|কনফার্ম)/.test(q) && /(কতক্ষণ|কত সময়|কখন|লাগবে|হবে|পাব)/.test(q)
      && !/(message|মেসেজ|sms)/.test(q)) return bn
    ? "Order পেলেই আমাদের টিম <b>ফোন করে confirm</b> করে — সকাল ৯টা – রাত ১০টার মধ্যে order করলে সাধারণত <b>সেদিনই</b> confirm হয়ে যায়, রাতে order করলে পরদিন সকালে। Confirm হওয়ার পর ঢাকায় ১–২ দিন, ঢাকার বাইরে ২–৪ দিনে delivery পাবেন।"
    : "Our team <b>calls to confirm</b> every order — usually <b>the same day</b> for orders between 9 AM and 10 PM, next morning for night orders. After confirmation: Dhaka 1–2 days, outside 2–4 days.";
  // রাতের বেলা/রাত ১১টায় order করা যাবে কিনা (website ২৪ ঘণ্টা, confirm-এর সময়সহ)
  const nightHourM19 = q.match(/রাত\s*(\d{1,2})\s*টা/)
    || (() => { const wm19 = { "এক":1, "দুই":2, "তিন":3, "চার":4, "পাঁচ":5, "ছয়":6, "সাত":7,
          "আট":8, "নয়":9, "দশ":10, "এগারো":11, "বারো":12 };
        const m19 = q.match(/রাত\s*(এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ|এগারো|বারো)টা/);
        return m19 ? [m19[0], wm19[m19[1]]] : null; })()
    || q.match(/\b(\d{1,2})\s*(?:pm|p m)\b/);
  if ((/(রাতে|রাতের বেলা|মাঝরাতে|midnight|late night|at night|রাত বারোটা)/.test(q) || nightHourM19)
      && /(order|অর্ডার|কিনতে|করা যাবে|করতে পারব|করতে পারি|করব)/.test(q)
      && !/(খোলা থাক|বন্ধ|কল করা|ফোন করা|কল করব|ফোন করব|support)/.test(q)){
    const hour19 = nightHourM19 ? Number(nightHourM19[1]) : 0;
    const bnHour19 = hour19 ? String(hour19).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]) : "";
    const late19 = !hour19 || hour19 >= 10 || hour19 <= 5;
    return bn
      ? `হ্যাঁ, <b>${hour19 ? `রাত ${bnHour19}টায়ও` : "রাতের বেলাও"} order করা যাবে</b> — website <b>২৪ ঘণ্টাই</b> খোলা, রাত বলে order আটকাবে না। ${late19
          ? "তবে আমাদের টিম সকাল ৯টা – রাত ১০টা পর্যন্ত ফোনে থাকে, তাই এত রাতে order করলে টিম <b>পরদিন সকালে ফোন করে confirm</b> করবে"
          : "আমাদের টিম রাত ১০টা পর্যন্ত ফোনে থাকে, তাই order করলে সাধারণত <b>সেদিন রাতেই ফোন করে confirm</b> করা হবে"}। Delivery-র দিন গোনা হবে confirm হওয়ার পর থেকে (ঢাকায় ১–২ দিন, বাইরে ২–৪ দিন)।`
      : `Yes, <b>you can order ${hour19 ? `at ${hour19} PM` : "at night"}</b> — the website is open <b>24 hours</b>. ${late19
          ? "Our team is on the phone 9 AM – 10 PM, so a late-night order is <b>confirmed by phone next morning</b>"
          : "Our team is on the phone until 10 PM, so it is usually <b>confirmed the same evening</b>"}. Delivery counts from confirmation (Dhaka 1–2 days, outside 2–4 days).`;
  }
  // অন্যের নামে order করা যাবে কিনা
  if (/(অন্যের নামে|অন্য কারো নামে|অন্য কারও নামে|বন্ধুর নামে|আরেকজনের নামে|অন্য ঠিকানায়)/.test(q)
      && /(order|অর্ডার|করা|পাঠানো|দেওয়া|যাবে)/.test(q)) return bn
    ? "হ্যাঁ, <b>অন্যের নামেও order করা যাবে</b> — checkout-এ যিনি পণ্য পাবেন তাঁর নাম, মোবাইল নম্বর আর ঠিকানা দিলেই পণ্য সরাসরি তাঁর কাছে যাবে। উপহার হলে gift wrap বেছে note-এ শুভেচ্ছা বার্তা লিখে দিতে পারবেন। Confirm-এর ফোনটা ওই নম্বরেই যাবে, তাই নম্বরটা ঠিকমতো দেবেন।"
    : "Yes, <b>you can order in someone else's name</b> — put the receiver's name, mobile and address at checkout. For gifts, select gift wrap and add a message in the note.";
  // Order-এর মোবাইল নম্বর বদলাতে চাইলে (দোকানের নম্বর জানতে চাওয়া নয়)
  if (/(মোবাইল|ফোন|নম্বর|number)/.test(q)
      && /(বদলাতে|বদলানো|বদলে|পরিবর্তন|ঠিক করতে|ঠিক করা|change)/.test(q)
      && !/(আপনাদের|দোকানের) নম্বর (বদলেছে|বদলে গেছে|কী|কি|কত)/.test(q)) return bn
    ? "হ্যাঁ, <b>order-এর মোবাইল নম্বর বদলানো যাবে</b> — order নম্বরটা নিয়ে কল বা WhatsApp করুন: <b>01XXX-XXXXXX (Demo)</b>, সকাল ৯টা – রাত ১০টা। পণ্য পাঠানোর আগেই জানালে নতুন নম্বর বসিয়ে দেওয়া হবে, confirm-এর ফোনটাও নতুন নম্বরেই যাবে। Order নম্বর মনে না থাকলে যে নাম/ঠিকানায় order করেছেন সেটা বললেই টিম খুঁজে বের করবে।"
    : "Yes, <b>the mobile number on your order can be changed</b> — call or WhatsApp <b>01XXX-XXXXXX (Demo)</b>, 9 AM – 10 PM, with your order ID. Tell us before dispatch and the confirmation call will go to the new number.";
  // মোবাইল নম্বর ভুল দিলে কী হবে (ঠিক করার নিয়ম)
  if (/(মোবাইল|ফোন|নম্বর|number)/.test(q) && /(ভুল|wrong|ভুলভাল)/.test(q)
      && /(দিলে|দিয়েছি|দিয়ে ফেলেছি|হয়ে গেছে|কী হবে|কি হবে|ঠিক করা|বদলানো)/.test(q)) return bn
    ? "সমস্যা নেই — <b>order নম্বরটা নিয়ে কল বা WhatsApp করুন: 01XXX-XXXXXX (Demo)</b>, সকাল ৯টা – রাত ১০টা। পণ্য পাঠানোর আগেই হলে নম্বরটা ঠিক করে দেওয়া হবে। Order নম্বর মনে না থাকলে যে নাম/ঠিকানায় order করেছেন সেটা বললেই টিম খুঁজে বের করবে।"
    : "No problem — <b>call or WhatsApp 01XXX-XXXXXX (Demo)</b> with your order ID, 9 AM – 10 PM. If the parcel has not been sent yet, the number will be corrected.";
  // --- Round 5 নবম fix: verify7-এর 18 fallback + একই ধরনের variant ---
  // কেমন আছেন (শুভেচ্ছা)
  if (/^(আপনারা |আপনি |তোমরা |তুমি )?(কেমন আছেন|কেমন আছো|কেমন আছ|how are you|kemon achen)/.test(q) && q.length <= 40
      && !/দাম|price|delivery|ডেলিভারি|order|অর্ডার/.test(q)) return bn
    ? "আলহামদুলিল্লাহ, ভালো আছি — ধন্যবাদ! আপনি কেমন আছেন? পোশাকের দাম, delivery, payment বা অর্ডার নিয়ে যা জানতে চান লিখুন, সঙ্গে সঙ্গে উত্তর দিচ্ছি।"
    : "I am doing well, thank you! How are you? Ask me about prices, delivery, payment or ordering.";
  // আপনার নাম কী / তুমি কে (AI সহকারীর পরিচয়)
  if (/(আপনার নাম|তোমার নাম|তোর নাম|আপনি কে|তুমি কে|your name|who are you)/.test(q)
      && /(কী|কি|কে|what|who|বলুন|বলো)/.test(q) && !/দোকান|shop|brand|ব্র্যান্ড/.test(q)) return bn
    ? "আমি <b>Nejjo Fashion-এর AI সহকারী</b> — পোশাকের দাম, stock, size, delivery, payment আর অর্ডার নিয়ে প্রশ্নের উত্তর দিই। মানুষের সঙ্গে কথা বলতে চাইলে কল/WhatsApp করুন: <b>01XXX-XXXXXX (Demo)</b>, সকাল ৯টা – রাত ১০টা।"
    : "I am the <b>Nejjo Fashion AI assistant</b> — I answer questions about prices, stock, sizes, delivery, payment and orders. To talk to a human, call/WhatsApp <b>01XXX-XXXXXX (Demo)</b>, 9 AM – 10 PM.";
  // পহেলা বৈশাখের collection (আলাদা label নেই — বৈশাখে মানানসই পোশাক সৎভাবে)
  if (/(বৈশাখ|boishakh|pohela|নববর্ষ|new year)/.test(q) && !/(দাম|price)/.test(q)){
    const pool = S.products.filter(p => ["saree","kurti","three","panjabi"].includes(p.cat)
      && (p.colors || []).some(c => /লাল|সাদা|ক্রিম|হলুদ/.test(c)));
    const list = [...(pool.length ? pool : S.products.filter(p => ["saree","kurti","three","panjabi"].includes(p.cat)))]
      .sort((a,b) => b.sold - a.sold).slice(0, 4);
    return (bn ? "পহেলা বৈশাখের জন্য আলাদা নামের collection এখনো সাজানো হয়নি, তবে বৈশাখে মানানসই লাল-সাদা শাড়ি, কুর্তি, থ্রি পিস আর পাঞ্জাবি আছে। কয়েকটা:<br>"
               : "We do not have a separately labelled Pohela Boishakh collection yet, but these red-white sarees, kurtis, three pieces and panjabis suit Boishakh:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('all')">${bn ? "সব পণ্য দেখুন" : "See all products"} →</button>`;
  }
  // ভ্যালেন্টাইনের জন্য কী আছে (উপহার সাজেশন, লাল/গোলাপি আগে)
  if (/(ভ্যালেন্টাইন|valentine|ভালোবাসা দিবস|ভালবাসা দিবস)/.test(q) && !/(দাম|price)/.test(q)){
    const pool = S.products.filter(p => (p.colors || []).some(c => /লাল|গোলাপি|মেরুন/.test(c)));
    const list = [...pool].sort((a,b) => b.sold - a.sold).slice(0, 4);
    return (bn ? "ভ্যালেন্টাইনের উপহার হিসেবে লাল, গোলাপি আর মেরুন রঙের পোশাক সবচেয়ে মানানসই। জনপ্রিয় কয়েকটা:<br>"
               : "For Valentine's, red, pink and maroon outfits make the nicest gifts. Popular picks:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>Checkout-এ gift wrap বেছে নেওয়া যায়, শুভেচ্ছা বার্তা note-এ লিখে দিলেই হবে। কার জন্য আর বাজেট বললে ঠিকমতো বেছে দিচ্ছি।"
            : "<br>Gift wrap is available at checkout. Tell me who it is for and your budget.");
  }
  // ওড়না কয় গজ (থ্রি পিসের ওড়নার মাপ — data-তে থাকলে সেটাই, না হলে সৎভাবে)
  if (/(ওরনা|ওড়না|dupatta)/.test(q) && /(গজ|কয়|লম্বা|মাপ|বহর|length|long)/.test(q) && !/(দাম|price)/.test(q)){
    const p = match.list.length === 1 ? match.list[0] : null;
    if (p && /ওরনা|ওড়না/.test(p.fit || "")) return (bn
      ? `<b>${esc(p.bn)}</b>-এর মাপ: ${esc(p.fit)}। দাম ${money(p.price)}, stock-এ ${p.stock} পিস আছে।`
      : `Measurements for <b>${esc(p.en)}</b>: ${esc(p.fit)}. Price ${money(p.price)}, ${p.stock} pcs in stock.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`;
    return bn
      ? "থ্রি পিসের ওড়না সাধারণত <b>২.৫ গজ</b> হয় — যেমন আমাদের ঈদ কালেকশন থ্রি পিস (NF-1032)-এর ওড়না ২.৫ গজ, product page-এ মাপ লেখা আছে। সব পণ্যের ওড়নার মাপ Demo data-তে আলাদা করে দেওয়া নেই, তাই নির্দিষ্ট পণ্যের নাম বা code বললে যাচাই করে জানাচ্ছি।"
      : "Three-piece dupattas are usually <b>2.5 yards</b> — e.g. our Eid Collection Three Piece (NF-1032). Not every product lists dupatta length in this demo; tell me the product name or code and I will check.";
  }
  // সেলাই খুলে গেলে কী হবে (ত্রুটি = exchange/refund)
  if (/(সেলাই|stitch|সেলাই খুল|সেলাই ছির|সেলাই ছিঁর)/.test(q)
      && /(খুলে|খুল|ছিরে|ছিঁরে|গেলে|হলে|হয়|সমস্যা|ত্রুটি|defect)/.test(q)) return bn
    ? "সেলাই খুলে যাওয়া পণ্যের ত্রুটি — চিন্তা নেই। Delivery-র সামনে দেখলে তখনই ফেরত দিতে পারবেন, টাকা দিতে হবে না। পরে ধরা পড়লে <b>৭ দিনের মধ্যে</b> কল/message করুন (01XXX-XXXXXX, Demo) — ভালো পণ্য দিয়ে <b>exchange অথবা টাকা ফেরত</b> দেওয়া হবে। ব্যবহার করা বা ধোয়া পণ্যে এই নিয়ম খাটে না।"
    : "Loose stitching counts as a defect. Return it at delivery without paying, or contact us <b>within 7 days</b> (01XXX-XXXXXX, Demo) for <b>exchange or refund</b>. Used/washed items are excluded.";
  // SMS পাবো কিনা (Demo-তে আসল SMS নেই — সৎ উত্তর)
  if (/(sms|এসএমএস|মেসেজ পাব|message পাব|confirmation message|কনফার্মেশন মেসেজ)/.test(q)
      && /(পাব|আসবে|দেবেন|পাঠাবেন|হবে|get|receive)/.test(q)) return (bn
    ? "সত্যি বলতে, এই Demo-তে <b>আসল SMS পাঠানোর ব্যবস্থা এখনো নেই</b> — order করলে order নম্বরটা screen-এই দেখা যাবে, সেটা দিয়ে website-এর tracking page-এ অবস্থা দেখা যাবে। আসল দোকান চালু হলে order confirm আর delivery-র খবর SMS/call-এ জানানো হবে।"
    : "Honestly, this demo <b>does not send real SMS yet</b> — your order ID appears on screen and works on the tracking page. At launch, confirmation and delivery updates will come by SMS/call.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);go('track')">${t("track")} →</button>`;
  // Invoice / রসিদ পাবো কিনা
  if (/(invoice|ইনভয়েস|রসিদ|receipt|বিলের কপি|মেমো)/.test(q)
      && /(পাব|দেবেন|দেওয়া|আছে|হবে|get|give|print|প্রিন্ট)/.test(q)) return (bn
    ? "হ্যাঁ, <b>invoice/রসিদ পাবেন</b> — order-এর পর order নম্বর দিয়ে tracking page-এ order-এর বিবরণ দেখা যাবে, আর দোকানের panel থেকে invoice print করা যায়। দোকান থেকে সরাসরি কিনলে (POS) সঙ্গে সঙ্গে ছাপানো রসিদ দেওয়া হয়। Demo-তে invoice-টাও Demo invoice।"
    : "Yes, you get an <b>invoice/receipt</b> — order details show on the tracking page with your order ID, invoices print from the shop panel, and in-store (POS) purchases get a printed receipt. Demo invoices are demo-only.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);go('track')">${t("track")} →</button>`;
  // প্যাকেজিং কেমন
  if (/(প্যাকেজিং|packaging|প্যাকেট কেমন|প্যাকিং|packing|মোরক|মোড়ক)/.test(q)) return bn
    ? "পণ্য যত্নে ভাঁজ করে <b>পরিষ্কার প্যাকেটে</b> পাঠানো হয়, যাতে পথে ধুলো-পানি না লাগে। উপহারের জন্য হলে checkout-এ <b>gift wrap</b> বেছে নেওয়া যায়, শুভেচ্ছা বার্তা note-এ লিখে দিলেই হবে। প্যাকেট (ছেঁড়া|ছেরা) বা ভেজা অবস্থায় এলে delivery-র সামনেই জানাবেন — পণ্য না মিললে ফেরত দিতে পারবেন, টাকা দিতে হবে না।"
    : "Items are folded carefully and sent in a <b>clean packet</b> to keep dust and water out. <b>Gift wrap</b> can be selected at checkout. If the packet arrives torn or wet, tell the delivery man — mismatched items can be returned without paying.";
  // Wishlist আছে কিনা (feature site-এ আছেই)
  if (/(wishlist|wish list|উইশলিস্ট|পছন্দের তালিকা|পছন্দের লিস্ট|save করে রাখা|সেভ করে রাখা)/.test(q)) return (bn
    ? `হ্যাঁ, <b>wishlist (পছন্দের তালিকা) আছে</b> — যেকোনো পণ্যের কার্ডে বা product page-এ হৃদয় (heart) চিহ্নে চাপ দিলেই পণ্যটা পছন্দের তালিকায় যোগ হবে। উপরের header-এর heart icon থেকে তালিকাটা দেখা যাবে${S.wishlist.length ? ` — আপনার তালিকায় এখন <b>${S.wishlist.length}টা পণ্য</b> আছে` : ""}।`
    : `Yes, there is a <b>wishlist</b> — tap the heart on any product card or product page to save it, and open the list from the heart icon in the header${S.wishlist.length ? ` — you currently have <b>${S.wishlist.length} item(s)</b> saved` : ""}.`)
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);go('wishlist')">${t("wishlist")} →</button>`;
  // Compare করা যাবে কিনা (feature site-এ আছেই)
  if (/(compare|তুলনা করা|পাশাপাশি দেখা|পাশাপাশি তুলনা)/.test(q)) return (bn
    ? "হ্যাঁ, <b>compare করা যাবে</b> — পণ্যের কার্ডে \"⇄ Compare\" বোতামে চাপ দিয়ে সর্বোচ্চ <b>৩টা পণ্য</b> বেছে নিলে দাম, rating, size, রং পাশাপাশি রেখে তুলনা দেখা যাবে।"
    : "Yes, you can <b>compare up to 3 products</b> side by side — tap \"⇄ Compare\" on product cards to compare price, rating, sizes and colours.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('all')">${bn ? "পণ্য বেছে compare করুন" : "Pick products to compare"} →</button>`;
  // ছবি zoom করা যাবে কিনা (feature site-এ আছেই)
  if (/(zoom|জুম|বর করে দেখা|বর করে দেখতে|বড় করে দেখা|কাছ থেকে দেখা)/.test(q)
      && /(ছবি|photo|picture|image|করা|যাবে|দেখা|দেখতে)/.test(q)){
    const p = match.list.length === 1 ? match.list[0] : null;
    return (bn
      ? `হ্যাঁ, <b>ছবি zoom করা যাবে</b> — ${p ? `<b>${esc(p.bn)}</b>-এর ` : "যেকোনো পণ্যের "}product page-এ মূল ছবিতে চাপ দিলেই বড় হয়ে খুলবে, কাপড় আর কাজ কাছ থেকে দেখা যাবে। নিচের ছোট ছবিগুলোতে চাপ দিলে অন্য দিকের ছবিও দেখা যাবে।`
      : `Yes, <b>photos can be zoomed</b> — tap the main photo on ${p ? `the <b>${esc(p.en)}</b>` : "any product"} page to see fabric and work up close, and tap thumbnails for other views.`)
      + (p ? `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`
           : `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('all')">${bn ? "সব পণ্য দেখুন" : "See all products"} →</button>`);
  }
  // নতুন পণ্য কোনগুলো (নতুন কী কী এসেছে-এর আরেক রূপ)
  if (/(নতুন পণ্য|নতুনগুলো|নতুন গুলো|নতুন কালেকশন|new products|new items|new arrivals)/.test(q)
      && /(কোন|কী|কি|দেখান|দেখাও|আছে|এসেছে|which|show)/.test(q) && !/(দাম|price)/.test(q)
      && !/(ঈদ|পূজা|পুজা|বৈশাখ|ভ্যালেন্টাইন|eid|puja|boishakh|valentine)/.test(q)){
    const pool = S.products.filter(p => p.isNew);
    const list = [...pool].sort((a,b) => b.sold - a.sold).slice(0, 4);
    return (bn ? `নতুন পণ্য মোট <b>${pool.length}টা</b> — কার্ডে NEW লেখা দেখলেই বুঝবেন। তার মধ্যে কয়েকটা:<br>`
               : `There are <b>${pool.length} new products</b> — look for the NEW badge. A few of them:<br>`)
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('all')">${bn ? "সব পণ্য দেখুন" : "See all products"} →</button>`;
  }
  // Live দেখা যাবে কিনা (Demo-তে live shopping নেই — সৎ উত্তর)
  if (/(লাইভ|\blive\b)/.test(q) && /(দেখা|দেখতে|আসেন|করেন|হয়|আছে|watch|show|shopping)/.test(q)) return (bn
    ? "সত্যি বলতে, এই Demo-তে <b>live দেখানোর ব্যবস্থা এখনো নেই</b> — পণ্যের বড় ছবির gallery আর zoom আছে, সেখান থেকে কাপড় আর কাজ কাছ থেকে দেখা যায়। আসল দোকান চালু হলে Facebook page-এ live-এর খবর আগেই জানানো হবে (এখন link-টা Demo link)।"
    : "Honestly, this demo has <b>no live shopping yet</b> — product galleries have large zoomable photos instead. Live sessions will be announced on the Facebook page at launch (demo link for now).")
    + `<br><a class="mini-btn tap44" href="https://facebook.com" target="_blank" rel="noopener">Facebook (Demo link) →</a>`;
  // TikTok আছে কিনা (Demo-তে TikTok link নেই — সৎ উত্তর)
  if (/(টিকটক|tiktok|tik tok)/.test(q)) return bn
    ? "সত্যি বলতে, এই Demo-তে <b>TikTok-এর link এখনো বসানো হয়নি</b>। এখন Facebook, Instagram, WhatsApp, Messenger আর YouTube icon website-এর topbar/footer-এ আছে — সেগুলোও Demo link, আসল দোকান চালু হলে আসল link বসবে।"
    : "Honestly, <b>no TikTok link is added in this demo yet</b>. Facebook, Instagram, WhatsApp, Messenger and YouTube icons are in the topbar/footer — demo links for now, real links at launch.";
  // Email আছে কিনা / email ঠিকানা (checkout-এ email দেওয়ার প্রশ্ন আলাদা)
  if (/(email|ইমেইল|e-mail|মেইল ঠিকানা)/.test(q)){
    if (/(দিতে হবে|দেওয়া লাগবে|লাগবে কিনা|ছাড়া|বাধ্যতামূলক|required|must)/.test(q)) return bn
      ? "না, order করতে <b>email দেওয়া বাধ্যতামূলক নয়</b> — checkout-এ email ঘরটা ইচ্ছামতো (optional), নাম, মোবাইল নম্বর আর ঠিকানা দিলেই order হবে।"
      : "No, <b>email is optional</b> at checkout — name, mobile number and address are enough to order.";
    return bn
      ? "সত্যি বলতে, Demo-তে দোকানের <b>আসল email ঠিকানা এখনো বসানো হয়নি</b>। এখন যোগাযোগের সবচেয়ে সহজ উপায় কল/WhatsApp: <b>01XXX-XXXXXX (Demo)</b>, সকাল ৯টা – রাত ১০টা। আসল email দোকান চালু হলে footer-এ বসবে।"
      : "Honestly, the shop's <b>real email address is not added in this demo yet</b>. Call/WhatsApp <b>01XXX-XXXXXX (Demo)</b>, 9 AM – 10 PM. The real email will appear in the footer at launch.";
  }
  // App আছে কিনা (আলাদা app নেই — website মোবাইলেই চলে)
  if (/(^| )(app|অ্যাপ|application)( |$)/.test(q)
      && /(আছে|আছে কি|ডাউনলোড|download|পাব|নামাতে|install|ইনস্টল)/.test(q)) return bn
    ? "আলাদা <b>app এখনো নেই</b> — তবে এই website-টা মোবাইলের জন্যই সাজানো, ফোনের browser-এ খুললেই app-এর মতো সহজে কেনাকাটা করা যাবে, নিচে হোম/শপ/কার্ট/AI Chat বোতামও আছে। App এলে এখানেই জানানো হবে।"
    : "There is <b>no separate app yet</b> — this website is built for mobile, so shopping in your phone browser feels app-like, with Home/Shop/Cart/AI Chat buttons at the bottom.";
  // --- Round 4 দশম fix: verify9-এর 20 fallback + একই ধরনের variant ---
  // শুভেচ্ছা (শুভ সকাল/দুপুর/বিকাল/রাত্রি, good morning জাতীয় — শুধু শুভেচ্ছা হলে)
  const greetM = q.match(/^(শুভ সকাল|শুভ দুপুর|শুভ বিকাল|শুভ বিকেল|শুভ সন্ধ্যা|শুভ রাত্রি|শুভ রাত|good morning|good afternoon|good evening|good night)(?:\s|$)/);
  if (greetM && q.length <= 34 && !/দাম|price|delivery|ডেলিভারি|order|অর্ডার|stock|স্টক/.test(q)){
    const g = { "শুভ সকাল":"শুভ সকাল", "শুভ দুপুর":"শুভ দুপুর", "শুভ বিকাল":"শুভ বিকাল",
      "শুভ বিকেল":"শুভ বিকেল", "শুভ সন্ধ্যা":"শুভ সন্ধ্যা", "শুভ রাত্রি":"শুভ রাত্রি", "শুভ রাত":"শুভ রাত",
      "good morning":"শুভ সকাল", "good afternoon":"শুভ দুপুর", "good evening":"শুভ সন্ধ্যা", "good night":"শুভ রাত্রি" }[greetM[1]];
    return bn ? `${g}! Nejjo Fashion-এ স্বাগতম। পোশাকের দাম, delivery, payment বা অর্ডার নিয়ে যা জানতে চান লিখুন — সঙ্গে সঙ্গে উত্তর দিচ্ছি।`
              : `${greetM[1].replace(/\b\w/g, c => c.toUpperCase())}! Welcome to Nejjo Fashion. Ask me about prices, delivery, payment or ordering.`;
  }
  // অভিযোগ / সমস্যা হলে কোথায় বলব (complain Banglishসহ)
  if (/(অভিযোগ|কমপ্লেইন|complain|complaint|খারাপ ব্যবহার|সেবা খারাপ|অসন্তুষ্ট|হেল্পলাইন|helpline)/.test(q)
      || /(সমস্যা হলে|সমস্যা হলে কোথায়|কোথায় বলব|কার কাছে বলব|সমস্যা জানাব|সমস্যা জানাতে|report.*problem|problem.*report|where.*report)/.test(q)) return bn
    ? "দুঃখিত, আপনার অভিযোগটা গুরুত্ব দিয়ে শুনতে চাই। Order নম্বরসহ কল বা WhatsApp করুন: <b>01XXX-XXXXXX (Demo)</b>, সকাল ৯টা – রাত ১০টা। চাইলে এখানেও লিখুন কী সমস্যা হয়েছে — ভুল/ত্রুটিপূর্ণ পণ্য হলে ৭ দিনের মধ্যে exchange বা টাকা ফেরত দেওয়া হবে।"
    : "Sorry to hear that — please call or WhatsApp <b>01XXX-XXXXXX (Demo)</b>, 9 AM – 10 PM, with your order ID. Wrong/defective items are exchanged or refunded within 7 days.";
  // ছবি আর আসল পণ্য একই হবে তো (আসল ছবি চাওয়ার আগে)
  if (/(ছবি আর আসল|ছবি ও আসল|আসল পণ্য একই|ছবির মতোই|ছবিতে যেমন|ছবির পণ্য|photo.*same|picture.*same|match.*ছবি|ছবি.*match|same as.*ছবি)/.test(q)
      || (/(ছবি|পণ্য)/.test(q) && /একই হবে|একই রকম হবে|হুবহু/.test(q))) return bn
    ? "হ্যাঁ, <b>ছবিতে যেমন দেখছেন তেমন পণ্যই পাঠানো হয়</b> — রং আলোর কারণে সামান্য এদিক-ওদিক হতে পারে, সেটুকুই। তবু delivery-র সামনে পণ্য দেখে নেবেন: ছবির সঙ্গে না মিললে বা ছেঁড়া/ত্রুটি থাকলে তখনই ফেরত দিতে পারবেন, টাকা দিতে হবে না। ৭ দিনের মধ্যে জানালেও exchange/refund হবে।"
    : "Yes, <b>you get the product as shown in the photo</b> (colour may vary slightly with light). Check at delivery: if it does not match, return it without paying; exchange/refund within 7 days.";
  // আসল ছবি / আরো ছবি পাঠাবেন কিনা
  if (/(আসল ছবি|ছবি পাঠান|ছবি পাঠাবেন|ছবি পাঠাও|আরো ছবি|আরও ছবি|real photo|more photo)/.test(q)){
    const p = match.list.length === 1 ? match.list[0] : null;
    return (bn
      ? `${p ? `<b>${esc(p.bn)}</b>-এর ` : "প্রতিটা পণ্যের "}ছবি product page-এর gallery-তে বড় করে (zoom করেও) দেখা যায় — ওগুলোই পণ্যের ছবি। আরো কাছ থেকে দেখতে চাইলে পণ্যের নাম বা code (যেমন NF-1023) লিখে WhatsApp করুন: <b>01XXX-XXXXXX (Demo)</b>, টিম ছবি পাঠিয়ে দেবে।`
      : `${p ? `Photos of <b>${esc(p.en)}</b>` : "Product photos"} are in the product page gallery with zoom. For closer photos, WhatsApp the product name or code to <b>01XXX-XXXXXX (Demo)</b>.`)
      + (p ? `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>` : "");
  }
  // পণ্যের ভিডিও দেখা যাবে কিনা (Demo-তে পণ্যের ভিডিও নেই — সৎ উত্তর)
  if (/(ভিডিও|video)/.test(q)){
    const p = match.list.length === 1 ? match.list[0] : null;
    return (bn
      ? `সত্যি বলতে, এই Demo website-এ <b>পণ্যের ভিডিও এখনো নেই</b> — product page-এ বড় ছবির gallery আর zoom আছে, সেখান থেকে কাপড় আর কাজ কাছ থেকে দেখা যায়। ভিডিও দেখতে চাইলে পণ্যের নাম/code লিখে WhatsApp করুন: <b>01XXX-XXXXXX (Demo)</b>।`
      : `Honestly, this demo has <b>no product videos yet</b> — the product page gallery has large zoomable photos. WhatsApp the product name/code to <b>01XXX-XXXXXX (Demo)</b> for a video.`)
      + (p ? `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>` : "");
  }
  // পণ্য হাতে পেয়ে দেখে/খুলে নেওয়া যাবে কিনা
  if (/(হাতে পেয়ে দেখে|খুলে দেখা|খুলে দেখে|দেখে নেওয়া|দেখে নিতে|চেক করে নেওয়া|check করে|খুলে চেক|চেক.*before|before paying|inspect)/.test(q)
      || (/(হাতে পেয়ে|delivery.*সামনে|ডেলিভারি.*সামনে)/.test(q) && /(দেখে|খুলে|চেক|যাচাই)/.test(q))) return bn
    ? "হ্যাঁ, <b>পণ্য হাতে পেয়ে ডেলিভারি ম্যানের সামনে দেখে নেওয়া যাবে</b> — এটাই আমাদের নিয়ম। রং, size আর কাজ মিললে তারপর ক্যাশ অন ডেলিভারিতে টাকা দেবেন। ছবির সঙ্গে না মিললে, ভুল পণ্য এলে বা ছেঁড়া/ত্রুটি থাকলে তখনই ফেরত দিতে পারবেন, টাকা দিতে হবে না।"
    : "Yes, <b>check the product in front of the delivery man before paying</b>. If colour, size or work does not match, return it without paying.";
  // সারা দেশে পাঠান কিনা
  if (/(সারা দেশে|সারাদেশে|সারা বাংলাদেশে|সব জেলায়|সব জেলাতে|nationwide|all over bangladesh|every district)/.test(q)
      && /(পাঠান|পাঠানো|পাঠাতে|delivery|ডেলিভারি|দেন|হয়|যাবে|করা|পাব|deliver|ship)/.test(q)) return bn
    ? `হ্যাঁ, <b>সারা দেশের সব জেলায়</b> পাঠানো হয়। ঢাকার ভিতরে ১–২ দিন (charge ${money(S.settings.deliveryIn)}), ঢাকার বাইরে ২–৪ দিন (charge ${money(S.settings.deliveryOut)}); ২টা+ পণ্যে delivery ফ্রি। ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে দেখে টাকা দেবেন।`
    : `Yes, we deliver <b>nationwide to every district</b>. Dhaka 1–2 days (${money(S.settings.deliveryIn)}), outside 2–4 days (${money(S.settings.deliveryOut)}); free on 2+ items, Cash on Delivery available.`;
  // আপনারা কি বিশ্বস্ত / বিশ্বাস করা যাবে কিনা
  if (/(বিশ্বস্ত|trusted|reliable|বিশ্বাস করা যাবে|বিশ্বাস করব|ভরসা করা|আসল দোকান কিনা|প্রতারণা হবে না|টাকা মেরে|মেরে দেবেন|ঠকাবেন)/.test(q)) return bn
    ? "বিশ্বাসের সবচেয়ে বড় প্রমাণ আমাদের নিয়মটাই: <b>আগে টাকা পাঠাতে হয় না</b>। ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে দেখে, মিললে তবেই টাকা দেবেন — পণ্য না এলে বা ভুল এলে টাকা দিতে হবে না। বুকিং মানি বা PIN/OTP-ও কখনো চাওয়া হয় না; কেউ চাইলে দেবেন না।"
    : "Our rule is the proof: <b>never send money first</b>. With Cash on Delivery you pay only after receiving and checking the product. We never ask for booking money or PIN/OTP.";
  // আরেকটু কম হলে নিতাম / দাম কমানো যাবে কিনা (bargaining)
  if (/(আরেকটু কম|একটু কম|কম হলে নিতাম|কম হলে নেব|দাম কমান|দাম কমানো|কম রাখা যাবে|কমিয়ে দেন|কমিয়ে দিন|কম করে দেন|last price|fixed price)/.test(q)){
    const p = match.list.length === 1 ? match.list[0] : null;
    const off = p ? Math.round(p.price * 0.9) : 0;
    return (bn
      ? `দামটা সবার জন্য একই রাখা হয়, তবে ছাড়ের ব্যবস্থা আছে: <b>WELCOME10</b> coupon-এ ১০% ছাড়${p ? ` — <b>${esc(p.bn)}</b> ${money(p.price)}-এর বদলে <b>${money(off)}</b> পড়বে` : ""}, EID15-এ ১৫% ছাড়, আর ২টা+ পণ্যে delivery ফ্রি। Cart/checkout-এর coupon ঘরে code লিখলেই ছাড় বাদ যাবে।`
      : `Prices are the same for everyone, but discounts exist: <b>WELCOME10</b> for 10% off${p ? ` — <b>${esc(p.en)}</b> becomes <b>${money(off)}</b> instead of ${money(p.price)}` : ""}, EID15 for 15% off, free delivery on 2+ items.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`;
  }
  // আবার কবে আসবে এই পণ্য (restock — তারিখ বানিয়ে বলা হবে না)
  if (/(আবার কবে আসবে|কবে আবার আসবে|আবার আসবে|আবার কবে পাব|restock|নতুন stock কবে|stock কবে আসবে|কবে stock আসবে)/.test(q)){
    const p = match.list.length === 1 ? match.list[0] : null;
    if (p && p.stock > 0) return (bn
      ? `<b>${esc(p.bn)}</b> এখনো stock-এ আছে — <b>${p.stock} পিস</b>, দাম ${money(p.price)}। আবার আসার অপেক্ষা করতে হবে না, এখনই order করতে পারবেন।`
      : `<b>${esc(p.en)}</b> is still in stock — <b>${p.stock} pcs</b>, ${money(p.price)}. No need to wait.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);orderNow(${p.id})">${t("orderNow")}</button>`;
    return (bn
      ? `${p ? `<b>${esc(p.bn)}</b> ` : "পণ্যটা "}আবার কবে আসবে সেই তারিখটা এখনই নিশ্চিত বলা যাচ্ছে না — বানিয়ে বলতে চাই না। Product page-এ "Stock এলে জানান" ঘরে মোবাইল নম্বর দিলে stock এলেই message পাবেন।`
      : `We cannot confirm the restock date yet — leave your mobile number in the back-in-stock box on the product page and we will message you when it returns.`)
      + (p ? `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>` : "");
  }
  // পূজার collection (আলাদা label নেই — পূজায় মানানসই পোশাক সৎভাবে)
  if (/(পূজা|পুজা|দুর্গা|durga)/.test(q) && !/(দাম|price)/.test(q)){
    const list = S.products.filter(p => p.gender === "women" && ["saree","kurti","three","gown"].includes(p.cat))
      .sort((a,b) => b.sold - a.sold).slice(0, 4);
    return (bn ? "পূজার জন্য আলাদা নামের collection এখনো সাজানো হয়নি, তবে পূজায় মানানসই শাড়ি, কুর্তি আর থ্রি পিস আছে। জনপ্রিয় কয়েকটা:<br>"
               : "We do not have a separately labelled Puja collection yet, but these sarees, kurtis and three pieces suit Puja:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openCollection('women')">${bn ? "মেয়েদের সব পোশাক দেখুন" : "See women's collection"} →</button>`;
  }
  // রিভিউ দেখা যাবে কিনা
  if (/(রিভিউ|review)/.test(q) && /(দেখা|দেখতে|কোথায়|আছে|পাব|কেমন|rating|রেটিং|see|show|read|where)/.test(q)){
    const p = match.list.length === 1 ? match.list[0] : null;
    if (p) return (bn
      ? `হ্যাঁ, <b>${esc(p.bn)}</b>-এর rating <b>${p.rating}★</b>, মোট <b>${p.reviews}টা রিভিউ</b> আছে। Product page-এর নিচে রিভিউগুলো পড়া যাবে, নিজেও রিভিউ লিখতে পারবেন। সত্যি বলতে, Demo-তে রিভিউগুলো Demo রিভিউ — আসল দোকানে আসল ক্রেতার রিভিউ বসবে।`
      : `Yes, <b>${esc(p.en)}</b> is rated <b>${p.rating}★</b> with <b>${p.reviews} reviews</b> on its product page. Honestly, these are demo reviews in this demo.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`;
    return (bn
      ? "হ্যাঁ, রিভিউ দেখা যাবে — প্রতিটা product page-এ rating আর রিভিউ আছে, homepage-এর নিচেও ক্রেতাদের রিভিউ সাজানো আছে। সত্যি বলতে, Demo-তে এগুলো Demo রিভিউ — আসল দোকান চালু হলে আসল ক্রেতার রিভিউ বসবে।"
      : "Yes — every product page has ratings and reviews, and the homepage shows customer reviews. Honestly, these are demo reviews in this demo.")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);go('home')">${bn ? "Homepage-এ রিভিউ দেখুন" : "See reviews on homepage"} →</button>`;
  }
  // কতদিন ধরে ব্যবসা করছেন (Demo-তে ইতিহাস নেই — বছর বানিয়ে বলা হবে না)
  if (/(ব্যবসা|প্রতিষ্ঠা|কত বছর|since when|how long.*business)/.test(q)
      && /(কতদিন|কত দিন|কত বছর|ধরে|কবে|কখন|since|how long)/.test(q)) return bn
    ? "সত্যি বলতে, এটা এখন <b>Demo website</b> — দোকানের আসল ইতিহাস বা কত বছর ধরে ব্যবসা চলছে, সেই তথ্য Demo-তে দেওয়া নেই, বানিয়ে বলতে চাই না। আসল দোকান চালু হলে সেই তথ্য এখানেই বসবে। তবে কেনাকাটায় ভরসার নিয়মটা এখনই পরিষ্কার: ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে দেখে তবেই টাকা দেবেন।"
    : "Honestly, this is a <b>demo website</b> — the shop's real history is not in the demo data, and we will not invent it. What is clear now: Cash on Delivery, pay only after checking the product.";
  // ফ্ল্যাশ সেল কখন শেষ / আছে কিনা
  if (/(ফ্ল্যাশ|flash)/.test(q) && /(সেল|sale|শেষ|কখন|কতক্ষণ|চলবে|আছে|offer|অফার)/.test(q)
      && !/(দাম|price)/.test(q)) return (bn
    ? "হ্যাঁ, <b>সীমিত সময়ের অফার চলছে</b> — ছাড়ের পণ্য homepage-এ countdown-সহ দেখা যায় (countdown-টা Demo, প্রতিদিন রাত ১২টায় নতুন করে শুরু হয়)। তার সঙ্গে WELCOME10 coupon-এ ১০% ছাড় আর ২টা+ পণ্যে delivery ফ্রি।"
    : "Yes, <b>limited-time offers are live</b> — see the discounted items and countdown on the homepage (the countdown is a demo and restarts at midnight daily). Plus 10% off with WELCOME10 and free delivery on 2+ items.")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openOffer()">${bn ? "অফারের পণ্য দেখুন" : "See offer items"} →</button>`;
  // ভেবে জানাচ্ছি / দেখে বলছি (কথা শেষ করা)
  if (/(ভেবে জানাচ্ছি|ভেবে জানাব|ভেবে জানাই|দেখে জানাচ্ছি|দেখে জানাই|দেখে বলছি|চিন্তা করে জানাব|চিন্তা করে জানাই|পরে জানাচ্ছি)/.test(q)) return bn
    ? "ঠিক আছে, ভেবে জানালেই হবে — কোনো তাড়া নেই। দাম, size বা order নিয়ে কিছু জানতে চাইলে এখানেই লিখুন, সঙ্গে সঙ্গে উত্তর দিচ্ছি। ধন্যবাদ!"
    : "No problem, take your time and let us know. Message here anytime for prices, sizes or ordering. Thank you!";
  // অনেক উপকার হলো / ভালো লাগল (ধন্যবাদ জাতীয়)
  if (/(উপকার হলো|সাহায্য হলো|খুব ভালো লাগল|অনেক ভালো লাগল|ভালো লাগলো|খুশি হলাম)/.test(q)) return bn
    ? "শুনে খুব খুশি হলাম, আপনাকেও ধন্যবাদ! আর কিছু জানতে চাইলে বলুন — দাম, size, delivery যা-ই হোক।"
    : "Glad to hear that, thank you! Ask anytime about prices, sizes or delivery.";
  // --- Round 4 নবম fix: verify8-এর 13 fallback + একই ধরনের variant ---
  // Messenger-এ message দেওয়া যাবে কিনা (page আছে কিনা নয়, message করা)
  if (/(messenger|মেসেঞ্জার)/.test(q)
      && /(message|মেসেজ|দেওয়া|পাঠানো|যোগাযোগ|কথা|জিজ্ঞেস|order|অর্ডার|করা|যাবে)/.test(q)) return (bn
    ? "হ্যাঁ, <b>Messenger-এ message দেওয়া যাবে</b> — website-এর উপরের topbar বা footer-এ Messenger icon-এ চাপ দিলেই chat খুলবে। সত্যি বলতে, এই Demo-তে link-টা এখনো Demo link; আসল page চালু হলে এখানেই বসবে। পণ্যের নাম বা code (যেমন NF-1023) পাঠালে দাম আর stock জানিয়ে দেওয়া হবে। চাইলে এখানকার AI chat-এও এখনই জিজ্ঞেস করতে পারেন, সকাল ৯টা–রাত ১০টা টিমও উত্তর দেবে।"
    : "Yes, you can <b>message us on Messenger</b> — tap the Messenger icon in the topbar or footer. Honestly, this demo link will be replaced with the real page at launch. Send the product name or code (e.g. NF-1023).")
    + `<br><a class="mini-btn tap44" href="https://m.me" target="_blank" rel="noopener">Messenger (Demo link) →</a>`;
  // দোকান কোথায় / ঠিকানা কোথায়
  if (/(দোকান|শোরুম|showroom|shop|outlet)/.test(q)
      && /(কোথায়|কোন জায়গায়|ঠিকানা|where|location|address)/.test(q)) return bn
    ? "আমাদের দোকান <b>ঢাকায়</b> (Demo ঠিকানা — আসল ঠিকানা দোকান চালু হলে এখানে বসবে), সকাল ৯টা – রাত ১০টা খোলা। তবে দোকানে আসতে হবে না: <b>সারা দেশে home delivery</b> হয়, ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দেবেন। কল/WhatsApp: 01XXX-XXXXXX (Demo)।"
    : "Our shop is in <b>Dhaka</b> (Demo address), open 9 AM – 10 PM. You do not need to visit: we deliver nationwide with Cash on Delivery. Call/WhatsApp: 01XXX-XXXXXX (Demo).";
  // হোস্টেল/মেস/হলে পাঠানো যাবে কিনা
  if (/(হোস্টেল|hostel|মেসে|মেস |হলে পাঠা|ছাত্রাবাস|dorm)/.test(q)
      && /(পাঠানো|পাঠাতে|delivery|ডেলিভারি|যাবে|পাব|দেওয়া|হবে)/.test(q)) return bn
    ? `হ্যাঁ, <b>হোস্টেল/মেসেও পাঠানো যাবে</b>। Order-এর সময় ঠিকানায় হোস্টেলের নাম, রুম নম্বর আর নিজের মোবাইল নম্বরটা পরিষ্কার করে লিখবেন — ডেলিভারি ম্যান গেটে পৌঁছে ফোন করবেন। ঢাকায় ১–২ দিন (charge ${money(S.settings.deliveryIn)}), ঢাকার বাইরে ২–৪ দিন (charge ${money(S.settings.deliveryOut)}); ২টা+ পণ্যে delivery ফ্রি। ক্যাশ অন ডেলিভারিতে গেটে পণ্য দেখে টাকা দেবেন।`
    : `Yes, we deliver to <b>hostels/messes</b> too. Write the hostel name, room number and your mobile clearly; the delivery man will call from the gate. Dhaka 1–2 days (${money(S.settings.deliveryIn)}), outside 2–4 days (${money(S.settings.deliveryOut)}); free on 2+ items.`;
  // কুরিয়ারে পাঠান নাকি নিজেরা (নিজেদের delivery man আসে নাকি কুরিয়ার)
  if (/(কুরিয়ার|courier|নিজেদের|নিজেরা)/.test(q)
      && /(নাকি|নিজেরা|নিজেদের|নিজের|পাঠান|পাঠানো|delivery|ডেলিভারি|দেন|করেন|আসে|আসবে|আসেন|যায়|যাবে)/.test(q)) return bn
    ? "ঢাকার ভিতরে সাধারণত <b>আমাদের নিজেদের ডেলিভারি ম্যান</b> দিয়ে যান, আর ঢাকার বাইরে <b>কুরিয়ারের মাধ্যমে</b> পাঠানো হয়। দুই ক্ষেত্রেই ক্যাশ অন ডেলিভারি আছে — পণ্য হাতে পেয়ে দেখে টাকা দেবেন। ঢাকায় ১–২ দিন, বাইরে ২–৪ দিন লাগে।"
    : "Inside Dhaka our <b>own delivery man</b> usually delivers; outside Dhaka we send by <b>courier</b>. Cash on Delivery works both ways. Dhaka 1–2 days, outside 2–4 days.";
  // বুকিং মানি / জামানত লাগবে কিনা (অগ্রিম handler-এর আগে, সরাসরি উত্তর)
  if (/(বুকিং ?মানি|বুকিং ?টাকা|booking ?money|সিকিউরিটি ?মানি|জামানত|বুকিং ফি)/.test(q)) return bn
    ? "না, <b>বুকিং মানি লাগবে না</b>। Order confirm করতে কোনো অগ্রিম টাকা পাঠাতে হয় না — ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে দেখে তারপর পুরো টাকা দেবেন। কেউ বুকিং মানি চাইলে সাবধান, আমাদের পক্ষ থেকে এমন চাওয়া হয় না।"
    : "No, <b>no booking money is needed</b>. With Cash on Delivery you pay the full amount after receiving and checking the product.";
  // ক্যাশে দিলে সমস্যা আছে কিনা
  if (/(ক্যাশে|ক্যাশ টাকায়|নগদ টাকায়|হাতে টাকা|ক্যাশ|cash)/.test(q)
      && /(দিলে|দেব|দেওয়া|নিলে|নেবেন|সমস্যা|হবে|যাবে|চলবে)/.test(q)
      && !/charge|চার্জ|extra|বাড়তি/.test(q)) return bn
    ? "না, কোনো সমস্যা নেই — <b>ক্যাশে টাকা দেওয়াই সবচেয়ে সহজ</b>। এটাই ক্যাশ অন ডেলিভারি: পণ্য হাতে পেয়ে দেখে ডেলিভারি ম্যানকে নগদ টাকা দেবেন, অগ্রিম পাঠাতে হবে না।"
    : "No problem at all — <b>paying in cash is the easiest</b>. That is Cash on Delivery: check the product and pay the delivery man in cash.";
  // টাকা মেরে দেবেন না তো / বিশ্বাস / প্রতারণা ভয়
  if (/(টাকা মেরে|মেরে দেবেন|প্রতারণা|ঠকাবেন|ঠকানো|বিশ্বাস করব|ভরসা|ভুয়া|scam|fraud|আসল দোকান)/.test(q)) return bn
    ? "আপনার ভয়টা বুঝতে পারছি, তাই আমাদের নিয়মটাই এমন: <b>আগে টাকা পাঠাতে হয় না</b>। ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে দেখে, মিললে তবেই টাকা দেবেন — পণ্য না এলে বা ভুল এলে টাকা দিতে হবে না। বুকিং মানি বা PIN/OTP-ও কখনো চাওয়া হয় না; কেউ চাইলে দেবেন না।"
    : "We understand the worry, so our rule is: <b>never send money first</b>. With Cash on Delivery you pay only after receiving and checking the product. We never ask for booking money or PIN/OTP.";
  // ছবির মতোই পণ্য পাবো তো
  if (/(ছবির মতো|ছবিতে যেমন|ছবির পণ্য|photo.*same|picture.*same|আসল পণ্য.*মিল|পণ্য.*ছবি)/.test(q)) return bn
    ? "হ্যাঁ, <b>ছবিতে যেমন দেখছেন তেমন পণ্যই পাঠানো হয়</b> — রং আলোর কারণে সামান্য এদিক-ওদিক হতে পারে, সেটুকুই। তবু delivery-র সামনে পণ্য দেখে নেবেন: ছবির সঙ্গে না মিললে বা ছেঁড়া/ত্রুটি থাকলে তখনই ফেরত দিতে পারবেন, টাকা দিতে হবে না। ৭ দিনের মধ্যে জানালেও exchange/refund হবে।"
    : "Yes, <b>you get the product as shown in the photo</b> (colour may vary slightly with light). Check at delivery: if it does not match, return it without paying; exchange/refund within 7 days.";
  // অভিযোগ জানাতে চাই
  if (/(অভিযোগ|কমপ্লেইন|complaint|খারাপ ব্যবহার|সেবা খারাপ|অসন্তুষ্ট)/.test(q)) return bn
    ? "দুঃখিত, আপনার অভিযোগটা গুরুত্ব দিয়ে শুনতে চাই। Order নম্বরসহ কল বা WhatsApp করুন: <b>01XXX-XXXXXX (Demo)</b>, সকাল ৯টা – রাত ১০টা। চাইলে এখানেও লিখুন কী সমস্যা হয়েছে — ভুল/ত্রুটিপূর্ণ পণ্য হলে ৭ দিনের মধ্যে exchange বা টাকা ফেরত দেওয়া হবে।"
    : "Sorry to hear that — please call or WhatsApp <b>01XXX-XXXXXX (Demo)</b>, 9 AM – 10 PM, with your order ID. Wrong/defective items are exchanged or refunded within 7 days.";
  // হলুদের অনুষ্ঠান / হলুদ রঙের পোশাক
  if (/হলুদ/.test(q) && /(জন্য|অনুষ্ঠান|গায়ে|কিছু|আছে|চাই|পোশাক|জামা|শারি|শাড়ি|কুর্তি|থ্রি|পাঞ্জাবি|গেঞ্জি)/.test(q)
      && !(match.list.length === 1 && /দাম|price/.test(q))){
    let pool = S.products.filter(p => (p.colors || []).some(c => aiNorm(c).includes("হলুদ")) || aiNorm(p.bn).includes("হলুদ"));
    if (catHit) { const f = pool.filter(p => productInCat(p, catHit.id)); if (f.length) pool = f; }
    if (pool.length){
      const list = [...pool].sort((a,b) => b.sold - a.sold).slice(0, 4);
      return (bn ? `হ্যাঁ, হলুদের জন্য হলুদ রঙের পোশাক আছে — মোট <b>${pool.length}টা পণ্যে</b> হলুদ রং পাবেন:<br>`
                 : `Yes, we have yellow outfits for Holud — <b>${pool.length} products</b> come in yellow:<br>`)
        + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (রং: ${esc(p.colors.join(", "))}) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
        + (bn ? "<br>কার জন্য (মেয়ে/ছেলে) আর বাজেট বললে ঠিকমতো বেছে দিচ্ছি।" : "<br>Tell me who it is for and your budget.");
    }
    return bn ? "দুঃখিত, হলুদ রঙের পোশাক এখন সংগ্রহে নেই। অন্য রং দেখতে চাইলে বলুন।"
              : "Sorry, yellow outfits are not in stock right now.";
  }
  // বাজেটের মধ্যে কী পাবো (টাকার অঙ্কসহ: "১০০০ টাকার মধ্যে কী পাবো")
  const budgetM = q.match(/(\d{3,6})\s*(?:টাকার|টাকা|takar|taka)?\s*(?:মধ্যে|ভিতরে|নিচে|কমে|under|below|within)/)
    || q.match(/(?:বাজেট|budget)\s*(?:হলো|হচ্ছে|:)?\s*(\d{3,6})/)
    || q.match(/(\d{3,6})\s*(?:টাকা|taka)\s*(?:বাজেট|budget)/)
    // "৩০০ টাকায় কিছু পাবো" / "300 taka diye kichu hobe" / "৫০০ টাকার পণ্য আছে"
    || q.match(/(\d{3,6})\s*(?:টাকায়|টাকাতে|টাকা দিয়ে)\s*(?:কিছু|কি|কী|পাব|পাওয়া|হবে|আছে|পণ্য|জামা|পোশাক)/)
    || q.match(/(\d{3,6})\s*টাকার\s*(?:পণ্য|জামা|পোশাক|কিছু)\s*(?:আছে|পাব|হবে)?/);
  if (budgetM && !/মোট|সব মিলিয়ে|total/.test(q)){
    const amount = Number(budgetM[1]);
    let pool = S.products.filter(p => p.price <= amount && p.stock > 0);
    if (catHit) pool = pool.filter(p => productInCat(p, catHit.id));
    if (pool.length){
      const list = [...pool].sort((a,b) => b.sold - a.sold).slice(0, 4);
      return (bn ? `<b>${money(amount)}-এর মধ্যে</b> ${catHit ? esc(catHit.bn) + "-এর " : ""}মোট <b>${pool.length}টা পণ্য</b> পাবেন। জনপ্রিয় কয়েকটা:<br>`
                 : `Within <b>${money(amount)}</b> you can get <b>${pool.length} products</b>. Popular picks:<br>`)
        + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
        + (bn ? "<br>২টা+ পণ্য একসঙ্গে নিলে delivery ফ্রি, আর WELCOME10 coupon-এ ১০% ছাড়ও আছে।" : "<br>Free delivery on 2+ items, plus 10% off with WELCOME10.");
    }
    const cheapest = [...(catHit ? S.products.filter(p => productInCat(p, catHit.id) && p.stock > 0)
                                  : S.products.filter(p => p.stock > 0))]
      .sort((a,b) => a.price - b.price)[0]
      || [...S.products].sort((a,b) => a.price - b.price)[0];
    return bn ? `সত্যি বলতে, <b>${money(amount)}-এর মধ্যে</b> ${catHit ? esc(catHit.bn) + " " : ""}এখন কিছু নেই। সবচেয়ে কম দামের পণ্য <b>${esc(cheapest.bn)}</b> — ${money(cheapest.price)}। WELCOME10 coupon-এ ১০% ছাড় পাবেন।`
              : `Honestly, nothing is within <b>${money(amount)}</b> right now. Our cheapest is <b>${esc(cheapest.en)}</b> — ${money(cheapest.price)}.`;
  }
  // নতুন কী কী এসেছে
  if ((/(নতুন|new arrival|latest)/.test(q) && /(কী কী|কি কি|কী|কি|এসেছে|আসছে|আছে|collection|কালেকশন|দেখান|দেখাও)/.test(q)
      || /(what is new|whats new|what s new|any new|new arrivals|new items|new products|new collection|latest collection)/.test(q))
      && !/দাম|price/.test(q)
      && !/(ঈদ|পূজা|পুজা|বৈশাখ|ভ্যালেন্টাইন|eid|puja|boishakh|valentine)/.test(q)){
    const pool = S.products.filter(p => p.isNew);
    const list = [...pool].sort((a,b) => b.sold - a.sold).slice(0, 4);
    return (bn ? `নতুন এসেছে মোট <b>${pool.length}টা পণ্য</b>। তার মধ্যে কয়েকটা:<br>`
               : `<b>${pool.length} new arrivals</b>. A few of them:<br>`)
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('all')">${bn ? "সব পণ্য দেখুন" : "See all products"} →</button>`;
  }
  // পরে জানাব / ভেবে জানাই (কথা শেষ করা)
  if (/(পরে জানাব|পরে জানাই|ভেবে জানাব|দেখে জানাব|জানিয়ে দেব|let you know later)/.test(q)
      || /^(আচ্ছা ঠিক আছে|ঠিক আছে|আচ্ছা|ok|okay)$/.test(q)) return bn
    ? "ঠিক আছে, কোনো তাড়া নেই। পরে জানালেই হবে — দাম, size বা order নিয়ে কিছু জানতে চাইলে এখানেই লিখুন, সঙ্গে সঙ্গে উত্তর দিচ্ছি। ধন্যবাদ!"
    : "No problem, take your time. Message here anytime for prices, sizes or ordering. Thank you!";
  // --- Round 4 অষ্টম fix: verify7-এর 6 fallback ---
  // ঢাকার বাইরে কয়দিন লাগবে (charge handler-এর "কত" যেন ধরে না ফেলে)
  if (/(ঢাকার বাইরে|dhakar baire|outside dhaka)/.test(q)
      && /(কয়দিন|কয় দিন|কতদিন|কত দিন|দিন লাগ|সময় লাগ|কবে|how long|days|koydin|koy din|koto din|kotodin)/.test(q)) return bn
    ? `ঢাকার বাইরে order confirm হওয়ার পর সাধারণত <b>২–৪ দিন</b> লাগে। Delivery charge ${money(S.settings.deliveryOut)} (২টা+ পণ্যে ফ্রি)। ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দেবেন।`
    : `Outside Dhaka, delivery usually takes <b>2–4 days</b> after confirmation. Charge ${money(S.settings.deliveryOut)} (free on 2+ items).`;
  // Return করা যাবে কিনা (বাংলা "রিটার্ন" রূপসহ)
  if (/(রিটার্ন|return)/.test(q) && /(করা|করতে|যাবে|হবে|পারব|সম্ভব|নীতি|policy)/.test(q)) return bn
    ? "হ্যাঁ, <b>return/exchange করা যাবে</b> — ছেঁড়া, ত্রুটিপূর্ণ বা ভুল পণ্য গেলে delivery-র সামনেই ফেরত দিতে পারবেন, টাকা দিতে হবে না। পরে ধরা পড়লে ৭ দিনের মধ্যে কল/message করুন (01XXX-XXXXXX, Demo) — ভালো পণ্য দিয়ে exchange অথবা টাকা ফেরত দেওয়া হবে। ব্যবহার করা বা ধোয়া পণ্যে return হয় না।"
    : "Yes, <b>returns/exchanges are accepted</b> for torn, defective or wrong items — at delivery without paying, or within 7 days (01XXX-XXXXXX, Demo) for exchange or refund. Used/washed items cannot be returned.";
  // Facebook/Instagram/YouTube page আছে কিনা (Demo link সৎভাবে)
  if (/(ফেসবুক|facebook|ইনস্টাগ্রাম|instagram|ইউটিউব|youtube|মেসেঞ্জার|messenger)/.test(q)
      && /(পেজ|page|link|লিংক|আছে|ache|চ্যানেল|channel|follow|ফলো)/.test(q)){
    const soc = /ইনস্টাগ্রাম|instagram/.test(q) ? ["Instagram", "https://instagram.com"]
      : /ইউটিউব|youtube/.test(q) ? ["YouTube", "https://youtube.com"]
      : /মেসেঞ্জার|messenger/.test(q) ? ["Messenger", "https://m.me"]
      : ["Facebook", "https://facebook.com"];
    return (bn
      ? `হ্যাঁ, আমাদের <b>${soc[0]} page</b> আছে — website-এর উপরের topbar আর footer-এ ${soc[0]} icon-এ চাপ দিলেই যাওয়া যাবে। সত্যি বলতে, এই Demo-তে link-টা এখনো Demo link; আসল page-এর link দোকান চালু হলে এখানেই বসবে। নতুন পোশাক আর অফারের খবর page-এই আগে দেওয়া হবে।`
      : `Yes, we have a <b>${soc[0]} page</b> — tap the ${soc[0]} icon in the topbar or footer. Honestly, this demo link will be replaced with the real page link at launch.`)
      + `<br><a class="mini-btn tap44" href="${soc[1]}" target="_blank" rel="noopener">${soc[0]} (Demo link) →</a>`;
  }
  // মেয়েদের/ছেলেদের জন্য কী আছে / collection দেখাও
  const genderAsk = /(মেয়েদের|মহিলাদের|মেয়েদের জন্য|women|ladies|female|meyeder|mohilader)/.test(q) ? "women"
    : /(ছেলেদের|পুরুষদের|ছেলেদের জন্য|men|male|cheleder|purushder)/.test(q) ? "men" : null;
  if (genderAsk && /(কী আছে|কি আছে|কী কী|কি কি|collection|কালেকশন|দেখাও|দেখান|পোশাক|জামা|কী পাব|কি পাব|ki ache|dekhao|dekhan)/.test(q)
      && !/(শীত|winter|হুডি|সোয়েটার|জ্যাকেট|ঈদ|উপহার|gift|দাম|price)/.test(q)){
    const pool = S.products.filter(p => p.gender === genderAsk);
    const cats = [...new Set(pool.map(p => p.cat))]
      .map(id => CATEGORIES.find(c => c.id === id)).filter(Boolean);
    const catText = cats.map(c => `${bn ? esc(c.bn) : esc(c.en)} (${pool.filter(p => productInCat(p, c.id)).length}টা)`).join(", ");
    const list = [...pool].sort((a,b) => b.sold - a.sold).slice(0, 3);
    const prices = pool.map(p => p.price);
    return (bn
      ? `${genderAsk === "women" ? "মেয়েদের" : "ছেলেদের"} জন্য মোট <b>${pool.length}টা পণ্য</b> আছে — ${catText}। দাম ${money(Math.min(...prices))} থেকে ${money(Math.max(...prices))} পর্যন্ত। জনপ্রিয় কয়েকটা:<br>`
      : `We have <b>${pool.length} items</b> for ${genderAsk === "women" ? "women" : "men"} — ${catText}. Prices ${money(Math.min(...prices))} – ${money(Math.max(...prices))}. Popular picks:<br>`)
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openCollection('${genderAsk}')">${bn ? (genderAsk === "women" ? "মেয়েদের সব পোশাক দেখুন" : "ছেলেদের সব পোশাক দেখুন") : "See the full collection"} →</button>`;
  }
  // --- Round 4 সপ্তম fix: verify6-এর 3 fallback + 2 আংশিক ---
  // কার্ডে / online payment নিরাপদ কিনা (Demo-তে আসল card নম্বর চাওয়া হয় না)
  if (/(নিরাপদ|নিরাপত্তা|safe|secure|security|ঝুঁকি)/.test(q)
      && /(কার্ড|card|payment|পেমেন্ট|বিকাশ|নগদ|online|অনলাইন|টাকা পাঠানো)/.test(q)) return bn
    ? "নিরাপদে কেনার সবচেয়ে সহজ উপায় <b>ক্যাশ অন ডেলিভারি</b> — পণ্য হাতে পেয়ে দেখে তারপর টাকা, আগে কিছু পাঠাতে হয় না। কার্ড/বিকাশ/নগদে দিতে চাইলে এই Demo website-এ <b>আসল card নম্বর, PIN বা OTP চাওয়া হয় না</b>, Demo payment-এ আসল টাকাও কাটে না। মনে রাখবেন: কেউ ফোন/message-এ card নম্বর, PIN বা OTP চাইলে কখনো দেবেন না — আমরা কখনো চাই না।"
    : "The safest way is <b>Cash on Delivery</b> — pay only after receiving and checking the product. This demo website <b>never asks for a real card number, PIN or OTP</b> and charges nothing. Never share card details/PIN/OTP if anyone asks — we never do.";
  // PIN/OTP চাওয়া হয় কিনা — সরাসরি উত্তর + সতর্কতা
  if (/(পিন|\bpin\b|otp|ওটিপি)/.test(q) && /(দিতে|দেব|লাগবে|চাই|চাওয়া|payment|পেমেন্ট|বিকাশ|নগদ|card|কার্ড|হবে|নাকি)/.test(q)) return bn
    ? "না, এখানে <b>PIN বা OTP চাওয়া হয় না</b> — Demo payment-এ শুধু বোতাম চাপলেই হয়, আসল টাকাও কাটে না। কেউ ফোন/message-এ PIN/OTP চাইলে কখনো দেবেন না, সেটা প্রতারণা হতে পারে। ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দিলেই হবে।"
    : "No, we <b>never ask for your PIN or OTP</b> here — the demo payment needs no PIN and charges nothing. Never share a PIN/OTP if anyone asks. Cash on Delivery is also available.";
  // ডেলিভারি ম্যানকে টাকা দিলে হবে কিনা = COD, সরাসরি উত্তর
  if (/(ডেলিভারি ?ম্যান|delivery ?man|কুরিয়ার.*(লোক|ভাই)|যিনি.*(আনবেন|দিয়ে যাবেন))/.test(q)
      && /(টাকা|দিলে|দেব|হবে|payment|পেমেন্ট)/.test(q)) return bn
    ? "হ্যাঁ, হবে — এটাই <b>ক্যাশ অন ডেলিভারি (COD)</b>। পণ্য হাতে পেয়ে দেখে ডেলিভারি ম্যানকেই টাকা দেবেন, অগ্রিম পাঠাতে হবে না।"
    : "Yes — that is <b>Cash on Delivery (COD)</b>. Check the product and pay the delivery man; no advance needed.";
  // জেলায়/গ্রামে/সারা দেশে পাঠানো যাবে কিনা (নির্দিষ্ট জেলার নাম ছাড়া)
  if (/(জেলায়|জেলাতে|সব জেলা|গ্রামে|গ্রাম|উপজেলায়|উপজেলাতে|উপজেলা|থানায়|ইউনিয়নে|সারা দেশে|সারাদেশে|সারা বাংলাদেশে|দেশের সব)/.test(q)
      && /(পাঠান|পাঠানো|পাঠাতে|delivery|ডেলিভারি|যাবে|পাব|হয়|করা|দেন|পৌঁছ|দেওয়া)/.test(q)) return bn
    ? `হ্যাঁ, <b>গ্রামে/উপজেলাসহ সারা দেশের সব জেলায় delivery হয়</b>। ঢাকার বাইরে সাধারণত <b>২–৪ দিন</b> লাগে, delivery charge ${money(S.settings.deliveryOut)} (২টা+ পণ্যে ফ্রি)। ঠিকানায় গ্রাম/উপজেলা/জেলা আর মোবাইল নম্বর পরিষ্কার করে লিখবেন — ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দেবেন।`
    : `Yes, we deliver <b>to villages and upazilas in every district</b>. Outside Dhaka usually <b>2–4 days</b>, charge ${money(S.settings.deliveryOut)} (free on 2+ items), Cash on Delivery available. Write village/upazila/district and mobile clearly in the address.`;
  // অগ্রিম নাকি হাতে পেয়ে
  if (/অগ্রিম|advance/.test(q) && /হাতে|নাকি|or|পরে|পেয়ে/.test(q)) return bn
    ? "দুটোই হয়: <b>ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে দেখে তারপর টাকা</b> দেবেন — অগ্রিম লাগবে না। চাইলে বিকাশ/নগদ/কার্ডে অগ্রিমও দিতে পারবেন।"
    : "Both work: with <b>Cash on Delivery you pay after receiving</b> — no advance needed. Advance by bKash/Nagad/card is also available.";
  if (/অগ্রিম|advance/.test(q) || /(আগে|আগেই).*(টাকা|পাঠাতে|পাঠানো|দিতে|payment|pay)/.test(q)
      || /টাকা.*(আগে|অগ্রিম)/.test(q)) return bn
    ? "না, আগে টাকা পাঠাতে হবে না। ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে দেখে তারপর টাকা দেবেন। চাইলে বিকাশ/নগদ/কার্ডে অগ্রিমও দিতে পারবেন — সেটা আপনার ইচ্ছা।" + (/ছাড়/.test(q) ? " অগ্রিম দিলে বাড়তি ছাড় নেই, তবে WELCOME10 coupon-এ সবার জন্য ১০% ছাড় আছে।" : "")
    : "No, you do not need to send money first. With Cash on Delivery you pay after receiving and checking the product. Advance by bKash/Nagad/card is optional.";
  // ফোন নম্বর চাওয়া (order id/phone tracking-এর আগে)
  if (/বিকাশ.*নম্বর|bkash.*number|নগদ.*নম্বর|nagad.*number/.test(q)) return bn
    ? "বিকাশ/নগদ payment নম্বর Demo-তে দেওয়া নেই — order confirm-এর সময় দোকান থেকে জানানো হবে। ভুল নম্বরে টাকা পাঠাবেন না। ক্যাশ অন ডেলিভারিতে অগ্রিম ছাড়াই নিতে পারবেন।"
    : "The bKash/Nagad payment number is not in this demo; the shop shares it at confirmation. Cash on Delivery needs no advance.";
  if (!phoneMatch && (/(whatsapp|হোয়াটসঅ্যাপ|হোয়াটসঅ্যাপ)/.test(q) && /(নম্বর|আছে|কত|দেন|চাই)/.test(q)
      || /(ফোন|মোবাইল|যোগাযোগ).*(নম্বর|কী|কি|কত|দেন|দিন|দাও|বলুন|চাই)/.test(q)
      || /(নম্বর|number).*(কী|কি|কত|দেন|বলুন)/.test(q)
      || /^(ফোন নম্বর|মোবাইল নম্বর|phone number)$/.test(q))) return bn
    ? "আমাদের কল/WhatsApp নম্বর: <b>01XXX-XXXXXX (Demo)</b> — সকাল ৯টা থেকে রাত ১০টা। আসল নম্বর Demo-তে দেওয়া নেই, দোকান চালু হলে এখানেই বসবে।"
    : "Call/WhatsApp: <b>01XXX-XXXXXX (Demo)</b>, 9 AM – 10 PM. The real number will replace this demo number.";
  // Product code (NF-1023 জাতীয় ৪ সংখ্যার code = পণ্য, order নম্বর নয়;
  // order নম্বর DEMO-1001 বা NF-এর পর ৬+ সংখ্যা)
  const codeMatch = raw.toUpperCase().match(/\bNF[\s-]?(\d{4})\b/);
  if (codeMatch){
    const p = S.products.find(x => x.code === "NF-" + codeMatch[1]);
    if (p) return (bn
      ? `<b>${esc(p.bn)}</b> (পণ্য কোড ${p.code}) — দাম <b>${money(p.price)}</b>${p.old ? `, আগের দাম ${money(p.old)}` : ""}। এখন <b>${p.stock} পিস</b> stock-এ আছে। Size: ${esc((p.sizes || []).join(", "))}। রং: ${esc(p.colors.join(", "))}।`
      : `<b>${esc(p.en)}</b> (code ${p.code}) — <b>${money(p.price)}</b>${p.old ? `, was ${money(p.old)}` : ""}. <b>${p.stock} pcs</b> in stock. Sizes: ${esc((p.sizes || []).join(", "))}.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>
         <button class="mini-btn tap44" onclick="toggleChat(false);orderNow(${p.id})">${t("orderNow")}</button>`;
    return bn ? `NF-${codeMatch[1]} code-এর কোনো পণ্য পাইনি। পণ্যের page-এ লেখা code-টা আবার দেখে পাঠান। (Order নম্বর হলে সেটা DEMO- দিয়ে শুরু হয় বা NF-এর পর বেশি সংখ্যা থাকে।)`
              : `No product found with code NF-${codeMatch[1]}. Please check the code on the product page.`;
  }
  // Coupon code ধরে ছাড়ের প্রশ্ন (WELCOME10 / EID15 / NEJJO5)
  const couponHit = Object.keys(COUPONS).find(c => q.includes(c.toLowerCase()));
  if (couponHit) return (bn
    ? `হ্যাঁ, <b>${couponHit}</b> coupon-এ <b>${COUPONS[couponHit]}% ছাড়</b> পাবেন। Cart বা checkout-এর coupon ঘরে code-টা লিখে Apply করলেই ছাড় হিসাব থেকে বাদ যাবে।`
    : `Yes, <b>${couponHit}</b> gives <b>${COUPONS[couponHit]}% off</b>. Enter it in the coupon box at cart/checkout and tap Apply.`)
    + (couponHit === "WELCOME10"
      ? `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "এখনই ছাড় চালু করুন" : "Apply it now"} →</button>` : "");
  // --- Round 4 পঞ্চম fix: আগের fallback/আংশিক প্রশ্নগুলো ---
  // Coupon-এর তালিকা চাওয়া (নির্দিষ্ট code নয়)
  if ((/(coupon|কুপন)/.test(q) && /(কী কী|কি কি|কোন কোন|তালিকা|list|আছে|ache)/.test(q))
      || /ছারের (কোড|code)|discount code|promo code|প্রোমো কোড/.test(q)) return (bn
    ? "আমাদের couponগুলো:<br>" + Object.keys(COUPONS).map(c => `• <b>${c}</b> — ${COUPONS[c]}% ছাড়`).join("<br>")
      + "<br>Cart/checkout-এর coupon ঘরে code লিখে Apply করলেই ছাড় বাদ যাবে। ২টা+ পণ্যে delivery-ও ফ্রি।"
    : "Our coupons:<br>" + Object.keys(COUPONS).map(c => `• <b>${c}</b> — ${COUPONS[c]}% off`).join("<br>"))
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "WELCOME10 চালু করুন" : "Apply WELCOME10"} →</button>`;
  // --- Round 4 ষষ্ঠ fix: verify5-এর বাকি fallback/আংশিক ---
  // WhatsApp-এ message/order করা যাবে কিনা (Banglishসহ)
  if (/(whatsapp|হোয়াটসঅ্যাপ|হোয়াটসঅ্যাপ)/.test(q)
      && /(message|মেসেজ|order|অর্ডার|করা|দেওয়া|পাঠানো|যোগাযোগ)/.test(q)) return bn
    ? "হ্যাঁ, WhatsApp-এ message করে order করা যাবে। নম্বর: <b>01XXX-XXXXXX (Demo)</b> — সকাল ৯টা থেকে রাত ১০টা। পণ্যের নাম বা code (যেমন NF-1023) পাঠালেই দাম, stock আর order-এর নিয়ম জানিয়ে দেওয়া হবে। চাইলে এখানকার AI chat-এও এখনই জিজ্ঞেস করতে পারেন।"
    : "Yes, you can message and order on WhatsApp: <b>01XXX-XXXXXX (Demo)</b>, 9 AM – 10 PM. Send the product name or code (e.g. NF-1023).";
  // হাতে পেয়ে টাকা দেওয়া যাবে কিনা (COD-এর অন্য বাক্য)
  if (/(হাতে পেয়ে|পণ্য পেয়ে|পেয়ে টাকা|পরে টাকা)/.test(q) && /(টাকা|দিলে|দেব|হবে|payment)/.test(q)) return bn
    ? "হ্যাঁ, হবে — এটাই ক্যাশ অন ডেলিভারি। পণ্য হাতে পেয়ে দেখে তারপর টাকা দেবেন, অগ্রিম লাগবে না।"
    : "Yes — that is Cash on Delivery. Pay after receiving and checking the product; no advance needed.";
  // ছেঁড়া/ত্রুটিপূর্ণ পণ্য এলে (norm-এ ছেঁড়া → ছেরা)
  if (/(ছেঁরা|ছেরা|ত্রুটি|defect|damaged|নষ্ট পণ্য|ফাটা)/.test(q)) return bn
    ? "ছেঁড়া বা ত্রুটিপূর্ণ পণ্য এলে delivery-র সামনেই দেখে ফেরত দিতে পারবেন, টাকা দিতে হবে না। পরে ধরা পড়লে ৭ দিনের মধ্যে কল/message করুন (01XXX-XXXXXX, Demo) — ভালো পণ্য দিয়ে exchange করে দেব, অথবা টাকা ফেরত দেওয়া হবে। ব্যবহার করা পণ্যে এই সুবিধা নেই।"
    : "If a torn/defective item arrives, return it at delivery without paying, or contact us within 7 days (01XXX-XXXXXX, Demo) for exchange or refund.";
  // দোকান কয়টা পর্যন্ত খোলা থাকে
  if (/(খোলা|কয়টায় খোলে|কখন খোলে|বন্ধ হয়|opening|open.*time|কয়টা পর্যন্ত)/.test(q)
      && !/stock|স্টক|পণ্য|অফার|offer|flash|ছাড়/.test(q)) return bn
    ? "আমাদের দোকান আর customer support <b>সকাল ৯টা থেকে রাত ১০টা</b> পর্যন্ত খোলা থাকে (সপ্তাহে ৭ দিনই)। এই সময়ে কল/WhatsApp-এ উত্তর পাবেন: 01XXX-XXXXXX (Demo)। Website-এ যেকোনো সময় order করা যায়।"
    : "Our shop and support are open <b>9 AM – 10 PM</b>, 7 days a week. Call/WhatsApp: 01XXX-XXXXXX (Demo). You can order on the website anytime.";
  // ব্লাউজ পিস শাড়ির সঙ্গে আছে কিনা
  if (/(ব্লাউজ|blouse)/.test(q)) return bn
    ? "হ্যাঁ, আমাদের প্রতিটা শাড়ির সঙ্গে <b>blouse piece</b> থাকে — শাড়ি ১২ হাত লম্বা, বহর ৪৬ ইঞ্চি, আঁচলের দিকের বাড়তি অংশ থেকে blouse বানানো যাবে। আলাদা করে blouse piece বিক্রি হয় না।"
    : "Yes, every saree includes a <b>blouse piece</b> — 12 haat long, 46-inch width. Blouse pieces are not sold separately.";
  // ধোয়ার নিয়ম — সরাসরি উত্তর (সাধারণ কাপড় তালিকা নয়)
  if (/(ধোয়ার|ধুতে|ধোয়া|ধুয়ে|wash|যত্ন|care)/.test(q)){
    const p = match.list.length === 1 ? match.list[0] : null;
    return bn
      ? `${p ? `<b>${esc(p.bn)}</b> ধোয়ার নিয়ম: ` : "ধোয়ার নিয়ম: "}প্রথম ২–৩ বার আলাদা করে ঠান্ডা পানিতে হালকা detergent দিয়ে ধোবেন, গরম পানি আর bleach ব্যবহার করবেন না। জামদানি/সিল্ক/জরি কাজের পোশাক হাতে আলতো করে ধুয়ে ছায়ায় শুকাবেন, কড়া রোদে নয়। হুডি/গেঞ্জি উল্টে ধুলে রং ও print ভালো থাকবে।`
      : `${p ? `<b>${esc(p.en)}</b> washing: ` : "Washing care: "}wash separately in cold water with mild detergent for the first few washes; no hot water or bleach. Hand-wash Jamdani/silk/zari gently and dry in shade.`;
  }
  // COD আছে কিনা (stock handler-এর "আছে কিনা" যেন ধরে না ফেলে)
  if (/(\bcod\b|ক্যাশ অন|ক্যাশ on|cash on delivery)/.test(q) && /(আছে|হবে|পাব|যাবে|কিনা|available|offer|accept)/.test(q) && !/charge|চার্জ|খরচ/.test(q)) return bn
    ? "হ্যাঁ, ক্যাশ অন ডেলিভারি (COD) আছে — পণ্য হাতে পেয়ে দেখে তারপর টাকা দেবেন, অগ্রিম লাগবে না।"
    : "Yes, Cash on Delivery (COD) is available — pay after checking the product.";
  // Account ছাড়া order ("ছাড়া" যেন offer-এর "ছাড়" না হয়)
  if (/(account|অ্যাকাউন্ট|একাউন্ট|রেজিস্ট্রেশন|registration|login|লগইন)/.test(q)) return bn
    ? "হ্যাঁ, <b>account ছাড়াই order করা যাবে</b> — শুধু নাম, মোবাইল নম্বর আর ঠিকানা দিলেই হবে। Account খুললে order-এর ইতিহাস আর loyalty point দেখা যায়, কিন্তু বাধ্যতামূলক নয়।"
    : "Yes, you can <b>order without an account</b> — just name, mobile and address.";
  // ভুল পণ্য এলে / refund
  if (/(ভুল পণ্য|ভুলটা|wrong product|wrong item)/.test(q) || /(refund|রিফান্ড|টাকা ফেরত)/.test(q)) return bn
    ? "ভুল পণ্য গেলে চিন্তা নেই: delivery-র সামনে দেখে নিলে তখনই ফেরত দিতে পারবেন, টাকা দিতে হবে না। পরে ধরা পড়লে ৭ দিনের মধ্যে কল/message করুন (01XXX-XXXXXX, Demo) — সঠিক পণ্য পাঠিয়ে ভুলটা ফেরত নেব, অথবা টাকা ফেরত (refund) দেওয়া হবে। ব্যবহার করা পণ্যে refund হয় না।"
    : "If a wrong item arrives, return it at delivery without paying, or contact us within 7 days for a replacement or refund.";
  // একসাথে অনেকটা নিলে ছাড় = পাইকারি
  if (/(একসাথে|এক সঙ্গে).*\d+\s*(টা|টি|পিস)/.test(q) || /\d+\s*(টা|টি|পিস).*(নিলে|কিনলে).*(ছাড়|discount)/.test(q)
      || /(বেশি|অনেক).*(নিলে|কিনলে).*(ছাড়|কম)/.test(q)) return bn
    ? "একসাথে অনেকটা নিলে পাইকারি দামে ছাড় দেওয়া হয়। কয় পিস আর কোন পণ্য নেবেন জানিয়ে কল/message করুন: 01XXX-XXXXXX (Demo) — পরিমাণ অনুযায়ী দাম জানানো হবে। অল্প কয়েকটার জন্য WELCOME10 coupon-এ ১০% ছাড় আর ২টা+ পণ্যে delivery ফ্রি আছে।"
    : "Bulk orders get wholesale pricing — call/message 01XXX-XXXXXX (Demo) with quantity. For a few items, WELCOME10 gives 10% off.";
  // ঈদ collection
  if (/ঈদ/.test(q) && /(collection|কালেকশন|আছে|পোশাক|জামা|কী কী|কি কি|দেখান|নতুন|এসেছে)/.test(q)
      && !/পাব|আগে|delivery|পৌঁছ/.test(q)
      && !/(কী|কি)\s*(নেওয়া|নেব|দেব|কিনব)/.test(q)){
    const list = S.products.filter(p => /ঈদ|eid/i.test(p.bn + " " + p.kw))
      .concat(S.products.filter(p => productInCat(p, "panjabi"))).slice(0, 4);
    const newCount = S.products.filter(p => p.isNew).length;
    return (bn ? (/নতুন|এসেছে/.test(q)
        ? `হ্যাঁ, <b>ঈদের জন্য নতুন কালেকশন এসেছে</b> — নতুন পণ্য মোট <b>${newCount}টা</b> (কার্ডে NEW লেখা), তার মধ্যে ঈদের জন্য জনপ্রিয় কয়েকটা:<br>`
        : "হ্যাঁ, ঈদ collection আছে। ঈদের জন্য জনপ্রিয় কয়েকটা:<br>")
      : (/নতুন|এসেছে|new/.test(q)
        ? `Yes, a <b>new Eid collection has arrived</b> — <b>${newCount} new products</b> in total (NEW badge). Popular Eid picks:<br>`
        : "Yes, our Eid collection includes:<br>"))
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // গরমের হালকা পোশাক
  if (/(গরম|summer)/.test(q) && /(হালকা|পোশাক|জামা|কী|কি|আছে|চাই)/.test(q) && !/দাম|price|শীত|winter/.test(q)){
    const list = [...new Map(S.products.filter(p => productInCat(p, "summer"))
      .concat(S.products.filter(p => productInCat(p, "tshirt") || productInCat(p, "pajama")))
      .map(p => [p.id, p])).values()].slice(0, 4);
    return (bn ? "গরমের জন্য হালকা কটনের পোশাক আছে:<br>" : "Light cotton wear for summer:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openCollection('summer')">${bn ? "গরমের সব পোশাক" : "All summer wear"} →</button>`;
  }
  // লম্বা বাক্যে মোট হিসাব: নির্দিষ্ট পণ্য / category + delivery সহ মোট
  // (জেলা/ঢাকা handler-এর আগে নয়, কিন্তু ওগুলো মোট প্রশ্নে থামে বলে এখানে আসে;
  //  "মোট কয়টা" সংখ্যার প্রশ্ন — সেটা stock handler-এর, এখানে নয়)
  if (/(মোট|সব মিলিয়ে|সহ কত|total)/.test(q) && !/কয়টা|কতগুলো|কয় ধরন|কয় পিস/.test(q)
      && (match.list.length || catHit)){
    const outside = /বাইরে|outside/.test(q) || !!districtHit;
    const charge = outside ? S.settings.deliveryOut : S.settings.deliveryIn;
    const qtyWord = { "এক":1, "দুই":2, "তিন":3, "চার":4, "পাঁচ":5 };
    const qtyM = q.match(/(\d+)\s*(টা|টি|পিস)/) || q.match(/(এক|দুই|তিন|চার|পাঁচ)\s*(টা|টি|পিস)/);
    const qty = qtyM ? Math.max(1, qtyWord[qtyM[1]] || Number(qtyM[1])) : 1;
    const del = qty >= 2 ? 0 : charge;
    const where = districtHit ? districtHit + " (ঢাকার বাইরে)" : outside ? "ঢাকার বাইরে" : "ঢাকার ভিতরে";
    if (match.list.length === 1){
      const p = match.list[0];
      return (bn
        ? `<b>${esc(p.bn)}</b> ${qty}টার দাম ${money(p.price * qty)} (${money(p.price)} × ${qty})। Delivery (${where}): ${del ? money(del) : "ফ্রি (২টা+ পণ্য)"}। <b>সব মিলিয়ে মোট ${money(p.price * qty + del)}</b>। ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দেবেন।`
        : `<b>${esc(p.en)}</b> × ${qty} = ${money(p.price * qty)}, delivery ${del ? money(del) : "free"}. <b>Total ${money(p.price * qty + del)}</b>.`)
        + `<br><button class="mini-btn tap44" onclick="toggleChat(false);orderNow(${p.id})">${t("orderNow")}</button>`;
    }
    // category-র মোট: প্রতিটা পণ্যের মোট আলাদা করে (শুধু charge/range নয়)
    const list = (match.list.length ? match.list : S.products.filter(p => productInCat(p, catHit.id))).slice(0, 4);
    return (bn
      ? `${catHit ? esc(catHit.bn) : "এই পণ্য"} ${qty}টা করে ${where} পাঠালে মোট হিসাব (delivery ${del ? money(del) : "ফ্রি, ২টা+ পণ্য"}):<br>`
      : `Totals for ${qty} item(s), delivery ${del ? money(del) : "free"}:<br>`)
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} × ${qty}${del ? " + delivery " + money(del) : ""} = <b>মোট ${money(p.price * qty + del)}</b> <button class="mini-btn tap44" onclick="toggleChat(false);orderNow(${p.id})">${t("orderNow")}</button>`).join("<br>");
  }
  // নির্দিষ্ট size আছে কিনা (সেজ হুডির XL আছে?)
  const sizeAsk = raw.toUpperCase().match(/\b(XXXL|3XL|XXL|XL|M|L|S)\b/);
  // Size-এর মাপ / size chart (M size-এর মাপ কত — পোশাকের মাপ, শরীরের মাপ নয়)
  if ((sizeAsk && /(মাপ|কত ইঞ্চি|measurement|chart|guide|বুক কত|লম্বা কত|কোমর কত)/.test(q))
      || /(size chart|size guide|মাপের তালিকা|মাপের chart|সাইজ চার্ট|সাইজ গাইড)/.test(q)){
    const CHART = { S:[SIZE_GUIDE.garmentChest.S,27,"28","৩৬"], M:[SIZE_GUIDE.garmentChest.M,28,"30","৩৮"],
      L:[SIZE_GUIDE.garmentChest.L,29,"32","৪০"], XL:[SIZE_GUIDE.garmentChest.XL,30,"34","৪২"],
      XXL:[SIZE_GUIDE.garmentChest.XXL,31,"36","৪৪"], "3XL":[46,31,"36","৪৪"], XXXL:[46,31,"36","৪৪"] };
    const row = sizeAsk ? CHART[sizeAsk[1]] : null;
    return (bn
      ? `${row ? `<b>${sizeAsk[1]} size-এর মাপ:</b> পোশাকের বুক <b>${row[0]} ইঞ্চি</b>, লম্বা <b>${row[1]} ইঞ্চি</b>, প্যান্টের কোমর ${row[2]} ইঞ্চি। শরীরের বুক ${row[3]} ইঞ্চি হলে সাধারণত ${sizeAsk[1]} মানাবে।<br>` : ""}Size chart (পোশাকের মাপ):<br>• <b>S</b> — বুক ৩৮, লম্বা ২৭, কোমর ২৮<br>• <b>M</b> — বুক ৪০, লম্বা ২৮, কোমর ৩০<br>• <b>L</b> — বুক ৪২, লম্বা ২৯, কোমর ৩২<br>• <b>XL</b> — বুক ৪৪, লম্বা ৩০, কোমর ৩৪<br>• <b>XXL</b> — বুক ৪৬, লম্বা ৩১, কোমর ৩৬<br>মনে রাখবেন, এটা <b>পোশাকের মাপ</b>, শরীরের মাপ নয় — পোশাক শরীরের চেয়ে একটু ঢিলা থাকে। সন্দেহ হলে এক size বড় নিন। (Demo মাপ)`
      : `${row ? `<b>${sizeAsk[1]} measurements:</b> garment chest <b>${row[0]} inches</b>, length <b>${row[1]} inches</b>, pant waist ${row[2]} inches.<br>` : ""}Size chart (garment measurements):<br>• <b>S</b> — chest 38, length 27, waist 28<br>• <b>M</b> — chest 40, length 28, waist 30<br>• <b>L</b> — chest 42, length 29, waist 32<br>• <b>XL</b> — chest 44, length 30, waist 34<br>• <b>XXL</b> — chest 46, length 31, waist 36<br>These are <b>garment</b> measurements, not body measurements. (Demo measurements)`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);sizeGuide()">Size Guide →</button>`;
  }
  if (match.list.length === 1 && sizeAsk && /(আছে|পাওয়া|পাব|available|হবে|মিলবে|দরকার|চাই|লাগবে|\bget\b|\bhave\b)/.test(q)){
    const p = match.list[0], has = (p.sizes || []).includes(sizeAsk[1]);
    return (bn
      ? has ? `হ্যাঁ, <b>${esc(p.bn)}</b>-এর <b>${sizeAsk[1]}</b> size আছে (stock ${p.stock} পিস)। Size পাবেন: ${esc((p.sizes || []).join(", "))}। দাম ${money(p.price)}।`
            : `দুঃখিত, <b>${esc(p.bn)}</b>-এর ${sizeAsk[1]} size নেই। আছে: ${esc((p.sizes || []).join(", "))}।`
      : has ? `Yes, <b>${esc(p.en)}</b> is available in <b>${sizeAsk[1]}</b>.` : `Sorry, ${sizeAsk[1]} is not available for ${esc(p.en)}.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>`;
  }
  // শুধু size জিজ্ঞেস, কোন product বলা নেই ("XL আছে?")
  if (sizeAsk && match.list.length !== 1 && /(আছে|পাওয়া|পাব|available|হবে|মিলবে|দরকার|চাই|লাগবে|ache|\bget\b|\bhave\b)/.test(q)){
    let pool = S.products.filter(p => (p.sizes || []).includes(sizeAsk[1]) && p.stock > 0);
    if (catHit) pool = pool.filter(p => productInCat(p, catHit.id));
    if (pool.length){
      const list = [...pool].sort((a,b) => b.sold - a.sold).slice(0, 4);
      return (bn
        ? `হ্যাঁ, <b>${sizeAsk[1]}</b> size আছে — ${catHit ? esc(catHit.bn) + "-এর " : ""}মোট <b>${pool.length}টা পণ্যে</b> এই size পাবেন। জনপ্রিয় কয়েকটা:<br>`
        : `Yes, size <b>${sizeAsk[1]}</b> is available in <b>${pool.length} products</b>. Popular picks:<br>`)
        + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (stock ${p.stock} পিস) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
        + (bn ? "<br>কোন পণ্যটা চান বলুন, stock আর দাম নিশ্চিত করে দিচ্ছি।" : "<br>Tell me which product you want.");
    }
    return bn ? `দুঃখিত, ${sizeAsk[1]} size-এর কোনো পণ্য এখন stock-এ নেই। অন্য size দেখতে চাইলে বলুন।`
              : `Sorry, no product in size ${sizeAsk[1]} is in stock right now.`;
  }
  // প্যান্টের কোমর মাপ
  const waist = q.match(/কোমর\s*(\d{2})/);
  if (waist){
    const list = S.products.filter(p => (p.sizes || []).includes(waist[1]));
    if (list.length) return (bn ? `হ্যাঁ, কোমর ${waist[1]} size-এর প্যান্ট আছে:<br>` : `Yes, waist ${waist[1]} pants:<br>`)
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // শাড়ি কয় হাত
  if (/(কয় হাত|কত হাত|হাত কত)/.test(q)) return bn
    ? "আমাদের শাড়িগুলো <b>১২ হাত</b> লম্বা, বহর ৪৬ ইঞ্চি, blouse pieceসহ। প্রতিটা শাড়ির page-এ মাপ লেখা আছে।"
    : "Our sarees are <b>12 haat</b> long, 46-inch width, with blouse piece.";
  // রং উঠবে কিনা
  if (/রং উঠ|রঙ উঠ|colour fade|color fade|রং যাবে/.test(q)) return bn
    ? "ভালো মানের রং ব্যবহার করা হয়, তবু প্রথম ২–৩ বার আলাদা করে ঠান্ডা পানিতে হালকা detergent-এ ধোবেন, কড়া রোদে শুকাবেন না — তাহলে রং ঠিক থাকবে। রং ওঠার সমস্যা হলে ৭ দিনের মধ্যে জানাবেন, exchange করে দেব।"
    : "Wash separately in cold water for the first few washes; if colour fades, tell us within 7 days for exchange.";
  // ঢাকার বাইরে/ভিতরে delivery charge (Banglishসহ: "dhakar baire charge koto")
  if (/(ঢাকার বাইরে|বাইরে|outside)/.test(q) && /(charge|চার্জ|কত|খরচ|delivery|ডেলিভারি)/.test(q)) return bn
    ? `ঢাকার বাইরে delivery charge <b>${money(S.settings.deliveryOut)}</b>, সময় ২–৪ দিন। ২টা+ পণ্য একসঙ্গে নিলে delivery সম্পূর্ণ ফ্রি।`
    : `Outside Dhaka delivery is <b>${money(S.settings.deliveryOut)}</b>, 2–4 days. Free on 2+ items.`;
  if (/(ঢাকার ভিতরে|ঢাকায়|inside dhaka)/.test(q) && /(charge|চার্জ|খরচ)/.test(q)) return bn
    ? `ঢাকার ভিতরে delivery charge <b>${money(S.settings.deliveryIn)}</b>, সময় ১–২ দিন। ২টা+ পণ্যে delivery ফ্রি।`
    : `Inside Dhaka delivery is <b>${money(S.settings.deliveryIn)}</b>, 1–2 days. Free on 2+ items.`;
  if (/(\bcod\b|ক্যাশ অন)/.test(q) && /(extra|বাড়তি|charge|চার্জ|খরচ)/.test(q)) return bn
    ? `না, ক্যাশ অন ডেলিভারিতে বাড়তি কোনো charge নেই। শুধু পণ্যের দাম + delivery charge (ঢাকায় ${money(S.settings.deliveryIn)}, বাইরে ${money(S.settings.deliveryOut)}; ২টা+ পণ্যে delivery ফ্রি)।`
    : `No extra charge for Cash on Delivery — only product price + delivery (Dhaka ${money(S.settings.deliveryIn)}, outside ${money(S.settings.deliveryOut)}; free on 2+ items).`;
  // বিয়ের নির্দিষ্ট পণ্য (বোনের বিয়ের মেরুন ব্রাইডাল শাড়ি)
  if (/বিয়ে|বিয়ের|wedding/.test(q) && match.list.length === 1){
    const p = match.list[0];
    return (bn ? `বিয়ের জন্য এইটা খুব মানাবে: <b>${esc(p.bn)}</b> — দাম <b>${money(p.price)}</b>${p.old ? ` (আগের দাম ${money(p.old)})` : ""}, stock ${p.stock} পিস। রং: ${esc(p.colors.join(", "))}।`
               : `For the wedding: <b>${esc(p.en)}</b> — <b>${money(p.price)}</b>.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")} →</button>
         <button class="mini-btn tap44" onclick="toggleChat(false);orderNow(${p.id})">${t("orderNow")}</button>`;
  }
  // বিয়ের পোশাক (বউ = স্ত্রী, বিয়ে নয় — "বউয়ের জন্য শাড়ি সাজেশন" স্ত্রীর সাজেশনেই যাবে;
  // বিয়ের কথা স্পষ্ট থাকলেই ব্রাইডাল, যেমন "বউয়ের বিয়ের শাড়ি" / "কনের শাড়ি")
  if (/বিয়ে|বিয়ের|wedding|কনের|কনে সাজ|বউ সাজ/.test(q)){
    const list = S.products.filter(p => productInCat(p, "bridal") || productInCat(p, "saree"))
      .sort((a,b) => b.sold - a.sold).slice(0, 3);
    return (bn ? "বিয়ের জন্য আমাদের ব্রাইডাল আর শাড়ির collection আছে। জনপ্রিয় কয়েকটা:<br>"
               : "For weddings we have bridal and saree collections. Popular picks:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('bridal')">${bn ? "সব ব্রাইডাল দেখুন" : "See all bridal"} →</button>`;
  }
  // সাজেশন / সবচেয়ে বেশি বিক্রি
  if (/সাজেস্ট|সাজেশন|recommend|suggestion|suggest|কোনটা ভালো|কোনটা নেব|বেশি বিক্রি|best ?seller|জনপ্রিয় পণ্য/.test(q)
      || /(উপহার|gift).*(ভালো|সাজেস্ট|কী নেব|কি নেব|কী দেব|কি দেব|কী কিনব|কি কিনব)/.test(q)
      || /(ভালো হবে|কী নেব|কি নেব).*(উপহার|gift)/.test(q)
      || /জন্য (কী|কি) (নেব|কিনব|দেব|নেওয়া)/.test(q)
      // suggest শব্দ ছাড়া ঈদ/উপহারের বাক্য: "apur jonno eid e ki neya jay",
      // "wife ke eid e ki dibo", "স্ত্রীকে ঈদে কী দেব"
      || /(ঈদ|eid|উপহার|gift)/.test(q) && /(কী|কি)\s*(নেওয়া|নেব|দেব|কিনব|দেওয়া)/.test(q)
      || /(স্ত্রী|বউ|আপু|বোন|মায়ের|মাকে|আম্মু|ভাই|বাবা|আব্বু|স্বামী)/.test(q)
        && /(কী|কি)\s*(নেওয়া|নেব|দেব|কিনব|দেওয়া)/.test(q)){
    // কার জন্য বলা হয়েছে তা ধরা: বোন/মা/স্ত্রী/আপু = মেয়েদের, ভাই/বাবা = ছেলেদের
    const gender = /(মেয়ে|মহিলা|women|ladies|বোন|মায়ের|মা-র|মাকে|আম্মু|স্ত্রী|বউ|আপু|খালা|ফুপি|নানী|দাদী|শাশুড়ি|কন্যা)/.test(q) ? "women"
      : /(ছেলে|পুরুষ|men|ভাই|বাবা|আব্বু|স্বামী|চাচা|মামা|দাদা|নানা)/.test(q) ? "men" : null;
    let pool = gender ? S.products.filter(p => p.gender === gender) : S.products;
    if (catHit) pool = pool.filter(p => productInCat(p, catHit.id));
    // বিয়ের কথা না থাকলে স্ত্রী/মায়ের সাধারণ সাজেশনে ব্রাইডাল পোশাক নয়
    if (!catHit && /(স্ত্রী|বউ|মায়ের|আম্মু|দাদী|নানী)/.test(q) && !/বিয়ে|wedding|ব্রাইডাল|bridal/.test(q))
      pool = pool.filter(p => !productInCat(p, "bridal"));
    if (!pool.length) pool = catHit ? S.products.filter(p => productInCat(p, catHit.id)) : S.products;
    const list = [...pool].sort((a,b) => b.sold - a.sold).slice(0, 3);
    const whoSug19 = /(স্ত্রী|বউ)/.test(q) ? "স্ত্রীর জন্য" : /(মায়ের|আম্মু)/.test(q) ? "মায়ের জন্য"
      : gender === "women" ? "মেয়েদের জন্য" : gender === "men" ? "ছেলেদের জন্য" : "আমাদের";
    return (bn ? `${catHit ? esc(catHit.bn) + "-এর মধ্যে " : ""}${whoSug19} সবচেয়ে জনপ্রিয় ৩টা পণ্য সাজেস্ট করছি:<br>`
               : "Here are our 3 most popular picks:<br>")
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>কার জন্য আর বাজেট কত বললে আরো ঠিকমতো সাজেস্ট করতে পারব।" : "<br>Tell me who it is for and your budget for a better pick.");
  }
  if (/আপনারা কে|তোমরা কে|who are you|দোকানের নাম|shop.*name/.test(q)) return bn
    ? "আমরা <b>Nejjo Fashion</b> — মহিলা ও পুরুষদের পোশাকের online দোকান। শাড়ি, থ্রি পিস, পাঞ্জাবি, গেঞ্জি, হুডিসহ সব ধরনের পোশাক সারা দেশে ক্যাশ অন ডেলিভারিতে পাঠাই।"
    : "We are <b>Nejjo Fashion</b>, an online clothing shop for women and men, delivering nationwide with Cash on Delivery.";
  // Stock শেষ হলে জানানো (back-in-stock notify)
  if (/(stock|স্টক).*(শেষ|নেই|ফুরিয়ে)|শেষ হলে.*জানাবেন|জানাবেন.*শেষ/.test(q)) return bn
    ? "হ্যাঁ, জানিয়ে দেব। যে পণ্যটা চান তার page-এ \"Stock এলে জানান\" ঘরে মোবাইল নম্বর দিলেই stock এলে message পাবেন।"
    : "Yes — on the product page, leave your mobile number in the back-in-stock box and we will message you when it returns.";
  // সবচেয়ে কম দামি পণ্য (দামি handler-এর আগে — "কম দামি" যেন দামি তালিকায় না যায়)
  if (/(সবচেয়ে কম|সবচেয়ে কম|কম দামি|কম দামের|সর্বনিম্ন দাম|সস্তা|cheapest|least expensive|lowest price|minimum price)/.test(q)
      && !/(ছাড়|discount|কুপন|coupon)/.test(q)){
    const pool = catHit ? S.products.filter(p => productInCat(p, catHit.id)) : S.products;
    const list = [...pool].sort((a,b)=>a.price-b.price).slice(0,3);
    return (bn ? `সবচেয়ে কম দামি${catHit ? " " + esc(catHit.bn) : " পণ্য"} হলো <b>${esc(list[0].bn)}</b> — <b>${money(list[0].price)}</b>। কম দামের আরো কয়েকটা:<br>`
               : `The cheapest${catHit ? " " + esc(catHit.en) : " product"} is <b>${esc(list[0].en)}</b> — <b>${money(list[0].price)}</b>. More low-price picks:<br>`)
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
      + (bn ? "<br>২টা+ পণ্যে delivery ফ্রি, WELCOME10 coupon-এ আরো ১০% ছাড়।" : "<br>Free delivery on 2+ items, plus 10% off with WELCOME10.");
  }
  // সবচেয়ে দামি পণ্যের নাম
  if (/সবচেয়ে দামি|সবচেয়ে দামি|দামি পণ্য|most expensive|highest price|premium.*সেরা/.test(q)
      && !/(কম|সস্তা|cheap|lowest|least)/.test(q)){
    const list = [...(catHit ? S.products.filter(p => productInCat(p, catHit.id)) : S.products)].sort((a,b)=>b.price-a.price).slice(0,3);
    return (bn ? "সবচেয়ে দামি পণ্যগুলো:<br>" : "Our most premium items:<br>") + list.map(p =>
      `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  // মেয়েদের শীতের পোশাক — সৎ উত্তর (শীতের collection-এ এখন ছেলেদের)
  if (/(মেয়ে|মহিলা|women|ladies)/.test(q) && /(শীত|winter|হুডি|সোয়েটার|জ্যাকেট)/.test(q)){
    const warm = S.products.filter(p => p.gender === "women" && productInCat(p, "winter"));
    if (!warm.length) return (bn
      ? "সত্যি বলতে, মেয়েদের আলাদা শীতের পোশাক (হুডি/সোয়েটার) এখন আমাদের সংগ্রহে নেই — শীতের collection-এর হুডি, সোয়েটার ও জ্যাকেট ছেলেদের। মেয়েদের জন্য শাড়ি, থ্রি পিস, কুর্তি ও গাউন আছে; হালকা শীতে কুর্তির উপর শাল/কার্ডিগান মানাবে।"
      : "Honestly, we do not have women's winter wear (hoodie/sweater) yet — the winter collection is for men. For women we have saree, three piece, kurti and gown.")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openCollection('women')">${bn ? "মেয়েদের পোশাক দেখুন" : "See women's collection"} →</button>`;
  }
  if (/(ছেলে|পুরুষ|men)/.test(q) && /(শীত|winter)/.test(q)){
    const list = S.products.filter(p => p.gender === "men" && productInCat(p, "winter"));
    return (bn ? `হ্যাঁ, ছেলেদের শীতের পোশাক আছে — ${list.length}টা:<br>` : `Yes, men's winter wear — ${list.length} items:<br>`)
      + list.map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)}`).join("<br>")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openCollection('winter')">${t("shop")} →</button>`;
  }

  if (/পাইকারি|wholesale/.test(q)) return bn
    ? "পাইকারি দামের জন্য দোকানের টিমের সঙ্গে কথা বলুন: 01XXX-XXXXXX (Demo)। কত পিস নেবেন বললে দাম জানানো হবে।"
    : "For wholesale pricing, contact the shop team: 01XXX-XXXXXX (Demo).";
  if (/সবচেয়ে কম|কম দাম|সস্তা|cheap|lowest|budget|বাজেট/.test(q)){
    const list = [...(catHit ? S.products.filter(p => productInCat(p, catHit.id)) : S.products)].sort((a,b)=>a.price-b.price).slice(0,3);
    return (bn ? "কম দামের মধ্যে সেরা ৩টা:<br>" : "Best 3 at low price:<br>") + list.map(p =>
      `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
  }
  if (/ঠিকানা.*(বদল|ভুল|পরিবর্তন)|(বদল|ভুল).*ঠিকানা|address.*change/.test(q)) return bn
    ? "ঠিকানা বদলাতে order নম্বরসহ কল/message করুন: 01XXX-XXXXXX (Demo)। পণ্য পাঠানোর আগেই জানালে নতুন ঠিকানায় পাঠানো হবে।"
    : "To change the address, call/message with your order ID: 01XXX-XXXXXX (Demo).";
  if (/(size|সাইজ|মাপ).*(বদল|exchange|change)|বদল.*(size|সাইজ)/.test(q)) return bn
    ? "Size না মিললে অব্যবহৃত পণ্য ৭ দিনের মধ্যে exchange করা যাবে (প্যাকেটসহ)। কল করুন: 01XXX-XXXXXX (Demo), অথবা delivery-র সামনে দেখে নিন।"
    : "If the size does not fit, exchange within 7 days (unused, with packaging). Call 01XXX-XXXXXX (Demo).";
  if (/(দোকানে এসে|দোকানে গিয়ে|শোরুম|showroom|সরাসরি (এসে |গিয়ে )?(কিন|কেনা|কেনাকাটা)|এসে কেনা|এসে কিনতে|নিজে এসে|দোকান থেকে (কিন|কেনা|নেওয়া|নিতে)|outlet|pickup|pick up|পিকআপ)/.test(q)) return bn
    ? "হ্যাঁ, <b>সরাসরি দোকানে এসে দেখে কেনা যাবে</b> — আমাদের দোকান ঢাকায় (Demo ঠিকানা, আসল ঠিকানা দোকান চালু হলে এখানে বসবে), সকাল ৯টা – রাত ১০টা খোলা। দোকান থেকে কিনলে সঙ্গে সঙ্গে ছাপানো রসিদও পাবেন। আসতে না চাইলে online order-এ সারা দেশে home delivery হয়, ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দেবেন।"
    : "Yes, <b>you can come to the shop and buy directly</b> — our shop is in Dhaka (Demo address), open 9 AM – 10 PM, with a printed receipt for in-store purchases. Home delivery nationwide with Cash on Delivery is also available.";
  if (/ঈদ/.test(q) && /পাব|আগে|delivery|পৌঁছ/.test(q)) return bn
    ? "ঈদের আগে পেতে হলে যত তাড়াতাড়ি সম্ভব order করুন — ঢাকায় ১–২ দিন, ঢাকার বাইরে ২–৪ দিন লাগে। ঈদের ঠিক আগের দিনগুলোতে ভিড় বাড়ে, তাই আগেভাগে order করাই নিরাপদ।"
    : "Order as early as possible before Eid — Dhaka 1–2 days, outside 2–4 days.";
  if (/কালকে|কাল পাব|আজকে.*পাব|tomorrow/.test(q)) return bn
    ? "আজ order confirm হলে ঢাকায় সাধারণত ১–২ দিনে পাবেন, তাই কালকেই পাওয়া সম্ভব হলেও নিশ্চিত বলা যায় না। ঢাকার বাইরে ২–৪ দিন লাগে।"
    : "If confirmed today, Dhaka usually takes 1–2 days, so tomorrow is possible but not guaranteed.";
  // বুকের মাপে size (বাংলা সংখ্যাও চলবে)
  const chest = q.match(/(?:বুকের মাপ|বুক|chest|মাপ)\s*([3-5]\d)/) || q.match(/([3-5]\d)\s*(?:ইঞ্চি|inch)/);
  if (chest){ const n = Number(chest[1]);
    const size = n <= 36 ? "S" : n <= 38 ? "M" : n <= 40 ? "L" : n <= 42 ? "XL" : "XXL";
    return bn ? `শরীরের বুক ${n} ইঞ্চি হলে সাধারণত <b>${size}</b> size মানাবে। মনে রাখবেন, Size Guide-এর table-এ পোশাকের মাপ লেখা থাকে (পোশাক শরীরের চেয়ে একটু ঢিলা), তাই শরীরের মাপ আর table-এর মাপ এক নয়। ঢিলা পছন্দ হলে এক size বড় নিন।`
              : `For a ${n}-inch body chest, <b>${size}</b> usually fits. Note the Size Guide table shows garment measurements (a garment sits looser than the body), so body and table numbers differ. Go one size up for a loose fit.`; }
  // কাপড় (norm-এ "কাপড়" → "কাপর") / GSM — সরাসরি উত্তর
  if (/কাপর|কাপড়|সুতি|কটন|fabric|cotton|material|gsm/.test(q) && !/দাম কত|price|কত টাকা|cost/.test(q)
      && !(/how much/.test(q) && !/gsm/.test(q))){
    const list = match.list.length ? match.list.slice(0,3)
      : catHit ? S.products.filter(p => productInCat(p, catHit.id)).slice(0,3) : S.products.slice(0,3);
    return (bn ? "কাপড়ের তথ্য:<br>" : "Fabric info:<br>") + list.map(p => {
      const fab = bn ? productSpec(p).fabric : productSpec(p).fabricEn;
      const gsmNote = /gsm/.test(q) && !/GSM/i.test(fab)
        ? (bn ? " (এই পণ্যের GSM Demo data-তে লেখা নেই)" : " (GSM not listed in demo data)") : "";
      return `• <b>${esc(pName(p))}</b> — ${esc(fab)}${gsmNote}`;
    }).join("<br>"); }
  // Order tracking
  if (idMatch || phoneMatch || /track|ট্র্যাক|অর্ডার.*কোথায়|order.*(where|কোথায়)|আমার (অর্ডার|order)|অর্ডারের অবস্থা/.test(q)){
    const key = idMatch ? idMatch : phoneMatch ? phoneMatch[0] : "";
    const o = key && S.orders.find(o => o.id === key || o.phone === key);
    if (o) return (bn ? `আপনার order <b>${o.id}</b> এখন: <b>${STATUS[o.status].bn}</b>। মোট ${money(o.total)}।`
                       : `Your order <b>${o.id}</b> is now: <b>${STATUS[o.status].en}</b>. Total ${money(o.total)}.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);goTrack('${o.id}')">${t("track")} →</button>`;
    if (key) return bn ? "এই নম্বরে কোনো order পাইনি। নম্বরটা আবার দেখে পাঠান, অথবা Track page-এ খুঁজুন।"
                        : "No order found with that number. Please check and resend.";
    return bn ? "আপনার order নম্বর বা মোবাইল নম্বরটা পাঠান, এখনই অবস্থা জানিয়ে দিচ্ছি।"
              : "Send your order ID or mobile number and I will check.";
  }
  if (/delivery|ডেলিভারি/.test(q) && /charge|চার্জ|কত|খরচ/.test(q) && !/কত দিন|সময়|কবে|কখন/.test(q) && !match.list.length) return bn
    ? `Delivery charge: ঢাকার ভিতরে ${money(S.settings.deliveryIn)}, ঢাকার বাইরে ${money(S.settings.deliveryOut)}। ২টা+ পণ্যে delivery সম্পূর্ণ ফ্রি।`
    : `Delivery charge: Dhaka ${money(S.settings.deliveryIn)}, outside ${money(S.settings.deliveryOut)}. Free on 2+ items.`;
  // Stock প্রশ্নে stock-ই বলা হবে (দামের handler-এর আগে)
  if (/stock|স্টক|কয়টা আছে|কতটা আছে|কয় পিস|কত পিস|আছে কিনা|available|পাওয়া যাবে|মোট কয়টা|কতগুলো আছে|কয় ধরন/.test(q)){
    // শুধু category নামে কয়টা আছে (থ্রি পিস কয়টা আছে) — category-র হিসাব, নির্দিষ্ট পণ্য নয়
    const stockCatWords = new Set([...(AI_CAT_WORDS[catHit ? catHit.id : ""] || []).map(w => aiNorm(w)),
      ...aiNorm(catHit ? catHit.bn + " " + catHit.en : "").split(" "),
      "কয়টা","কয়","কতগুলো","কতটা","কত","আছে","ধরন","ধরনের","stock","স্টক","পিস","মোট","কি","কী"]);
    const stockCatOnly = !!catHit && aiTokens(q).every(w => stockCatWords.has(w));
    if (match.list.length && !stockCatOnly){
      return match.list.slice(0,3).map(p => bn
        ? `<b>${esc(p.bn)}</b> — এখন <b>${p.stock} পিস</b> stock-এ আছে, দাম ${money(p.price)}।`
        : `<b>${esc(p.en)}</b> — <b>${p.stock} pcs</b> in stock, ${money(p.price)}.`).join("<br>")
        + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${match.list[0].id})">${t("details")} →</button>`;
    }
    const list = (catHit ? S.products.filter(p => productInCat(p, catHit.id)) : S.products).filter(p => p.stock > 0);
    const pcs = list.reduce((a,p)=>a+p.stock,0);
    return (bn ? `হ্যাঁ, ${catHit ? esc(catHit.bn) : "পণ্য"}-এর <b>${list.length} ধরনের</b> পণ্য stock-এ আছে, মোট <b>${pcs} পিস</b>। কোনটা চান বলুন, stock আর দাম দুটোই বলে দিচ্ছি।`
               : `Yes, <b>${list.length} designs</b> in stock, <b>${pcs} pcs</b> total.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('${catHit ? catHit.id : "all"}')">${t("shop")} →</button>`;
  }
  // দাম: নির্দিষ্ট product মিললে তার দাম, একাধিক কাছাকাছি হলে তালিকা, category হলে range
  if (/দাম|price|কত টাকা|কত$|কত থেকে|কততে শুরু|cost|rate|how much/.test(q) && !/delivery|ডেলিভারি|কতদিন|কত দিন/.test(q)){
    if (/কত থেকে|থেকে কত|range|সর্বনিম্ন.*সর্বোচ্চ|কত টাকার মধ্যে|টাকার মধ্যে|দাম কেমন/.test(q) && catHit && match.list.length !== 1){
      let list = S.products.filter(p => productInCat(p, catHit.id));
      const sub = /জামদানি/.test(q) ? "জামদানি" : /কাতান/.test(q) ? "কাতান" : "";
      if (sub){ const f = list.filter(p => aiNorm(p.bn + " " + p.kw).includes(sub)); if (f.length) list = f; }
      const prices = list.map(p => p.price);
      return (bn ? `${sub || esc(catHit.bn)}-এর দাম <b>${money(Math.min(...prices))} থেকে ${money(Math.max(...prices))}</b> পর্যন্ত (${list.length}টা পণ্য)।`
                 : `${esc(catHit.en)} prices range <b>${money(Math.min(...prices))} – ${money(Math.max(...prices))}</b>.`)
        + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('${catHit.id}')">${t("shop")} →</button>`;
    }
    if (match.list.length === 1){
      const hit = match.list[0];
      return (bn
        ? `<b>${esc(hit.bn)}</b>-এর দাম এখন <b>${money(hit.price)}</b>${hit.old ? ` (আগের দাম ${money(hit.old)})` : ""}। Delivery: ঢাকায় ${money(S.settings.deliveryIn)}, বাইরে ${money(S.settings.deliveryOut)} (২টা+ পণ্যে ফ্রি)।`
        : `<b>${esc(hit.en)}</b> is <b>${money(hit.price)}</b>${hit.old ? ` (was ${money(hit.old)})` : ""}. Delivery: Dhaka ${money(S.settings.deliveryIn)}, outside ${money(S.settings.deliveryOut)} (free on 2+).`)
        + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${hit.id})">${t("details")} →</button>
           <button class="mini-btn tap44" onclick="toggleChat(false);orderNow(${hit.id})">${t("orderNow")}</button>`;
    }
    // শুধু category নামে দাম জিজ্ঞেস (থ্রি পিসের দাম কত) — তালিকা নয়, range
    // (থ্রি পিসের একটা পণ্য silk category-তে থাকলেও শুধু category নাম হলে range)
    const catOnlyWords = new Set([...(AI_CAT_WORDS[catHit ? catHit.id : ""] || []).map(w => aiNorm(w)),
      ...aiNorm(catHit ? catHit.bn + " " + catHit.en : "").split(" "),
      "দাম","কত","price","টাকা","এর","পোশাক","কালেকশন","collection","গুলো","গুলা"]);
    const catOnly = !!catHit && aiTokens(q).every(w => catOnlyWords.has(w));
    if (match.list.length > 1 && catHit && (match.list.every(p => productInCat(p, catHit.id)) || catOnly)
        && !/(লাল|কালো|সাদা|সবুজ|নীল|মেরুন|গোলাপি|হলুদ|ক্রিম|নেভি|ধূসর|চারকোল|বেইজ|টিল|সোনালি|বেগুনি|আইভরি|সেজ|কমলা|খয়েরি|ফিরোজা|রুপালি|ম্যাজেন্টা)/.test(q)){
      const list = S.products.filter(p => productInCat(p, catHit.id));
      const prices = list.map(p => p.price);
      return (bn ? `${esc(catHit.bn)}-এর দাম <b>${money(Math.min(...prices))} থেকে ${money(Math.max(...prices))}</b> পর্যন্ত (${list.length}টা পণ্য)। নির্দিষ্ট কোনোটার নাম/রং বললে তার দাম বলে দিচ্ছি।`
                 : `${esc(catHit.en)} prices range <b>${money(Math.min(...prices))} – ${money(Math.max(...prices))}</b>.`)
        + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('${catHit.id}')">${t("shop")} →</button>`;
    }
    if (match.list.length > 1){
      const list = match.list.slice(0, 4);
      return (bn ? "আপনার বলা পণ্যের কাছাকাছি এগুলো আছে:<br>" : "Closest matches:<br>") + list.map(p =>
        `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>")
        + (bn ? "<br>কোনটা চান বলুন।" : "<br>Tell me which one you want.");
    }
    const list = catHit ? S.products.filter(p => productInCat(p, catHit.id)) : S.products;
    const prices = list.map(p => p.price);
    return (bn
      ? `${catHit ? esc(catHit.bn) : "আমাদের পণ্য"} এখন ${list.length}টা আছে, দাম <b>${money(Math.min(...prices))} – ${money(Math.max(...prices))}</b>। কোনটা দেখতে চান? নাম বা রং বলুন।`
      : `We have ${list.length} ${catHit ? esc(catHit.en) : "products"}, priced <b>${money(Math.min(...prices))} – ${money(Math.max(...prices))}</b>.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('${catHit ? catHit.id : "all"}')">${t("shop")} →</button>`;
  }
  if (/বিকাশ.*নম্বর|bkash.*number|নগদ.*নম্বর/.test(q)) return bn
    ? "বিকাশ/নগদ নম্বর Demo-তে দেওয়া নেই — আসল নম্বর দোকান থেকে order confirm-এর সময় জানানো হবে। ভুল নম্বরে টাকা পাঠাবেন না।"
    : "The bKash/Nagad number is not in this demo; the shop will share it at confirmation.";
  if (/cash on delivery|\bcod\b|ক্যাশ অন/.test(q)) return bn
    ? "হ্যাঁ, ক্যাশ অন ডেলিভারি আছে — পণ্য হাতে পেয়ে দেখে তারপর টাকা দেবেন।"
    : "Yes, Cash on Delivery is available — pay after checking the product.";
  if (/gift|গিফট|উপহার/.test(q)) return bn
    ? "হ্যাঁ, checkout-এ gift wrap বেছে নেওয়া যায়। চাইলে শুভেচ্ছা বার্তা note-এ লিখে দিন।"
    : "Yes, gift wrap can be selected at checkout; add your message in the note.";
  if (/loyalty|point|পয়েন্ট/.test(q)) return bn
    ? `Loyalty point: order-এ point জমে, checkout-এ ছাড়ে ব্যবহার করা যায়। আপনার এখন <b>${S.points} point</b> আছে (Demo)।`
    : `Loyalty points can be used for checkout discount. You have <b>${S.points} points</b> (Demo).`;
  if (/বাচ্চা|শিশু|kids|baby/.test(q)) return bn
    ? "দুঃখিত, বাচ্চাদের পোশাক এখন আমাদের সংগ্রহে নেই। মহিলা ও পুরুষদের পোশাক আছে।"
    : "Sorry, kids' clothing is not in our collection yet.";
  if (/cancel|বাতিল/.test(q)) return bn
    ? "Order পাঠানোর আগে বাতিল করতে কল/message করুন: 01XXX-XXXXXX (Demo)। পাঠানো হয়ে গেলে delivery-র সময় জানাবেন।"
    : "To cancel before dispatch, call/message 01XXX-XXXXXX (Demo).";
  if (/size|সাইজ|মাপ|fit|ফিট/.test(q)){
    const list = match.list.length ? match.list : catHit ? S.products.filter(p => productInCat(p, catHit.id)) : S.products;
    const sizes = [...new Set(list.flatMap(p => p.sizes || []))];
    return bn ? `${catHit ? esc(catHit.bn) : "পোশাক"}-এর size আছে: <b>${sizes.join(", ")}</b>। বুকের মাপ জানালে কোন size মানাবে বলে দিতে পারি। Product page-এ Size Guide-ও আছে।`
              : `Available sizes: <b>${sizes.join(", ")}</b>. Share your chest measurement and I can suggest a size.`;
  }
  if (/stock|স্টক|আছে কিনা|available|পাওয়া যাবে|কয়টা বাকি|কতটা বাকি|কয় পিস/.test(q)){
    if (match.list.length){
      return match.list.slice(0,3).map(p => bn
        ? `<b>${esc(p.bn)}</b> — এখন <b>${p.stock} পিস</b> stock-এ আছে, দাম ${money(p.price)}।`
        : `<b>${esc(p.en)}</b> — <b>${p.stock} pcs</b> in stock, ${money(p.price)}.`).join("<br>")
        + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${match.list[0].id})">${t("details")} →</button>`;
    }
    const list = (catHit ? S.products.filter(p => productInCat(p, catHit.id)) : S.products).filter(p => p.stock > 0);
    const pcs = list.reduce((a,p)=>a+p.stock,0);
    return (bn ? `হ্যাঁ, ${catHit ? esc(catHit.bn) : "পণ্য"}-এর <b>${list.length} ধরনের</b> পণ্য stock-এ আছে, মোট <b>${pcs} পিস</b>। কোনটা চান বলুন, দামসহ দেখিয়ে দিচ্ছি।`
               : `Yes, <b>${list.length} designs</b> in stock, <b>${pcs} pcs</b> total.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('${catHit ? catHit.id : "all"}')">${t("shop")} →</button>`;
  }
  if (/(সকালে|বিকালে|বিকেলে|রাতে)/.test(q) && /(delivery|ডেলিভারি|পাব|দেওয়া|পৌঁছ)/.test(q)) return bn
    ? "হ্যাঁ, checkout-এ delivery-র সময় বেছে নেওয়া যায় — সকাল, বিকাল বা যেকোনো সময়। Order confirm-এর ফোনেও সময়টা বলে দিলে সেই অনুযায়ী পাঠানো হবে। ঢাকায় ১–২ দিন, বাইরে ২–৪ দিন লাগে।"
    : "Yes, choose a delivery slot (morning/evening/any time) at checkout.";
  if (/কখন পাব|কবে পাব|delivery.*সময়|সময়.*delivery|slot|স্লট/.test(q)) return bn
    ? `Order confirm হওয়ার পর ঢাকায় <b>১–২ দিন</b>, ঢাকার বাইরে <b>২–৪ দিন</b> লাগে। Checkout-এ delivery-র সময় বেছে নেওয়া যায় (সকাল/বিকাল/যেকোনো সময়)।`
    : `After confirmation: Dhaka <b>1–2 days</b>, outside <b>2–4 days</b>. You can pick a delivery slot at checkout.`;
  if (/অফার|offer|ছাড়(?!া)|coupon|কুপন|discount/.test(q)) return (bn
    ? "এখনকার অফার: WELCOME10 coupon-এ ১০% ছাড়, EID15-এ ১৫% ছাড়, আর ২টা+ পণ্য কিনলে delivery সম্পূর্ণ ফ্রি!"
    : "Offers: WELCOME10 for 10% off, EID15 for 15% off, free delivery on 2+ items!")
    + `<br><button class="mini-btn tap44" onclick="toggleChat(false);applyOfferCoupon()">${bn ? "অফার নিন" : "Claim offer"} →</button>`;
  if (/ঠিকানা|address|দোকান কোথায়|shop.*where/.test(q)) return bn
    ? "আমাদের দোকান ঢাকায় (Demo ঠিকানা)। সারা দেশে home delivery হয়, তাই যেকোনো জেলা থেকে order করতে পারবেন।"
    : "Our shop is in Dhaka (Demo address). We deliver nationwide.";
  // শীতের পোশাক কী কী (হুডিসহ সব winter season)
  if (/(শীতের পোশাক|শীতের জামা|winter collection|winter wear)/.test(q) && /(কী|কি|আছে|দেখান|তালিকা)/.test(q)){
    const list = S.products.filter(p => productInCat(p, "winter"));
    const menW = list.filter(p => p.gender === "men");
    const womenW = list.filter(p => p.gender === "women");
    const rowW = p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`;
    return (bn ? `শীতের পোশাক আছে মোট <b>${list.length}টা</b> — ছেলেদের ${menW.length}টা (হুডি, সোয়েটার, জ্যাকেট) আর মেয়েদের ${womenW.length}টা (ভেলভেট থ্রি পিস, গাউন, ব্রাইডাল গাউন):<br><b>ছেলেদের:</b><br>`
               : `Winter wear — <b>${list.length} items</b>: ${menW.length} for men (hoodies, sweater, jacket) and ${womenW.length} for women (velvet three piece, gown, bridal gown):<br><b>Men:</b><br>`)
      + menW.map(rowW).join("<br>")
      + (bn ? "<br><b>মেয়েদের:</b><br>" : "<br><b>Women:</b><br>")
      + womenW.map(rowW).join("<br>")
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openCollection('winter')">${t("shop")} →</button>`;
  }
  // রঙের প্রশ্নে নির্দিষ্ট পণ্য (লাল শাড়ি আছে / কালো গেঞ্জি চাই)
  const AI_COLORS = ["লাল","কালো","সাদা","সবুজ","নীল","মেরুন","গোলাপি","হলুদ","ক্রিম","নেভি","ধূসর","চারকোল","বেইজ","টিল","সোনালি","বেগুনি","আইভরি","সেজ","আকাশি","শ্যাম্পেন","অলিভ","কমলা","খয়েরি","ফিরোজা","রুপালি","ম্যাজেন্টা"];
  const colorHit = AI_COLORS.find(c => q.includes(c));
  if (colorHit && catHit && /(আছে|চাই|দেখান|দেখাও|পাব|নেব|কিনব|কোনটা|কোন|কী|কি|show|see|want|list|available|have)/.test(q) && !/দাম|price/.test(q)){
    const list = S.products.filter(p => productInCat(p, catHit.id)
      && (aiNorm(p.bn).includes(colorHit) || (p.colors || []).some(c => aiNorm(c).includes(colorHit))));
    if (list.length) return (bn ? `হ্যাঁ, ${colorHit} রঙের ${esc(catHit.bn)} আছে:<br>` : `Yes, ${esc(catHit.en)} in that colour:<br>`)
      + list.slice(0,4).map(p => `• <b>${esc(pName(p))}</b> — ${money(p.price)} (রং: ${esc(p.colors.join(", "))}) <button class="mini-btn tap44" onclick="toggleChat(false);openProduct(${p.id})">${t("details")}</button>`).join("<br>");
    return bn ? `দুঃখিত, ${colorHit} রঙের ${esc(catHit.bn)} এখন নেই। অন্য রং দেখতে চাইলে বলুন।`
              : `Sorry, that colour is not available in ${esc(catHit.en)} right now.`;
  }
  if (catHit && !/রং|color|colour/.test(q)){
    let list = S.products.filter(p => productInCat(p, catHit.id));
    const sub = /জামদানি/.test(q) ? "জামদানি" : /কাতান/.test(q) ? "কাতান" : "";
    if (sub){ const f = list.filter(p => aiNorm(p.bn + " " + p.kw).includes(sub)); if (f.length) list = f; }
    const prices = list.map(p => p.price);
    return (bn ? `হ্যাঁ, ${sub || esc(catHit.bn)} আছে — ${list.length}টা, দাম ${money(Math.min(...prices))} – ${money(Math.max(...prices))}।`
               : `Yes, we have ${esc(catHit.en)} — ${list.length} items, ${money(Math.min(...prices))} – ${money(Math.max(...prices))}.`)
      + `<br><button class="mini-btn tap44" onclick="toggleChat(false);openShop('${catHit.id}')">${t("shop")} →</button>`; }
  if (/delivery|ডেলিভারি|পৌঁছ|কত দিন|kotodin|koto din|charge|চার্জ/.test(q)) return bn
    ? `Delivery: ঢাকার ভিতরে ১–২ দিন, চার্জ ${money(S.settings.deliveryIn)}। ঢাকার বাইরে ২–৪ দিন, চার্জ ${money(S.settings.deliveryOut)}। ২টা বা তার বেশি পণ্য একসঙ্গে নিলে delivery সম্পূর্ণ ফ্রি! অর্ডারের পর ফোনে confirm করে পাঠানো হয়।`
    : `Delivery: Dhaka 1–2 days (${money(S.settings.deliveryIn)}), outside 2–4 days (${money(S.settings.deliveryOut)}). Free on 2+ items!`;
  if (/payment|বিকাশ|নগদ|bkash|nagad|card|কার্ড|টাকা দেব|পেমেন্ট|\bpay\b/.test(q)) return bn
    ? "তিনভাবে payment করতে পারবেন:\n১) ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে টাকা\n২) বিকাশ / নগদে অগ্রিম\n৩) কার্ডে online payment\nআর WELCOME10 coupon ব্যবহারে ১০% ছাড়!"
    : "Pay by: 1) Cash on Delivery 2) bKash/Nagad advance 3) Card online. Use WELCOME10 for 10% off!";
  if (/return|ফেরত|exchange|বদল|পছন্দ না/.test(q)) return bn
    ? "Delivery-র সামনে পণ্য দেখে নিতে পারবেন। ছেঁড়া/ত্রুটি বা ভুল পণ্য গেলে ৭ দিনের মধ্যে exchange করে দেব। ব্যবহার করা বা ধোয়া পণ্য ফেরত নেওয়া হয় না।"
    : "Check at delivery. Defective/wrong items exchanged within 7 days. Used items cannot be returned.";
  if (/অর্ডার|order|কিনব|কিনতে/.test(q)) return bn
    ? "অর্ডার খুব সহজ: পছন্দের পণ্যে \"অর্ডার করুন\" চাপুন → নাম, মোবাইল, ঠিকানা দিন → ব্যস! Account লাগবে না। চাইলে এখানেও তথ্য পাঠাতে পারেন।"
    : "Ordering is easy: tap Order Now → name, mobile, address. No account needed.";
  if (/রং|color|colour|অন্য/.test(q)){
    if (match.list.length) return (bn ? "রং পাবেন:<br>" : "Colours:<br>") + match.list.slice(0,3).map(p =>
      `• <b>${esc(pName(p))}</b> — ${esc(p.colors.map(colorName).join(", "))}`).join("<br>");
    if (catHit){ const list = S.products.filter(p => productInCat(p, catHit.id));
      return (bn ? `${esc(catHit.bn)}-এর রং পাবেন:<br>` : `${esc(catHit.en)} colours:<br>`) + list.slice(0,4).map(p =>
        `• <b>${esc(pName(p))}</b> — ${esc(p.colors.map(colorName).join(", "))}`).join("<br>"); }
    return bn ? "প্রতিটা পণ্যের page-এ রং বাছাই করা যায়। কোন পণ্যটা দেখছেন বলুন, অন্য রং থাকলে সাজিয়ে দিচ্ছি।"
              : "Colours can be chosen on each product page. Tell me which product you mean.";
  }
  if (/মানুষ|human|কল|phone|যোগাযোগ|contact/.test(q)) return bn
    ? "আমাদের টিমের সঙ্গে কথা বলতে কল করুন: 01XXX-XXXXXX (Demo), সকাল ৯টা – রাত ১০টা। WhatsApp-এও message করতে পারবেন।"
    : "Call our team: 01XXX-XXXXXX (Demo), 9 AM – 10 PM.";
  if (/সালাম|hello|hi|হ্যালো|আসসালামু/.test(q)) return bn
    ? "ওয়ালাইকুম আসসালাম! কী সাহায্য করতে পারি? শাড়ির দাম, delivery বা অর্ডার — যা জানতে চান বলুন।"
    : "Hello! How can I help? Prices, delivery or ordering — just ask.";
  if (/ধন্যবাদ|thank|উপকার হলো|সাহায্য হলো/.test(q)) return bn ? "আপনাকেও ধন্যবাদ! আর কিছু জানতে চাইলে বলুন।" : "You are welcome!";
  return (bn
    ? "দুঃখিত, এই প্রশ্নটা ঠিক বুঝতে পারিনি। এভাবে জিজ্ঞেস করে দেখুন: <b>\"থ্রি পিসের দাম কত?\"</b>, <b>\"ঢাকায় ডেলিভারি চার্জ কত?\"</b> বা <b>\"অর্ডার ট্র্যাক করব\"</b>।"
    : "Sorry, I did not understand. Try asking: <b>\"Three piece price?\"</b>, <b>\"Delivery charge in Dhaka?\"</b> or <b>\"Track my order\"</b>.")
    + chatFollowHTML(bn, bn
      ? [["দাম জানতে চাই", "দাম জানতে চাই"], ["ডেলিভারি চার্জ", "ডেলিভারি চার্জ ও সময় কত?"],
         ["মানুষের সঙ্গে কথা", "মানুষের সঙ্গে কথা বলব"]]
      : [["Prices", "What are your prices?"], ["Delivery", "Delivery charge and time?"],
         ["Talk to human", "Talk to a human"]])
    + "<!--chat-fallback-->";
}

/* ---------- মূল render + navigation ---------- */
let navigating = false;
function go(view){
  closeDrawer(); // অন্য view-তে গেলে cart drawer উপরে থেকে যাবে না
  S.view = view;
  const h = view === "product" ? "product-" + S.productId : view;
  if (location.hash.replace("#", "") !== h){
    navigating = true; location.hash = h;
    setTimeout(() => { navigating = false; }, 60);
  }
  render(); window.scrollTo({ top:0, behavior:"auto" });
}
window.addEventListener("hashchange", () => {
  if (navigating) return;
  closeDrawer(); // back/forward বা hash বদলেও drawer বন্ধ হবে
  const h = location.hash.replace("#", "");
  if (h.startsWith("product-")){ S.productId = Number(h.slice(8)); S.view = "product"; }
  else if (["home","shop","cart","checkout","track","account","wishlist","admin","host","delivery","cashier"].includes(h)) S.view = h;
  else if (!h) S.view = "home";
  render(); window.scrollTo({ top:0, behavior:"auto" });
});
function ensureSkipLink(){
  let a = $("#skipLink");
  if (!a){
    a = document.createElement("a");
    a.id = "skipLink"; a.href = "#app";
    a.style.cssText = "position:absolute;left:-9999px;top:0;z-index:200;background:#fff;color:#034746;" +
      "padding:12px 16px;border-radius:0 0 12px 0;font-weight:700";
    a.addEventListener("focus", () => { a.style.left = "0"; });
    a.addEventListener("blur", () => { a.style.left = "-9999px"; });
    a.addEventListener("click", e => {
      e.preventDefault();
      const app = $("#app"); app.tabIndex = -1; app.focus(); app.scrollIntoView();
    });
    document.body.insertBefore(a, document.body.firstChild);
  }
  a.textContent = S.lang === "bn" ? "মূল অংশে যান" : "Skip to main content";
  const main = $("#app"); if (main) main.setAttribute("aria-label", S.lang === "bn" ? "মূল অংশ" : "Main content");
}
let lastRenderedView = null;
function render(){
  document.body.dataset.view = S.view;
  // একই page-এ আবার render হলে focus হারাবে না (chip/radio/button চাপার পর)
  const active = document.activeElement;
  const keepFocus = lastRenderedView === S.view && active && active !== document.body &&
    (active.closest("#app") || active.closest("#header") || active.closest("#catnav"));
  const sig = keepFocus ? {
    tag: active.tagName, label: active.getAttribute("aria-label") || "",
    text: (active.textContent || "").trim().slice(0, 40),
    name: active.getAttribute("name") || "", id: active.id || ""
  } : null;
  renderChrome();
  ensureSkipLink();
  const views = { home:homeHTML, shop:shopHTML, product:productHTML, cart:cartHTML,
    checkout:checkoutHTML, success:successHTML, track:trackHTML, account:accountHTML,
    wishlist:wishlistHTML, admin:adminHTML, host:hostHTML, delivery:deliveryHTML,
    cashier:cashierHTML, info:infoHTML };
  const app = $("#app");
  const viewChanged = lastRenderedView !== S.view;
  app.innerHTML = (views[S.view] || homeHTML)();
  if (viewChanged && !reducedMotion()){
    app.classList.remove("page-in"); void app.offsetWidth; app.classList.add("page-in");
  } else app.classList.remove("page-in");
  if (S.pd) S.pd.imgFade = false;
  lastRenderedView = S.view;
  if (sig){
    const pool = [...document.querySelectorAll("#app button, #app a, #app input, #app select, #app textarea, #header button, #header input, #catnav button")];
    const match = pool.find(el =>
      (sig.id && el.id === sig.id) ||
      (el.tagName === sig.tag && (el.getAttribute("aria-label") || "") === sig.label &&
       (el.textContent || "").trim().slice(0, 40) === sig.text &&
       (el.getAttribute("name") || "") === sig.name));
    if (match && document.activeElement !== match) match.focus({ preventScroll:true });
  }
  renderCompareTray();
  markScrollRows();
  setTimeout(markScrollRows, 350); // font load-এর পর মাপ বদলালে আবার
  initReveal(); initLookbookVideos();
  if (S.view === "home"){ restartSlider(); startCountdown(); }
}
$("#overlay").addEventListener("click", closeDrawer);
$("#modalWrap").addEventListener("click", e => { if (e.target.id === "modalWrap") closeModal(); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape"){
    if ($("#modalWrap").classList.contains("show")) closeModal();
    else if ($("#cartDrawer").classList.contains("show")) closeDrawer();
    else if ($("#chatBox").classList.contains("show")) toggleChat(false);
    else $$(".predict").forEach(b => b.classList.remove("show"));
    return;
  }
  if (e.key !== "Tab") return;
  // খোলা modal/drawer-এর ভিতরেই focus ঘুরবে
  const box = $("#modalWrap").classList.contains("show") ? $("#modalWrap")
    : $("#cartDrawer").classList.contains("show") ? $("#cartDrawer") : null;
  if (!box || !box.contains(document.activeElement)) return;
  const focusables = [...box.querySelectorAll("button, a[href], input, select, textarea, [tabindex]")]
    .filter(el => !el.disabled && el.tabIndex >= 0 && el.offsetParent !== null);
  if (!focusables.length) return;
  const first = focusables[0], last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
});

// Link দিয়ে সরাসরি product/page খোলা (share link কাজ করবে)
(function init(){
  const h = location.hash.replace("#", "");
  if (h.startsWith("product-")){ S.productId = Number(h.slice(8)); S.view = "product"; }
  else if (["shop","cart","checkout","track","account","wishlist","admin","host","delivery","cashier"].includes(h)) S.view = h;
  document.documentElement.lang = S.lang;
  const toastEl = $("#toast");
  if (toastEl){ toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite"); toastEl.setAttribute("aria-atomic", "true"); }
  const fab = $("#chatFab");
  if (fab){ fab.setAttribute("aria-expanded", "false"); fab.setAttribute("aria-controls", "chatBox");
    fab.setAttribute("aria-label", S.lang === "bn" ? "AI সহকারী খুলুন" : "Open AI assistant"); }
  const chatBox = $("#chatBox");
  if (chatBox){ chatBox.setAttribute("role", "dialog"); chatBox.setAttribute("aria-hidden", "true");
    chatBox.setAttribute("aria-label", S.lang === "bn" ? "AI সহকারী" : "AI assistant"); }
  const drawer = $("#cartDrawer");
  if (drawer) drawer.setAttribute("aria-label", t("cart"));
  const toTop = $("#toTop");
  if (toTop){ toTop.tabIndex = -1; toTop.style.visibility = "hidden";
    toTop.setAttribute("aria-label", S.lang === "bn" ? "উপরে যান" : "Back to top"); }
  render();
  // Loading screen: video/poster, সর্বোচ্চ 900ms, click করলে skip।
  // reduced-motion / Save-Data / 2G-তে video load নয় — শুধু poster।
  const loader = $("#loader");
  const loaderVideo = $("#loaderVideo");
  const showLoaderFallback = () => { if (!loader) return;
    const fb = loader.querySelector(".loader-fallback");
    if (loaderVideo) loaderVideo.style.display = "none";
    if (fb) fb.classList.add("show"); };
  if (loaderVideo && !reducedMotion() && !saveDataOn()){
    let canPlay = false;
    loaderVideo.addEventListener("canplay", () => { canPlay = true; }, { once:true });
    loaderVideo.addEventListener("error", showLoaderFallback, { once:true });
    loaderVideo.src = loaderVideo.dataset.src;
    const pr = loaderVideo.play(); if (pr) pr.catch(() => {});
    setTimeout(() => { if (!canPlay && loader && !loader.classList.contains("done")) showLoaderFallback(); }, 800);
  }
  const hideLoader = () => { if (loader && !loader.classList.contains("done")){
    loader.classList.add("done");
    if (loaderVideo){ try { loaderVideo.pause(); loaderVideo.removeAttribute("src"); loaderVideo.load(); } catch(e){} }
    setTimeout(() => loader.remove(), 350); } };
  if (loader){
    loader.addEventListener("click", hideLoader);
    setTimeout(hideLoader, reducedMotion() ? 250 : 900);
  }
  document.addEventListener("visibilitychange", syncHeroMotion);
  window.addEventListener("resize", markScrollRows);
  // সারির নিজের scroll (capture — scroll bubble করে না)
  document.addEventListener("scroll", e => {
    const el = e.target;
    if (el && el.classList && (el.classList.contains("catnav-in") ||
        el.classList.contains("quick-row") || el.classList.contains("admin-side")))
      el.classList.toggle("at-end", el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
  }, true);
  let fabDimTimer = null, scrollTicking = false;
  const onScrollFrame = () => {
    scrollTicking = false;
    const fabEl = $("#chatFab"), chatEl = $("#chatBox");
    const chatOpen = !!(chatEl && chatEl.classList.contains("show"));
    document.body.classList.toggle("chat-open", chatOpen);
    if (fabEl && !chatOpen){
      fabEl.classList.add("fab-dim");
      clearTimeout(fabDimTimer);
      fabDimTimer = setTimeout(() => fabEl.classList.remove("fab-dim"), 650);
    }
    const foot = $("#footer");
    const footerNear = foot && foot.getBoundingClientRect().top < innerHeight - 80;
    const b = $("#toTop");
    if (b){ const showTop = window.scrollY > 600 && !footerNear && !chatOpen;
      b.classList.toggle("show", showTop);
      b.tabIndex = showTop ? 0 : -1;
      b.style.visibility = showTop ? "visible" : "hidden"; }
    const hd = $("#header"); if (hd) hd.classList.toggle("shrunk", window.scrollY > 80);
    const sp = document.querySelector("#scrollProgress i");
    if (sp){ const max = document.documentElement.scrollHeight - innerHeight;
      sp.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")"; }
  };
  window.addEventListener("scroll", () => {
    if (!scrollTicking){ scrollTicking = true; requestAnimationFrame(onScrollFrame); }
  }, { passive:true });
})();
