/* =====================================================================
   DEFT MOTO — mahsulotlar ro'yxati
   ---------------------------------------------------------------------
   Yangi mahsulot qo'shish uchun pastdagi ro'yxatga yana bitta { ... }
   blok qo'shing. Rasmlar: public/img/p/ papkasiga qo'ying.
   Har bir rasm uchun 2 ta fayl kerak:
     nom.webp     — katta (galereya uchun, ~1400px)
     nom-sm.webp  — kichik (karta uchun, 640x800)
   images: [] ichida faqat "nom" yoziladi (kengaytmasiz).

   3D model (ixtiyoriy):  model: 'public/models/fayl.glb'
   Video   (ixtiyoriy):   video: { src: 'public/video/fayl.mp4', poster: 'nom' }
                    yoki: video: { youtube: 'YouTube_ID' }
   ===================================================================== */

export const CONFIG = {
  currency: 'so‘m',
  phone: '+998 90 000 00 00',
  telegram: 'deftmoto', // t.me/deftmoto
  // Buyurtmalarni qabul qiladigan server manzili (bo'lsa). Bo'sh bo'lsa,
  // buyurtma matni Telegram orqali yuboriladi.
  orderEndpoint: '',
  // O'z 3D modeli (model: '...') bo'lmagan mahsulotlar uchun vaqtinchalik 3D model.
  // Har bir mahsulotga o'z .glb faylini qo'shganingizda shu ishlatilmay qoladi.
  defaultModel: 'public/models/helmet-demo.glb',
};

export const CATEGORIES = [
  { id: 'all', name: 'Hammasi' },
  { id: 'helmet', name: 'Kaskalar' },
  { id: 'jacket', name: 'Kurtkalar' },
  { id: 'gloves', name: 'Qo‘lqoplar' },
];

export const PRODUCTS = [
  {
    id: 'carbon-gt',
    category: 'helmet',
    name: 'Carbon GT',
    tagline: 'To‘liq yopiq karbon kaska',
    price: 3490000,
    oldPrice: 3890000,
    badge: 'Yangi',
    model: 'public/models/helmet-demo.glb',
    colors: [
      { name: 'Karbon qora', hex: '#1d1d20', images: ['carbon-1', 'carbon-2', 'carbon-3'] },
      { name: 'Oq / Iridium', hex: '#e9ecef', images: ['carbon-white-1', 'carbon-white-2'] },
      { name: 'Matt qora', hex: '#3a3a3e', images: ['carbon-matte-1'] },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    specs: [
      ['Turi', 'Full-face (to‘liq yopiq)'],
      ['Qobiq', '100% karbon tola'],
      ['Vazni', '1 350 g'],
      ['Sertifikat', 'ECE 22.06'],
      ['Oyna', 'Pinlock 120, tuman bosmaydi'],
      ['Shamollatish', '5 ta havo kanali'],
      ['Ichki qatlam', 'Yechib yuviladi'],
      ['Kafolat', '2 yil'],
    ],
    description: 'Carbon GT — tezlik va xavfsizlikni birlashtirgan kaska. Karbon qobiq uni juda yengil va mustahkam qiladi: uzoq yo‘lda bo‘yin charchamaydi. Keng oyna yo‘lni yaxshi ko‘rsatadi, Pinlock qatlami esa sovuqda ham terlamaydi.',
    features: ['Zarbani yutuvchi ikki zichlikdagi EPS qatlam', 'Tez yechiladigan oyna mexanizmi', 'Bluetooth garnitura uchun joy', 'Favqulodda yechiladigan yonoq yostiqlari'],
  },
  {
    id: 'retro-classic',
    category: 'helmet',
    name: 'Retro Classic',
    tagline: 'Klassik uslubdagi kaska',
    price: 1890000,
    colors: [
      { name: 'Krem', hex: '#d9c9a8', images: ['retro-cream'] },
      { name: 'Jigarrang', hex: '#5a3b26', images: ['retro-brown'] },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    specs: [
      ['Turi', 'Retro full-face'],
      ['Qobiq', 'Fiberglass kompozit'],
      ['Vazni', '1 250 g'],
      ['Sertifikat', 'ECE 22.06'],
      ['Oyna', 'Quyuq, almashtiriladi'],
      ['Ichki qatlam', 'Charm + mikrofibra'],
      ['Kafolat', '1 yil'],
    ],
    description: 'Eski maktab uslubi, zamonaviy himoya. Cafe-racer va klassik mototsikllar uchun ideal tanlov. Yengil fiberglass qobiq va yumshoq charm ichki qatlam.',
    features: ['Qo‘lda bo‘yalgan qobiq', 'D-halqali mahkamlagich', 'Keng ko‘rish maydoni'],
  },
  {
    id: 'enduro-x',
    category: 'helmet',
    name: 'Enduro X',
    tagline: 'Yo‘l va yo‘lsizlik uchun',
    price: 2290000,
    badge: 'Xit',
    colors: [
      { name: 'Qizil', hex: '#b3122a', images: ['enduro-red'] },
      { name: 'Neon', hex: '#d6ff2e', images: ['enduro-neon'] },
      { name: 'Qora-qizil', hex: '#2a1a1a', images: ['enduro-black'] },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    specs: [
      ['Turi', 'Dual-sport (enduro)'],
      ['Qobiq', 'Termoplastik ABS'],
      ['Vazni', '1 480 g'],
      ['Sertifikat', 'ECE 22.06'],
      ['Soyabon', 'Yechiladigan'],
      ['Oyna', 'Ko‘zoynak bilan ham ishlaydi'],
      ['Kafolat', '1 yil'],
    ],
    description: 'Shahar ko‘chasidan tog‘ yo‘ligacha — bitta kaska. Soyabon quyosh va loydan saqlaydi, uni yechib, oddiy yo‘l kaskasiga aylantirish mumkin.',
    features: ['Yechiladigan soyabon', 'Kuchli shamollatish', 'Ichki quyosh ko‘zoynagi'],
  },
  {
    id: 'touring-pro',
    category: 'helmet',
    name: 'Touring Pro',
    tagline: 'Uzoq safarlar uchun',
    price: 2790000,
    colors: [
      { name: 'Ko‘k metallik', hex: '#2c4a7a', images: ['touring-blue'] },
    ],
    sizes: ['M', 'L', 'XL'],
    specs: [
      ['Turi', 'Full-face touring'],
      ['Qobiq', 'Kompozit tola'],
      ['Vazni', '1 420 g'],
      ['Sertifikat', 'ECE 22.06'],
      ['Shovqin', 'Kamaytirilgan (aero yoqa)'],
      ['Kafolat', '2 yil'],
    ],
    description: 'Soatlab yo‘lda bo‘lganlar uchun: jim, qulay va barqaror. Aerodinamik shakl yuqori tezlikda boshni silkitmaydi.',
    features: ['Shovqinni kamaytiruvchi yoqa', 'Ichki quyosh ko‘zoynagi', 'Garnitura uchun tayyor'],
  },
  {
    id: 'leather-rider',
    category: 'jacket',
    name: 'Leather Rider',
    tagline: 'Natural charm kurtka',
    price: 4190000,
    oldPrice: 4690000,
    badge: '−10%',
    colors: [
      { name: 'Qora (erkaklar)', hex: '#141414', images: ['leather-1', 'leather-2', 'leather-3'] },
      { name: 'Qora (ayollar)', hex: '#262020', images: ['leather-women'] },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'],
    specs: [
      ['Material', 'Natural teri, 1.2 mm'],
      ['Himoya', 'CE Level 2 — yelka, tirsak'],
      ['Orqa himoya', 'CE Level 1 (qo‘shiladi)'],
      ['Astar', 'Yechiladigan termo-astar'],
      ['Shamollatish', 'Ko‘krak va orqada'],
      ['Mavsum', 'Bahor · Yoz · Kuz'],
      ['Kafolat', '1 yil'],
    ],
    description: 'Haqiqiy charm — yiqilganda asfaltga eng chidamli material. Yelka va tirsakdagi himoya plastinkalari zarbani yutadi. Termo-astarni yechib, kurtkani yozda ham kiyish mumkin.',
    features: ['Ikki qavatli tikuv (xavfsiz chok)', 'Shimga ulash uchun zamok', 'Nur qaytaruvchi elementlar'],
  },
  {
    id: 'urban-street',
    category: 'jacket',
    name: 'Urban Street',
    tagline: 'Shahar uchun yengil kurtka',
    price: 2590000,
    colors: [
      { name: 'Qizil', hex: '#9e1b1b', images: ['urban-red'] },
      { name: 'Klub qora', hex: '#1c1c22', images: ['urban-club'] },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    specs: [
      ['Material', 'Teri + Cordura 600D'],
      ['Himoya', 'CE Level 1 — yelka, tirsak'],
      ['Suv', 'Suv o‘tkazmaydi'],
      ['Astar', 'Setka (havo o‘tkazadi)'],
      ['Mavsum', 'Bahor · Yoz'],
      ['Kafolat', '1 yil'],
    ],
    description: 'Har kuni kiyiladigan, oddiy kiyimga o‘xshaydigan, lekin ichida himoyasi bor kurtka. Shahar ichida yurish va qisqa safarlar uchun.',
    features: ['Yengil va qulay', 'Ichki telefon cho‘ntagi', 'Yeng uchini sozlash'],
  },
  {
    id: 'race-pro',
    category: 'gloves',
    name: 'Race Pro',
    tagline: 'Sport qo‘lqoplari',
    price: 990000,
    badge: 'Xit',
    colors: [
      { name: 'Oq-qora', hex: '#f1f1f1', images: ['race-white-1', 'race-white-2'] },
      { name: 'Qora', hex: '#151515', images: ['race-black'] },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    specs: [
      ['Material', 'Echki terisi + kevlar'],
      ['Bo‘g‘im', 'Qattiq karbon himoya'],
      ['Kaft', 'Sirpanmaydigan qatlam'],
      ['Barmoq uchi', 'Sensorli (telefon)'],
      ['Manjet', 'Uzun, ikki qisqichli'],
      ['Kafolat', '1 yil'],
    ],
    description: 'Trek va sport mototsikllari uchun to‘liq himoya. Karbon bo‘g‘im himoyasi va kaftdagi slayder yiqilganda qo‘lni asraydi.',
    features: ['Kaftda himoya slayderi', 'Barmoqlar orasida havo teshiklari', 'Qo‘lqopni yechmasdan telefon ishlatish'],
  },
  {
    id: 'classic-leather',
    category: 'gloves',
    name: 'Classic Leather',
    tagline: 'Klassik charm qo‘lqop',
    price: 590000,
    colors: [
      { name: 'Qum rang', hex: '#b88a52', images: ['classic-tan'] },
      { name: 'Qizil', hex: '#a3192b', images: ['classic-red'] },
      { name: 'Qora', hex: '#1a1a1a', images: ['classic-black-1', 'classic-black-2'] },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    specs: [
      ['Material', 'Yumshoq natural teri'],
      ['Himoya', 'Bo‘g‘imda yumshoq yostiq'],
      ['Astar', 'Paxta'],
      ['Mahkamlash', 'Tugmali qisqich'],
      ['Kafolat', '6 oy'],
    ],
    description: 'Har kuni kiyish uchun qulay, yumshoq charm qo‘lqop. Klassik mototsikl va shahar yurishlari uchun.',
    features: ['Qo‘lga tez moslashadi', 'Uzoq xizmat qiladi', 'Har qanday kurtkaga mos'],
  },
];
