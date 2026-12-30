/* ============================================================
   data.js — দোকানের সব demo data এখানে
   আসল client-এর তথ্য এলে শুধু এই file-টা বদলালেই হবে।
   Round 7 (2026-12-30) content fix:
   - সংখ্যা ছোট/বিশ্বাসযোগ্য: sold মোট 955, review মোট 97
     (প্রতিটা পণ্যের reviews = product page-এ দেখানো demo review-এর
     সংখ্যাই, rating = সেই review-গুলোর গড় — হিসাব মিলিয়ে রাখা)।
   - প্রতিটা পণ্যের নিজের বিবরণ (desc/descEn), কাপড় অনুযায়ী যত্ন।
   - type = আসল পোশাকের ধরন; cats = ধরন + collection/season
     (silk/summer/winter collection — filter-এ cats ব্যবহার করতে হবে)।
   - review pool ধরন অনুযায়ী (REVIEW_POOL + demoReviewsFor)।
   - ৬৪ জেলার পুরো তালিকা, coupon-এর শর্ত, store/banner/size-guide/
     bundle/seed-order data এক জায়গায় (STORE_INFO ইত্যাদি)।
   ============================================================ */

// Category তালিকা — kind: type=পোশাকের ধরন, collection=কাপড়ের সংগ্রহ,
// season=ঋতুর সংগ্রহ। ছবি নিজেদের ছবির আলাদা crop।
const CATEGORIES = [
  { id: "saree", bn: "শাড়ি", en: "Saree", kind: "type", img: "assets/crops/cat-saree.jpg" },
  { id: "three", bn: "থ্রি পিস", en: "Three Piece", kind: "type", img: "assets/crops/cat-three.jpg" },
  { id: "panjabi", bn: "পাঞ্জাবি", en: "Panjabi", kind: "type", img: "assets/crops/cat-panjabi.jpg" },
  { id: "tshirt", bn: "গেঞ্জি", en: "T-Shirt", kind: "type", img: "assets/crops/cat-tshirt.jpg" },
  { id: "hoodie", bn: "হুডি", en: "Hoodie", kind: "type", img: "assets/crops/cat-hoodie.jpg" },
  { id: "pant", bn: "প্যান্ট", en: "Pant", kind: "type", img: "assets/crops/cat-pant.jpg" },
  { id: "kurti", bn: "কুর্তি", en: "Kurti", kind: "type", img: "assets/crops/cat-kurti.jpg" },
  { id: "gown", bn: "গাউন", en: "Gown", kind: "type", img: "assets/crops/cat-gown.jpg" },
  { id: "bridal", bn: "ব্রাইডাল", en: "Bridal", kind: "type", img: "assets/crops/cat-bridal.jpg" },
  { id: "silk", bn: "সিল্ক কালেকশন", en: "Silk Collection", kind: "collection", img: "assets/crops/cat-silk.jpg" },
  { id: "pajama", bn: "পাইজামা", en: "Pajama", kind: "type", img: "assets/crops/cat-pajama.jpg" },
  { id: "winter", bn: "শীতের পোশাক", en: "Winter Wear", kind: "season", img: "assets/crops/cat-winter.jpg" },
  { id: "summer", bn: "গরমের পোশাক", en: "Summer Wear", kind: "season", img: "assets/crops/cat-summer.jpg" }
];

// Product তালিকা (demo পণ্য, demo দাম — ছবি আমাদের নিজের demo ছবি)
// cat = প্রধান category (breadcrumb), type = আসল ধরন, cats = সব category
// যেখানে পণ্যটা filter-এ আসবে। photoColor = ছবিতে যে রং দেখানো হয়েছে।
// season: winter/summer/all (ভেলভেট শীতের, হালকা কটন গরমের)।
const PRODUCTS = [
  {"id": 1, "code": "NF-1001", "cat": "three", "type": "three", "cats": ["three"], "bn": "গুলবাহার মেরুন এমব্রয়ডারি থ্রি পিস", "en": "Gulbahar Maroon Embroidery Three Piece", "price": 2450, "old": 3150, "rating": 4.3, "reviews": 3, "stock": 9, "sold": 38, "isNew": false, "img": "assets/crops/p01-card.jpg", "gallery": ["assets/crops/p01-card.jpg", "assets/crops/p01-detail.jpg", "assets/product-01.jpg"], "colors": ["মেরুন", "গাঢ় সবুজ"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "all", "fabric": "কটন-ভিসকোস মিক্স, বুকে সুতার এমব্রয়ডারি", "fit": "কামিজ ৪৬ ইঞ্চি, সালোয়ার পেন্সিল কাট, ওড়না ২.৫ গজ", "fabricEn": "Cotton-viscose mix, thread embroidery on chest", "fitEn": "Kamiz 46 inch, pencil-cut salwar, 2.5-yard dupatta", "desc": "বুকের সুতার কাজটাই এই সেটের প্রাণ — মেরুনের উপর হালকা সুতো, চোখে লাগে কিন্তু বাড়াবাড়ি নয়। কামিজ-সালোয়ার-ওড়না মিলিয়ে দেওয়া, তাই দাওয়াতে যাওয়ার আগে আলাদা করে কিছু মেলাতে হবে না।", "descEn": "The thread work on the chest is the heart of this set — light thread on maroon, noticeable but never loud. Kamiz, salwar and dupatta come matched, so nothing needs pairing before a dawat.", "kw": "maroon embroidery three piece মেরুন থ্রি পিস গুলবাহার gulbahar", "photoColor": "মেরুন"},
  {"id": 2, "code": "NF-1002", "cat": "kurti", "type": "kurti", "cats": ["kurti", "summer"], "bn": "শাপলা গোলাপি কটন কুর্তি ওড়নাসহ", "en": "Shapla Pink Cotton Kurti with Dupatta", "price": 1840, "old": null, "rating": 4.3, "reviews": 3, "stock": 11, "sold": 27, "isNew": false, "img": "assets/crops/p02-card.jpg", "gallery": ["assets/crops/p02-card.jpg", "assets/crops/p02-detail.jpg", "assets/product-02.jpg"], "colors": ["গোলাপি", "সাদা"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "summer", "fabric": "নরম কটন, গলায় হালকা সাদা এমব্রয়ডারি", "fit": "কুর্তি ৪৪ ইঞ্চি, সোজা কাট, সাদা ওড়নাসহ", "fabricEn": "Soft cotton, light white embroidery at neck", "fitEn": "Kurti 44 inch, straight cut, white dupatta included", "desc": "সকালের ক্লাস বা অফিসের জন্য হালকা গোলাপি কুর্তি, সঙ্গে সাদা ওড়না। গলার ছোট্ট সাদা কাজটা সাদামাটা ভাবটা ভেঙে দেয়। সারাদিন পরলেও কটনটা গায়ে ভারী লাগবে না।", "descEn": "A light pink kurti with a white dupatta for morning classes or office. The small white neck work breaks the plainness, and the cotton stays easy all day.", "kw": "pink cotton kurti গোলাপি কুর্তি শাপলা shapla", "photoColor": "গোলাপি"},
  {"id": 3, "code": "NF-1003", "cat": "gown", "type": "gown", "cats": ["gown"], "bn": "পদ্মপাতা সবুজ জরি গাউন", "en": "Padmapata Green Zari Gown", "price": 2890, "old": 3650, "rating": 4.7, "reviews": 3, "stock": 7, "sold": 31, "isNew": false, "img": "assets/crops/p03-card.jpg", "gallery": ["assets/crops/p03-card.jpg", "assets/crops/p03-detail.jpg", "assets/product-03.jpg"], "colors": ["সবুজ", "মেরুন"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "all", "fabric": "জর্জেটের উপর সোনালি জরি বুটি", "fit": "Floor length, কোমরে ফিতা বাঁধা যায়", "fabricEn": "Georgette with gold zari buti", "fitEn": "Floor length, tie-back waist", "desc": "জর্জেটের উপর সোনালি জরি বুটি ছড়ানো — আলো পড়লে ঝিলিক দেয়। কোমরের ফিতা টেনে নিজের মাপে বসিয়ে নেওয়া যায়, তাই fit নিয়ে দুশ্চিন্তা কম। সন্ধ্যার অনুষ্ঠানের জন্য সাজানো।", "descEn": "Gold zari buti scattered over georgette, catching the light as you move. The waist tie adjusts to your size, so fit worries stay low. Made for evening occasions.", "kw": "green zari gown সবুজ গাউন পদ্মপাতা padmapata", "photoColor": "সবুজ"},
  {"id": 4, "code": "NF-1004", "cat": "kurti", "type": "kurti", "cats": ["kurti"], "bn": "সাদা কুর্তি মেরুন ওড়না", "en": "White Kurti Maroon Dupatta", "price": 3180, "old": 3490, "rating": 4.5, "reviews": 2, "stock": 6, "sold": 18, "isNew": false, "img": "assets/crops/p04-card.jpg", "gallery": ["assets/crops/p04-card.jpg", "assets/crops/p04-detail.jpg", "assets/product-04.jpg"], "colors": ["সাদা", "ক্রিম"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "all", "fabric": "কটন কুর্তি, মেরুন জর্জেট ওড়না", "fit": "কুর্তি ৪৬ ইঞ্চি, A-line কাট", "fabricEn": "Cotton kurti, maroon georgette dupatta", "fitEn": "Kurti 46 inch, A-line cut", "desc": "সাদা কুর্তির সঙ্গে মেরুন ওড়না — এই বৈপরীত্যটাই সাজটাকে আলাদা করে। A-line কাটে নিচের দিকে হালকা ঘের, হাঁটতে আরাম। ওড়নাটা জর্জেট বলে কাঁধে সুন্দরভাবে পড়ে থাকে।", "descEn": "A white kurti against a maroon dupatta — the contrast is what makes this outfit. The A-line cut flares gently and walks comfortably; the georgette dupatta drapes well on the shoulder.", "kw": "white kurti maroon dupatta সাদা কুর্তি মেরুন ওড়না সাদা white", "photoColor": "সাদা"},
  {"id": 5, "code": "NF-1005", "cat": "silk", "type": "gown", "cats": ["silk", "gown"], "bn": "রজনীগন্ধা মেরুন সিল্ক গাউন", "en": "Rajanigandha Maroon Silk Gown", "price": 1980, "old": 2590, "rating": 4.7, "reviews": 3, "stock": 8, "sold": 24, "isNew": false, "img": "assets/crops/p05-card.jpg", "gallery": ["assets/crops/p05-card.jpg", "assets/crops/p05-detail.jpg", "assets/product-05.jpg"], "colors": ["মেরুন", "লাল"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "all", "fabric": "সিল্ক-সাটিন মিক্স, নিচে সোনালি পাড়", "fit": "Floor length, হাতা তিন-চতুর্থাংশ", "fabricEn": "Silk-satin mix, gold border at hem", "fitEn": "Floor length, three-quarter sleeves", "desc": "সিল্ক-সাটিনের মসৃণ ঝলক আর নিচের সোনালি পাড় — ছবির চেয়ে সামনে থেকে বেশি সুন্দর লাগার কথা। তিন-চতুর্থাংশ হাতা, তাই চুড়ি-বালা পরতেও সুবিধা। ছোটখাটো পার্টি বা গায়ে হলুদের সন্ধ্যায় মানাবে।", "descEn": "The smooth sheen of silk-satin with a gold border at the hem — it should look even better in person than in the photo. Three-quarter sleeves leave room for bangles. Suits small parties and holud evenings.", "kw": "maroon silk gown মেরুন সিল্ক গাউন রজনীগন্ধা rajanigandha", "photoColor": "মেরুন"},
  {"id": 6, "code": "NF-1006", "cat": "bridal", "type": "bridal", "cats": ["bridal"], "bn": "চাঁদনি ব্রাইডাল লেহেঙ্গা — মেরুন সোনালি", "en": "Chandni Bridal Lehenga — Maroon Gold", "price": 8940, "old": 12900, "rating": 5.0, "reviews": 2, "stock": 2, "sold": 6, "isNew": false, "img": "assets/crops/p06-card.jpg", "gallery": ["assets/crops/p06-card.jpg", "assets/crops/p06-detail.jpg", "assets/product-06.jpg"], "colors": ["মেরুন"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "winter", "fabric": "ভেলভেট-সিল্ক, ভারী জরি ও সিকুইন কাজ", "fit": "লেহেঙ্গা ঘের বড়, blouse ও ওড়নাসহ", "fabricEn": "Velvet-silk, heavy zari and sequin work", "fitEn": "Wide-flare lehenga with blouse and dupatta", "desc": "বিয়ের দিনের লেহেঙ্গা — ভেলভেট-সিল্কে ঘন জরি আর সিকুইনের কাজ, ঘেরটা বড় বলে হাঁটলেই রাজকীয় ভাব আসে। blouse আর ওড়না সেটের সঙ্গেই আছে। ওজন একটু বেশি, সেটা ভারী কাজের স্বাভাবিক দিক।", "descEn": "A wedding-day lehenga — dense zari and sequin work on velvet-silk, with a wide flare that moves royally. Blouse and dupatta are included. It is a little heavy, as heavy work naturally is.", "kw": "bridal lehenga ব্রাইডাল লেহেঙ্গা বিয়ে চাঁদনি chandni", "photoColor": "মেরুন"},
  {"id": 7, "code": "NF-1007", "cat": "bridal", "type": "bridal", "cats": ["bridal"], "bn": "নকশি ব্রাইডাল এমব্রয়ডারি পোশাক — মেরুন", "en": "Nakshi Bridal Embroidery Outfit — Maroon", "price": 6760, "old": null, "rating": 4.0, "reviews": 2, "stock": 3, "sold": 8, "isNew": false, "img": "assets/crops/p07-card.jpg", "gallery": ["assets/crops/p07-card.jpg", "assets/product-07.jpg", "assets/banner-3.jpg"], "colors": ["মেরুন"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "winter", "fabric": "ভেলভেট, গলা-বুকে ঘন সোনালি এমব্রয়ডারি", "fit": "লম্বা কামিজ ধাঁচ, ওড়নাসহ", "fabricEn": "Velvet, dense gold embroidery at neck and chest", "fitEn": "Long kamiz style with dupatta", "desc": "লম্বা কামিজ ধাঁচের ব্রাইডাল পোশাক, গলা আর বুকে ঘন সোনালি এমব্রয়ডারি। লেহেঙ্গার চেয়ে হালকা, তবু বিয়ের সাজের জাঁকটা থাকে। ওড়নাসহ পুরো সেট, আলাদা কিছু কিনতে হবে না।", "descEn": "A long kamiz-style bridal outfit with dense gold embroidery at the neck and chest. Lighter than a lehenga, yet still grand enough for a wedding. The full set includes the dupatta.", "kw": "bridal embroidery ব্রাইডাল মেরুন নকশি nakshi", "photoColor": "মেরুন"},
  {"id": 8, "code": "NF-1008", "cat": "gown", "type": "gown", "cats": ["gown"], "bn": "টিল সবুজ পার্টি গাউন", "en": "Teal Green Party Gown", "price": 4290, "old": 4720, "rating": 5.0, "reviews": 1, "stock": 5, "sold": 9, "isNew": true, "img": "assets/crops/p08-card.jpg", "gallery": ["assets/crops/p08-card.jpg", "assets/crops/p08-detail.jpg", "assets/product-08.jpg"], "colors": ["টিল সবুজ"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "all", "fabric": "শিফন-জর্জেট, কোমরে জরি কাজ", "fit": "Floor length, পেছনে লম্বা ঝুল", "fabricEn": "Chiffon-georgette, zari work at waist", "fitEn": "Floor length with long back drape", "desc": "টিল সবুজ শিফন-জর্জেট, কোমরে জরির কাজ আর পেছনে লম্বা ঝুল। ছবি তোলার জন্য এই ঝুলটাই সবচেয়ে সুন্দর অংশ। রংটা গাঢ় বলে সোনালি গয়না ভালো মানায়।", "descEn": "Teal chiffon-georgette with zari at the waist and a long back drape — the drape is the prettiest part in photos. The deep colour pairs well with gold jewellery.", "kw": "teal party gown টিল গাউন টিল teal", "photoColor": "টিল সবুজ"},
  {"id": 9, "code": "NF-1009", "cat": "kurti", "type": "kurti", "cats": ["kurti"], "bn": "কামিনী গোলাপি এমব্রয়ডারি কুর্তি", "en": "Kamini Pink Embroidery Kurti", "price": 1240, "old": 1980, "rating": 4.0, "reviews": 4, "stock": 16, "sold": 44, "isNew": false, "img": "assets/crops/p09-card.jpg", "gallery": ["assets/crops/p09-card.jpg", "assets/crops/p09-detail.jpg", "assets/product-09.jpg"], "colors": ["গোলাপি", "সাদা"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "summer", "fabric": "কটন, বুকে সাদা সুতার কাজ", "fit": "কুর্তি ৪২ ইঞ্চি, সোজা কাট", "fabricEn": "Cotton, white thread work on chest", "fitEn": "Kurti 42 inch, straight cut", "desc": "প্রতিদিনের জন্য সহজ গোলাপি কুর্তি, বুকে সাদা সুতার নকশা। দামটা হাতের নাগালে বলে অনেকেই দুটো রং নিয়ে নেন। কটন কাপড়, ধোয়ার পরও রং ধরে রাখে ভালো।", "descEn": "An easy everyday pink kurti with white thread work on the chest. The friendly price means many take two colours. Cotton fabric that holds its colour after washing.", "kw": "pink embroidery kurti গোলাপি কুর্তি কামিনী kamini", "photoColor": "গোলাপি"},
  {"id": 10, "code": "NF-1010", "cat": "three", "type": "three", "cats": ["three"], "bn": "অপরাজিতা টিল থ্রি পিস", "en": "Aparajita Teal Three Piece", "price": 1670, "old": 2150, "rating": 4.7, "reviews": 3, "stock": 12, "sold": 36, "isNew": false, "img": "assets/crops/p10-card.jpg", "gallery": ["assets/crops/p10-card.jpg", "assets/crops/p10-detail.jpg", "assets/product-10.jpg"], "colors": ["টিল"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "all", "fabric": "কটন-জর্জেট, ওড়না শিফন", "fit": "কামিজ ৪৫ ইঞ্চি, সালোয়ার সোজা", "fabricEn": "Cotton-georgette, chiffon dupatta", "fitEn": "Kamiz 45 inch, straight salwar", "desc": "টিল রংটা না নীল, না সবুজ — মাঝামাঝি একটা শান্ত ভাব। শিফন ওড়নাটা হালকা, গরমেও গলায় ভারী লাগে না। অফিস থেকে সরাসরি দাওয়াতে যাওয়ার মতো সাজ।", "descEn": "Teal sits between blue and green — a calm in-between shade. The chiffon dupatta is light and never heavy in the heat. An outfit that goes from office straight to a dawat.", "kw": "teal three piece টিল থ্রি পিস অপরাজিতা aparajita", "photoColor": "টিল"},
  {"id": 11, "code": "NF-1011", "cat": "three", "type": "three", "cats": ["three"], "bn": "জবা গোলাপি থ্রি পিস, মেরুন ওড়না", "en": "Jaba Pink Three Piece, Maroon Dupatta", "price": 1160, "old": null, "rating": 4.3, "reviews": 3, "stock": 14, "sold": 29, "isNew": false, "img": "assets/crops/p11-card.jpg", "gallery": ["assets/crops/p11-card.jpg", "assets/crops/p11-detail.jpg", "assets/product-11.jpg"], "colors": ["গোলাপি"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "summer", "fabric": "কটন কামিজ, মেরুন পাড়ের ওড়না", "fit": "কামিজ ৪৩ ইঞ্চি, সালোয়ারসহ", "fabricEn": "Cotton kamiz, maroon-border dupatta", "fitEn": "Kamiz 43 inch with salwar", "desc": "হালকা গোলাপি কামিজের সঙ্গে মেরুন পাড়ের ওড়না, দামে সবচেয়ে সহজ থ্রি পিসগুলোর একটা। বাসায় বা কাছের বাজারে যাওয়ার সাজ হিসেবে আরামদায়ক। সালোয়ার সেটের সঙ্গেই দেওয়া।", "descEn": "A light pink kamiz with a maroon-border dupatta — one of our most affordable three pieces. Comfortable for home or a quick trip out. Salwar included in the set.", "kw": "pink three piece গোলাপি থ্রি পিস জবা jaba", "photoColor": "গোলাপি"},
  {"id": 12, "code": "NF-1012", "cat": "three", "type": "three", "cats": ["three", "winter"], "bn": "কৃষ্ণচূড়া মেরুন জরি থ্রি পিস", "en": "Krishnachura Maroon Zari Three Piece", "price": 1960, "old": 2950, "rating": 4.7, "reviews": 3, "stock": 8, "sold": 26, "isNew": false, "img": "assets/crops/p12-card.jpg", "gallery": ["assets/crops/p12-card.jpg", "assets/crops/p12-detail.jpg", "assets/product-12.jpg"], "colors": ["মেরুন"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "winter", "fabric": "ভেলভেট-কটন, গলায় জরি এমব্রয়ডারি", "fit": "কামিজ ৪৫ ইঞ্চি, ওড়না ২.৫ গজ", "fabricEn": "Velvet-cotton, zari embroidery at neck", "fitEn": "Kamiz 45 inch, 2.5-yard dupatta", "desc": "ভেলভেট-কটনের গাঢ় মেরুন, গলায় জরি এমব্রয়ডারি — শীতের সন্ধ্যার দাওয়াতে এই ওজনটাই আরাম দেয়। ওড়না আড়াই গজ, মাথায় বা কাঁধে দুভাবেই রাখা যায়।", "descEn": "Deep maroon velvet-cotton with zari embroidery at the neck — the weight itself feels comfortable on winter evenings. The 2.5-yard dupatta works on the head or shoulder.", "kw": "maroon zari three piece মেরুন জরি থ্রি পিস কৃষ্ণচূড়া krishnachura", "photoColor": "মেরুন"},
  {"id": 13, "code": "NF-1013", "cat": "gown", "type": "gown", "cats": ["gown", "winter"], "bn": "ময়ূরী মেরুন ফ্লেয়ার গাউন", "en": "Mayuri Maroon Flare Gown", "price": 5460, "old": 7200, "rating": 4.5, "reviews": 2, "stock": 3, "sold": 7, "isNew": false, "img": "assets/crops/p13-card.jpg", "gallery": ["assets/crops/p13-card.jpg", "assets/crops/p13-detail.jpg", "assets/product-13.jpg"], "colors": ["মেরুন"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "winter", "fabric": "ভেলভেট, নিচে চওড়া সোনালি পাড়", "fit": "বড় ঘের, Floor length", "fabricEn": "Velvet, wide gold border at hem", "fitEn": "Wide flare, floor length", "desc": "বড় ঘেরের মেরুন ভেলভেট গাউন, নিচে চওড়া সোনালি পাড়। ঘুরলে ঘেরটা ছড়িয়ে পড়ে — মঞ্চ বা বড় অনুষ্ঠানের সাজ। কোমরের মাপ ঠিকমতো বাছলে উপরের অংশটা সুন্দর বসবে।", "descEn": "A wide-flare maroon velvet gown with a broad gold border. The flare spreads when you turn — made for stages and big occasions. Choose your waist size carefully for the best fit on top.", "kw": "maroon flare gown মেরুন গাউন ময়ূরী mayuri", "photoColor": "মেরুন"},
  {"id": 14, "code": "NF-1014", "cat": "silk", "type": "three", "cats": ["silk", "three"], "bn": "হাসনাহেনা মেরুন সিল্ক থ্রি পিস", "en": "Hasnahena Maroon Silk Three Piece", "price": 2630, "old": 2890, "rating": 5.0, "reviews": 2, "stock": 7, "sold": 19, "isNew": false, "img": "assets/crops/p14-card.jpg", "gallery": ["assets/crops/p14-card.jpg", "assets/crops/p14-detail.jpg", "assets/product-14.jpg"], "colors": ["মেরুন"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "all", "fabric": "সিল্ক মিক্স, ওড়নায় পাড়ের কাজ", "fit": "কামিজ ৪৬ ইঞ্চি, সালোয়ারসহ", "fabricEn": "Silk mix, bordered dupatta", "fitEn": "Kamiz 46 inch with salwar", "desc": "সিল্ক মিক্সের নরম ঝলক, ওড়নার পাড়ে কাজ করা। থ্রি পিস হলেও সাজটা একটু উৎসবের দিকে — ঈদের সকালে বা পারিবারিক দাওয়াতে ভালো লাগবে। কাপড়টা হালকা, গায়ে বসে সুন্দরভাবে।", "descEn": "The soft sheen of a silk mix with a worked dupatta border. A three piece with a festive lean — right for Eid morning or a family dawat. Light fabric that sits beautifully.", "kw": "maroon silk three piece মেরুন সিল্ক থ্রি পিস হাসনাহেনা hasnahena", "photoColor": "মেরুন"},
  {"id": 15, "code": "NF-1015", "cat": "silk", "type": "gown", "cats": ["silk", "gown"], "bn": "কদম সবুজ সিল্ক প্রিন্ট ড্রেস", "en": "Kadam Green Silk Print Dress", "price": 3560, "old": 3980, "rating": 4.0, "reviews": 1, "stock": 5, "sold": 11, "isNew": true, "img": "assets/crops/p15-card.jpg", "gallery": ["assets/crops/p15-card.jpg", "assets/crops/p15-detail.jpg", "assets/product-15.jpg"], "colors": ["সবুজ"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "all", "fabric": "সিল্ক প্রিন্ট, সোনালি বুটি", "fit": "কোমর থেকে ঘের, লম্বা ৪৮ ইঞ্চি", "fabricEn": "Silk print with gold buti", "fitEn": "Flared from waist, 48 inch long", "desc": "সবুজ সিল্ক প্রিন্টে সোনালি বুটি, কোমর থেকে ঘের নেমেছে। একটানা ড্রেস বলে সালোয়ার-ওড়না মেলানোর ঝামেলা নেই। লম্বা ৪৮ ইঞ্চি, বেশিরভাগ উচ্চতায় গোড়ালির উপরে শেষ হবে।", "descEn": "Gold buti on a green silk print, flaring from the waist. A one-piece dress, so no salwar-dupatta matching needed. At 48 inches it ends above the ankle for most heights.", "kw": "green silk print dress সবুজ সিল্ক ড্রেস কদম kadam", "photoColor": "সবুজ"},
  {"id": 16, "code": "NF-1016", "cat": "kurti", "type": "kurti", "cats": ["kurti", "summer"], "bn": "নয়নতারা গোলাপি সলিড কুর্তি", "en": "Nayantara Pink Solid Kurti", "price": 1430, "old": 1880, "rating": 4.3, "reviews": 3, "stock": 10, "sold": 33, "isNew": false, "img": "assets/crops/p16-card.jpg", "gallery": ["assets/crops/p16-card.jpg", "assets/crops/p16-detail.jpg", "assets/product-16.jpg"], "colors": ["গোলাপি", "সাদা"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "summer", "fabric": "একরঙা নরম কটন, বোতাম গলা", "fit": "কুর্তি ৪৩ ইঞ্চি, ঢিলেঢালা কাট", "fabricEn": "Solid soft cotton, button neck", "fitEn": "Kurti 43 inch, relaxed cut", "desc": "একরঙা গোলাপি, বোতাম গলা — যারা নকশা ছাড়া পরিষ্কার সাজ পছন্দ করেন তাদের জন্য। ঢিলেঢালা কাট, জিন্স বা লেগিংস দুটোর সঙ্গেই চলে। নরম কটন বলে বাসার বাইরেও সারাদিন আরাম।", "descEn": "Solid pink with a button neck — for those who like a clean look without prints. The relaxed cut works with jeans or leggings, and the soft cotton stays comfortable all day.", "kw": "pink solid kurti গোলাপি কুর্তি নয়নতারা nayantara", "photoColor": "গোলাপি"},
  {"id": 17, "code": "NF-1017", "cat": "gown", "type": "gown", "cats": ["gown"], "bn": "শ্যাম্পেন রাফল গাউন", "en": "Champagne Ruffle Gown", "price": 3480, "old": null, "rating": 4.5, "reviews": 2, "stock": 6, "sold": 12, "isNew": false, "img": "assets/crops/p17-card.jpg", "gallery": ["assets/crops/p17-card.jpg", "assets/crops/p17-detail.jpg", "assets/product-17.jpg"], "colors": ["শ্যাম্পেন"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "all", "fabric": "অর্গানজা রাফল, ভেতরে আস্তর", "fit": "Floor length, কাঁধে ফিতা", "fabricEn": "Organza ruffles with lining", "fitEn": "Floor length, shoulder straps", "desc": "শ্যাম্পেন রঙের অর্গানজা রাফল, স্তরে স্তরে সাজানো। হালকা রং বলে দিনের অনুষ্ঠানেও মানায়, আবার সন্ধ্যার আলোতেও ঝলমলে। ভেতরে আস্তর আছে, তাই স্বচ্ছ হওয়ার ভয় নেই।", "descEn": "Champagne organza ruffles in soft layers. The light colour suits daytime events and still glows in evening light. Fully lined, so no see-through worries.", "kw": "champagne ruffle gown শ্যাম্পেন গাউন শ্যাম্পেন champagne", "photoColor": "শ্যাম্পেন"},
  {"id": 18, "code": "NF-1018", "cat": "summer", "type": "three", "cats": ["summer", "three"], "bn": "নীল কটন থ্রি পিস", "en": "Blue Cotton Three Piece", "price": 1370, "old": 1520, "rating": 4.7, "reviews": 3, "stock": 13, "sold": 34, "isNew": false, "img": "assets/crops/p18-card.jpg", "gallery": ["assets/crops/p18-card.jpg", "assets/crops/p18-detail.jpg", "assets/product-18.jpg"], "colors": ["নীল"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "summer", "fabric": "হালকা কটন, গরমে আরামদায়ক", "fit": "কামিজ ৪৪ ইঞ্চি, ওড়না হালকা শিফন", "fabricEn": "Light cotton, comfortable in heat", "fitEn": "Kamiz 44 inch, light chiffon dupatta", "desc": "নীল হালকা কটন — গরমের দিনে এই কাপড়টাই সবচেয়ে স্বস্তি দেয়। ওড়না পাতলা শিফনের, বাতাসে উড়ে না বেশি। প্রতিদিনের ব্যবহারের জন্য বানানো, যত্নও সহজ।", "descEn": "Light blue cotton — the most relieving fabric on a hot day. The thin chiffon dupatta does not fly around much. Made for everyday use and easy care.", "kw": "blue cotton three piece নীল থ্রি পিস গরম নীল blue", "photoColor": "নীল"},
  {"id": 19, "code": "NF-1019", "cat": "bridal", "type": "bridal", "cats": ["bridal", "gown", "winter"], "bn": "ঝুমকো মেরুন ব্রাইডাল গাউন", "en": "Jhumko Maroon Bridal Gown", "price": 6490, "old": 8650, "rating": 4.0, "reviews": 2, "stock": 4, "sold": 9, "isNew": false, "img": "assets/crops/p19-card.jpg", "gallery": ["assets/crops/p19-card.jpg", "assets/crops/p19-detail.jpg", "assets/product-19.jpg"], "colors": ["মেরুন"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "winter", "fabric": "ভেলভেট, বুক থেকে নিচে জরি লতা কাজ", "fit": "Floor length, বড় ঘের", "fabricEn": "Velvet, zari vine work from chest down", "fitEn": "Floor length, wide flare", "desc": "বুক থেকে নিচ পর্যন্ত জরি লতার কাজ, ভেলভেটের গাঢ় মেরুন পটভূমিতে। বিয়ে বা বৌভাতের সাজে লেহেঙ্গার বিকল্প হিসেবে অনেকেই গাউন বেছে নেন — পরা সহজ, দেখতেও জাঁকজমক।", "descEn": "Zari vine work from chest to hem on deep maroon velvet. Many choose a gown over a lehenga for weddings and bou-bhat — easier to wear, just as grand to look at.", "kw": "maroon bridal gown ব্রাইডাল গাউন ঝুমকো jhumko", "photoColor": "মেরুন"},
  {"id": 20, "code": "NF-1020", "cat": "kurti", "type": "kurti", "cats": ["kurti"], "bn": "হলুদ এমব্রয়ডারি কুর্তি", "en": "Yellow Embroidery Kurti", "price": 1730, "old": 1980, "rating": 4.3, "reviews": 3, "stock": 9, "sold": 25, "isNew": false, "img": "assets/crops/p20-card.jpg", "gallery": ["assets/crops/p20-card.jpg", "assets/crops/p20-detail.jpg", "assets/product-20.jpg"], "colors": ["হলুদ"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "all", "fabric": "কটন-সিল্ক, গলায় সোনালি কাজ", "fit": "কুর্তি ৪৪ ইঞ্চি, সোজা কাট", "fabricEn": "Cotton-silk, gold work at neck", "fitEn": "Kurti 44 inch, straight cut", "desc": "হলুদ কটন-সিল্কে গলায় সোনালি কাজ — বসন্ত বা গায়ে হলুদের সাজে রংটা নিজেই উৎসব। সোজা কাট, তাই সব ধরনের গড়নে মানায়। রোদে রংটা আরো উজ্জ্বল লাগে।", "descEn": "Yellow cotton-silk with gold work at the neck — the colour itself is a celebration for spring or holud. The straight cut suits every build, and the shade brightens in sunlight.", "kw": "yellow embroidery kurti হলুদ কুর্তি হলুদ yellow", "photoColor": "হলুদ"},
  {"id": 21, "code": "NF-1021", "cat": "saree", "type": "saree", "cats": ["saree"], "bn": "শিউলি মেরুন জামদানি শাড়ি, সোনালি বুটি", "en": "Shiuli Maroon Jamdani Saree, Gold Buti", "price": 2490, "old": 3850, "rating": 4.0, "reviews": 2, "stock": 6, "sold": 14, "isNew": true, "img": "assets/crops/p21-card.jpg", "gallery": ["assets/crops/p21-card.jpg", "assets/detail-3.jpg", "assets/cat-jamdani.jpg"], "colors": ["মেরুন"], "sizes": ["১২ হাত"], "gender": "women", "season": "all", "fabric": "সুতি জামদানি, সোনালি বুটি বুনন", "fit": "১২ হাত, বহর ৪৬ ইঞ্চি, blouse piece আলাদা দেওয়া", "fabricEn": "Cotton Jamdani, gold buti weave", "fitEn": "12 haat, 46 inch width, blouse piece included", "desc": "সুতি জামদানির বুননে সোনালি বুটি — তাঁতের কাজ, ছাপা নয়, তাই উল্টো পিঠেও নকশা দেখা যাবে। ১২ হাত লম্বা, blouse piece সঙ্গে দেওয়া। মায়ের জন্য বা নিজের উৎসবের সাজে দুটোতেই মানানসই।", "descEn": "Gold buti woven into cotton Jamdani — loom work, not print, so the pattern shows on the reverse too. Twelve haat long with blouse piece included. Suits a gift for mother or your own festival look.", "kw": "jamdani saree জামদানি শাড়ি শাড়ি মেরুন শিউলি shiuli", "photoColor": "মেরুন", "note": "ছবিতে শাড়ির কাপড়, বুনন আর পাড় কাছ থেকে দেখানো হয়েছে — পরা অবস্থার ছবি এখনো যোগ হয়নি।", "noteEn": "The photo shows the fabric, weave and border up close — a worn photo has not been added yet."},
  {"id": 22, "code": "NF-1022", "cat": "saree", "type": "saree", "cats": ["saree", "silk"], "bn": "লাল সিল্ক শাড়ি জরি পাড়", "en": "Red Silk Saree Zari Border", "price": 2970, "old": 3950, "rating": 4.7, "reviews": 3, "stock": 7, "sold": 21, "isNew": false, "img": "assets/crops/p22-card.jpg", "gallery": ["assets/crops/p22-card.jpg", "assets/crops/p22-detail.jpg", "assets/cat-silk.jpg"], "colors": ["লাল"], "sizes": ["১২ হাত"], "gender": "women", "season": "all", "fabric": "সিল্ক, চওড়া সোনালি জরি পাড়", "fit": "১২ হাত, আঁচলে চওড়া জরি পাড়, blouse pieceসহ", "fabricEn": "Silk, wide gold zari border", "fitEn": "12 haat, 46 inch width, blouse piece included", "desc": "লাল সিল্কে চওড়া সোনালি জরি পাড় — কাতান ধাঁচের জাঁক, কিন্তু কাপড়টা তুলনায় হালকা। আঁচলের পাড়টাই সবচেয়ে চোখে পড়ে। বিয়ের অতিথি সাজে বা পূজার সন্ধ্যায় সুন্দর লাগবে।", "descEn": "Wide gold zari border on red silk — katan-style grandeur in a lighter fabric. The anchal border draws the eye first. Lovely for wedding guests or a Puja evening.", "kw": "silk saree সিল্ক শাড়ি শাড়ি লাল কাতান লাল red", "photoColor": "লাল", "note": "ছবিতে শাড়ির কাপড়, বুনন আর পাড় কাছ থেকে দেখানো হয়েছে — পরা অবস্থার ছবি এখনো যোগ হয়নি।", "noteEn": "The photo shows the fabric, weave and border up close — a worn photo has not been added yet."},
  {"id": 23, "code": "NF-1023", "cat": "panjabi", "type": "panjabi", "cats": ["panjabi"], "bn": "সোনালি এমব্রয়ডারি পাঞ্জাবি — আইভরি", "en": "Gold Embroidery Panjabi — Ivory", "price": 1860, "old": 2380, "rating": 4.5, "reviews": 4, "stock": 13, "sold": 42, "isNew": false, "img": "assets/crops/p23-card.jpg", "gallery": ["assets/crops/p23-card.jpg", "assets/crops/p23-detail.jpg", "assets/men-panjabi-1.jpg"], "colors": ["আইভরি", "সাদা"], "sizes": ["S", "M", "L", "XL", "XXL"], "gender": "men", "season": "all", "fabric": "কটন, গলায় সোনালি এমব্রয়ডারি", "fit": "Regular fit, বুক S ৩৮ / M ৪০ / L ৪২ / XL ৪৪ / XXL ৪৬ ইঞ্চি", "fabricEn": "Cotton, gold embroidery at neck", "fitEn": "Regular fit, chest S 38 / M 40 / L 42 / XL 44 / XXL 46 inch", "desc": "আইভরি কটনে গলায় সোনালি এমব্রয়ডারি — ঈদের সকালের চেনা সাজ। বুকের মাপ size অনুযায়ী দেওয়া আছে, নিজের মাপ মিলিয়ে বাছলেই fit ঠিক হবে। কাপড় ঠান্ডা, নামাজের পর সারাদিন পরলেও আরাম।", "descEn": "Gold embroidery at the neck on ivory cotton — the familiar Eid-morning look. Chest measurements are listed by size, so match yours for the right fit. Cool fabric, comfortable all day after prayers.", "kw": "panjabi পাঞ্জাবি আইভরি ঈদ সোনালি gold", "photoColor": "আইভরি"},
  {"id": 24, "code": "NF-1024", "cat": "panjabi", "type": "panjabi", "cats": ["panjabi"], "bn": "কটন পাঞ্জাবি — গাঢ় সবুজ", "en": "Cotton Panjabi — Deep Green", "price": 1680, "old": null, "rating": 4.3, "reviews": 3, "stock": 11, "sold": 28, "isNew": false, "img": "assets/crops/p24-card.jpg", "gallery": ["assets/crops/p24-card.jpg", "assets/crops/p24-detail.jpg", "assets/men-panjabi-2.jpg"], "colors": ["গাঢ় সবুজ"], "sizes": ["S", "M", "L", "XL", "XXL"], "gender": "men", "season": "all", "fabric": "কটন-সিল্ক মিক্স, সাদামাটা বোতাম প্ল্যাকেট", "fit": "Regular fit, লম্বা ৪২–৪৬ ইঞ্চি size অনুযায়ী", "fabricEn": "Cotton-silk mix, plain button placket", "fitEn": "Regular fit, length 42–46 inch by size", "desc": "গাঢ় সবুজ সাদামাটা পাঞ্জাবি, বোতামের প্ল্যাকেটে বাড়তি কাজ নেই — পরিষ্কার, গম্ভীর ভাব। কটন-সিল্ক মিক্সে হালকা ঝলক আছে। জুমা বা অফিসের শুক্রবারে ভালো মানায়।", "descEn": "A plain deep-green panjabi with a clean button placket — neat and sober. The cotton-silk mix has a slight sheen. Right for Jummah or office Fridays.", "kw": "panjabi পাঞ্জাবি সবুজ কটন cotton", "photoColor": "গাঢ় সবুজ"},
  {"id": 25, "code": "NF-1025", "cat": "tshirt", "type": "tshirt", "cats": ["tshirt", "summer"], "bn": "ভারী কটন গেঞ্জি ১৮০ GSM — টিল সবুজ", "en": "Heavy Cotton T-Shirt 180 GSM — Teal Green", "price": 745, "old": 980, "rating": 4.0, "reviews": 3, "stock": 22, "sold": 47, "isNew": true, "img": "assets/crops/p25-card.jpg", "gallery": ["assets/crops/p25-card.jpg", "assets/crops/p25-detail.jpg", "assets/men-tshirt-1.jpg"], "colors": ["টিল সবুজ", "কালো"], "sizes": ["S", "M", "L", "XL", "XXL"], "gender": "men", "season": "summer", "fabric": "১০০% কটন, ১৮০ GSM ভারী কাপড়", "fit": "Regular fit, গোল গলা, হাতা কনুইয়ের উপরে", "fabricEn": "100% cotton, heavy 180 GSM fabric", "fitEn": "Regular fit, round neck", "desc": "১৮০ GSM ভারী কটন — সাধারণ গেঞ্জির চেয়ে কাপড়টা মোটা, গায়ে বসে ভালো আর ধোয়ার পর আকার ধরে রাখে। টিল সবুজ রংটা জিন্সের সঙ্গে সহজে মেলে।", "descEn": "Heavy 180 GSM cotton — thicker than a regular tee, it sits well and keeps its shape after washing. The teal green pairs easily with jeans.", "kw": "tshirt গেঞ্জি 180 gsm টিল ভারী heavy", "photoColor": "টিল সবুজ"},
  {"id": 26, "code": "NF-1026", "cat": "tshirt", "type": "tshirt", "cats": ["tshirt", "summer"], "bn": "কটন গেঞ্জি — ক্রিম", "en": "Cotton T-Shirt — Cream", "price": 715, "old": 880, "rating": 4.0, "reviews": 3, "stock": 19, "sold": 39, "isNew": false, "img": "assets/crops/p26-card.jpg", "gallery": ["assets/crops/p26-card.jpg", "assets/crops/p26-detail.jpg", "assets/men-tshirt-2.jpg"], "colors": ["ক্রিম", "সাদা"], "sizes": ["S", "M", "L", "XL"], "gender": "men", "season": "summer", "fabric": "কটন জার্সি, ১৭০ GSM", "fit": "Slim-regular fit, গোল গলা", "fabricEn": "Cotton jersey, 170 GSM", "fitEn": "Slim-regular fit, round neck", "desc": "ক্রিম রঙের কটন জার্সি, ১৭০ GSM — হালকা আর ভারীর মাঝামাঝি। Slim-regular fit, গায়ে লেগে থাকে না আবার ঢিলাও নয়। সাদার চেয়ে ক্রিমে ময়লা কম চোখে পড়ে।", "descEn": "Cream cotton jersey at 170 GSM — between light and heavy. Slim-regular fit, neither tight nor loose. Cream shows dirt less than white.", "kw": "tshirt গেঞ্জি ক্রিম কটন cotton", "photoColor": "ক্রিম"},
  {"id": 27, "code": "NF-1027", "cat": "hoodie", "type": "hoodie", "cats": ["hoodie", "winter"], "bn": "ফ্লিস হুডি — সেজ সবুজ", "en": "Fleece Hoodie — Sage Green", "price": 1470, "old": 1920, "rating": 3.7, "reviews": 3, "stock": 14, "sold": 35, "isNew": true, "img": "assets/crops/p27-card.jpg", "gallery": ["assets/crops/p27-card.jpg", "assets/crops/p27-detail.jpg", "assets/men-hoodie-1.jpg"], "colors": ["সেজ সবুজ", "কালো"], "sizes": ["S", "M", "L", "XL", "XXL"], "gender": "men", "season": "winter", "fabric": "ফ্লিস কটন, ৩০০ GSM, ভেতরে নরম আস্তর", "fit": "Regular fit, ক্যাঙ্গারু পকেট", "fabricEn": "Fleece cotton, 300 GSM, soft inner lining", "fitEn": "Regular fit, kangaroo pocket", "desc": "সেজ সবুজ ফ্লিস হুডি, ভেতরে নরম আস্তর আর সামনে ক্যাঙ্গারু পকেট। ৩০০ GSM কাপড় শীতের সকাল-সন্ধ্যায় যথেষ্ট গরম। রংটা হালকা বলে ধুলো কম বোঝা যায়।", "descEn": "Sage green fleece hoodie with soft lining and a kangaroo pocket. The 300 GSM fabric is warm enough for winter mornings and evenings, and the light colour hides dust well.", "kw": "hoodie হুডি সেজ শীত ফ্লিস fleece", "photoColor": "সেজ সবুজ"},
  {"id": 28, "code": "NF-1028", "cat": "hoodie", "type": "hoodie", "cats": ["hoodie", "winter"], "bn": "ফ্লিস হুডি — চারকোল", "en": "Fleece Hoodie — Charcoal", "price": 1380, "old": null, "rating": 4.0, "reviews": 3, "stock": 12, "sold": 26, "isNew": false, "img": "assets/crops/p28-card.jpg", "gallery": ["assets/crops/p28-card.jpg", "assets/crops/p28-detail.jpg", "assets/men-hoodie-2.jpg"], "colors": ["চারকোল"], "sizes": ["S", "M", "L", "XL"], "gender": "men", "season": "winter", "fabric": "ফ্লিস কটন, ২৮০ GSM", "fit": "Regular fit, হুডে ড্রস্ট্রিং", "fabricEn": "Fleece cotton, 280 GSM", "fitEn": "Regular fit, drawstring hood", "desc": "চারকোল রঙের ফ্লিস হুডি, হুডে ড্রস্ট্রিং। গাঢ় রং বলে সব প্যান্টের সঙ্গে চলে, আর ময়লা চোখে পড়ে কম। ২৮০ GSM — হালকা শীতে একটাই যথেষ্ট।", "descEn": "Charcoal fleece hoodie with a drawstring hood. The dark shade goes with every pant and hides dirt. At 280 GSM, one layer is enough for mild winter.", "kw": "hoodie হুডি চারকোল শীত ফ্লিস fleece", "photoColor": "চারকোল"},
  {"id": 29, "code": "NF-1029", "cat": "pant", "type": "pant", "cats": ["pant"], "bn": "স্লিম ফিট চিনো প্যান্ট — বেইজ", "en": "Slim Fit Chino Pant — Beige", "price": 1280, "old": 1640, "rating": 3.7, "reviews": 3, "stock": 15, "sold": 31, "isNew": false, "img": "assets/crops/p29-card.jpg", "gallery": ["assets/crops/p29-card.jpg", "assets/crops/p29-detail.jpg", "assets/men-pant-1.jpg"], "colors": ["বেইজ", "নেভি"], "sizes": ["28", "30", "32", "34", "36"], "gender": "men", "season": "all", "fabric": "স্ট্রেচ কটন টুইল, ২% স্প্যানডেক্স", "fit": "Slim fit, কোমর ২৮–৩৬ ইঞ্চি", "fabricEn": "Stretch cotton twill, 2% spandex", "fitEn": "Slim fit, waist 28–36 inch", "desc": "বেইজ চিনো, স্ট্রেচ কটন টুইল — বসলে বা সিঁড়ি উঠলে টান লাগে না। Slim fit হলেও কোমরে ঠিকঠাক বসে। শার্ট, পোলো, গেঞ্জি — তিনটের সঙ্গেই মানায়।", "descEn": "Beige chinos in stretch cotton twill — no pulling when you sit or climb stairs. Slim fit that still sits right at the waist, and pairs with shirts, polos and tees.", "kw": "pant প্যান্ট চিনো বেইজ স্লিম slim", "photoColor": "বেইজ"},
  {"id": 30, "code": "NF-1030", "cat": "pant", "type": "pant", "cats": ["pant"], "bn": "টেইলর্ড ফরমাল প্যান্ট — নেভি", "en": "Tailored Formal Pant — Navy", "price": 1190, "old": 1320, "rating": 4.5, "reviews": 2, "stock": 14, "sold": 23, "isNew": false, "img": "assets/crops/p30-card.jpg", "gallery": ["assets/crops/p30-card.jpg", "assets/crops/p30-detail.jpg", "assets/men-pant-2.jpg"], "colors": ["নেভি", "কালো"], "sizes": ["28", "30", "32", "34", "36"], "gender": "men", "season": "all", "fabric": "কটন গ্যাবার্ডিন, ভাঁজ ধরে রাখে", "fit": "Regular fit, কোমর ২৮–৩৬ ইঞ্চি", "fabricEn": "Cotton gabardine, holds crease", "fitEn": "Regular fit, waist 28–36 inch", "desc": "নেভি ফরমাল প্যান্ট, গ্যাবার্ডিন কাপড়ে ভাঁজ ধরে থাকে সারাদিন। অফিস বা ইন্টারভিউয়ের জন্য পরিষ্কার সাজ। কোমর ২৮ থেকে ৩৬ পর্যন্ত size আছে।", "descEn": "Navy formal trousers in gabardine that holds its crease all day. A clean look for office or interviews, in waist sizes 28 to 36.", "kw": "pant প্যান্ট ফরমাল নেভি টেইলর্ড tailored", "photoColor": "নেভি"},
  {"id": 31, "code": "NF-1031", "cat": "saree", "type": "saree", "cats": ["saree", "bridal"], "bn": "বকুল ব্রাইডাল শাড়ি — মেরুন সোনালি", "en": "Bokul Bridal Saree — Maroon Gold", "price": 6860, "old": 9200, "rating": 4.0, "reviews": 1, "stock": 2, "sold": 5, "isNew": false, "img": "assets/crops/p31-card.jpg", "gallery": ["assets/crops/p31-card.jpg", "assets/crops/p31-detail.jpg", "assets/banner-2.jpg"], "colors": ["মেরুন"], "sizes": ["১২ হাত"], "gender": "women", "season": "all", "fabric": "ব্রাইডাল সিল্ক, ভারী সোনালি জরি কাজ", "fit": "১২ হাত, ভারী পাড় ও আঁচল, blouse pieceসহ", "fabricEn": "Bridal silk, heavy gold zari work", "fitEn": "12 haat, 46 inch width, blouse piece included", "desc": "ব্রাইডাল সিল্কে ভারী সোনালি জরির কাজ — বিয়ের শাড়ি হিসেবে পাড় আর আঁচল দুটোতেই জাঁক। ১২ হাত, blouse piece সঙ্গে আছে। ওজনটা ভারী কাজের কারণে একটু বেশি, আগে থেকে জানিয়ে রাখলাম।", "descEn": "Heavy gold zari on bridal silk — grandeur on both border and anchal, as a wedding saree should have. Twelve haat with blouse piece included. Slightly heavy because of the work, stated upfront.", "kw": "bridal saree ব্রাইডাল শাড়ি শাড়ি বিয়ে বকুল bokul", "photoColor": "মেরুন", "note": "ছবিতে বসা অবস্থায় কাজটা দেখানো হয়েছে — পুরো শাড়ি পরা ছবি এখনো যোগ হয়নি।", "noteEn": "The photo shows the work while seated — a full worn photo has not been added yet."},
  {"id": 32, "code": "NF-1032", "cat": "three", "type": "three", "cats": ["three"], "bn": "ঈদ কালেকশন থ্রি পিস — মেরুন", "en": "Eid Collection Three Piece — Maroon", "price": 2760, "old": 3420, "rating": 5.0, "reviews": 1, "stock": 8, "sold": 13, "isNew": true, "img": "assets/crops/p32-card.jpg", "gallery": ["assets/crops/p32-card.jpg", "assets/crops/p32-detail.jpg", "assets/banner-1.jpg"], "colors": ["মেরুন", "টিল"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "all", "fabric": "জর্জেট-কটন মিক্স, পাড়ে এমব্রয়ডারি", "fit": "কামিজ ৪৬ ইঞ্চি, ওড়না ২.৫ গজ", "fabricEn": "Georgette-cotton mix, embroidered border", "fitEn": "Kamiz 46 inch, 2.5-yard dupatta", "desc": "ঈদের জন্য জর্জেট-কটন মিক্স থ্রি পিস, পাড়ে এমব্রয়ডারি। মেরুন রংটা উৎসবের আলোতে সবচেয়ে সুন্দর লাগে। ওড়না আড়াই গজ, সালোয়ারসহ পুরো সেট।", "descEn": "A georgette-cotton three piece for Eid with embroidery on the border. Maroon looks its best in festival light. Full set with salwar and 2.5-yard dupatta.", "kw": "three piece থ্রি পিস ঈদ মেরুন ঈদ eid", "photoColor": "মেরুন"},
  {"id": 33, "code": "NF-1033", "cat": "pajama", "type": "pajama", "cats": ["pajama", "summer"], "bn": "কটন পাইজামা — টিল সবুজ", "en": "Cotton Pajama — Teal Green", "price": 545, "old": 890, "rating": 4.5, "reviews": 4, "stock": 24, "sold": 52, "isNew": false, "img": "assets/crops/p33-card.jpg", "gallery": ["assets/crops/p33-card.jpg", "assets/crops/p33-detail.jpg", "assets/men-pajama-1.jpg"], "colors": ["টিল সবুজ", "নেভি"], "sizes": ["S", "M", "L", "XL", "XXL"], "gender": "men", "season": "summer", "fabric": "নরম কটন, ঘাম শোষণ করে", "fit": "Elastic কোমর, ড্রস্ট্রিং, Regular fit", "fabricEn": "Soft absorbent cotton", "fitEn": "Elastic waist, drawstring, regular fit", "desc": "টিল সবুজ নরম কটন পাইজামা, elastic কোমর আর ড্রস্ট্রিং দুটোই আছে। ঘাম শোষণ করে বলে গরমের রাতে আরাম। বাসার পোশাক হলেও সেলাইটা মজবুত করে করা।", "descEn": "Soft teal cotton pajama with both elastic waist and drawstring. Absorbent cotton keeps summer nights comfortable, and the stitching is sturdy for home wear.", "kw": "pajama পাইজামা টিল কটন cotton", "photoColor": "টিল সবুজ"},
  {"id": 34, "code": "NF-1034", "cat": "pajama", "type": "pajama", "cats": ["pajama"], "bn": "কটন পাইজামা — রয়্যাল নীল", "en": "Cotton Pajama — Royal Blue", "price": 625, "old": null, "rating": 4.5, "reviews": 2, "stock": 18, "sold": 24, "isNew": false, "img": "assets/crops/p34-card.jpg", "gallery": ["assets/crops/p34-card.jpg", "assets/crops/p34-detail.jpg", "assets/men-pajama-2.jpg"], "colors": ["নীল", "ধূসর"], "sizes": ["S", "M", "L", "XL"], "gender": "men", "season": "summer", "fabric": "কটন মিক্স, একটু ভারী কাপড়", "fit": "Elastic কোমর, আরামদায়ক Regular fit", "fabricEn": "Cotton mix, slightly heavier fabric", "fitEn": "Elastic waist, comfortable regular fit", "desc": "রয়্যাল নীল কটন মিক্স পাইজামা, কাপড়টা একটু ভারী — শীতের রাতে বা এসি ঘরে ভালো লাগে। elastic কোমর, টানাটানি ছাড়াই পরা যায়।", "descEn": "Royal blue cotton-mix pajama in a slightly heavier fabric — good for winter nights or air-conditioned rooms. Elastic waist, easy to wear.", "kw": "pajama পাইজামা নীল কটন cotton", "photoColor": "নীল"},
  {"id": 35, "code": "NF-1035", "cat": "winter", "type": "winter", "cats": ["winter"], "bn": "শীতের সোয়েটার — ক্রিম নিট", "en": "Winter Sweater — Cream Knit", "price": 1670, "old": 2140, "rating": 3.5, "reviews": 2, "stock": 9, "sold": 17, "isNew": true, "img": "assets/crops/p35-card.jpg", "gallery": ["assets/crops/p35-card.jpg", "assets/crops/p35-detail.jpg", "assets/men-sweater-1.jpg"], "colors": ["ক্রিম", "ধূসর"], "sizes": ["S", "M", "L", "XL", "XXL"], "gender": "men", "season": "winter", "fabric": "নিট উল-মিক্স, গায়ে চুলকায় না এমন আস্তর", "fit": "Regular fit, গোল গলা", "fabricEn": "Knit wool-mix with soft lining", "fitEn": "Regular fit, round neck", "desc": "ক্রিম নিট সোয়েটার, গায়ে চুলকায় না এমন আস্তর দেওয়া। গোল গলা, শার্টের উপরেও পরা যায়। শীতের প্রতিদিনের সাজে হালকা রংটা পরিষ্কার ভাব আনে।", "descEn": "Cream knit sweater with a non-itchy lining. Round neck, layers well over a shirt. The light colour brings a clean feel to everyday winter wear.", "kw": "sweater শীত সোয়েটার ক্রিম শীতের winter", "photoColor": "ক্রিম"},
  {"id": 36, "code": "NF-1036", "cat": "winter", "type": "winter", "cats": ["winter"], "bn": "শীতের জ্যাকেট — চারকোল", "en": "Winter Jacket — Charcoal", "price": 2450, "old": 3180, "rating": 4.5, "reviews": 2, "stock": 8, "sold": 15, "isNew": false, "img": "assets/crops/p36-card.jpg", "gallery": ["assets/crops/p36-card.jpg", "assets/crops/p36-detail.jpg", "assets/men-jacket-1.jpg"], "colors": ["চারকোল", "কালো"], "sizes": ["S", "M", "L", "XL", "XXL"], "gender": "men", "season": "winter", "fabric": "প্যাডেড জ্যাকেট কাপড়, ভেতরে ফ্লিস আস্তর", "fit": "Regular fit, সামনে জিপার ও দুই পকেট", "fabricEn": "Padded jacket fabric, fleece lining", "fitEn": "Regular fit, front zip and two pockets", "desc": "চারকোল প্যাডেড জ্যাকেট, ভেতরে ফ্লিস আস্তর, সামনে জিপার আর দুই পকেট। হুডির চেয়ে বেশি গরম, বাইক বা ভোরের যাতায়াতে কাজে লাগে। বৃষ্টির জন্য নয়, শীত আটকানোর জন্য।", "descEn": "Charcoal padded jacket with fleece lining, front zip and two pockets. Warmer than a hoodie — useful for bike rides and early commutes. Made for cold, not rain.", "kw": "jacket শীত জ্যাকেট চারকোল শীতের winter", "photoColor": "চারকোল"},
  {"id": 37, "code": "NF-1037", "cat": "summer", "type": "kurti", "cats": ["summer", "kurti"], "bn": "পাতাবাহার গরমের হালকা কুর্তি — সেজ সবুজ", "en": "Patabahar Light Summer Kurti — Sage Green", "price": 1250, "old": 1580, "rating": 3.5, "reviews": 2, "stock": 12, "sold": 19, "isNew": true, "img": "assets/crops/p37-card.jpg", "gallery": ["assets/crops/p37-card.jpg", "assets/crops/p37-detail.jpg", "assets/women-summer-1.jpg"], "colors": ["সেজ সবুজ", "সাদা"], "sizes": ["S", "M", "L", "XL"], "gender": "women", "season": "summer", "fabric": "হালকা কটন, বুকে সাদা এমব্রয়ডারি", "fit": "ঢিলেঢালা fit, কুর্তি ৪২ ইঞ্চি", "fabricEn": "Light cotton, white chest embroidery", "fitEn": "Relaxed fit, kurti 42 inch", "desc": "সেজ সবুজ হালকা কটন কুর্তি, বুকে সাদা এমব্রয়ডারি। ঢিলেঢালা fit বলে গরমে বাতাস চলাচল করে। বাজারে যাওয়া থেকে বিকেলের হাঁটা — সবখানেই আরাম।", "descEn": "Light sage cotton kurti with white chest embroidery. The relaxed fit lets air move in the heat — comfortable from market trips to evening walks.", "kw": "summer kurti গরম কুর্তি সেজ পাতাবাহার patabahar", "photoColor": "সেজ সবুজ"},
  {"id": 38, "code": "NF-1038", "cat": "tshirt", "type": "tshirt", "cats": ["tshirt", "summer"], "bn": "হালকা কটন গেঞ্জি ১৬০ GSM — সবুজ", "en": "Light Cotton T-Shirt 160 GSM — Green", "price": 590, "old": 990, "rating": 4.0, "reviews": 4, "stock": 26, "sold": 58, "isNew": false, "img": "assets/crops/p38-card.jpg", "gallery": ["assets/crops/p38-card.jpg", "assets/crops/p38-detail.jpg", "assets/men-tshirt-3.jpg"], "colors": ["সবুজ", "সাদা"], "sizes": ["S", "M", "L", "XL", "XXL"], "gender": "men", "season": "summer", "fabric": "পাতলা কটন, ১৬০ GSM — গরমের জন্য হালকা", "fit": "Regular fit, গোল গলা", "fabricEn": "Thin cotton, 160 GSM — light for summer", "fitEn": "Regular fit, round neck", "desc": "১৬০ GSM পাতলা কটন গেঞ্জি — প্রচণ্ড গরমের দিনের জন্য হালকা কাপড়। সবুজ রংটা রোদে ফিকে লাগে না সহজে। দামে সবচেয়ে কম পণ্যগুলোর একটা, দুটো নিলে delivery ফ্রি।", "descEn": "Thin 160 GSM cotton tee — light fabric for the hottest days. The green does not fade easily in the sun. One of our lowest-priced items; take two for free delivery.", "kw": "tshirt গেঞ্জি 160 gsm সবুজ গরম হালকা light", "photoColor": "সবুজ"}
];

// পণ্য কোনো category-তে আছে কিনা (filter/count/related — সব জায়গায় এটাই)
const productInCat = (p, catId) => catId === "all" || (p.cats || [p.cat]).includes(catId);
const catProductCount = catId => PRODUCTS.filter(p => productInCat(p, catId)).length;

// রঙের English নাম (English version-এ বাংলা কমানোর জন্য)
const COLOR_EN = {"মেরুন":"Maroon","সবুজ":"Green","গাঢ় সবুজ":"Deep Green","টিল":"Teal","টিল সবুজ":"Teal Green",
  "নীল":"Blue","রয়্যাল নীল":"Royal Blue","নেভি":"Navy","গোলাপি":"Pink","সাদা":"White","ক্রিম":"Cream","আইভরি":"Ivory","লাল":"Red",
  "হলুদ":"Yellow","সোনালি":"Gold","কালো":"Black","ধূসর":"Grey","চারকোল":"Charcoal","বেইজ":"Beige",
  "অলিভ":"Olive","সেজ সবুজ":"Sage Green","শ্যাম্পেন":"Champagne","আকাশি":"Sky Blue","সাধারণ":"Standard"};
const colorEn = c => COLOR_EN[c] || c;

// যত্নের লেখা কাপড় অনুযায়ী — সিল্ক/জরি আর হুডি/নিটের যত্ন এক নয়
function careFor(p){
  const f = (p.fabric || "") + " " + (p.type || p.cat || "");
  const alt = (p.id || 0) % 2 === 0;
  if (/সিল্ক|জরি|ভেলভেট|জামদানি|অর্গানজা|শিফন|জর্জেট|saree|bridal|gown/.test(f))
    return alt
      ? { care:"ভারী কাজের পোশাক — dry clean করালে কাজ আর রং সবচেয়ে ভালো থাকে। বাসায় ধুলে ঠান্ডা পানিতে আলাদা, হালকা হাতে।",
          careEn:"Heavy-work garment — dry cleaning keeps the work and colour best. At home, wash separately in cold water, gently." }
      : { care:"উল্টো করে ছায়ায় শুকান, কাজের উপর সরাসরি আয়রন বসাবেন না — পাতলা সুতি কাপড় উপরে দিয়ে কম তাপে আয়রন করুন।",
          careEn:"Dry inside-out in shade. Never iron directly on the work — use low heat with a thin cotton cloth on top." };
  if (/ফ্লিস|নিট|উল|hoodie|winter/.test(f))
    return alt
      ? { care:"ঠান্ডা পানিতে উল্টো করে ধুয়ে সমতল জায়গায় শুকান — ঝুলিয়ে শুকালে আকার বদলে যেতে পারে।",
          careEn:"Wash inside-out in cold water and dry flat — hanging can change the shape." }
      : { care:"হালকা ডিটারজেন্টে ধুয়ে ছায়ায় শুকান। বেশি তাপে আয়রন করবেন না, নিট/ফ্লিসে আকার বদলে যায়।",
          careEn:"Wash with mild detergent, dry in shade. Avoid high iron heat — knit and fleece can change shape." };
  if (/tshirt|pajama|pant/.test(f))
    return alt
      ? { care:"প্রতিদিনের কাপড় — মেশিনে ধোয়া যাবে, তবে রং ধরে রাখতে উল্টো করে ধোন।",
          careEn:"Everyday fabric — machine washable; turn inside-out to keep the colour." }
      : { care:"হালকা ডিটারজেন্টে ধুয়ে রোদে শুকানো যাবে। প্রথম ধোয়ায় আলাদা ধুন, হালকা রং উঠতে পারে।",
          careEn:"Wash with mild detergent; sun-drying is fine. Wash separately the first time." };
  return alt
    ? { care:"হালকা ডিটারজেন্টে আলাদা করে ধুয়ে ছায়ায় শুকান, রং অনেকদিন ঠিক থাকবে।",
        careEn:"Wash separately with mild detergent and dry in shade to keep the colour." }
    : { care:"ঠান্ডা পানিতে ধুয়ে উল্টো করে শুকান। সরাসরি রোদে বেশিক্ষণ রাখলে রং ফিকে হতে পারে।",
        careEn:"Wash in cold water, dry inside-out. Long direct sun can fade the colour." };
}

// পণ্যের বিস্তারিত তথ্য — প্রতিটা পণ্যের নিজের fabric/fit/care (BN + EN)
function productSpec(p){
  const c = careFor(p);
  return { fabric: p.fabric || "কাপড়ের তথ্য শীঘ্রই যোগ হবে", fit: p.fit || "Regular fit",
    fabricEn: p.fabricEn || "Fabric details coming soon", fitEn: p.fitEn || "Regular fit",
    care: c.care, careEn: c.careEn,
    specNote:"কাপড় ও মাপের তথ্য Demo data — আসল দোকানে client-এর মাপ বসবে।",
    specNoteEn:"Fabric and measurement details are demo data — real measurements will replace them." };
}

// বিবরণ: প্রতিটা পণ্যের নিজের desc; একাধিক রং থাকলে ছবির রং নিয়ে সৎ note
// (অন্য রঙের ছবি এখনো নেই — আসল ছবি এলে note-টা নিজে থেকেই বদলাতে হবে)
function productDesc(p) {
  const sp = productSpec(p);
  const fallbackBn = p.bn + " — কাপড়: " + sp.fabric + "। মাপ: " + sp.fit + "।";
  const fallbackEn = p.en + " — Fabric: " + sp.fabricEn + ". Fit: " + sp.fitEn + ".";
  let colorBn = "", colorEn2 = "";
  if ((p.colors || []).length > 1) {
    const shown = p.photoColor || p.colors[0];
    const others = p.colors.filter(c => c !== shown);
    const v = (p.id || 0) % 3;
    colorBn = [
      " ছবিতে " + shown + " রংটা দেখানো হয়েছে; " + others.join(", ") + " রঙের ছবি এখনো যোগ হয়নি, order-এর সময় রংটা confirm করে নেবেন।",
      " মনে রাখবেন, ছবিটা " + shown + " রঙের — " + others.join(", ") + " বাছলে delivery-র সময় রং দেখে সিদ্ধান্ত নিতে পারবেন।",
      " " + others.join(", ") + " রংও পাবেন, তবে ওই রঙের ছবি এখনো তোলা হয়নি; ছবিতে আছে " + shown + "।"
    ][v];
    colorEn2 = [
      " The photo shows " + colorEn(shown) + "; photos of " + others.map(colorEn).join(", ") + " are not added yet — please confirm the colour when ordering.",
      " Note the photo is the " + colorEn(shown) + " colour — if you choose " + others.map(colorEn).join(", ") + ", you can check the colour at delivery before paying.",
      " Also available in " + others.map(colorEn).join(", ") + ", but that colour has no photo yet; the photo shows " + colorEn(shown) + "."
    ][v];
  }
  return {
    bn: (p.desc || fallbackBn) + colorBn + (p.note ? " " + p.note : ""),
    en: (p.descEn || fallbackEn) + colorEn2 + (p.noteEn ? " " + p.noteEn : "")
  };
}

// Home-এর বাছাই করা Demo review (আসল review নয় — তারিখসহ Demo চিহ্নিত)
const DEMO_REVIEWS = [
  { name:"রুমানা আক্তার", nameEn:"Rumana Akter", stars:5, gender:"women", cat:"three",
    product:"গুলবাহার মেরুন এমব্রয়ডারি থ্রি পিস", productEn:"Gulbahar Maroon Embroidery Three Piece",
    date:"২ সপ্তাহ আগে • Demo রিভিউ", dateEn:"2 weeks ago • Demo review",
    text:"ছবির মতোই এসেছে, কাপড় নরম। ওড়নাটা লম্বা, মাথায় দিতেও সুবিধা।",
    textEn:"Arrived like the photo, soft fabric. The dupatta is long and works on the head too." },
  { name:"আরিফুল ইসলাম", nameEn:"Ariful Islam", stars:4, gender:"men", cat:"panjabi",
    product:"সোনালি এমব্রয়ডারি পাঞ্জাবি — আইভরি", productEn:"Gold Embroidery Panjabi — Ivory",
    date:"২ সপ্তাহ আগে • Demo রিভিউ", dateEn:"2 weeks ago • Demo review",
    text:"কাজটা সুন্দর, তবে L size একটু ঢিলা হয়েছে। Exchange করে M নিয়েছি, ঝামেলা হয়নি।",
    textEn:"Nice work, but size L was loose. Exchanged for M without hassle." },
  { name:"ফারহানা ইসলাম", nameEn:"Farhana Islam", stars:4, gender:"women", cat:"kurti",
    product:"কামিনী গোলাপি এমব্রয়ডারি কুর্তি", productEn:"Kamini Pink Embroidery Kurti",
    date:"১ সপ্তাহ আগে • Demo রিভিউ", dateEn:"1 week ago • Demo review",
    text:"রংটা ছবির চেয়ে সামান্য গাঢ় মনে হয়েছে, তবে কাপড় আর সেলাই ভালো।",
    textEn:"The colour looks slightly deeper than the photo, but fabric and stitching are good." },
  { name:"তানভীর হাসান", nameEn:"Tanvir Hasan", stars:3, gender:"men", cat:"hoodie",
    product:"ফ্লিস হুডি — সেজ সবুজ", productEn:"Fleece Hoodie — Sage Green",
    date:"৩ সপ্তাহ আগে • Demo রিভিউ", dateEn:"3 weeks ago • Demo review",
    text:"হুডি গরম আছে, কিন্তু delivery পেতে ৪ দিন লেগেছে। আগে জানালে ভালো হতো।",
    textEn:"The hoodie is warm, but delivery took 4 days. Advance notice would help." },
  { name:"মাহমুদা খাতুন", nameEn:"Mahmuda Khatun", stars:5, gender:"women", cat:"saree",
    product:"শিউলি মেরুন জামদানি শাড়ি, সোনালি বুটি", productEn:"Shiuli Maroon Jamdani Saree, Gold Buti",
    date:"২ সপ্তাহ আগে • Demo রিভিউ", dateEn:"2 weeks ago • Demo review",
    text:"বুননটা সত্যিই সুন্দর, মায়ের জন্য নিয়েছিলাম, খুব খুশি হয়েছেন।",
    textEn:"The weaving is truly beautiful. Bought it for my mother — she loved it." },
  { name:"নুসরাত জাহান", nameEn:"Nusrat Jahan", stars:5, gender:"women", cat:"three",
    product:"অপরাজিতা টিল থ্রি পিস", productEn:"Aparajita Teal Three Piece",
    date:"১ মাস আগে • Demo রিভিউ", dateEn:"1 month ago • Demo review",
    text:"Cash on delivery থাকায় নিশ্চিন্তে order করেছি। পণ্য দেখে তারপর টাকা দিয়েছি।",
    textEn:"Ordered without worry thanks to cash on delivery. Checked first, then paid." }
];

// ধরন অনুযায়ী review pool (১১ ধরন × ৪ = ৪৪টা আলাদা Demo review)
const REVIEW_POOL = {
 "three": [
  {
   "name": "রুমানা আক্তার",
   "nameEn": "Rumana Akter",
   "stars": 5,
   "date": "২ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "2 weeks ago • Demo review",
   "text": "ছবির মতোই এসেছে, কাপড় নরম। ওড়নাটা লম্বা, মাথায় দিতেও সুবিধা।",
   "textEn": "Arrived like the photo, soft fabric. The dupatta is long and works on the head too."
  },
  {
   "name": "নুসরাত জাহান",
   "nameEn": "Nusrat Jahan",
   "stars": 5,
   "date": "১ মাস আগে • Demo রিভিউ",
   "dateEn": "1 month ago • Demo review",
   "text": "Cash on delivery থাকায় নিশ্চিন্তে order করেছি। পণ্য দেখে তারপর টাকা দিয়েছি।",
   "textEn": "Ordered without worry thanks to cash on delivery. Checked first, then paid."
  },
  {
   "name": "সুমাইয়া রহমান",
   "nameEn": "Sumaiya Rahman",
   "stars": 4,
   "date": "৩ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "3 weeks ago • Demo review",
   "text": "সেলাই পরিষ্কার, তবে সালোয়ারটা আমার জন্য একটু লম্বা হয়েছে। দর্জি দিয়ে ঠিক করে নিয়েছি।",
   "textEn": "Clean stitching, but the salwar was a bit long for me. Got it adjusted by a tailor."
  },
  {
   "name": "তাসনিম হক",
   "nameEn": "Tasnim Haque",
   "stars": 4,
   "date": "৫ দিন আগে • Demo রিভিউ",
   "dateEn": "5 days ago • Demo review",
   "text": "রং সুন্দর, কাপড়ও ভালো। শুধু delivery পেতে ৩ দিন লেগেছে, আরেকটু তাড়াতাড়ি হলে ভালো হতো।",
   "textEn": "Nice colour and fabric. Delivery took 3 days though — faster would be better."
  }
 ],
 "kurti": [
  {
   "name": "ফারহানা ইসলাম",
   "nameEn": "Farhana Islam",
   "stars": 4,
   "date": "১ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "1 week ago • Demo review",
   "text": "রংটা ছবির চেয়ে সামান্য গাঢ় মনে হয়েছে, তবে কাপড় আর সেলাই ভালো।",
   "textEn": "The colour looks slightly deeper than the photo, but fabric and stitching are good."
  },
  {
   "name": "মারিয়া আক্তার",
   "nameEn": "Maria Akter",
   "stars": 5,
   "date": "২ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "2 weeks ago • Demo review",
   "text": "সারাদিন অফিসে পরেও আরাম পেয়েছি। ধোয়ার পর রং ওঠেনি।",
   "textEn": "Comfortable through a full office day. Colour did not fade after washing."
  },
  {
   "name": "রাবেয়া খাতুন",
   "nameEn": "Rabeya Khatun",
   "stars": 4,
   "date": "১ মাস আগে • Demo রিভিউ",
   "dateEn": "1 month ago • Demo review",
   "text": "fit ঠিক আছে, হাতা একটু লম্বা। পরেরবার এক size ছোট নেব।",
   "textEn": "Fit is fine, sleeves a little long. Will take one size smaller next time."
  },
  {
   "name": "ইশরাত জাহান",
   "nameEn": "Ishrat Jahan",
   "stars": 3,
   "date": "৩ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "3 weeks ago • Demo review",
   "text": "কাপড় ভালো, কিন্তু প্যাকেটটা ছেঁড়া অবস্থায় এসেছিল। পণ্য ঠিক ছিল বলে রেখে দিয়েছি।",
   "textEn": "Fabric is good, but the packet arrived torn. Kept it since the product was fine."
  }
 ],
 "gown": [
  {
   "name": "আফরিন সুলতানা",
   "nameEn": "Afrin Sultana",
   "stars": 5,
   "date": "২ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "2 weeks ago • Demo review",
   "text": "অনুষ্ঠানে সবাই জিজ্ঞেস করেছে কোথা থেকে নিয়েছি। ঝুলটা সত্যিই সুন্দর।",
   "textEn": "Everyone at the event asked where I got it. The drape is truly beautiful."
  },
  {
   "name": "দীপা রানী",
   "nameEn": "Dipa Rani",
   "stars": 4,
   "date": "১ মাস আগে • Demo রিভিউ",
   "dateEn": "1 month ago • Demo review",
   "text": "দেখতে দারুণ, তবে লম্বা বেশি বলে হিল পরতে হয়েছে। মাপ দেখে নেবেন।",
   "textEn": "Looks great, but it is long — I needed heels. Check the length before ordering."
  },
  {
   "name": "সাবরিনা ইয়াসমিন",
   "nameEn": "Sabrina Yasmin",
   "stars": 4,
   "date": "৪ দিন আগে • Demo রিভিউ",
   "dateEn": "4 days ago • Demo review",
   "text": "কাজটা ছবির মতোই। কোমরে একটু ঢিলা ছিল, ফিতা দিয়ে ঠিক হয়েছে।",
   "textEn": "The work matches the photo. Slightly loose at the waist, fixed with the tie."
  },
  {
   "name": "হুমায়রা কবির",
   "nameEn": "Humayra Kabir",
   "stars": 5,
   "date": "৩ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "3 weeks ago • Demo review",
   "text": "ছবি তোলার জন্য নিয়েছিলাম, প্রতিটা ছবিতেই সুন্দর এসেছে।",
   "textEn": "Bought it for a photoshoot — it looked beautiful in every shot."
  }
 ],
 "bridal": [
  {
   "name": "শারমিন সুলতানা",
   "nameEn": "Sharmin Sultana",
   "stars": 5,
   "date": "১ মাস আগে • Demo রিভিউ",
   "dateEn": "1 month ago • Demo review",
   "text": "কাজের ঘনত্ব দেখে মা খুব খুশি। বিয়ের দিনের জন্য একদম ঠিকঠাক।",
   "textEn": "My mother loved the density of the work. Perfect for the wedding day."
  },
  {
   "name": "আনিকা রহমান",
   "nameEn": "Anika Rahman",
   "stars": 5,
   "date": "২ মাস আগে • Demo রিভিউ",
   "dateEn": "2 months ago • Demo review",
   "text": "ভারী হলেও পরতে আরাম ছিল। ছবিতে যেমন, সামনেও তেমনই জাঁকজমক।",
   "textEn": "Heavy but comfortable to wear. As grand in person as in the photo."
  },
  {
   "name": "রোকসানা বেগম",
   "nameEn": "Roksana Begum",
   "stars": 4,
   "date": "৩ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "3 weeks ago • Demo review",
   "text": "সুন্দর, তবে ওজন বেশি বলে সারাদিন পরে থাকা কষ্ট। অনুষ্ঠানের জন্য ঠিক আছে।",
   "textEn": "Beautiful, but the weight makes all-day wear hard. Fine for the ceremony."
  },
  {
   "name": "ফাহমিদা নাসরিন",
   "nameEn": "Fahmida Nasrin",
   "stars": 4,
   "date": "১ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "1 week ago • Demo review",
   "text": "সাইজ বদলাতে হয়েছিল, exchange-এ ঝামেলা হয়নি। কাজটা মনমতো।",
   "textEn": "Had to change the size — exchange was hassle-free. The work is lovely."
  }
 ],
 "saree": [
  {
   "name": "মাহমুদা খাতুন",
   "nameEn": "Mahmuda Khatun",
   "stars": 5,
   "date": "২ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "2 weeks ago • Demo review",
   "text": "বুননটা সত্যিই সুন্দর, মায়ের জন্য নিয়েছিলাম, খুব খুশি হয়েছেন।",
   "textEn": "The weaving is truly beautiful. Bought it for my mother — she loved it."
  },
  {
   "name": "কাজী রুমানা",
   "nameEn": "Kazi Rumana",
   "stars": 5,
   "date": "১ মাস আগে • Demo রিভিউ",
   "dateEn": "1 month ago • Demo review",
   "text": "পাড়ের কাজ কাছ থেকে দেখলে আরো সুন্দর। blouse piece-টাও যথেষ্ট বড়।",
   "textEn": "The border work is even prettier up close. The blouse piece is generous too."
  },
  {
   "name": "নাহিদা আক্তার",
   "nameEn": "Nahida Akter",
   "stars": 4,
   "date": "৫ দিন আগে • Demo রিভিউ",
   "dateEn": "5 days ago • Demo review",
   "text": "শাড়ি ভালো, তবে প্রথম ধোয়ায় হালকা রং উঠেছে। আলাদা ধুতে হবে।",
   "textEn": "Good saree, though a little colour came out in the first wash. Wash separately."
  },
  {
   "name": "সেলিনা পারভীন",
   "nameEn": "Selina Parvin",
   "stars": 4,
   "date": "৩ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "3 weeks ago • Demo review",
   "text": "লম্বা ঠিক ১২ হাতই আছে, কুঁচি সুন্দর পড়ে। দাম অনুযায়ী ভালো।",
   "textEn": "Exactly 12 haat, pleats fall nicely. Good for the price."
  }
 ],
 "panjabi": [
  {
   "name": "আরিফুল ইসলাম",
   "nameEn": "Ariful Islam",
   "stars": 4,
   "date": "২ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "2 weeks ago • Demo review",
   "text": "কাজটা সুন্দর, তবে L size একটু ঢিলা হয়েছে। Exchange করে M নিয়েছি, ঝামেলা হয়নি।",
   "textEn": "Nice work, but size L was loose. Exchanged for M without hassle."
  },
  {
   "name": "মো. সাকিব হাসান",
   "nameEn": "Md. Sakib Hasan",
   "stars": 5,
   "date": "১ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "1 week ago • Demo review",
   "text": "ঈদের দিন পরেছি, কাপড় ঠান্ডা আর আরামদায়ক। গলার কাজটা পরিষ্কার।",
   "textEn": "Wore it on Eid — cool, comfortable fabric. The neck work is clean."
  },
  {
   "name": "ইমরান হোসেন",
   "nameEn": "Imran Hossain",
   "stars": 4,
   "date": "১ মাস আগে • Demo রিভিউ",
   "dateEn": "1 month ago • Demo review",
   "text": "fit ভালো, শুধু হাতা আধা ইঞ্চি লম্বা। বাকি সব ঠিকঠাক।",
   "textEn": "Good fit, sleeves half an inch long. Everything else is fine."
  },
  {
   "name": "রাকিবুল ইসলাম",
   "nameEn": "Rakibul Islam",
   "stars": 5,
   "date": "৩ দিন আগে • Demo রিভিউ",
   "dateEn": "3 days ago • Demo review",
   "text": "বাবার জন্য নিয়েছিলাম, উনি খুব খুশি। আবার order করব।",
   "textEn": "Bought it for my father — he is very happy. Will order again."
  }
 ],
 "tshirt": [
  {
   "name": "তানজিদ রহমান",
   "nameEn": "Tanjid Rahman",
   "stars": 5,
   "date": "১ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "1 week ago • Demo review",
   "text": "কাপড়টা সত্যিই ভারী, আগের গেঞ্জিগুলোর মতো পাতলা নয়।",
   "textEn": "The fabric really is heavy, not thin like my previous tees."
  },
  {
   "name": "শাহরিয়ার কবির",
   "nameEn": "Shahriar Kabir",
   "stars": 4,
   "date": "২ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "2 weeks ago • Demo review",
   "text": "fit ভালো, গলা একটু চওড়া। ধোয়ার পর আকার ঠিক আছে।",
   "textEn": "Good fit, neck a bit wide. Shape held after washing."
  },
  {
   "name": "নাঈম হাসান",
   "nameEn": "Naim Hasan",
   "stars": 3,
   "date": "১ মাস আগে • Demo রিভিউ",
   "dateEn": "1 month ago • Demo review",
   "text": "রং সুন্দর, কিন্তু delivery দেরি হয়েছে। পণ্য নিয়ে অভিযোগ নেই।",
   "textEn": "Nice colour, but delivery was late. No complaint about the product."
  },
  {
   "name": "ফয়সাল আহমেদ",
   "nameEn": "Faysal Ahmed",
   "stars": 4,
   "date": "৪ দিন আগে • Demo রিভিউ",
   "dateEn": "4 days ago • Demo review",
   "text": "দাম অনুযায়ী কাপড় ভালো। আরেকটা রং নেওয়ার ইচ্ছা আছে।",
   "textEn": "Good fabric for the price. Planning to take another colour."
  }
 ],
 "hoodie": [
  {
   "name": "তানভীর হাসান",
   "nameEn": "Tanvir Hasan",
   "stars": 3,
   "date": "৩ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "3 weeks ago • Demo review",
   "text": "হুডি গরম আছে, কিন্তু delivery পেতে ৪ দিন লেগেছে। আগে জানালে ভালো হতো।",
   "textEn": "The hoodie is warm, but delivery took 4 days. Advance notice would help."
  },
  {
   "name": "মেহেদী হাসান",
   "nameEn": "Mehedi Hasan",
   "stars": 5,
   "date": "১ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "1 week ago • Demo review",
   "text": "ভেতরের আস্তরটা নরম, শীতের সকালে দারুণ আরাম।",
   "textEn": "The inner lining is soft — great comfort on winter mornings."
  },
  {
   "name": "আসিফ মাহমুদ",
   "nameEn": "Asif Mahmud",
   "stars": 4,
   "date": "২ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "2 weeks ago • Demo review",
   "text": "পকেটটা কাজের, fit ঠিক আছে। হুডটা একটু বড় মনে হয়েছে।",
   "textEn": "Useful pocket, fit is right. The hood feels a bit big."
  },
  {
   "name": "রিয়াদ হোসেন",
   "nameEn": "Riad Hossain",
   "stars": 4,
   "date": "১ মাস আগে • Demo রিভিউ",
   "dateEn": "1 month ago • Demo review",
   "text": "দুইবার ধোয়ার পরও রং ঠিক আছে। জিপার/ফিতা মজবুত।",
   "textEn": "Colour held after two washes. Drawstring feels sturdy."
  }
 ],
 "pant": [
  {
   "name": "সোহেল রানা",
   "nameEn": "Sohel Rana",
   "stars": 4,
   "date": "২ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "2 weeks ago • Demo review",
   "text": "কোমরে ঠিকঠাক বসেছে, স্ট্রেচ থাকায় বসতে আরাম।",
   "textEn": "Sits right at the waist; the stretch makes sitting comfortable."
  },
  {
   "name": "বিপ্লব কুমার",
   "nameEn": "Biplob Kumar",
   "stars": 5,
   "date": "১ মাস আগে • Demo রিভিউ",
   "dateEn": "1 month ago • Demo review",
   "text": "অফিসে প্রতিদিন পরছি, ভাঁজ ধরে থাকে। আবার নেব।",
   "textEn": "Wearing it to office daily — the crease holds. Will buy again."
  },
  {
   "name": "হাসান মাহমুদ",
   "nameEn": "Hasan Mahmud",
   "stars": 4,
   "date": "৬ দিন আগে • Demo রিভিউ",
   "dateEn": "6 days ago • Demo review",
   "text": "লম্বা একটু বেশি, কাটিয়ে নিয়েছি। কাপড়ের মান ভালো।",
   "textEn": "A bit long, got it shortened. Fabric quality is good."
  },
  {
   "name": "জাহিদ হাসান",
   "nameEn": "Zahid Hasan",
   "stars": 3,
   "date": "৩ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "3 weeks ago • Demo review",
   "text": "প্যান্ট ভালো, তবে পকেটের সেলাই এক জায়গায় ঢিলা ছিল।",
   "textEn": "Good pant, but pocket stitching was loose in one spot."
  }
 ],
 "pajama": [
  {
   "name": "আব্দুল কাদের",
   "nameEn": "Abdul Kader",
   "stars": 5,
   "date": "১ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "1 week ago • Demo review",
   "text": "কাপড় নরম, elastic-টা টাইট নয়। ঘুমের জন্য আরামদায়ক।",
   "textEn": "Soft fabric, elastic is not tight. Comfortable for sleeping."
  },
  {
   "name": "মিজানুর রহমান",
   "nameEn": "Mizanur Rahman",
   "stars": 4,
   "date": "২ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "2 weeks ago • Demo review",
   "text": "সাইজ ঠিক আছে। ধোয়ার পর সামান্য ছোট হয়েছে, এক size বড় নিলে ভালো।",
   "textEn": "Size is right. Shrank slightly after washing — one size up is safer."
  },
  {
   "name": "শফিকুল ইসলাম",
   "nameEn": "Shafiqul Islam",
   "stars": 4,
   "date": "১ মাস আগে • Demo রিভিউ",
   "dateEn": "1 month ago • Demo review",
   "text": "বাসায় পরার জন্য যথেষ্ট ভালো। ড্রস্ট্রিংটা কাজের।",
   "textEn": "Good enough for home wear. The drawstring is useful."
  },
  {
   "name": "এনামুল হক",
   "nameEn": "Enamul Haque",
   "stars": 5,
   "date": "৩ দিন আগে • Demo রিভিউ",
   "dateEn": "3 days ago • Demo review",
   "text": "দুটো নিয়েছিলাম, দুটোই আরামদায়ক। দামও ঠিকঠাক।",
   "textEn": "Took two — both comfortable. Price is fair too."
  }
 ],
 "winter": [
  {
   "name": "রফিকুল ইসলাম",
   "nameEn": "Rafiqul Islam",
   "stars": 5,
   "date": "২ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "2 weeks ago • Demo review",
   "text": "সোয়েটারটা গায়ে চুলকায় না, এটাই সবচেয়ে বড় সুবিধা।",
   "textEn": "The sweater does not itch — that is the biggest plus."
  },
  {
   "name": "কামরুল হাসান",
   "nameEn": "Kamrul Hasan",
   "stars": 4,
   "date": "১ মাস আগে • Demo রিভিউ",
   "dateEn": "1 month ago • Demo review",
   "text": "জ্যাকেট গরম, পকেট দুটো কাজের। জিপারটা আরেকটু মসৃণ হলে ভালো হতো।",
   "textEn": "Warm jacket, useful pockets. The zip could be smoother."
  },
  {
   "name": "নাজমুল হক",
   "nameEn": "Nazmul Haque",
   "stars": 4,
   "date": "৫ দিন আগে • Demo রিভিউ",
   "dateEn": "5 days ago • Demo review",
   "text": "শীত আটকায় ভালো, তবে আকার একটু বড়। মাপ দেখে order করুন।",
   "textEn": "Keeps the cold out well, but runs a bit large. Check measurements."
  },
  {
   "name": "তারেক আজিজ",
   "nameEn": "Tarek Aziz",
   "stars": 3,
   "date": "৩ সপ্তাহ আগে • Demo রিভিউ",
   "dateEn": "3 weeks ago • Demo review",
   "text": "গরম আছে, কিন্তু হাতার মুখটা ঢিলা। বাকি ঠিক আছে।",
   "textEn": "Warm, but the cuffs are loose. The rest is fine."
  }
 ]
};

// কোনো পণ্যের review: তার ধরনের pool থেকে ঘুরিয়ে, সংখ্যা = p.reviews
// (তাই heading-এর সংখ্যা আর দেখানো review সবসময় মেলে; rating = এদের গড়)
function demoReviewsFor(p){
  const pool = REVIEW_POOL[p.type] || REVIEW_POOL[p.cat] || [];
  const n = Math.min(p.reviews || 0, pool.length);
  if (!n) return [];
  const start = ((p.id || 0) * 2) % pool.length;
  return Array.from({ length: n }, (_, k) => {
    const r = pool[(start + k) % pool.length];
    return { ...r, product: p.bn, productEn: p.en, cat: p.cat, gender: p.gender, demo: true };
  });
}

// সাধারণ প্রশ্ন (FAQ) — delivery charge-এর ৳70/৳120 app.js settings থেকে বদলে নেয়
const FAQS = [
  { q:"Delivery পেতে কত দিন লাগবে?", a:"ঢাকার ভিতরে ১–২ দিন, ঢাকার বাইরে ২–৪ দিন। দেশের ৬৪ জেলাতেই home delivery হয়। দেরি হলে আমরা ফোন করে জানিয়ে দিই।",
    qEn:"How long does delivery take?", aEn:"Inside Dhaka 1–2 days, outside Dhaka 2–4 days, to all 64 districts. We call you if there is a delay." },
  { q:"Delivery charge কত?", a:"ঢাকার ভিতরে ৳70, ঢাকার বাইরে ৳120। ২টা বা তার বেশি পণ্য কিনলে delivery সম্পূর্ণ ফ্রি।",
    qEn:"What is the delivery charge?", aEn:"Dhaka ৳70, outside ৳120. Free delivery on orders of 2 or more items." },
  { q:"Payment কীভাবে করব?", a:"Cash on Delivery, বিকাশ, নগদ ও কার্ড — সব ব্যবস্থাই আছে। অগ্রিম টাকা না দিয়েও order করা যায়। Coupon থাকলে cart-এ বসান, এক order-এ একটি coupon-ই চলবে।",
    qEn:"How can I pay?", aEn:"Cash on Delivery, bKash, Nagad and card — all available, no advance needed. One coupon per order, applied in the cart." },
  { q:"ঢাকার বাইরেও কি Cash on Delivery আছে?", a:"হ্যাঁ, সারা দেশেই Cash on Delivery। পণ্য হাতে পেয়ে দেখে তারপর টাকা দিন।",
    qEn:"Is Cash on Delivery available outside Dhaka?", aEn:"Yes, nationwide. Check the product first, then pay." },
  { q:"Size না মিললে বদলানো যাবে?", a:"হ্যাঁ, অব্যবহৃত পণ্য প্যাকেটসহ ৭ দিনের মধ্যে অন্য size-এ exchange করা যাবে। S থেকে XXL পর্যন্ত size আছে (পণ্যভেদে); শাড়ি ১২ হাত।",
    qEn:"Can I exchange if the size does not fit?", aEn:"Yes — unused items with packaging can be exchanged for another size within 7 days. Sizes run S to XXL depending on the product; sarees are 12 haat." },
  { q:"পণ্যে ত্রুটি থাকলে বা ভুল পণ্য এলে কী হবে?", a:"Delivery-র সামনেই দেখে নিন — ত্রুটি বা ভুল পণ্য হলে তখনই ফেরত দিন, টাকা দিতে হবে না। পরে জানলেও ৭ দিনের মধ্যে exchange হবে।",
    qEn:"What if the product is defective or wrong?", aEn:"Check at delivery — if defective or wrong, return it on the spot and pay nothing. Even later, exchange within 7 days." },
  { q:"Order cancel করা যাবে?", a:"পণ্য পাঠানোর আগে ফোন/WhatsApp-এ জানালেই cancel হয়ে যাবে, কোনো charge নেই। পাঠানোর পর হলে delivery-র সময় ফেরত দিতে পারবেন।",
    qEn:"Can I cancel an order?", aEn:"Yes — call or WhatsApp before dispatch and it is cancelled free. After dispatch, you can refuse at delivery." },
  { q:"অগ্রিম টাকা (advance) লাগবে কি?", a:"সাধারণত লাগে না। শুধু ব্রাইডালের মতো দামি পণ্যে নিশ্চিত করতে ছোট advance চাওয়া হতে পারে — order-এর সময় জানিয়ে দেওয়া হবে।",
    qEn:"Is any advance payment needed?", aEn:"Usually no. Only for high-value items like bridal wear a small advance may be asked to confirm — we will tell you at order time." },
  { q:"ছবির রঙের সঙ্গে আসল রং মিলবে তো?", a:"ছবিতে যে রং দেখছেন সেটাই ছবির রং। অন্য রং বাছলে তার ছবি এখনো যোগ হয়নি — রঙে পার্থক্য হলে delivery-র সময় দেখে সিদ্ধান্ত নিতে পারবেন, টাকা দেওয়ার আগেই।",
    qEn:"Will the colour match the photo?", aEn:"The photo shows one colour. Other colours have no photo yet — you can check the colour at delivery before paying." },
  { q:"Account ছাড়া order করা যাবে?", a:"হ্যাঁ, নাম, মোবাইল আর ঠিকানা দিলেই order হয়ে যাবে। Account থাকলে order track করা সহজ হয়।",
    qEn:"Can I order without an account?", aEn:"Yes — just your name, mobile and address. An account only makes tracking easier." }
];

// Coupon (demo) — COUPONS আগের মতোই code→শতাংশ; শর্ত COUPON_INFO-তে
const COUPONS = { "WELCOME10": 10, "EID15": 15, "NEJJO5": 5 };
const COUPON_INFO = [
  { code:"WELCOME10", pct:10, bn:"নতুন ক্রেতাদের জন্য ১০% ছাড়। এক order-এ একটি coupon-ই চলবে, order confirm-এর আগে cart-এ বসাতে হবে। (Demo — মেয়াদ আসল দোকানে client ঠিক করবেন)",
    en:"10% off for new customers. One coupon per order, applied in the cart before confirming. (Demo — validity will be set by the client)" },
  { code:"EID15", pct:15, bn:"উৎসবের coupon, ১৫% ছাড়। Demo-তে এখন test করা যাচ্ছে; আসল দোকানে ঈদ/উৎসবের সময় চালু হবে। এক order-এ একটি coupon-ই চলবে।",
    en:"Festival coupon, 15% off. Testable in this demo; in the live store it will run during Eid/festivals. One coupon per order." },
  { code:"NEJJO5", pct:5, bn:"পুরো সাজ (bundle) সেটে ৫% ছাড়ের coupon। অন্য coupon আগে থেকে বসানো থাকলে সেটাই থাকবে, দুটো একসঙ্গে চলবে না।",
    en:"5% bundle coupon for complete-look sets. If another coupon is already applied, that one stays — they do not stack." }
];

// বাংলাদেশের পুরো ৬৪ জেলা (ঢাকা প্রথমে — checkout-এর default)
const DISTRICTS = [
  "ঢাকা","গাজীপুর","নারায়ণগঞ্জ","টাঙ্গাইল","কিশোরগঞ্জ","মানিকগঞ্জ","মুন্সীগঞ্জ","নরসিংদী","ফরিদপুর","গোপালগঞ্জ","মাদারীপুর","রাজবাড়ী","শরীয়তপুর",
  "চট্টগ্রাম","কক্সবাজার","কুমিল্লা","ব্রাহ্মণবাড়িয়া","চাঁদপুর","নোয়াখালী","ফেনী","লক্ষ্মীপুর","রাঙ্গামাটি","খাগড়াছড়ি","বান্দরবান",
  "খুলনা","যশোর","সাতক্ষীরা","বাগেরহাট","নড়াইল","মাগুরা","ঝিনাইদহ","কুষ্টিয়া","চুয়াডাঙ্গা","মেহেরপুর",
  "রাজশাহী","বগুড়া","পাবনা","সিরাজগঞ্জ","নাটোর","জয়পুরহাট","নওগাঁ","চাঁপাইনবাবগঞ্জ",
  "বরিশাল","পটুয়ালখালী","ভোলা","পিরোজপুর","ঝালকাঠি","বরগুনা",
  "সিলেট","মৌলভীবাজার","হবিগঞ্জ","সুনামগঞ্জ",
  "রংপুর","দিনাজপুর","গাইবান্ধা","কুড়িগ্রাম","লালমনিরহাট","নীলফামারী","পঞ্চগড়","ঠাকুরগাঁও",
  "ময়মনসিংহ","জামালপুর","নেত্রকোণা","শেরপুর"
];

// দোকানের যোগাযোগ (Demo — আসল তথ্য client দিলে শুধু এখানে বদলালেই হবে;
// আসল নম্বর/ঠিকানা আমাদের কাছে নেই, তাই বানানো নম্বর বসানো হয়নি)
const STORE_INFO = {
  name: "Nejjo Fashion",
  phoneDisplay: "01XXX-XXXXXX", phoneNote: "Demo নম্বর — আসল নম্বর শীঘ্রই বসবে",
  phoneNoteEn: "Demo number — real number coming soon",
  whatsapp: "https://wa.me/8801000000000", // Demo link, আসল নম্বর এলে বদলাবে
  email: "hello@nejjofashion.example", emailNote: "Demo email",
  addressBn: "ঢাকা, বাংলাদেশ (Demo ঠিকানা — আসল ঠিকানা client দিলে বসবে)",
  addressEn: "Dhaka, Bangladesh (demo address — real address to be added by the client)",
  hoursBn: "প্রতিদিন সকাল ৯টা – রাত ১০টা (Demo সময়)",
  hoursEn: "Daily 9 AM – 10 PM (demo hours)",
  facebook: "https://facebook.com", instagram: "https://instagram.com", // Demo link
  socialNoteBn: "Facebook/Instagram page শীঘ্রই চালু হচ্ছে (Demo link)",
  socialNoteEn: "Facebook/Instagram pages launching soon (demo links)"
};

// Hero banner slide (৫টা) — দাম ও button-এর গন্তব্য data-র সঙ্গে মেলানো:
// শাড়িতে ২৫–৩৫% ছাড়, গেঞ্জি ৳590 থেকে (button গেঞ্জিতেই যায়), হুডি ৳1,380 থেকে
const BANNER_SLIDES = {
  bn: [
    ["থ্রি পিস","উৎসবের থ্রি পিস কালেকশন","কামিজ, সালোয়ার, ওড়না — মিলিয়ে সাজানো পুরো সেট, আরাম আর আভিজাত্য একসঙ্গে।","থ্রি পিস দেখুন","three"],
    ["শাড়ি কালেকশন","ঐতিহ্যের ছোঁয়া, আজকের সাজে","জামদানি ও সিল্ক শাড়িতে ২৫–৩৫% পর্যন্ত ছাড় চলছে (Demo দাম)।","শাড়ি দেখুন","saree"],
    ["পাঞ্জাবি","উৎসবের সাজে প্রিমিয়াম পাঞ্জাবি","নরম কাপড়, যত্নে করা embroidery, সারা দেশে ক্যাশ অন ডেলিভারি।","পাঞ্জাবি দেখুন","panjabi"],
    ["গেঞ্জি ও হুডি","প্রতিদিনের আরাম, প্রিমিয়াম ফিট","গেঞ্জি মাত্র ৳590 থেকে, হুডি ৳1,380 থেকে — শীত আর গরম দুটোর জন্যই।","গেঞ্জি দেখুন","tshirt"],
    ["সীমিত অফার","২টা পণ্য কিনলেই delivery ফ্রি","সারা দেশে প্রযোজ্য। WELCOME10 coupon-এ আরো ১০% ছাড় (এক order-এ একটি coupon)।","অফার দেখুন","all"]
  ],
  en: [
    ["Three Piece","Festive Three Piece Collection","Kamiz, salwar and dupatta — complete matched sets, comfort with elegance.","View Three Piece","three"],
    ["Saree Collection","Heritage, Styled for Today","25–35% off Jamdani and silk sarees (demo prices).","View Sarees","saree"],
    ["Panjabi","Premium Panjabi for Festivals","Soft fabric, careful embroidery, cash on delivery nationwide.","View Panjabi","panjabi"],
    ["T-Shirt & Hoodie","Everyday Comfort, Premium Fit","Tees from only ৳590, hoodies from ৳1,380 — for summer and winter alike.","View T-Shirts","tshirt"],
    ["Limited Offer","Free Delivery on 2+ Items","Nationwide. Plus 10% off with WELCOME10 (one coupon per order).","View Offers","all"]
  ],
  imgs: ["assets/cat-three.jpg","assets/cat-jamdani.jpg","assets/men-panjabi-1.jpg","assets/men-hoodie-1.jpg","assets/banner-2.jpg"]
};

// Size গাইড — পোশাকের মাপ (garment) আর শরীরের মাপ আলাদা করে বলা,
// NF-1023-এর fit-এর সঙ্গে মিলিয়ে: বুক S ৩৮ / M ৪০ / L ৪২ / XL ৪৪ / XXL ৪৬
const SIZE_GUIDE = {
  garmentChest: { S:38, M:40, L:42, XL:44, XXL:46 },
  bodyToSizeBn: "শরীরের বুক ৩৬ ইঞ্চি হলে S, ৩৮ হলে M, ৪০ হলে L, ৪২ হলে XL, ৪৪ হলে XXL — পোশাক শরীরের চেয়ে ২ ইঞ্চি ঢিলা থাকে, সেটাই আরাম। ঢিলা পছন্দ হলে এক size বড় নিন।",
  bodyToSizeEn: "Body chest 36 inch fits S, 38 fits M, 40 fits L, 42 fits XL, 44 fits XXL — garments sit 2 inches looser than the body. Size up if you prefer a relaxed fit.",
  sareeBn: "শাড়ি ১২ হাত লম্বা, বহর ৪৬ ইঞ্চি, blouse piece সঙ্গে দেওয়া।",
  sareeEn: "Sarees are 12 haat long, 46 inch width, blouse piece included.",
  pantWaistBn: "প্যান্টের কোমর size: ২৮, ৩০, ৩২, ৩৪, ৩৬ ইঞ্চি।",
  pantWaistEn: "Pant waist sizes: 28, 30, 32, 34, 36 inch."
};
// Journal-এর size লেখা (শরীর বনাম পোশাকের মাপ গুলিয়ে ফেলা ঠিক করা)
const JOURNAL_SIZE_TEXT = {
  bn: "আগে বুঝুন কোন মাপটা কার: পাঞ্জাবির বুকের মাপ S ৩৮, M ৪০, L ৪২, XL ৪৪, XXL ৪৬ ইঞ্চি — এটা পোশাকের মাপ। আপনার শরীরের বুক ৩৮ ইঞ্চি হলে M (পোশাক ৪০) মানাবে, ৪০ হলে L, ৪২ হলে XL। পোশাক শরীরের চেয়ে ২ ইঞ্চি ঢিলা থাকলেই আরাম। ঢিলা পছন্দ হলে এক size বড় নিন। কাঁধের সেলাই কাঁধের ধারে থাকলেই fit ঠিক।",
  en: "First, know which measurement is whose: panjabi garment chest is S 38, M 40, L 42, XL 44, XXL 46 inch. If your body chest is 38 inch, M (garment 40) fits; 40 fits L, 42 fits XL. A garment 2 inches looser than the body is the comfortable fit. Size up for a relaxed feel."
};

// Bundle (পুরো সাজ) — ছাড় NEJJO5 coupon হিসেবে, অন্য coupon থাকলে সেটাই থাকে
const BUNDLES = [
  { ids:[23,33], titleBn:"উৎসবের পাঞ্জাবি সাজ", titleEn:"Festive Panjabi Look" },
  { ids:[23,1], titleBn:"পরিবারের উৎসব সেট", titleEn:"Family Festive Set" },
  { ids:[27,33], titleBn:"শীতের আরাম সাজ", titleEn:"Winter Comfort Look" }
];
const BUNDLE_TERMS = {
  bn:"সেটে ৫% ছাড় cart-এ NEJJO5 coupon হিসেবে বসবে; অন্য coupon আগে থেকে থাকলে সেটাই থাকবে, দুটো একসঙ্গে চলবে না।",
  en:"The 5% bundle discount applies as the NEJJO5 coupon in cart; an existing coupon stays — they do not stack."
};

// Demo seed order — দাম বর্তমান product দামের সঙ্গে মেলানো
// (২টা পণ্যে delivery ফ্রি নিয়মসহ মোট হিসাব করা)
const DEMO_SEED_ORDERS = [
 {
  "id": "DEMO-1001",
  "name": "Demo ক্রেতা ১",
  "phone": "01700000001",
  "address": "Demo ঠিকানা, ঢাকা",
  "area": "in",
  "items": [
   {
    "id": 1,
    "qty": 1,
    "price": 2450
   }
  ],
  "delivery": 70,
  "total": 2520,
  "pay": "cod",
  "status": 2,
  "date": "Demo",
  "demo": true
 },
 {
  "id": "DEMO-1002",
  "name": "Demo ক্রেতা ২",
  "phone": "01700000002",
  "address": "Demo ঠিকানা, চট্টগ্রাম",
  "area": "out",
  "items": [
   {
    "id": 9,
    "qty": 2,
    "price": 1240
   }
  ],
  "delivery": 0,
  "total": 2480,
  "pay": "bkash",
  "status": 1,
  "date": "Demo",
  "demo": true
 },
 {
  "id": "DEMO-1003",
  "name": "Demo ক্রেতা ৩",
  "phone": "01700000003",
  "address": "Demo ঠিকানা, খুলনা",
  "area": "out",
  "items": [
   {
    "id": 10,
    "qty": 1,
    "price": 1670
   }
  ],
  "delivery": 120,
  "total": 1790,
  "pay": "cod",
  "status": 3,
  "date": "Demo",
  "demo": true
 }
];
