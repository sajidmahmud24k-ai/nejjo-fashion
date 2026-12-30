/* ============================================================
   data.js — দোকানের সব demo data এখানে
   আসল client-এর তথ্য এলে শুধু এই file-টা বদলালেই হবে।
   ============================================================ */

// Category তালিকা
const CATEGORIES = [
  { id: "saree",   bn: "শাড়ি",           en: "Saree",          img: "assets/cat-jamdani.jpg" },
  { id: "three",   bn: "থ্রি পিস",        en: "Three Piece",    img: "assets/cat-three.jpg" },
  { id: "panjabi", bn: "পাঞ্জাবি",        en: "Panjabi",        img: "assets/men-panjabi-1.jpg" },
  { id: "tshirt",  bn: "গেঞ্জি",          en: "T-Shirt",        img: "assets/men-tshirt-1.jpg" },
  { id: "hoodie",  bn: "হুডি",            en: "Hoodie",         img: "assets/men-hoodie-1.jpg" },
  { id: "pant",    bn: "প্যান্ট",         en: "Pant",           img: "assets/men-pant-1.jpg" },
  { id: "kurti",   bn: "কুর্তি",          en: "Kurti",          img: "assets/cat-kurti.jpg" },
  { id: "gown",    bn: "গাউন",            en: "Gown",           img: "assets/product-03.jpg" },
  { id: "bridal",  bn: "ব্রাইডাল",       en: "Bridal",         img: "assets/cat-bridal.jpg" },
  { id: "silk",    bn: "সিল্ক কালেকশন",  en: "Silk Collection",img: "assets/cat-silk.jpg" },
  { id: "pajama",  bn: "পাইজামা",         en: "Pajama",         img: "assets/men-pajama-1.jpg" },
  { id: "winter",  bn: "শীতের পোশাক",     en: "Winter Wear",    img: "assets/men-sweater-1.jpg" },
  { id: "summer",  bn: "গরমের পোশাক",     en: "Summer Wear",    img: "assets/women-summer-1.jpg" }
];

// Product তালিকা (demo পণ্য, demo দাম — ছবি আমাদের নিজের demo ছবি)
// gallery: মূল ছবি + কাছ থেকে তোলা detail ছবি
const PRODUCTS = [
  { id:1,  code:"NF-1001", cat:"three", bn:"মেরুন এমব্রয়ডারি থ্রি পিস", en:"Maroon Embroidery Three Piece", price:2450, old:3850, rating:4.9, reviews:132, stock:14, sold:860, isNew:false, img:"assets/product-01.jpg", gallery:["assets/product-01.jpg","assets/detail-1.jpg","assets/detail-3.jpg"], colors:["মেরুন","সবুজ","নীল"], sizes:["M","L","XL"], kw:"maroon embroidery three piece মেরুন এমব্রয়ডারি থ্রি পিস" },
  { id:2,  code:"NF-1002", cat:"kurti", bn:"গোলাপি কটন কুর্তি সেট", en:"Pink Cotton Kurti Set", price:2250, old:3400, rating:4.8, reviews:98, stock:11, sold:640, isNew:false, img:"assets/product-02.jpg", gallery:["assets/product-02.jpg","assets/detail-3.jpg","assets/detail-1.jpg"], colors:["গোলাপি","সাদা"], sizes:["M","L","XL"], kw:"pink cotton kurti set গোলাপি কটন কুর্তি সেট" },
  { id:3,  code:"NF-1003", cat:"gown", bn:"সবুজ জরি কাজের গাউন", en:"Green Zari Gown", price:2850, old:4500, rating:4.9, reviews:210, stock:9, sold:1120, isNew:false, img:"assets/product-03.jpg", gallery:["assets/product-03.jpg","assets/detail-4.jpg","assets/detail-2.jpg"], colors:["সবুজ","মেরুন"], sizes:["M","L","XL"], kw:"green zari gown সবুজ জরি কাজের গাউন" },
  { id:4,  code:"NF-1004", cat:"three", bn:"সাদা কুর্তি মেরুন ওড়না সেট", en:"White Kurti Maroon Dupatta Set", price:3150, old:4900, rating:4.8, reviews:76, stock:7, sold:430, isNew:true, img:"assets/product-04.jpg", gallery:["assets/product-04.jpg","assets/detail-2.jpg","assets/detail-4.jpg"], colors:["সাদা","ক্রিম"], sizes:["M","L","XL"], kw:"white kurti maroon dupatta set সাদা কুর্তি মেরুন ওড়না সেট" },
  { id:5,  code:"NF-1005", cat:"gown", bn:"মেরুন সিল্ক গাউন সোনালি পাড়", en:"Maroon Silk Gown Gold Border", price:1850, old:2750, rating:4.7, reviews:64, stock:18, sold:510, isNew:true, img:"assets/product-05.jpg", gallery:["assets/product-05.jpg","assets/detail-1.jpg","assets/detail-5.jpg"], colors:["মেরুন","লাল"], sizes:["M","L","XL"], kw:"maroon silk gown gold border মেরুন সিল্ক গাউন সোনালি পাড়" },
  { id:6,  code:"NF-1006", cat:"bridal", bn:"ব্রাইডাল লেহেঙ্গা সেট — মেরুন সোনালি", en:"Bridal Lehenga Set — Maroon Gold", price:8950, old:13500, rating:5.0, reviews:48, stock:4, sold:190, isNew:false, img:"assets/product-06.jpg", gallery:["assets/product-06.jpg","assets/detail-2.jpg","assets/banner-2.jpg"], colors:["মেরুন","লাল"], sizes:["M","L","XL"], kw:"bridal lehenga set — maroon gold ব্রাইডাল লেহেঙ্গা সেট — মেরুন সোনালি" },
  { id:7,  code:"NF-1007", cat:"bridal", bn:"ব্রাইডাল এমব্রয়ডারি পোশাক — মেরুন", en:"Bridal Embroidery Outfit — Maroon", price:6750, old:9800, rating:4.9, reviews:57, stock:6, sold:260, isNew:false, img:"assets/product-07.jpg", gallery:["assets/product-07.jpg","assets/detail-4.jpg","assets/detail-2.jpg"], colors:["মেরুন","গোলাপি"], sizes:["M","L","XL"], kw:"bridal embroidery outfit — maroon ব্রাইডাল এমব্রয়ডারি পোশাক — মেরুন" },
  { id:8,  code:"NF-1008", cat:"gown", bn:"টিল সবুজ পার্টি গাউন", en:"Teal Green Party Gown", price:4250, old:6500, rating:4.7, reviews:39, stock:8, sold:175, isNew:true, img:"assets/product-08.jpg", gallery:["assets/product-08.jpg","assets/detail-6.jpg","assets/detail-2.jpg"], colors:["টিল সবুজ","নেভি"], sizes:["M","L","XL"], kw:"teal green party gown টিল সবুজ পার্টি গাউন" },
  { id:9,  code:"NF-1009", cat:"kurti", bn:"গোলাপি এমব্রয়ডারি কুর্তি", en:"Pink Embroidery Kurti", price:1250, old:1850, rating:4.6, reviews:188, stock:32, sold:1420, isNew:false, img:"assets/product-09.jpg", gallery:["assets/product-09.jpg","assets/detail-5.jpg","assets/detail-2.jpg"], colors:["গোলাপি","সাদা","হলুদ"], sizes:["M","L","XL"], kw:"pink embroidery kurti গোলাপি এমব্রয়ডারি কুর্তি" },
  { id:10, code:"NF-1010", cat:"three", bn:"থ্রি পিস সেট — টিল সবুজ", en:"Three Piece Set — Teal", price:1650, old:2450, rating:4.8, reviews:154, stock:21, sold:980, isNew:false, img:"assets/product-10.jpg", gallery:["assets/product-10.jpg","assets/detail-6.jpg","assets/detail-5.jpg"], colors:["টিল","মেরুন","নীল"], sizes:["M","L","XL"], kw:"three piece set — teal থ্রি পিস সেট — টিল সবুজ" },
  { id:11, code:"NF-1011", cat:"three", bn:"গোলাপি থ্রি পিস সেট", en:"Pink Three Piece Set", price:1150, old:1750, rating:4.7, reviews:92, stock:16, sold:560, isNew:true, img:"assets/product-11.jpg", gallery:["assets/product-11.jpg","assets/detail-2.jpg","assets/detail-5.jpg"], colors:["গোলাপি","মেরুন"], sizes:["M","L","XL"], kw:"pink three piece set গোলাপি থ্রি পিস সেট" },
  { id:12, code:"NF-1012", cat:"three", bn:"মেরুন জরি থ্রি পিস সেট", en:"Maroon Zari Three Piece Set", price:1950, old:2950, rating:4.8, reviews:121, stock:13, sold:730, isNew:false, img:"assets/product-12.jpg", gallery:["assets/product-12.jpg","assets/detail-6.jpg","assets/detail-2.jpg"], colors:["মেরুন","গোলাপি"], sizes:["M","L","XL"], kw:"maroon zari three piece set মেরুন জরি থ্রি পিস সেট" },
  { id:13, code:"NF-1013", cat:"gown", bn:"মেরুন ফ্লেয়ার গাউন", en:"Maroon Flare Gown", price:5450, old:8200, rating:4.9, reviews:31, stock:5, sold:120, isNew:true, img:"assets/product-13.jpg", gallery:["assets/product-13.jpg","assets/detail-2.jpg","assets/banner-4.jpg"], colors:["মেরুন","সোনালি"], sizes:["M","L","XL"], kw:"maroon flare gown মেরুন ফ্লেয়ার গাউন" },
  { id:14, code:"NF-1014", cat:"silk", bn:"মেরুন সিল্ক থ্রি পিস", en:"Maroon Silk Three Piece", price:2650, old:3950, rating:4.7, reviews:68, stock:10, sold:390, isNew:false, img:"assets/product-14.jpg", gallery:["assets/product-14.jpg","assets/detail-4.jpg","assets/detail-5.jpg"], colors:["মেরুন","ক্রিম"], sizes:["M","L","XL"], kw:"maroon silk three piece মেরুন সিল্ক থ্রি পিস" },
  { id:15, code:"NF-1015", cat:"silk", bn:"সবুজ সিল্ক প্রিন্ট ড্রেস", en:"Green Silk Print Dress", price:3550, old:5400, rating:5.0, reviews:44, stock:6, sold:210, isNew:true, img:"assets/product-15.jpg", gallery:["assets/product-15.jpg","assets/detail-1.jpg","assets/detail-3.jpg"], colors:["সবুজ","হলুদ"], sizes:["M","L","XL"], kw:"green silk print dress সবুজ সিল্ক প্রিন্ট ড্রেস" },
  { id:16, code:"NF-1016", cat:"kurti", bn:"গোলাপি সলিড কুর্তি", en:"Pink Solid Kurti", price:1850, old:2750, rating:4.8, reviews:83, stock:8, sold:460, isNew:false, img:"assets/product-16.jpg", gallery:["assets/product-16.jpg","assets/detail-4.jpg","assets/detail-2.jpg"], colors:["গোলাপি","সাদা"], sizes:["M","L","XL"], kw:"pink solid kurti গোলাপি সলিড কুর্তি" },
  { id:17, code:"NF-1017", cat:"gown", bn:"শ্যাম্পেন রাফল গাউন", en:"Champagne Ruffle Gown", price:3450, old:4950, rating:4.6, reviews:77, stock:24, sold:610, isNew:false, img:"assets/product-17.jpg", gallery:["assets/product-17.jpg","assets/detail-5.jpg","assets/detail-6.jpg"], colors:["শ্যাম্পেন","সোনালি"], sizes:["M","L","XL"], kw:"champagne ruffle gown শ্যাম্পেন রাফল গাউন" },
  { id:18, code:"NF-1018", cat:"three", bn:"নীল কটন থ্রি পিস সেট", en:"Blue Cotton Three Piece Set", price:1450, old:2150, rating:4.7, reviews:143, stock:19, sold:890, isNew:false, img:"assets/product-18.jpg", gallery:["assets/product-18.jpg","assets/detail-5.jpg","assets/detail-6.jpg"], colors:["নীল","আকাশি"], sizes:["M","L","XL"], kw:"blue cotton three piece set নীল কটন থ্রি পিস সেট" },
  { id:19, code:"NF-1019", cat:"bridal", bn:"মেরুন ব্রাইডাল গাউন জরি কাজ", en:"Maroon Bridal Gown Zari Work", price:6450, old:9250, rating:4.8, reviews:76, stock:26, sold:1240, isNew:false, img:"assets/product-19.jpg", gallery:["assets/product-19.jpg","assets/detail-3.jpg","assets/detail-1.jpg"], colors:["মেরুন","লাল"], sizes:["M","L","XL"], kw:"maroon bridal gown zari work মেরুন ব্রাইডাল গাউন জরি কাজ" },
  { id:20, code:"NF-1020", cat:"kurti", bn:"হলুদ এমব্রয়ডারি কুর্তি", en:"Yellow Embroidery Kurti", price:2150, old:3200, rating:4.7, reviews:59, stock:12, sold:340, isNew:true, img:"assets/product-20.jpg", gallery:["assets/product-20.jpg","assets/detail-4.jpg","assets/detail-6.jpg"], colors:["হলুদ","সবুজ"], sizes:["M","L","XL"], kw:"yellow embroidery kurti হলুদ এমব্রয়ডারি কুর্তি" },
  { id:21, code:"NF-1021", cat:"saree", bn:"মেরুন জামদানি শাড়ি সোনালি বুটি", en:"Maroon Jamdani Saree Gold Buti", price:2450, old:3650, rating:4.9, reviews:86, stock:12, sold:720, isNew:true, img:"assets/cat-jamdani.jpg", gallery:["assets/cat-jamdani.jpg","assets/detail-1.jpg","assets/detail-3.jpg"], colors:["মেরুন","সবুজ","নীল"], sizes:["১২ হাত"], fabric:"সুতি জামদানি (Demo)", fit:"১২ হাত, বহর ৪৬ ইঞ্চি, blouse pieceসহ", kw:"jamdani saree জামদানি শাড়ি শাড়ি maroon" },
  { id:22, code:"NF-1022", cat:"saree", bn:"লাল সিল্ক শাড়ি জরি পাড়", en:"Red Silk Saree Zari Border", price:2950, old:4450, rating:4.8, reviews:64, stock:9, sold:540, isNew:false, img:"assets/cat-silk.jpg", gallery:["assets/cat-silk.jpg","assets/detail-4.jpg","assets/detail-2.jpg"], colors:["লাল","মেরুন","সবুজ"], sizes:["১২ হাত"], fabric:"সিল্ক (Demo)", fit:"১২ হাত, বহর ৪৬ ইঞ্চি, blouse pieceসহ", kw:"silk saree সিল্ক শাড়ি শাড়ি red katan কাতান" },
  { id:23, code:"NF-1023", cat:"panjabi", bn:"সোনালি এমব্রয়ডারি পাঞ্জাবি — আইভরি", en:"Gold Embroidery Panjabi — Ivory", price:1850, old:2650, rating:4.9, reviews:112, stock:20, sold:910, isNew:true, img:"assets/men-panjabi-1.jpg", gallery:["assets/men-panjabi-1.jpg","assets/men-panjabi-2.jpg"], colors:["আইভরি","সাদা","গাঢ় সবুজ"], sizes:["M","L","XL","XXL"], fabric:"প্রিমিয়াম কটন (Demo)", fit:"Regular fit, বুক M ৪০ / L ৪২ / XL ৪৪ ইঞ্চি", kw:"panjabi পাঞ্জাবি men eid ঈদ" },
  { id:24, code:"NF-1024", cat:"panjabi", bn:"প্রিমিয়াম পাঞ্জাবি — গাঢ় সবুজ", en:"Premium Panjabi — Deep Green", price:2250, old:3250, rating:4.8, reviews:74, stock:15, sold:480, isNew:false, img:"assets/men-panjabi-2.jpg", gallery:["assets/men-panjabi-2.jpg","assets/men-panjabi-1.jpg"], colors:["গাঢ় সবুজ","ক্রিম","সাদা"], sizes:["M","L","XL","XXL"], fabric:"কটন-সিল্ক মিক্স (Demo)", fit:"Regular fit, গলায় এমব্রয়ডারি কাজ", kw:"panjabi পাঞ্জাবি cream embroidery eid" },
  { id:25, code:"NF-1025", cat:"tshirt", bn:"প্রিমিয়াম গেঞ্জি — সবুজ", en:"Premium T-Shirt — Green", price:650, old:950, rating:4.7, reviews:230, stock:45, sold:1800, isNew:true, img:"assets/men-tshirt-1.jpg", gallery:["assets/men-tshirt-1.jpg","assets/men-tshirt-2.jpg"], colors:["সবুজ","কালো","সাদা","নেভি"], sizes:["M","L","XL","XXL"], fabric:"১০০% কটন, ১৮০ GSM (Demo)", fit:"Regular fit, গোল গলা", kw:"tshirt t-shirt গেঞ্জি genji men" },
  { id:26, code:"NF-1026", cat:"tshirt", bn:"প্রিমিয়াম কটন গেঞ্জি — ক্রিম", en:"Premium Cotton T-Shirt — Cream", price:750, old:1100, rating:4.6, reviews:165, stock:38, sold:1250, isNew:false, img:"assets/men-tshirt-2.jpg", gallery:["assets/men-tshirt-2.jpg","assets/men-tshirt-1.jpg"], colors:["ক্রিম","সাদা","ধূসর"], sizes:["M","L","XL"], fabric:"কটন জার্সি (Demo)", fit:"Slim-regular fit", kw:"tshirt গেঞ্জি white print men" },
  { id:27, code:"NF-1027", cat:"hoodie", bn:"প্রিমিয়াম হুডি — সেজ সবুজ", en:"Premium Hoodie — Sage Green", price:1450, old:2150, rating:4.9, reviews:198, stock:26, sold:1500, isNew:true, img:"assets/men-hoodie-1.jpg", gallery:["assets/men-hoodie-1.jpg","assets/men-hoodie-2.jpg"], colors:["সেজ সবুজ","সবুজ","কালো"], sizes:["M","L","XL","XXL"], fabric:"ফ্লিস কটন, ৩০০ GSM (Demo)", fit:"Regular fit, ক্যাঙ্গারু পকেট", kw:"hoodie হুডি winter শীত men" },
  { id:28, code:"NF-1028", cat:"hoodie", bn:"প্রিমিয়াম হুডি — চারকোল", en:"Premium Hoodie — Charcoal", price:1350, old:1950, rating:4.7, reviews:121, stock:22, sold:860, isNew:false, img:"assets/men-hoodie-2.jpg", gallery:["assets/men-hoodie-2.jpg","assets/men-hoodie-1.jpg"], colors:["চারকোল","ধূসর","কালো"], sizes:["M","L","XL"], fabric:"ফ্লিস কটন (Demo)", fit:"Regular fit, হুডে ড্রস্ট্রিং", kw:"hoodie হুডি grey winter" },
  { id:29, code:"NF-1029", cat:"pant", bn:"স্লিম ফিট চিনো প্যান্ট — বেইজ", en:"Slim Fit Chino Pant — Beige", price:1250, old:1850, rating:4.8, reviews:143, stock:30, sold:980, isNew:true, img:"assets/men-pant-1.jpg", gallery:["assets/men-pant-1.jpg","assets/men-pant-2.jpg"], colors:["বেইজ","নেভি","কালো"], sizes:["30","32","34","36"], fabric:"স্ট্রেচ কটন টুইল (Demo)", fit:"Slim fit, কোমর ৩০–৩৬", kw:"pant প্যান্ট trouser men" },
  { id:30, code:"NF-1030", cat:"pant", bn:"টেইলর্ড ফরমাল প্যান্ট — নেভি", en:"Tailored Formal Pant — Navy", price:1150, old:1650, rating:4.6, reviews:97, stock:28, sold:640, isNew:false, img:"assets/men-pant-2.jpg", gallery:["assets/men-pant-2.jpg","assets/men-pant-1.jpg"], colors:["নেভি","অলিভ","কালো"], sizes:["30","32","34","36"], fabric:"কটন গ্যাবার্ডিন (Demo)", fit:"Regular fit", kw:"pant প্যান্ট casual olive" },
  { id:31, code:"NF-1031", cat:"saree", bn:"ব্রাইডাল শাড়ি — মেরুন সোনালি", en:"Bridal Saree — Maroon Gold", price:6850, old:9850, rating:5.0, reviews:41, stock:5, sold:230, isNew:false, img:"assets/cat-bridal.jpg", gallery:["assets/cat-bridal.jpg","assets/detail-2.jpg","assets/banner-2.jpg"], colors:["মেরুন","লাল"], sizes:["১২ হাত"], fabric:"ব্রাইডাল সিল্ক (Demo)", fit:"১২ হাত, ভারী জরি কাজ, blouse pieceসহ", kw:"bridal saree ব্রাইডাল শাড়ি শাড়ি wedding" },
  { id:32, code:"NF-1032", cat:"three", bn:"ঈদ কালেকশন থ্রি পিস — টিল", en:"Eid Collection Three Piece — Teal", price:2750, old:4150, rating:4.9, reviews:58, stock:11, sold:390, isNew:true, img:"assets/cat-three.jpg", gallery:["assets/cat-three.jpg","assets/detail-6.jpg","assets/detail-5.jpg"], colors:["টিল","মেরুন"], sizes:["M","L","XL"], fabric:"জর্জেট-কটন মিক্স (Demo)", fit:"কামিজ লম্বা ৪৬ ইঞ্চি, ওড়না ২.৫ গজ", kw:"three piece থ্রি পিস eid ঈদ teal" },
  { id:33, code:"NF-1033", cat:"pajama", bn:"কটন পাইজামা — গাঢ় সবুজ", en:"Cotton Pajama — Deep Green", price:550, old:850, rating:4.8, reviews:210, stock:60, sold:2100, isNew:true, img:"assets/men-pajama-1.jpg", gallery:["assets/men-pajama-1.jpg","assets/men-pant-1.jpg"], colors:["গাঢ় সবুজ","নেভি","কালো"], sizes:["M","L","XL","XXL"], fabric:"নরম কটন (Demo)", fit:"Elastic কোমর, ড্রস্ট্রিং, Regular fit", kw:"pajama pyjama পাইজামা men cotton" },
  { id:34, code:"NF-1034", cat:"pajama", bn:"প্রিমিয়াম পাইজামা — নেভি", en:"Premium Pajama — Navy", price:650, old:950, rating:4.7, reviews:96, stock:42, sold:780, isNew:false, img:"assets/men-pajama-2.jpg", gallery:["assets/men-pajama-2.jpg","assets/men-pajama-1.jpg"], colors:["নেভি","ধূসর"], sizes:["M","L","XL"], fabric:"কটন মিক্স (Demo)", fit:"আরামদায়ক Regular fit", kw:"pajama পাইজামা navy নেভি men" },
  { id:35, code:"NF-1035", cat:"winter", bn:"শীতের সোয়েটার — ক্রিম নিট", en:"Winter Sweater — Cream Knit", price:1650, old:2450, rating:4.9, reviews:88, stock:24, sold:690, isNew:true, img:"assets/men-sweater-1.jpg", gallery:["assets/men-sweater-1.jpg","assets/men-hoodie-1.jpg"], colors:["ক্রিম","ধূসর","নেভি"], sizes:["M","L","XL","XXL"], fabric:"নরম নিট উল-মিক্স (Demo)", fit:"Regular fit, গোল গলা", kw:"sweater winter শীত সোয়েটার men" },
  { id:36, code:"NF-1036", cat:"winter", bn:"শীতের জ্যাকেট — চারকোল", en:"Winter Jacket — Charcoal", price:2450, old:3650, rating:4.8, reviews:73, stock:18, sold:520, isNew:true, img:"assets/men-jacket-1.jpg", gallery:["assets/men-jacket-1.jpg","assets/men-hoodie-2.jpg"], colors:["চারকোল","কালো","নেভি"], sizes:["M","L","XL","XXL"], fabric:"প্যাডেড জ্যাকেট কাপড় (Demo)", fit:"Regular fit, জিপারসহ", kw:"jacket winter শীত জ্যাকেট men" },
  { id:37, code:"NF-1037", cat:"summer", bn:"গরমের হালকা কুর্তি — সেজ সবুজ", en:"Light Summer Kurti — Sage Green", price:1250, old:1850, rating:4.8, reviews:134, stock:35, sold:1040, isNew:true, img:"assets/women-summer-1.jpg", gallery:["assets/women-summer-1.jpg","assets/detail-5.jpg"], colors:["সেজ সবুজ","সাদা","গোলাপি"], sizes:["M","L","XL"], fabric:"হালকা কটন (Demo)", fit:"ঢিলেঢালা আরামদায়ক fit", kw:"summer kurti গরম কুর্তি women cotton" },
  { id:38, code:"NF-1038", cat:"summer", bn:"গরমের কটন গেঞ্জি — সবুজ", en:"Summer Cotton T-Shirt — Green", price:590, old:890, rating:4.7, reviews:260, stock:70, sold:2400, isNew:false, img:"assets/men-tshirt-3.jpg", gallery:["assets/men-tshirt-3.jpg","assets/men-tshirt-2.jpg"], colors:["সবুজ","সাদা","কালো"], sizes:["M","L","XL","XXL"], fabric:"পাতলা কটন, ১৬০ GSM (Demo)", fit:"Regular fit", kw:"summer tshirt গরম গেঞ্জি men" }
];

// ছেলে/মেয়ে ও ঋতু অনুযায়ী ভাগ (একই data সব section/panel-এ ব্যবহার হয়)
const WOMEN_CATS = ["saree","three","kurti","gown","bridal","silk"];
const MEN_CATS = ["panjabi","tshirt","hoodie","pant","pajama"];
PRODUCTS.forEach(p => {
  p.gender = WOMEN_CATS.includes(p.cat) ? "women"
    : MEN_CATS.includes(p.cat) ? "men"
    : (p.id === 37 ? "women" : "men"); // winter/summer product অনুযায়ী
  p.season = p.cat === "winter" || p.cat === "hoodie" ? "winter"
    : p.cat === "summer" || p.cat === "tshirt" ? "summer" : "all";
});

// রঙের English নাম (English version-এ বাংলা কমানোর জন্য)
const COLOR_EN = {"মেরুন":"Maroon","সবুজ":"Green","গাঢ় সবুজ":"Deep Green","টিল":"Teal","টিল সবুজ":"Teal Green",
  "নীল":"Blue","নেভি":"Navy","গোলাপি":"Pink","সাদা":"White","ক্রিম":"Cream","আইভরি":"Ivory","লাল":"Red",
  "হলুদ":"Yellow","সোনালি":"Gold","কালো":"Black","ধূসর":"Grey","চারকোল":"Charcoal","বেইজ":"Beige",
  "অলিভ":"Olive","সেজ সবুজ":"Sage Green","শ্যাম্পেন":"Champagne","আকাশি":"Sky Blue","সাধারণ":"Standard"};
const colorEn = c => COLOR_EN[c] || c;

// পণ্যের বিস্তারিত তথ্য (কাপড়, মাপ, যত্ন) — category অনুযায়ী
function productSpec(p){
  const byCat = {
    saree:{fabric:"সুতি/সিল্ক মিক্স (Demo)", fit:"১২ হাত, বহর ৪৬ ইঞ্চি, blouse pieceসহ"},
    three:{fabric:"কটন/জর্জেট মিক্স (Demo)", fit:"কামিজ লম্বা ৪৪–৪৬ ইঞ্চি, ওড়না ২.৫ গজ"},
    kurti:{fabric:"নরম কটন (Demo)", fit:"Regular fit, M/L/XL"},
    gown:{fabric:"সিল্ক-জর্জেট (Demo)", fit:"Floor length, M/L/XL"},
    bridal:{fabric:"ব্রাইডাল সিল্ক, জরি কাজ (Demo)", fit:"ভারী কাজ, যত্নে রাখুন"},
    silk:{fabric:"সিল্ক (Demo)", fit:"নরম ও হালকা"},
    panjabi:{fabric:"প্রিমিয়াম কটন (Demo)", fit:"Regular fit, M–XXL"},
    tshirt:{fabric:"১০০% কটন (Demo)", fit:"Regular fit, M–XXL"},
    hoodie:{fabric:"ফ্লিস কটন (Demo)", fit:"Regular fit, M–XXL"},
    pant:{fabric:"স্ট্রেচ কটন (Demo)", fit:"Slim/regular fit, কোমর ৩০–৩৬"},
    pajama:{fabric:"নরম কটন (Demo)", fit:"Elastic কোমর, Regular fit"},
    winter:{fabric:"গরম নিট/ফ্লিস (Demo)", fit:"Regular fit, M–XXL"},
    summer:{fabric:"হালকা কটন (Demo)", fit:"আরামদায়ক Regular fit"}
  };
  const d = byCat[p.cat] || {fabric:"প্রিমিয়াম কাপড় (Demo)", fit:"Regular fit"};
  const enByCat = {
    saree:["Cotton/silk mix (Demo)","12 haat, 46 inch width, blouse piece included"],
    three:["Cotton/georgette mix (Demo)","Kamiz length 44–46 inch, dupatta 2.5 yards"],
    kurti:["Soft cotton (Demo)","Regular fit, M/L/XL"], gown:["Silk-georgette (Demo)","Floor length, M/L/XL"],
    bridal:["Bridal silk with zari work (Demo)","Heavy work, handle with care"],
    silk:["Silk (Demo)","Soft and light"], panjabi:["Premium cotton (Demo)","Regular fit, M–XXL"],
    tshirt:["100% cotton (Demo)","Regular fit, M–XXL"], hoodie:["Fleece cotton (Demo)","Regular fit, M–XXL"],
    pant:["Stretch cotton (Demo)","Slim/regular fit, waist 30–36"],
    pajama:["Soft cotton (Demo)","Elastic waist, regular fit"],
    winter:["Warm knit/fleece (Demo)","Regular fit, M–XXL"], summer:["Light cotton (Demo)","Comfortable regular fit"]};
  const de = enByCat[p.cat] || ["Premium fabric (Demo)","Regular fit"];
  return { fabric: p.fabric || d.fabric, fit: p.fit || d.fit, fabricEn: de[0], fitEn: de[1],
    care:"হালকা ডিটারজেন্টে আলাদা করে ধুয়ে ছায়ায় শুকান। সরাসরি রোদে বেশিক্ষণ রাখবেন না।",
    careEn:"Wash separately with mild detergent, dry in shade." };
}

// বিবরণ: প্রতিটা পণ্যের নিজের নাম, কাপড়, মাপ ও রং দিয়ে আলাদা লেখা
function productDesc(p) {
  const sp = productSpec(p);
  const byCat = {
    saree:["বুননের কাজটা কাছ থেকে দেখলেই বোঝা যায় — আঁচল আর পাড়ে যত্নের ছোঁয়া। উৎসব, দাওয়াত কিংবা পারিবারিক অনুষ্ঠানে মানানসই।","The weaving speaks for itself — careful work on the anchal and border, made for festivals and family occasions."],
    three:["কামিজ, সালোয়ার আর ওড়না — তিনটাই একসঙ্গে মিলিয়ে সাজানো, আলাদা করে মেলানোর ঝামেলা নেই। প্রতিদিনের সাজেও, দাওয়াতেও চলবে।","Kamiz, salwar and dupatta matched together — no mixing needed. Works for everyday wear and occasions alike."],
    kurti:["হালকা, আরামদায়ক আর সহজে পরা যায় — অফিস, ক্লাস বা বাইরে ঘোরাঘুরির জন্য প্রতিদিনের সঙ্গী।","Light, comfortable and easy to wear — an everyday companion for office, class or going out."],
    gown:["লম্বা ঝুল আর সুন্দর fall — পার্টি বা বিশেষ দিনের সাজে আলাদা করে চোখে পড়বে।","Long length with a beautiful fall — made to stand out at parties and special days."],
    bridal:["বিয়ের দিনের জন্য ভারী কাজ আর রাজকীয় রং। ছবিতে যেমন, হাতে পেয়েও তেমনই পাবেন।","Heavy work and a royal colour for the wedding day. Exactly as shown in the photo."],
    silk:["সিল্কের নরম ঝলক আর হালকা ওজন — গায়ে পরলেই premium ভাব।","The soft sheen and light weight of silk — premium the moment you wear it."],
    panjabi:["গলায় যত্নে করা কাজ, কাপড় নরম আর ঠান্ডা। ঈদ, জুমা বা দাওয়াতে মানানসই।","Careful neck work in soft, cool fabric. Right for Eid, Jummah or invitations."],
    tshirt:["প্রতিদিনের আরামের জন্য নরম কটন আর ঠিকঠাক fit — গরমেও স্বস্তি।","Soft cotton and a proper fit for everyday comfort, even in the heat."],
    hoodie:["শীতের সকালে বা সন্ধ্যায় গরম আর আরাম — ভেতরের ফ্লিস নরম, বাইরের look পরিষ্কার।","Warm and comfortable for winter mornings and evenings — soft fleece inside, clean look outside."],
    pant:["কোমরে ঠিকঠাক বসে, চলাফেরায় আরাম। অফিস থেকে আড্ডা — সব জায়গায় চলবে।","Sits right at the waist and moves comfortably. From office to adda, it works everywhere."],
    pajama:["বাসায় আরামের জন্য নরম কটন, elastic কোমর আর ড্রস্ট্রিং — সারাদিন স্বস্তি।","Soft cotton with elastic waist and drawstring for all-day comfort at home."],
    winter:["শীত আটকাবে, আবার ভারীও লাগবে না — প্রতিদিনের শীতের সাজের জন্য।","Keeps the cold out without feeling heavy — for everyday winter wear."],
    summer:["গরমের জন্য হালকা কাপড় আর ঢিলেঢালা fit — ঘামে ভিজলেও অস্বস্তি কম।","Light fabric and a relaxed fit for summer — less discomfort even when you sweat."]
  };
  const c = byCat[p.cat] || ["যত্ন করে বানানো, ছবির মতোই রং ও কাজ পাবেন।","Carefully made, colour and work as shown."];
  return {
    bn: p.bn + " — " + c[0] + " কাপড়: " + sp.fabric + "। মাপ: " + sp.fit + "। রং পাবেন: " + p.colors.join(", ") + "। Delivery-র সময় পণ্য দেখে নিতে পারবেন।",
    en: p.en + " — " + c[1] + " Fabric: " + sp.fabricEn + ". Fit: " + sp.fitEn + ". Colours: " + p.colors.map(colorEn).join(", ") + ". Check the product at delivery."
  };
}

// Demo review (আসল review নয় — demo বলে চিহ্নিত থাকবে)
const DEMO_REVIEWS = [
  { name:"রুমানা আক্তার", nameEn:"Rumana Akter", textEn:"Arrived exactly like the photo, fabric is very soft. Delivered in 2 days.", stars:5, text:"ছবির মতোই সুন্দর এসেছে, কাপড়টা খুব নরম। Delivery পেয়েছি ২ দিনে।", date:"Demo" },
  { name:"শারমিন সুলতানা", nameEn:"Sharmin Sultana", textEn:"Quality is very good for the price. Will order again.", stars:5, text:"দাম অনুযায়ী quality খুব ভালো। আবার order করব ইনশাআল্লাহ।", date:"Demo" },
  { name:"ফারহানা ইসলাম", nameEn:"Farhana Islam", textEn:"Colour is exactly like the photo. Packaging was nice too.", stars:4, text:"রংটা একদম ছবির মতো। প্যাকেজিংও সুন্দর ছিল।", date:"Demo" },
  { name:"নুসরাত জাহান", nameEn:"Nusrat Jahan", textEn:"Ordered without worry because of cash on delivery. Thank you!", stars:5, text:"Cash on delivery থাকায় নিশ্চিন্তে order করেছি। ধন্যবাদ!", date:"Demo" }
];

// সাধারণ প্রশ্ন (FAQ)
const FAQS = [
  { q:"Delivery পেতে কত দিন লাগবে?", a:"ঢাকার ভিতরে ১–২ দিন, ঢাকার বাইরে ২–৪ দিন।",
    qEn:"How long does delivery take?", aEn:"Inside Dhaka 1–2 days, outside Dhaka 2–4 days." },
  { q:"Delivery charge কত?", a:"ঢাকার ভিতরে ৳70, ঢাকার বাইরে ৳120। ২টা+ পণ্যে ফ্রি।",
    qEn:"What is the delivery charge?", aEn:"Dhaka ৳70, outside ৳120. Free on 2+ items." },
  { q:"Payment কীভাবে করব?", a:"Cash on Delivery, বিকাশ, নগদ ও কার্ড — সব ব্যবস্থাই আছে।",
    qEn:"How can I pay?", aEn:"Cash on Delivery, bKash, Nagad and card — all available." },
  { q:"পণ্য বদলানো যাবে?", a:"ত্রুটি বা ভুল পণ্য হলে ৭ দিনের মধ্যে exchange করা যাবে (অব্যবহৃত, প্যাকেটসহ)।",
    qEn:"Can I exchange a product?", aEn:"Defective or wrong items can be exchanged within 7 days (unused, with packaging)." },
  { q:"Account ছাড়া order করা যাবে?", a:"হ্যাঁ, নাম, মোবাইল আর ঠিকানা দিলেই order হয়ে যাবে।",
    qEn:"Can I order without an account?", aEn:"Yes — just your name, mobile and address." }
];

// Coupon (demo)
const COUPONS = { "WELCOME10": 10, "EID15": 15, "NEJJO5": 5 };

// জেলার তালিকা (checkout-এর জন্য সংক্ষিপ্ত)
const DISTRICTS = ["ঢাকা","চট্টগ্রাম","খুলনা","রাজশাহী","সিলেট","বরিশাল","রংপুর","ময়মনসিংহ","কুমিল্লা","নারায়ণগঞ্জ","গাজীপুর","অন্যান্য"];
