// ============ 1. YORDAMCHILAR (ENG TEPADA BO'LISHI SHART) ============
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[c]));
const rng = (a) => () => {
  a |= 0;
  a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function fallbackSvg(title, subtitle, accent = "#e0b054") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360">
    <rect width="600" height="360" fill="#121722"/>
    <circle cx="300" cy="135" r="56" fill="#232c3d" stroke="${esc(accent)}" stroke-width="3"/>
    <path d="M180 315c10-62 56-96 120-96s110 34 120 96" fill="#1c2433" stroke="${esc(accent)}" stroke-width="2"/>
    <text x="300" y="252" text-anchor="middle" fill="#ebe4d8" font-family="Arial, sans-serif" font-size="22" font-weight="bold">${esc(title)}</text>
    <text x="300" y="282" text-anchor="middle" fill="${esc(accent)}" font-family="monospace" font-size="14">${esc(subtitle)}</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

// ============ 2. FIREBASE (detektiv-bd9c2) ============
if (!firebase.apps.length) {
  firebase.initializeApp({
    apiKey: "AIzaSyA1lYC2DGNC-NynhJXRE70m2bfFp6WfiUU",
    authDomain: "detektiv-bd9c2.firebaseapp.com",
    databaseURL: "https://detektiv-bd9c2-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "detektiv-bd9c2",
    storageBucket: "detektiv-bd9c2.firebasestorage.app",
    messagingSenderId: "157990172133",
    appId: "1:157990172133:web:c93128021ce5f0c1b0eb0c"
  });
}
const db = firebase.database();

// ============ 3. 5 TA CHUQUR TERGOV SYUJETI ============
const SCENARIOS = [
  {
    id: "silk", theme: "silk",
    title: "Ipak Yo'li Ekspressi, 1931",
    location: "Qizilqum • Toshkent–Buxoro tungi poyezdi",
    crimeMethod: "Zaharlangan choy va boshi qattiq jism bilan urilgan (23:50 atrofida)",
    crimeSummary: "Professor Bahrom Qosimov 7-kupeda topildi. Piyolada achchiq bodom qoldig'i, stol yonida mis naycha va sindirilgan chiroq shishasi bor. «Oltin ipak o'ramasi» yo'qolgan.",
    evidencePhotos: [
      "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=75"
    ],
    stages: [
      { badge: "1-bosqich: Kupe № 7", time: "23:55", timer: "15:00",
        bg: "assets/silk-express-noir.png",
        title: "Jinoyat joyi: Kupe № 7",
        text: "Tashqi tergov guruhi poyezdni keyingi bekatda qarshi oldi. Professorning yonida yarim ichilgan choy va og'ir jez shamdon topildi. Soat 23:52 da to'xtagan.",
        debate: "Qotil kimligini aniqlang va 23:30–00:05 oralig'idagi harakatlarni solishtiring.",
        alert: "1-bosqich dalillari va gumondorlarning soatbay harakati ochildi." },
      { badge: "2-bosqich: Konduktor daftari", time: "01:20", timer: "12:00",
        bg: "assets/silk-express-noir.png",
        title: "Jinoyat joyi: Vagon-restoran va jurnal",
        text: "Vagon-restoran oshpazi 23:35 da 7-kupega choy yuborilganini aytdi, lekin konduktor daftaridan 23:00–00:30 oralig'i yirtib olingan.",
        debate: "Oshpaz, konduktor va gumondorlarning soatlari o'rtasidagi ziddiyatni toping.",
        alert: "2-bosqichda gumondorlarga qo'shimcha dalillar qo'shildi." },
      { badge: "3-bosqich: Tambur va cho'l", time: "03:10", timer: "08:00",
        bg: "assets/silk-express-noir.png",
        title: "Jinoyat joyi: Oxirgi vagon tamburi",
        text: "Tamburdan bo'sh mis naycha va nam mato topildi. Ayrim buyumlarda qizil cho'l loyi va oltin zarra izlari sezildi.",
        debate: "Qaysi gumondorning izlari va vaqti ashyoviy dalillarga mos kelishini aniqlang.",
        alert: "3-bosqich: navbatdagi gumondor bo'yicha ovoz bering." },
      { badge: "4-bosqich: Yakuniy fosh etish", time: "04:40", timer: "05:00",
        bg: "assets/silk-express-noir.png",
        title: "Jinoyat joyi: Buxoro yaqinlashmoqda",
        text: "Barcha so'roq bayonnomalari va ashyoviy dalillar jamlandi. Qotilni fosh etish uchun yakuniy dalil zanjirini yakunlang.",
        debate: "Yakuniy qaror: eng shubhali gumondorni aniqlab, ovoz bering.",
        alert: "So'nggi bosqich: qotilni toping." }
    ],
    traits: [
      { q: "Qotillik usuli / vositasi", o: ["achchiq bodom zahari + jez shamdon", "uyqu dorisi + bo'g'ish arqoni", "o'tkir qog'oz kesgich + zahar"], f: "Ekspertiza: jinoyat {o} orqali sodir etilgan." },
      { q: "Voqea joyida topilgan ashyo", o: ["bo'sh mis naycha va soxta chipta", "yirtilgan daftar varag'i va kalit", "singan lupa va ipak iplar"], f: "7-kupeda {o} ashyoviy dalil sifatida olindi." },
      { q: "Qotilning o'ziga xos izi", o: ["etigida qizil loy va oltin chang", "qo'lqopida zahar qoldig'i", "yengida siyoh va tamaki hidi"], f: "Tergov izi: qotilda {o} aniqlangan." }
    ],
    schedule: [
      { pre: "22:30–23:30: Restoranda professor bilan bahslashgan, keyin o'z kupesiga kirgan.", post: "00:10–01:15: Tamburda derazani artgan, keyin konduktor bilan gaplashgan." },
      { pre: "22:45–23:40: Koridorda qo'lyozma qog'ozlarini ko'zdan kechirgan.", post: "00:05–01:00: O'z yukini qayta bog'lagan, oynadan tashqariga qaragan." },
      { pre: "23:00–23:45: Cho'l bekatida yuk tushirishni nazorat qilgan.", post: "00:00–00:50: Vagonlar oralig'ida havo almashtirgan, keyin yotgan." },
      { pre: "23:10–23:50: 7-kupe yonidan dori qutisi bilan o'tgan.", post: "00:15–01:10: Xodimlar xonasida suv ichgan, keyin kupesiga qaytgan." },
      { pre: "22:50–23:40: Konduktor bilan jadvalni tekshirgan.", post: "00:20–01:20: Oxirgi vagonda chiroqlarni o'chirgan." },
      { pre: "23:05–23:45: Og'ir sandiqni joylashtirgan.", post: "00:10–01:05: O'zini yomon his qilib, kupeda qolgan." }
    ],
    characters: [
      { name: "Zulayho Sobirova", bio: "Etnograf, professorning sobiq shogirdi.", secret: "Professor sizning ishingizni o'z nomi bilan chop etmoqchi edi." },
      { name: "Mark Dyuval", bio: "Fransuz diplomati va qo'lyozma kollektsioneri.", secret: "Sizda o'ramaning soxta nusxasi bor." },
      { name: "Rustam ota", bio: "Karvon sarkori, eski yo'llarni biladi.", secret: "Qarzdorsiz va o'rama narxini so'rab ko'rgansiz." },
      { name: "Nigora Rashidova", bio: "Professorning shaxsiy hamshirasi.", secret: "Professorga dorini bir marta noto'g'ri bergansiz." }
    ],
    npcs: [
      { name: "Anvar", role: "Konduktor", cat: "staff", status: "Gumondor", bio: "Barcha kupe kalitlari uning belbog'ida.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=75" },
      { name: "Madam Lena", role: "Sirk raqqosasi", cat: "guests", status: "Shubhali", bio: "Oxirgi bekatda ko'tarilgan, yuki juda og'ir.", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=75" },
      { name: "Kapitan Orlov", role: "Chegarachi", cat: "other", status: "Ehtimol", bio: "Cho'lda qidiruv ishlarini olib borgan.", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=75" },
      { name: "Hasan", role: "Restoran oshpazi", cat: "staff", status: "Shubhali", bio: "Professorga oxirgi choyni damlagan.", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=75" },
      { name: "Qori Sattor", role: "Savdogar", cat: "guests", status: "Toza", bio: "Poyezdda hamma bilan tanish.", avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=75" },
      { name: "Dilbar opa", role: "Arxivchi", cat: "guests", status: "Ehtimol", bio: "Samarqanddan qadimiy yozuvlarni olib ketayotgan yo'lovchi.", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=600&q=75" }
    ],
    witnesses: [
      { who: "Guvoh: Vagon xodimi", detail: "23:45 da 7-kupe eshigi yarim ochiq turganini, ichkaridan esa choy piyolasi ovozi eshitilganini aytdi." },
      { who: "Kamera / Jurnal qaydnomasi", detail: "23:52 da cho'ntak soati to'xtagan; shu vaqtda 3 nafar shaxs yo'lakda harakatlangan." },
      { who: "Ashyoviy ekspertiza", detail: "Zahar miqdori kichik dozada berilgan, lekin boshga tushgan zarba hal qiluvchi bo'lgan." },
      { who: "Maxfiy guvohlik", detail: "Guvohlardan biri jinoyat vaqtida o'zini ham shubhali tutgan — u ham tekshiruv ostida." }
    ]
  },
  {
    id: "neon", theme: "neon",
    title: "Neon Tokio 2089",
    location: "Yaponiya • Shibuya, 88-qavat kvant laboratoriyasi",
    crimeMethod: "Neyro-impuls zarbasi va kriokamera gazining oshirilishi (03:10)",
    crimeSummary: "Bosh muhandis Dr. Hana Mizuki 88-qavatda topildi. Kvant yadrosi olingan, 90 soniyalik kamera uzilishi va kuygan sim izlari qolgan.",
    evidencePhotos: [
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=75"
    ],
    stages: [
      { badge: "1-bosqich: 88-qavat", time: "03:18", timer: "15:00",
        bg: "assets/neon-city.png",
        title: "Jinoyat joyi: Kvant laboratoriyasi",
        text: "Kiber-tergov guruhi binoga kirdi. Hana Mizuki kriokamera yonida topildi, xavfsizlik tizimi 03:09–03:11 oralig'ida qo'lda bloklangan.",
        debate: "03:00–03:15 oralig'ida kimda 88-qavat ruxsatnomasi yoki texnik kirish bo'lganini aniqlang.",
        alert: "1-bosqich: gumondorlarning soatbay harakati va dastlabki dalillar ochildi." },
      { badge: "2-bosqich: Server loglari", time: "03:45", timer: "12:00",
        bg: "assets/neon-city.png",
        title: "Jinoyat joyi: Server va lift terminali",
        text: "Terminal buferidan o'chirilgan buyruq tiklandi: 03:10 da admin kaliti bilan yadro qulfi ochilgan.",
        debate: "03:10 dagi buyruq kimning soatbay harakatiga mos kelishini muhokama qiling.",
        alert: "2-bosqichda har bir gumondorga yangi dalil qatori qo'shildi." },
      { badge: "3-bosqich: Tomdagi maydoncha", time: "04:10", timer: "08:00",
        bg: "assets/neon-city.png",
        title: "Jinoyat joyi: Tomdagi dron maydonchasi",
        text: "Tomda dron qoldiqlari, siber-gel va kislota tomchilari topildi. Qochish yo'nalishi aniqlandi.",
        debate: "Dron izlari va kislota qaysi gumondorning profiliga bog'lanishini tekshiring.",
        alert: "3-bosqich: navbatdagi gumondorni chiqarish uchun ovoz bering." },
      { badge: "4-bosqich: Yakuniy tahlil", time: "04:35", timer: "05:00",
        bg: "assets/neon-city.png",
        title: "Jinoyat joyi: Shibuya blokadasi",
        text: "Barcha loglar va guvohliklar jamlandi. Qotilni aniqlab, ishni yakunlang.",
        debate: "Yakuniy muhokama: qotilning usuli, ashyosi va vaqtini solishtirib, qaror chiqaring.",
        alert: "So'nggi bosqich: qotilni aniqlang." }
    ],
    traits: [
      { q: "Jinoyat usuli / vositasi", o: ["neyro-impuls + kriogaz", "tok uzatuvchi skaner", "zaharli aerozol purkagich"], f: "Sud-tibbiy tahlil: o'lim {o} sabab bo'lgan." },
      { q: "Voqea joyida topilgan ashyo", o: ["kuygan sim va dron moduli", "buzilgan biometrik karta", "o'chirilgan xotira chipi"], f: "Laboratoriyada {o} topildi." },
      { q: "Gumondordagi o'ziga xos iz", o: ["qo'lqopda siber-gel va kislota", "kiber-qo'lda kuygan iz", "ko'z implantida log xatosi"], f: "Tergov izi: gumondorda {o} qayd etilgan." }
    ],
    schedule: [
      { pre: "02:30–03:05: 84-qavat server xonasida port ochgan.", post: "03:15–03:50: Pastki qavatdagi bar yonida ko'ringan." },
      { pre: "02:40–03:05: Yuridik hujjatlarni nusxalagan.", post: "03:15–03:45: Liftda yolg'iz pastga tushgan." },
      { pre: "02:20–03:00: Xavfsizlik datchiklarini kalibrlagan.", post: "03:12–03:55: 88-qavat zaxira zinapoyasida ko'ringan." },
      { pre: "02:45–03:08: Tomda dron batareyasini tekshirgan.", post: "03:15–03:40: Dron qoldiqlari yonida turgan." },
      { pre: "02:35–03:05: Bar xodimiga buyurtma bergan.", post: "03:20–03:50: Qora bozor aloqasi bilan bog'langan." },
      { pre: "02:50–03:08: Genetik laboratoriya namunasini solishtirgan.", post: "03:16–03:48: Karantinda qolgan." }
    ],
    characters: [
      { name: "Kai Tanaka", bio: "Mustaqil xaker, korporatsiyaga yollangan.", secret: "Siz Hana bilan yashirin kelishuv tuzgan edingiz." },
      { name: "Yuna Sato", bio: "Kuro korporatsiyasining advokati.", secret: "Yadro huquqlarini yashirincha boshqa firmaga sotmoqchi edingiz." },
      { name: "Ren Ishida", bio: "Kiber-politsiya inspektori.", secret: "Siz ish boshlanmasdan oldin binoga kirgansiz." },
      { name: "Mika Nomura", bio: "Dron operatori va mustaqil jurnalist.", secret: "Siz Hananing intervyusini yashirincha yozib olgansiz." }
    ],
    npcs: [
      { name: "Hiroshi-9", role: "Robot qorovul", cat: "staff", status: "Shubhali", bio: "Qo'riqlash tizimining asosiy interfeysi.", avatar: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=600&q=75" },
      { name: "Dr. Sora", role: "Genetik", cat: "staff", status: "Gumondor", bio: "Hana bilan bir loyihada ishlagan.", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=75" },
      { name: "Taro", role: "Bar egasi", cat: "guests", status: "Ehtimol", bio: "Binoning pastki qavatidagi barni yuritadi.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=75" },
      { name: "Akira", role: "Vositachi", cat: "other", status: "Gumondor", bio: "Qora bozor orqali texnologiya savdosini bilib turadi.", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=75" },
      { name: "Emi-X", role: "Virtual idol", cat: "other", status: "Toza", bio: "Hana yaratgan sun'iy ongli xostes.", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=75" },
      { name: "Kenji", role: "Kriogen texnik", cat: "staff", status: "Ehtimol", bio: "88-qavat sovutish quvurlariga javobgar.", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=75" }
    ],
    witnesses: [
      { who: "Guvoh: Tungi navbatchi", detail: "03:09 da kriokamera yonida qisqa chaqnash va metall ovozi eshitilganini aytdi." },
      { who: "Server logi", detail: "03:10 da yadro konteyneri qulfi masofadan emas, mahalliy terminaldan ochilgan." },
      { who: "Ashyoviy dalil", detail: "Kuygan sim izida yuqori kuchlanishli impuls qoldig'i saqlanib qolgan." },
      { who: "Guvohlik ogohlantirishi", detail: "Guvohlar orasida ham holatni ataylab chalkashtirgan shaxs bo'lishi mumkin." }
    ]
  },
  {
    id: "orbit", theme: "orbit",
    title: "Orbita-9",
    location: "Yer orbitasi • 400 km balandlikdagi stansiya",
    crimeMethod: "Skafandr klapanining ochilishi va bosim tushishi (Kun 112, 14:20)",
    crimeSummary: "Kapitan Elena Vorobyova ichki shlyuzda topildi. Gen-bank konteyneri bo'shatilgan, skafandr ulagichi buzilgan.",
    evidencePhotos: [
      "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=1000&q=75"
    ],
    stages: [
      { badge: "1-bosqich: Shlyuz moduli", time: "14:25", timer: "15:00",
        bg: "assets/orbit-station.png",
        title: "Jinoyat joyi: Ichki shlyuz moduli",
        text: "Qutqaruv moduli stansiyaga tutashdi. Kapitan shlyuz yaqinida topildi, kislorod datchigi 14:20 da keskin o'zgarish qayd etgan.",
        debate: "14:00–14:25 oralig'ida shlyuz va gen-bank moduliga kim yaqin bo'lganini aniqlang.",
        alert: "1-bosqich: gumondorlarning soatbay harakati ochildi." },
      { badge: "2-bosqich: Bort jurnali", time: "15:10", timer: "12:00",
        bg: "assets/orbit-station.png",
        title: "Jinoyat joyi: Boshqaruv va bort jurnali",
        text: "Bort jurnali 14:15 da zaxira kod ishlatilganini ko'rsatdi. Gumondorlarda yangi dalillar ochildi.",
        debate: "Zaxira kodni kim biladi va kimning harakati o'sha daqiqaga to'g'ri keladi?",
        alert: "2-bosqichda gumondorlarga yangi dalillar qo'shildi." },
      { badge: "3-bosqich: Ombor va skafandrlar", time: "16:00", timer: "08:00",
        bg: "assets/orbit-station.png",
        title: "Jinoyat joyi: Gen-bank ombori",
        text: "Sovutgich-konteyner ochiq, lekin namunalar boshqa kapsulaga o'tkazilgan. Reaktor moyi va bo'yoq izlari tekshirildi.",
        debate: "Namunalarni kim yashirgan va kimning izi dalillarga mos?",
        alert: "3-bosqich: navbatdagi gumondor bo'yicha ovoz bering." },
      { badge: "4-bosqich: Yakuniy xulosa", time: "16:45", timer: "05:00",
        bg: "assets/orbit-station.png",
        title: "Jinoyat joyi: Orbita-9 komandasi",
        text: "Orbita oynasi yopilmoqda. Barcha dalil va guvohliklarni solishtirib, haqiqiy qotilni aniqlang.",
        debate: "Yakuniy muhokama: qotilni barcha dalillar bo'yicha tasdiqlang.",
        alert: "So'nggi bosqich: qaror qiling." }
    ],
    traits: [
      { q: "Jinoyat usuli / vositasi", o: ["skafandr klapani + bosim", "tokli asbob + kislorod uzilishi", "sovutgich gazining sizishi"], f: "Texnik tahlil: halokat {o} orqali qilingan." },
      { q: "Voqea joyida topilgan ashyo", o: ["buzilgan klapan va zaxira kalit", "bo'sh sovutgich kapsula", "kesilgan kabel va log chip"], f: "Shlyuz yonidan {o} topildi." },
      { q: "Gumondordagi o'ziga xos iz", o: ["skafandrda reaktor moyi", "qo'lqopda bo'yoq dog'i", "jurnalda o'chirilgan yozuv"], f: "Tergov izi: gumondorda {o} aniqlandi." }
    ],
    schedule: [
      { pre: "13:40–14:15: Boshqaruv pultida orbita burchagini o'zgartirgan.", post: "14:25–15:00: Modullararo koridorda tekshiruv o'tkazgan." },
      { pre: "13:50–14:18: Gen-bank haroratini qayd etgan.", post: "14:25–15:05: Shaxsiy kabinada hujjat yozgan." },
      { pre: "13:45–14:16: Kislorod filtrini almashtirgan.", post: "14:22–14:55: Ombor yonida asbob yig'gan." },
      { pre: "13:55–14:18: Tashqi namunalarni skanerlash bilan band bo'lgan.", post: "14:26–15:00: Kuzatuv oynasi oldida turgan." },
      { pre: "13:30–14:10: Kapitan bilan aloqa kanalini tekshirgan.", post: "14:25–15:05: Zaxira aloqa terminalida ishlagan." },
      { pre: "13:40–14:15: Ombor qulflarini nazorat qilgan.", post: "14:24–14:58: Oshxona modulida bo'lgan." }
    ],
    characters: [
      { name: "Daniyar Aliyev", bio: "Stansiya uchuvchisi.", secret: "Siz kapitan topshirig'ini bajarmay, ruxsatsiz tashqariga chiqqansiz." },
      { name: "Dr. Ingrid Falk", bio: "Bosh biolog, gen-bank mas'uli.", secret: "Siz namunalardan birini noqonuniy nusxalagansiz." },
      { name: "Sam Okoro", bio: "Bort muhandisi.", secret: "Siz kislorod tizimiga ruxsatsiz o'zgartirish kiritgansiz." },
      { name: "Lin Mei", bio: "Aloqa mutaxassisi.", secret: "Yerga yashirin xabar yuborgansiz." }
    ],
    npcs: [
      { name: "Dr. Kovalenko", role: "Fizik", cat: "staff", status: "Gumondor", bio: "Kapitan bilan tez-tez bahslashgan.", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=75" },
      { name: "Pablo", role: "Texnik-oshpaz", cat: "staff", status: "Shubhali", bio: "Ombor kalitlari unda.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=75" },
      { name: "Hana", role: "Astro-geolog", cat: "guests", status: "Ehtimol", bio: "Tashqi namunalar bilan ishlaydi.", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=75" },
      { name: "Mayor Brandt", role: "Harbiy kuzatuvchi", cat: "other", status: "Shubhali", bio: "Stansiyaga Yerdan yuborilgan.", avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=75" },
      { name: "ARIA-log", role: "Tizim nazoratchisi", cat: "other", status: "Toza", bio: "Avtomatik eshik loglarini yuritadi.", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=75" },
      { name: "Nora Lin", role: "Tibbiy ofitser", cat: "staff", status: "Ehtimol", bio: "Ekipaj salomatligi hisobotini yuritadi.", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=600&q=75" }
    ],
    witnesses: [
      { who: "Guvoh: Ekipaj a'zosi", detail: "14:19 da shlyuz eshigi ochilib-yopilganini, lekin o'sha paytda boshqa bo'limda bo'lganini aytdi." },
      { who: "Bosim datchigi", detail: "14:20 da bosim 12 soniya ichida tushib, keyin darhol barqarorlashtirilgan." },
      { who: "Ashyoviy dalil", detail: "Klapan chetida maxsus moy va qo'lqop tolasi qolgan." },
      { who: "Guvohlik tekshiruvi", detail: "Guvohning vaqti boshqa bir guvoh so'zi bilan qisman to'qnashmoqda." }
    ]
  },
  {
    id: "alpine", theme: "alpine",
    title: "Alp Stansiyasi: Muzlagan Iz",
    location: "Shveysariya • 3200m balandlikdagi yopiq qor bazasi",
    crimeMethod: "Past harorat (-18°C) va boshga tushgan temir zarba (23:30)",
    crimeSummary: "Professor Lukas Veber server xonasida topildi. Sovutish tizimi qo'lda kuchaytirilgan, pech kulida erigan karta qolgan.",
    evidencePhotos: [
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1000&q=75"
    ],
    stages: [
      { badge: "1-bosqich: Server xonasi", time: "23:45", timer: "15:00",
        bg: "assets/alpine-hotel.png",
        title: "Jinoyat joyi: Muzlagan server xonasi",
        text: "Qutqaruv guruhi bo'ron tinchigach bazaga kirdi. Professor Lukas Veber harorat -18°C ga tushirilgan xonada topildi.",
        debate: "23:15–23:40 oralig'ida kim server xonasi va sovutish pulti yonida bo'lganini aniqlang.",
        alert: "1-bosqich: gumondorlarning soatbay harakati va dalillar ochildi." },
      { badge: "2-bosqich: Harorat va pech", time: "00:25", timer: "12:00",
        bg: "assets/alpine-hotel.png",
        title: "Jinoyat joyi: Oshxona pechi va loglar",
        text: "Oshxona pechida yarim erigan magnit karta topildi. Sovutish tizimi 23:25 da qo'lda yoqilgan.",
        debate: "Kartani kim yoqib yuborgan va 23:25 da kim qayerda edi?",
        alert: "2-bosqichda gumondorlarga yangi dalillar qo'shildi." },
      { badge: "3-bosqich: Tashqi maydoncha", time: "01:05", timer: "08:00",
        bg: "assets/alpine-hotel.png",
        title: "Jinoyat joyi: Qor izlari va generator",
        text: "Zaxira generator eshigida jun ip va qizil antifriz tomchilari topildi.",
        debate: "Tashqi izlar qaysi gumondorning kiyimi va vaqtiga mos?",
        alert: "3-bosqich: gumondorni chiqarish uchun ovoz bering." },
      { badge: "4-bosqich: Yakuniy fosh etish", time: "01:40", timer: "05:00",
        bg: "assets/alpine-hotel.png",
        title: "Jinoyat joyi: Alp bazasi tergovi",
        text: "Barcha ko'rsatmalar va dalillar to'plandi. Qotilni aniqlab, ishni yoping.",
        debate: "Yakuniy muhokama: dalillarni solishtirib, aniq qotilga ovoz bering.",
        alert: "So'nggi bosqich: qotilni toping." }
    ],
    traits: [
      { q: "Jinoyat usuli / vositasi", o: ["past harorat + temir zarba", "dori dozasi + sovuq havo", "tokli kabel + muzlash"], f: "Ekspertiza: jinoyat {o} bilan bog'liq." },
      { q: "Voqea joyida topilgan ashyo", o: ["erigan karta va temir dasta", "jun ip va buzilgan qulf", "muzlagan termus va kalit"], f: "Bazada {o} dalil sifatida qayd etildi." },
      { q: "Gumondordagi o'ziga xos iz", o: ["etikda qizil antifriz va kul", "qo'lqopda muz va yog'", "soatda 5 daqiqalik farq"], f: "Tergov izi: gumondorda {o} aniqlangan." }
    ],
    schedule: [
      { pre: "22:50–23:25: Muzlik namunalarini yashirgan.", post: "23:40–00:20: Laboratoriyada qolgan." },
      { pre: "23:00–23:25: Antennani o'chirganini aytadi.", post: "23:35–00:15: Aloqa xonasida choy ichgan." },
      { pre: "22:55–23:28: Dori omborini tekshirgan.", post: "23:42–00:18: Bemor xonasida bo'lgan." },
      { pre: "23:05–23:26: Server terminaliga yaqinlashgan.", post: "23:38–00:12: Generator xonasida ko'ringan." },
      { pre: "22:45–23:25: Oshxonada pech yonida turgan.", post: "23:35–00:15: Oziq-ovqat omborini yopgan." },
      { pre: "23:00–23:27: Yoqilg'i klapanini tekshirgan.", post: "23:40–00:25: Baza kirishida qor tozalagan." }
    ],
    characters: [
      { name: "Klara Lind", bio: "Muzlik qatlamlarini o'rganuvchi glyatsiolog.", secret: "Veber sizning maqolangizni o'z nomidan chop etmoqchi edi." },
      { name: "Marko Rossi", bio: "Aloqa muhandisi, antennalar mas'uli.", secret: "23:15 da shaxsiy ma'lumot uzatish uchun antennani o'zingiz o'chirgansiz." },
      { name: "Sofiya Loren", bio: "Ekspeditsiya shifokori.", secret: "Dori omboridagi hisob-kitobda kamomadni yashirgansiz." },
      { name: "Lukas Jr.", bio: "Yosh texnik operator.", secret: "Boshliqning seyf kodini yashirincha ko'rib olgansiz." }
    ],
    npcs: [
      { name: "Hans", role: "Komendant", cat: "staff", status: "Gumondor", bio: "Barcha kalitlar va xavfsizlik tizimi uning qo'lida.", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=75" },
      { name: "Dr. Elena Novak", role: "Kimyogar", cat: "staff", status: "Shubhali", bio: "Laboratoriyada muz namunalarini tahlil qiladi.", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=75" },
      { name: "Pyer", role: "Oshpaz", cat: "staff", status: "Ehtimol", bio: "Oshxona va issiq ichimliklarga javobgar.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=75" },
      { name: "Greta", role: "Meteorolog", cat: "guests", status: "Toza", bio: "Tashqi ob-havo datchiklarini tekshiradi.", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=75" },
      { name: "Tomas", role: "Logist", cat: "other", status: "Shubhali", bio: "Generator va yoqilg'i zaxirasini boshqaradi.", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=75" },
      { name: "Martin", role: "Mexanik", cat: "other", status: "Ehtimol", bio: "Qor mashinalari va isitish quvurlariga qaraydi.", avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=75" }
    ],
    witnesses: [
      { who: "Guvoh: Baza xodimi", detail: "23:26 da koridorda sovuq havo oqimi va og'ir qadam ovozini eshitganini aytdi." },
      { who: "Harorat logi", detail: "Sovutish rejimi 23:25 da o'zgartirilgan, lekin o'sha paytda tizimda ikki foydalanuvchi ko'ringan." },
      { who: "Ashyoviy dalil", detail: "Pech kulidan qolgan qoldiq xavfsizlik kartasiga tegishli." },
      { who: "Guvohlik eslatmasi", detail: "Guvohlarning ba'zilari bo'ron sabab vaqtni taxminiy aytgan." }
    ]
  },
  {
    id: "cairo", theme: "cairo",
    title: "Qohira Muzeyi: Tungi Qum",
    location: "Misr • Yopiq qadimiy qo'lyozmalar zali",
    crimeMethod: "Zaharlangan qalam/igna va boshga zarba (01:10)",
    crimeSummary: "Bosh kurator doktor Tariq Mansur sarkofag yonida topildi. Lazer signali 60 soniya o'chirilgan, papirus yo'qolgan.",
    evidencePhotos: [
      "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=1000&q=75",
      "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=1000&q=75"
    ],
    stages: [
      { badge: "1-bosqich: Qirollik zali", time: "01:25", timer: "15:00",
        bg: "assets/cairo-museum.png",
        title: "Jinoyat joyi: Qirollik qo'lyozmalar zali",
        text: "Muzey tergovchilari yopiq zalga kirdi. Kurator yonida yirtilgan chipta va oltin muhr izlari qolgan.",
        debate: "01:00–01:20 oralig'ida kimda qo'lyozmalar zaliga kirish ruxsati yoki imkoni bor edi?",
        alert: "1-bosqich: gumondorlarning soatbay harakati va dalillar ochildi." },
      { badge: "2-bosqich: Signal va lazer logi", time: "01:55", timer: "12:00",
        bg: "assets/cairo-museum.png",
        title: "Jinoyat joyi: Lazer nazorati xonasi",
        text: "Lazer signali 01:08 da 60 soniyaga o'chirilgan. Gumondorlarda yangi dalillar paydo bo'ldi.",
        debate: "Signal o'chgan vaqtda kim qayerda bo'lganini aytdi va kimga ishonish mumkin?",
        alert: "2-bosqichda gumondorlarga yangi dalillar qo'shildi." },
      { badge: "3-bosqich: Ichki hovli", time: "02:30", timer: "08:00",
        bg: "assets/cairo-museum.png",
        title: "Jinoyat joyi: Tosh favvora hovlisi",
        text: "Ichki hovlidan bo'sh teri g'ilof, lupa, sariq qum va mum izlari topildi.",
        debate: "G'ilof va qum izi qaysi gumondorning harakatiga bog'lanadi?",
        alert: "3-bosqich: gumondorni chiqarish uchun ovoz bering." },
      { badge: "4-bosqich: Yakuniy fosh etish", time: "03:00", timer: "05:00",
        bg: "assets/cairo-museum.png",
        title: "Jinoyat joyi: Qohira muzeyi arxivi",
        text: "Barcha dalillar jamlandi. Qotilni aniqlab, papirus izini yoping.",
        debate: "Yakuniy muhokama: dalillar va soatlarni solishtirib, qotilni ko'rsating.",
        alert: "So'nggi bosqich: hal qiluvchi ovozni bering." }
    ],
    traits: [
      { q: "Jinoyat usuli / vositasi", o: ["zaharli igna + zarba", "bo'g'ish + uyqu moddasi", "o'tkir qalam + zahar"], f: "Ekspertiza: jinoyat {o} bilan amalga oshirilgan." },
      { q: "Voqea joyida topilgan ashyo", o: ["teri g'ilof va lupa", "yirtilgan chipta va muhr", "sinmagan shisha va arqon"], f: "Zal yaqinida {o} topildi." },
      { q: "Gumondordagi o'ziga xos iz", o: ["sariq qum va mum dog'i", "qizil siyoh va kumush uzuk", "tungi ko'zoynak va chang"], f: "Tergov izi: gumondorda {o} aniqlandi." }
    ],
    schedule: [
      { pre: "00:35–01:07: Papirus tarjimasini yozib olgan.", post: "01:15–01:50: Kutubxonada kitob varaqalagan." },
      { pre: "00:40–01:06: Kurator bilan moliyaviy gaplashgan.", post: "01:15–01:45: Kirish zalida kutib turgan." },
      { pre: "00:30–01:07: Datchik loglarini ko'zdan kechirgan.", post: "01:14–01:50: Server xonasida ishlagan." },
      { pre: "00:45–01:06: Zal burchagida kamera burchagini tekshirgan.", post: "01:16–01:48: Hovlida yorug'lik sozlagan." },
      { pre: "00:35–01:07: Kirish jurnaliga belgi qo'ygan.", post: "01:15–01:55: Asosiy darvozani tekshirgan." },
      { pre: "00:40–01:06: Restavratsiya stolida mum eritgan.", post: "01:15–01:45: Arxiv yo'lagida turgan." }
    ],
    characters: [
      { name: "Laylo Haddod", bio: "Misrshunos olima, papirus tarjimoni.", secret: "Papirusdagi yozuv sizning ilmiy nazariyangizni rad etardi." },
      { name: "Artur Stoun", bio: "Britaniyalik kolleksioner va homiy.", secret: "Papirusni yashirincha sotib olish uchun katta pul taklif qilgansiz." },
      { name: "Karim Nossir", bio: "Muzey xavfsizlik tizimi muhandisi.", secret: "01:05 da shaxsiy telefoningizdan foydalanish uchun tizimni qayta yuklagansiz." },
      { name: "Nadiya Solim", bio: "Hujjatli film rejissyori.", secret: "Ruxsatsiz tungi suratga olish olib borgansiz." }
    ],
    npcs: [
      { name: "Amir", role: "Tungi qo'riqchi", cat: "staff", status: "Gumondor", bio: "Kirish-chiqish jurnalini yuritadi.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=75" },
      { name: "Samira", role: "Restavrator", cat: "staff", status: "Shubhali", bio: "Qadimiy qo'lyozmalarni mum va maxsus eritma bilan tozalaydi.", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=75" },
      { name: "Mustafo", role: "Arxiv mudiri", cat: "staff", status: "Ehtimol", bio: "Yerosti ombori kalitlari unda.", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=75" },
      { name: "Klara", role: "Sug'urtachi", cat: "guests", status: "Toza", bio: "Eksponatlar qiymatini baholash uchun kelgan.", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=75" },
      { name: "Farid", role: "Gid-tarjimon", cat: "other", status: "Shubhali", bio: "Muzeyning barcha yashirin yo'laklarini biladi.", avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=75" },
      { name: "Zayd", role: "Kurator yordamchisi", cat: "other", status: "Ehtimol", bio: "Ko'rgazma katalogi va chiptalarga javobgar.", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=75" }
    ],
    witnesses: [
      { who: "Guvoh: Muzey xodimi", detail: "01:08 da zal chiroqlari bir soniyaga o'chganini va kimdir tez yurganini aytdi." },
      { who: "Lazer nazorati", detail: "60 soniyalik uzilish vaqtida vitrina sensori bir marta faollashgan." },
      { who: "Ashyoviy dalil", detail: "Favvora ortidagi g'ilofda qoldiq izlar va lupa topildi." },
      { who: "Guvohlik eslatmasi", detail: "Guvohlar orasida ham holatni yashirgan shaxs bo'lishi mumkin." }
    ]
  }
];

// ============ 4. HOLAT VA LOGIKA ============
const S = {
  pid: null, name: "", code: "", host: false, mode: "pvp",
  sel: null, room: null, lastStage: -1, secret: true, listeningCode: null,
  cat: "all", search: "", lastDerived: null
};
const saved = JSON.parse(localStorage.getItem("c404") || "null");
S.pid = (saved && saved.pid) || "p_" + Math.random().toString(36).slice(2, 9);
const persist = () => localStorage.setItem("c404", JSON.stringify({ pid: S.pid, code: S.code, host: S.host }));
const scOf = (room) => SCENARIOS.find((s) => s.id === room.scenarioId) || SCENARIOS[0];
const traitsHtml = (sc, tr) => sc.traits.map((t, i) =>
  `<div class="trait"><span>${esc(t.q)}</span><b>${esc(t.o[tr[i]])}</b></div>`).join("");

function derive(room, sc) {
  const r = rng(room.seed || 1);
  const playersObj = room.players || {};
  const pids = Object.keys(playersObj).sort((a, b) => playersObj[a].charIndex - playersObj[b].charIndex);
  const pvp = room.mode === "pvp";
  const cats = ["staff", "guests", "other"];
  const badges = ["Gumondor", "Shubhali", "Ehtimol", "Toza"];

  const baseList = pvp
    ? pids.map((p, i) => {
        const ch = sc.characters[i % sc.characters.length];
        const refNpc = sc.npcs[i % sc.npcs.length];
        return {
          ...ch,
          id: p,
          role: ch.bio.split(",")[0],
          cat: cats[i % cats.length],
          status: badges[i % badges.length],
          avatar: refNpc ? refNpc.avatar : fallbackSvg(ch.name, "GUMONDOR")
        };
      })
    : sc.npcs.map((n, i) => ({
        ...n,
        id: "npc_" + i,
        cat: n.cat || cats[i % cats.length],
        status: n.status || badges[i % badges.length],
        avatar: n.avatar || fallbackSvg(n.name, n.role)
      }));

  const sus = baseList.map((item, idx) => {
    const sched = sc.schedule[idx % sc.schedule.length];
    return {
      ...item,
      code: `G-0${idx + 1}`,
      preTime: sched.pre,
      postTime: sched.post,
      extraClues: []
    };
  });

  const k = Math.floor(r() * sus.length);
  const tk = sc.traits.map(() => Math.floor(r() * 3));

  const usedCombos = new Set([tk.join(",")]);
  sus.forEach((s, i) => {
    if (i === k) {
      s.tr = tk.slice();
      return;
    }
    const anchor = (i + (room.seed || 1)) % sc.traits.length;
    let cand = sc.traits.map((t, j) => {
      if (j === anchor && i % 2 === 1) return tk[j];
      return (tk[j] + 1 + ((i + j + (room.seed || 1)) % 2)) % 3;
    });
    let guard = 0;
    while (usedCombos.has(cand.join(",")) && guard < 12) {
      const idx = (i + guard) % 3;
      cand[idx] = (cand[idx] + 1) % 3;
      guard++;
    }
    usedCombos.add(cand.join(","));
    s.tr = cand;
  });

  const stageExtraPool = [
    (s, isKiller) => isKiller
      ? "Kamera tekshiruvi: jinoyat oynasida ushbu gumondorning harakati vaqti mos tushmoqda."
      : `Kamera tekshiruvi: bu gumondorning ${s.preTime.split(":")[0]} soat atrofidagi harakati qisman tasdiqlandi.`,
    (s, isKiller) => isKiller
      ? "Ashyoviy moslik: topilgan izlar va usul ushbu gumondor profiliga to'g'ri kelmoqda."
      : `Guvoh so'rovi: ${s.name} bo'yicha ziddiyat bor — alibisini qayta tekshirish talab etiladi.`,
    (s, isKiller) => isKiller
      ? "Yakuniy dalil: barcha bosqichlardagi izlar aynan shu gumondorga ishora qilmoqda."
      : `Qo'shimcha qayd: ${s.postTime.split(":")[0]} dan keyingi harakati bo'yicha qo'shimcha savol bor.`,
    (s, isKiller) => isKiller
      ? "Yakuniy xulosa: barcha manbalar shu shaxs harakatini tasdiqladi."
      : `Arxiv tekshiruvi: ${s.name} bo'yicha qo'shimcha shubha qayd etilmadi.`
  ];

  sus.forEach((s, i) => {
    const isKiller = i === k;
    s.extraClues = stageExtraPool.map((fn) => fn(s, isKiller));
  });

  const cluesByStage = sc.stages.map((st, si) =>
    pids.map((__, pi) => {
      const traitIdx = si % sc.traits.length;
      const trait = sc.traits[traitIdx];
      const killerSus = sus[k];
      const otherSus = sus[(k + 1 + si + pi) % sus.length];
      const targetSus = pi === (si + k) % Math.max(1, pids.length) ? killerSus : otherSus;
      const val = trait.o[targetSus.tr[traitIdx]];

      const sources = ["Kamera / Log", "Guvoh ko'rsatmasi", "Ashyoviy tahlil", "Hujjat / Jurnal"];
      const srcLabel = sources[(si + pi) % sources.length];
      const text = pi === (si + k) % Math.max(1, pids.length)
        ? `${trait.f.replace("{o}", trait.o[tk[traitIdx]])} (${targetSus.code} ${targetSus.name} profili mos).`
        : `${targetSus.code} ${targetSus.name} bo'yicha «${trait.q}» — «${val}» qayd etildi.`;

      return {
        label: `${si + 1}-bosqich · ${srcLabel} (${st.time})`,
        text,
        isReal: targetSus.id === killerSus.id
      };
    })
  );

  return { pids, sus, k, tk, cluesByStage, pvp };
}

function setPhoto(url) {
  const p = $("#bg-photo");
  if (!p) return;
  p.style.backgroundImage = url ? `url('${url}')` : "none";
  p.classList.toggle("on", Boolean(url));
}

function show(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  const target = $("#" + id);
  if (target) target.classList.add("active");
  document.body.classList.toggle("in-scene", id === "screen-scene");
}

function resetToHome() {
  if (S.listeningCode) {
    db.ref("rooms/" + S.listeningCode).off();
    S.listeningCode = null;
  }
  S.code = ""; S.host = false; S.sel = null; S.room = null; S.lastStage = -1;
  localStorage.removeItem("c404");
  localStorage.removeItem("c404_notes");
  const notesEl = $("#detective-notes");
  if (notesEl) notesEl.value = "";
  setPhoto(null);
  document.body.dataset.stage = "0";
  show("screen-home");
}

// Syujetlarni select'ga to'ldirish
const scenarioSelect = $("#scenario-select");
SCENARIOS.forEach((sc) => {
  const o = document.createElement("option");
  o.value = sc.id;
  o.textContent = sc.title;
  scenarioSelect.appendChild(o);
});
scenarioSelect.addEventListener("change", (e) => {
  const found = SCENARIOS.find((s) => s.id === e.target.value);
  if (found) document.body.dataset.theme = found.theme;
});
document.body.dataset.theme = SCENARIOS[0].theme;

document.querySelectorAll(".mode-btn").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".mode-btn").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  S.mode = b.dataset.mode;
}));

const notesEl = $("#detective-notes");
if (notesEl) {
  notesEl.value = localStorage.getItem("c404_notes") || "";
  notesEl.addEventListener("input", () => localStorage.setItem("c404_notes", notesEl.value));
}

$("#suspect-search").addEventListener("input", (e) => {
  S.search = e.target.value.trim().toLowerCase();
  if (S.room && S.lastDerived) renderSuspectsCatalog(S.room, scOf(S.room), S.lastDerived);
});

document.querySelectorAll(".cat-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".cat-pill").forEach((x) => x.classList.remove("active"));
    pill.classList.add("active");
    S.cat = pill.dataset.cat;
    if (S.room && S.lastDerived) renderSuspectsCatalog(S.room, scOf(S.room), S.lastDerived);
  });
});

$("#suspect-modal-backdrop").addEventListener("click", () => $("#suspect-modal").classList.add("hidden"));

function openSuspectModal(suspectId) {
  if (!S.room || !S.lastDerived) return;
  const sc = scOf(S.room);
  const D = S.lastDerived;
  const s = D.sus.find((x) => x.id === suspectId);
  if (!s) return;

  const eliminated = Array.isArray(S.room.eliminated) ? S.room.eliminated : [];
  const isElim = eliminated.includes(s.id);
  const si = S.room.stage || 0;
  const titleName = D.pvp && S.room.players[s.id]
    ? `${s.code} · ${S.room.players[s.id].name} (${s.name})`
    : `${s.code} · ${s.name}`;

  const extraList = s.extraClues.slice(0, Math.min(s.extraClues.length, si + 1));
  const safeAvatar = esc(s.avatar);
  const safeFallback = fallbackSvg(s.name, s.role);

  $("#suspect-modal-body").innerHTML = `
    <div class="row">
      <span class="badge">${esc(s.code)} · ${isElim ? "CHIQARILGAN" : esc(s.status)}</span>
      <button type="button" class="chip" id="btn-close-modal">Yopish ✕</button>
    </div>
    <img src="${safeAvatar}" alt="${esc(titleName)}" class="modal-avatar" onerror="this.onerror=null;this.src='${safeFallback}'" />
    <h3>${esc(titleName)}</h3>
    <p class="muted small" style="margin-top:4px;">${esc(s.role)} — ${esc(s.bio)}</p>

    <div class="timeline-box">
      <div><b>Qotillikdan oldin:</b> ${esc(s.preTime)}</div>
      <div><b>Qotillikdan keyin:</b> ${esc(s.postTime)}</div>
    </div>

    <h5>Belgilar va dalillar</h5>
    ${traitsHtml(sc, s.tr)}

    <h5>Ochilib bo'lgan bosqich dalillari (${extraList.length})</h5>
    <ul class="clues compact-list" style="margin-top:6px;">
      ${extraList.map((ec, i) => `<li><span class="pill">${i + 1}-bosqich</span>${esc(ec)}</li>`).join("")}
    </ul>
  `;
  $("#suspect-modal").classList.remove("hidden");
  $("#btn-close-modal").addEventListener("click", () => $("#suspect-modal").classList.add("hidden"));
}

// ============ 5. XONA VA CHIQISH ============
async function newCode() {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (;;) {
    let c = "";
    for (let i = 0; i < 4; i++) c += A[Math.floor(Math.random() * A.length)];
    const snap = await db.ref("rooms/" + c).once("value");
    if (!snap.exists()) return c;
  }
}

$("#btn-create-room").addEventListener("click", async () => {
  const name = $("#player-name").value.trim();
  if (!name) { $("#home-error").textContent = "Avval ismingizni kiriting."; return; }
  $("#home-error").textContent = "";
  try {
    S.name = name; S.host = true; S.code = await newCode(); S.sel = null; S.lastStage = -1; persist();
    await db.ref("rooms/" + S.code).set({
      code: S.code, hostId: S.pid, scenarioId: $("#scenario-select").value, mode: S.mode,
      status: "lobby", stage: 0, seed: 1, eliminated: [],
      players: { [S.pid]: { name, joinedAt: Date.now(), charIndex: 0, vote: null } }
    });
    listen(S.code);
  } catch (err) {
    $("#home-error").textContent = "Xona yaratishda xatolik: " + err.message;
  }
});

$("#btn-join-room").addEventListener("click", async () => {
  const name = $("#player-name").value.trim();
  const code = $("#room-code-input").value.trim().toUpperCase();
  const err = $("#home-error");
  if (!name || code.length !== 4) { err.textContent = "Ismingiz va 4 harfli xona kodini kiriting."; return; }
  try {
    const snap = await db.ref("rooms/" + code).once("value");
    if (!snap.exists()) { err.textContent = "Bunday xona topilmadi."; return; }
    const room = snap.val(), ids = Object.keys(room.players || {});
    const already = ids.includes(S.pid);
    if (!already && room.status !== "lobby") { err.textContent = "Bu xonada tergov boshlangan."; return; }
    if (!already && ids.length >= 4) { err.textContent = "Xona to'lgan (4 tergovchi)."; return; }
    err.textContent = "";
    S.name = name; S.code = code; S.host = room.hostId === S.pid; S.sel = null; S.lastStage = -1; persist();
    if (!already) await db.ref(`rooms/${code}/players/${S.pid}`).set({ name, joinedAt: Date.now(), charIndex: ids.length, vote: null });
    listen(code);
  } catch (e) {
    err.textContent = "Kirishda xatolik: " + e.message;
  }
});

async function leaveRoom() {
  const code = S.code, pid = S.pid;
  if (code && pid) {
    try {
      const snap = await db.ref("rooms/" + code).once("value");
      if (snap.exists()) {
        const room = snap.val();
        const players = { ...(room.players || {}) };
        delete players[pid];
        const remaining = Object.keys(players).sort((a, b) => players[a].joinedAt - players[b].joinedAt);
        if (remaining.length === 0) {
          await db.ref("rooms/" + code).remove();
        } else {
          const u = { [`players/${pid}`]: null };
          if (room.hostId === pid) u.hostId = remaining[0];
          await db.ref("rooms/" + code).update(u);
        }
      }
    } catch (_) {}
  }
  resetToHome();
}

$("#btn-leave-lobby").addEventListener("click", leaveRoom);
$("#btn-leave-game").addEventListener("click", leaveRoom);

$("#btn-copy-code").addEventListener("click", async () => {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(S.code);
    }
  } catch (_) {}
  $("#btn-copy-code").textContent = "Nusxalandi";
  setTimeout(() => ($("#btn-copy-code").textContent = "Nusxalash"), 1500);
});

function listen(code) {
  if (S.listeningCode && S.listeningCode !== code) db.ref("rooms/" + S.listeningCode).off();
  S.listeningCode = code;
  db.ref("rooms/" + code).on("value", (snap) => {
    const room = snap.val();
    if (!room || !room.players || !room.players[S.pid]) {
      resetToHome();
      return;
    }
    S.room = room;
    S.host = room.hostId === S.pid;
    const sc = scOf(room);
    document.body.dataset.theme = sc.theme;
    document.body.dataset.stage = String(room.stage || 0);
    if (room.status === "lobby") renderLobby(room, sc);
    else if (room.status === "playing") renderGame(room, sc);
    else renderResult(room, sc);
  });
}

function renderLobby(room, sc) {
  setPhoto(null);
  document.body.dataset.stage = "0";
  show("screen-lobby");
  $("#lobby-room-code").textContent = room.code;
  $("#lobby-scenario-title").textContent = sc.title;
  $("#lobby-scenario-loc").textContent = sc.location;
  $("#lobby-mode-label").textContent = room.mode === "pvp"
    ? "Ichki gumondor (qotil o'yinchilar orasida)"
    : "Yopiq ish (6 gumondor orasida)";
  const ids = Object.keys(room.players || {});
  $("#player-count").textContent = ids.length;
  $("#lobby-players-list").innerHTML = ids.map((p) =>
    `<li><span>${esc(room.players[p].name)}${p === S.pid ? " (siz)" : ""}</span><span class="tag">${p === room.hostId ? "BOSH TERGOVCHI" : "TAYYOR"}</span></li>`).join("");
  $("#host-lobby-controls").classList.toggle("hidden", !S.host);
  $("#guest-wait-msg").classList.toggle("hidden", S.host);
  const ok = ids.length >= 3 && ids.length <= 4;
  $("#btn-start-game").disabled = !ok;
  $("#btn-start-game").textContent = ok ? `Tergovni boshlash (${ids.length} kishi)` : "Kamida 3 tergovchi kerak";
}

$("#btn-start-game").addEventListener("click", async () => {
  if (!S.host || !S.room) return;
  const ids = Object.keys(S.room.players || {}).sort((a, b) => S.room.players[a].joinedAt - S.room.players[b].joinedAt);
  const u = { status: "playing", stage: 0, eliminated: [], seed: 1 + Math.floor(Math.random() * 2147483000) };
  ids.forEach((p, i) => {
    u[`players/${p}/charIndex`] = i;
    u[`players/${p}/vote`] = null;
  });
  S.sel = null;
  localStorage.removeItem("c404_notes");
  if (notesEl) notesEl.value = "";
  await db.ref("rooms/" + S.code).update(u);
});

// ============ 6. VOQEA SAHNASI, KATALOG VA PANEL ============
function statusClass(label, isElim) {
  if (isElim) return "st-chiqarilgan";
  const k = String(label).toLowerCase();
  if (k.includes("gumondor")) return "st-gumondor";
  if (k.includes("shubhali")) return "st-shubhali";
  if (k.includes("ehtimol")) return "st-ehtimol";
  return "st-toza";
}

function renderSuspectsCatalog(room, sc, D) {
  const eliminated = Array.isArray(room.eliminated) ? room.eliminated : [];
  const filtered = D.sus.filter((s) => {
    const matchCat = S.cat === "all" || s.cat === S.cat;
    const label = D.pvp && room.players[s.id] ? `${room.players[s.id].name} ${s.name} ${s.role}` : `${s.name} ${s.role} ${s.code}`;
    const matchSearch = !S.search || label.toLowerCase().includes(S.search);
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    $("#suspects-cards-container").innerHTML = `<div class="card center" style="grid-column: 1 / -1;"><p class="muted">Qidiruv yoki filtr bo‘yicha gumondor topilmadi.</p></div>`;
    return;
  }

  $("#suspects-cards-container").innerHTML = filtered.map((s) => {
    const isElim = eliminated.includes(s.id);
    const titleName = D.pvp && room.players[s.id]
      ? `${room.players[s.id].name}${s.id === S.pid ? " (siz)" : ""}`
      : s.name;
    const stText = isElim ? "Chiqarilgan" : s.status;
    const safeAvatar = esc(s.avatar);
    const safeFallback = fallbackSvg(s.name, s.role);

    return `
      <div class="cat-card ${isElim ? "eliminated" : ""}">
        <div class="cat-avatar-wrap">
          <img src="${safeAvatar}" alt="${esc(titleName)}" class="cat-avatar" loading="lazy" onerror="this.onerror=null;this.src='${safeFallback}'" />
          <span class="status-chip ${statusClass(stText, isElim)}">${esc(stText)}</span>
        </div>
        <div class="cat-body">
          <div>
            <div class="cat-name">${esc(titleName)}</div>
            <div class="cat-role">${esc(s.role)} · ${esc(s.code)}</div>
          </div>
          <button type="button" class="cat-detail-btn" data-open-suspect="${esc(s.id)}">Batafsil →</button>
        </div>
      </div>
    `;
  }).join("");

  document.querySelectorAll("[data-open-suspect]").forEach((btn) => {
    btn.addEventListener("click", () => openSuspectModal(btn.dataset.openSuspect));
  });
}

function renderGame(room, sc) {
  const si = room.stage || 0, st = sc.stages[si] || sc.stages[0];
  const eliminated = Array.isArray(room.eliminated) ? room.eliminated : [];
  document.body.dataset.stage = String(si);

  $("#scene-timer-pill").textContent = `⏱ ${st.timer || "10:00"}`;
  $("#scene-stage-badge").textContent = st.badge;
  $("#scene-time-badge").textContent = st.time;
  $("#scene-title").textContent = st.title;
  $("#scene-description").textContent = st.text;
  $("#scene-debate-box").textContent = st.debate;
  $("#scene-alert-box").textContent = st.alert;

  const heroImg = $("#scene-hero-img");
  heroImg.onerror = () => {
    heroImg.onerror = null;
    heroImg.src = fallbackSvg(st.title, st.badge);
  };
  heroImg.src = st.bg;
  setPhoto(st.bg);

  if (S.lastStage !== si) {
    S.lastStage = si;
    show("screen-scene");
  }

  const D = derive(room, sc);
  S.lastDerived = D;
  const myIdx = Math.max(0, D.pids.indexOf(S.pid));
  const isKiller = D.pvp && D.sus[D.k] && D.sus[D.k].id === S.pid;

  $("#dash-stage-label").textContent = `${si + 1}-BOSQICH / ${sc.stages.length}`;
  $("#dash-scenario-name").textContent = sc.title;
  $("#crime-method-title").textContent = sc.crimeMethod;
  $("#crime-scene-summary").textContent = sc.crimeSummary;

  const rb = $("#my-role-banner");
  const pvpSec = $("#my-pvp-secret");
  if (D.pvp) {
    rb.classList.toggle("killer", isKiller);
    rb.textContent = isKiller
      ? "SIZ ICHKI GUMONDORSIZ (QOTIL): Tergovchilarni chalg'iting va soxta alibingizni saqlang."
      : "TASHQI TERGOVCHI (PvP): Gumondor o'yinchilar orasidagi qotilni aniqlang.";
    pvpSec.classList.remove("hidden");
    const myChar = sc.characters[myIdx % sc.characters.length];
    pvpSec.innerHTML = `<strong>Yashirin holat (${esc(myChar.name)}):</strong> ${esc(myChar.secret)}`;
  } else {
    rb.classList.remove("killer");
    rb.textContent = "TASHQI TERGOVCHI (CO-OP): Siz mustaqil tergovchisiz. Gumondorlarni bosqichma-bosqich tekshirib, qotilni toping.";
    pvpSec.classList.add("hidden");
  }

  let clues = "";
  let activeClue = null;
  for (let i = 0; i <= si; i++) {
    const item = D.cluesByStage[i] && D.cluesByStage[i][myIdx];
    if (item) {
      activeClue = item;
      clues += `<li class="${item.isReal ? "real" : ""}"><span class="pill">${esc(item.label)}</span>${esc(item.text)}</li>`;
    }
  }
  $("#my-clues-list").innerHTML = clues;

  const evPhoto = (sc.evidencePhotos && sc.evidencePhotos[si % sc.evidencePhotos.length]) || st.bg;
  const evFallback = fallbackSvg(sc.title, st.badge);
  $("#evidence-visual-card").innerHTML = `
    <span class="evidence-stamp">XONA ${esc(room.code)} · ${esc(st.time)}</span>
    <img src="${esc(evPhoto)}" alt="Dalil fotosi" class="evidence-visual-img" loading="lazy" onerror="this.onerror=null;this.src='${evFallback}'" />
    <div class="evidence-caption">
      <b>${esc(activeClue ? activeClue.label : st.badge)}</b>
      <span>${esc(activeClue ? activeClue.text : st.text)}</span>
    </div>
  `;

  const elimBox = $("#eliminated-list");
  if (eliminated.length === 0) {
    elimBox.innerHTML = `<li>Hali hech kim tergovdan chiqarilmagan.</li>`;
  } else {
    elimBox.innerHTML = eliminated.map((eid) => {
      const s = D.sus.find((x) => x.id === eid);
      if (!s) return "";
      const labelName = D.pvp && room.players[s.id] ? `${room.players[s.id].name} (${s.name})` : `${s.name} — ${s.role}`;
      const wasKiller = D.sus[D.k] && s.id === D.sus[D.k].id;
      return `<li class="${wasKiller ? "real" : ""}"><span class="pill">${wasKiller ? "QOTIL ANIQLANDI" : "BEGUNOH EDI"}</span>${esc(labelName)}</li>`;
    }).join("");
  }

  $("#tab-suspects-btn").textContent = `Katalog (${D.sus.length})`;
  $("#tab-witnesses-btn").textContent = `Guvohlar (${sc.witnesses.length})`;
  $("#tab-hint").textContent = "Kartadagi «Batafsil →» tugmasi orqali soatbay harakat va yangi dalillarni ko‘ring.";

  renderSuspectsCatalog(room, sc, D);

  $("#witnesses-cards-container").innerHTML = sc.witnesses.map((w) =>
    `<div class="entity"><div class="entity-head"><strong>${esc(w.who)}</strong><span>Tergov qaydnomasi</span></div><p>${esc(w.detail)}</p></div>`
  ).join("");

  renderVote(room, D, eliminated);

  const votesCount = D.pids.filter((p) => room.players[p] && room.players[p].vote).length;
  $("#host-stage-bar").classList.toggle("hidden", !S.host);
  $("#host-vote-hint").textContent = `Ovoz berganlar: ${votesCount}/${D.pids.length}. Bosqichni o'tkazishda eng ko'p ovoz olgan gumondor chiqariladi.`;
  $("#btn-next-stage").textContent = si < sc.stages.length - 1
    ? `Ovozni yakunlab ${si + 2}-bosqichga o'tish`
    : "Yakuniy ovozni yopish va Natijani ko'rish";
}

$("#btn-enter-dashboard").addEventListener("click", () => show("screen-dashboard"));
$("#btn-scene-back").addEventListener("click", () => show("screen-dashboard"));
$("#btn-reopen-scene").addEventListener("click", () => show("screen-scene"));
$("#btn-toggle-secret").addEventListener("click", () => {
  S.secret = !S.secret;
  $("#secret-content").classList.toggle("hidden", !S.secret);
  $("#secret-hidden-placeholder").classList.toggle("hidden", S.secret);
  $("#btn-toggle-secret").textContent = S.secret ? "Yashirish" : "Ochish";
});

document.querySelectorAll(".tab-btn").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".tab-btn").forEach((x) => x.classList.remove("active"));
  document.querySelectorAll(".tab-panel").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  const panel = $("#" + b.dataset.tab);
  if (panel) panel.classList.add("active");
}));

function topVotedSuspectId(room, D, eliminated) {
  const tally = {};
  D.pids.forEach((p) => {
    const v = room.players[p] && room.players[p].vote;
    if (v && !eliminated.includes(v)) {
      tally[v] = (tally[v] || 0) + 1;
    }
  });
  let bestId = null, bestCount = 0;
  Object.keys(tally).forEach((id) => {
    if (tally[id] > bestCount) {
      bestCount = tally[id];
      bestId = id;
    }
  });
  return bestId;
}

$("#btn-next-stage").addEventListener("click", async () => {
  if (!S.host || !S.room) return;
  const sc = scOf(S.room);
  const D = derive(S.room, sc);
  const eliminated = Array.isArray(S.room.eliminated) ? S.room.eliminated.slice() : [];
  const chosenId = topVotedSuspectId(S.room, D, eliminated);

  if (chosenId && !eliminated.includes(chosenId)) {
    eliminated.push(chosenId);
  }

  const caughtKillerNow = chosenId && D.sus[D.k] && chosenId === D.sus[D.k].id;
  const isLastStage = (S.room.stage || 0) >= sc.stages.length - 1;

  const updates = {
    eliminated,
    stage: isLastStage ? S.room.stage : (S.room.stage || 0) + 1,
    status: (caughtKillerNow || isLastStage) ? "result" : "playing"
  };

  D.pids.forEach((p) => {
    updates[`players/${p}/vote`] = null;
  });
  S.sel = null;

  await db.ref("rooms/" + S.code).update(updates);
});

// ============ 7. OVOZ BERISH VA YAKUNIY NATIJA ============
function renderVote(room, D, eliminated) {
  const myVote = room.players[S.pid] && room.players[S.pid].vote;
  const done = D.pids.filter((p) => room.players[p] && room.players[p].vote).length;
  const voteTabBtn = $("#tab-vote-btn");
  if (voteTabBtn) voteTabBtn.textContent = `Ovoz (${done}/${D.pids.length})`;

  $("#vote-instruction").textContent = "Ushbu bosqichda tergovdan chiqarish uchun bitta gumondorga ovoz bering.";

  const box = $("#vote-options-container");
  box.innerHTML = "";

  const available = D.sus.filter((s) => !(D.pvp && s.id === S.pid) && !eliminated.includes(s.id));
  available.forEach((s) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "vote-option";
    b.textContent = D.pvp && room.players[s.id]
      ? `${s.code} · ${room.players[s.id].name} (${s.name})`
      : `${s.code} · ${s.name} — ${s.role}`;
    if ((myVote || S.sel) === s.id) b.classList.add("selected");
    b.disabled = Boolean(myVote);
    b.addEventListener("click", () => {
      if (myVote) return;
      S.sel = s.id;
      box.querySelectorAll(".vote-option").forEach((x) => x.classList.remove("selected"));
      b.classList.add("selected");
      $("#btn-submit-vote").disabled = false;
    });
    box.appendChild(b);
  });

  $("#btn-submit-vote").disabled = Boolean(myVote) || !S.sel;
  $("#btn-submit-vote").textContent = myVote ? "Ovozingiz qabul qilindi" : "Ovozni yuborish";
  $("#vote-status-msg").textContent = `Ovoz berganlar: ${done} / ${D.pids.length}`;
}

$("#btn-submit-vote").addEventListener("click", async () => {
  if (!S.sel || !S.code || !S.pid) return;
  const snap = await db.ref(`rooms/${S.code}/players/${S.pid}/vote`).once("value");
  if (snap.exists() && snap.val()) return;
  await db.ref(`rooms/${S.code}/players/${S.pid}/vote`).set(S.sel);
});

const FATES = {
  silk: {
    npcs: [
      "Konduktor jurnali va choy piyolasi tahlili rasmiy ishga tikildi.",
      "O'rama izlari va soat ko'rsatkichi to'liq solishtirildi.",
      "Buxoro bekatida tergov bayonnomasi rasmiylashtirildi."
    ],
    lost: "Poyezd Buxoroga yetdi. Qotil izlarini yashirib, tergovdan chiqib ketdi."
  },
  neon: {
    npcs: [
      "88-qavat server loglari va uzilish vaqti tasdiqlandi.",
      "Dron qoldiqlari kiber-laboratoriyaga topshirildi.",
      "Kvant yadrosi xavfsizlik protokoli yangilandi."
    ],
    lost: "90 soniyalik uzilish ortida qotil yadro bilan shahar tashqarisiga chiqib ketdi."
  },
  orbit: {
    npcs: [
      "Shlyuz bosim loglari va klapan dalillari qayd etildi.",
      "Gen-bank namunalari xavfsiz konteynerga qaytarildi.",
      "Ekipaj ko'rsatmalari orbital hisobotga kiritildi."
    ],
    lost: "Aloqa tiklanganda qotil namunalarni yashirib, tergovdan qutulib qoldi."
  },
  alpine: {
    npcs: [
      "Server xonasidagi harorat loglari va pech qoldiqlari tekshirildi.",
      "Qor izlari va zaxira generator dalillari tasdiqlandi.",
      "Tog' bazasi xavfsizlik hisoboti yopildi."
    ],
    lost: "Bo'ron ortida izlar ko'milib, qotil tergovdan chiqib ketdi."
  },
  cairo: {
    npcs: [
      "Lazer signali va chipta dalillari arxivga tikildi.",
      "Ichki hovlidagi ashyolar ekspertizadan o'tkazildi.",
      "Muzey qo'riqlash tizimi kuchaytirildi."
    ],
    lost: "Tong otib muzey eshiklari ochilganda qotil izsiz g'oyib bo'ldi."
  }
};

function renderResult(room, sc) {
  show("screen-result");
  document.body.dataset.stage = "3";
  const D = derive(room, sc), K = D.sus[D.k];
  const pl = room.players || {};
  const eliminated = Array.isArray(room.eliminated) ? room.eliminated : [];

  const killerEliminated = K && eliminated.includes(K.id);
  const voters = D.pids.filter((p) => !(D.pvp && K && p === K.id));
  const right = K ? voters.filter((p) => pl[p] && pl[p].vote === K.id).length : 0;
  const win = killerEliminated || (D.pvp ? right * 3 >= voters.length * 2 : right * 2 > D.pids.length);

  $("#result-headline").textContent = win
    ? "Tergov guruhi qotilni fosh etdi!"
    : "Qotil tergovdan chiqib ketdi!";

  $("#result-culprit-name").textContent = K
    ? (D.pvp && pl[K.id] ? `${K.code} · ${pl[K.id].name} (${K.name})` : `${K.code} · ${K.name} — ${K.role}`)
    : "Aniqlanmadi";

  $("#result-explanation").textContent = sc.traits.map((t, i) => t.f.replace("{o}", t.o[D.tk[i]])).join(" ");

  const label = (v) => {
    if (!v) return "ovoz bermagan";
    const s = D.sus.find((x) => x.id === v);
    return s ? (D.pvp && pl[s.id] ? `${s.code} · ${pl[s.id].name}` : `${s.code} · ${s.name}`) : "?";
  };

  $("#result-votes-list").innerHTML = D.pids.map((p) =>
    `<li><strong>${esc(pl[p].name)}</strong>${K && p === K.id && D.pvp ? " (ichki gumondor)" : ""}: ${esc(label(pl[p].vote))}</li>`).join("");

  const F = FATES[sc.id], box = $("#result-fates");
  if (box && $("#fates-title")) {
    $("#fates-title").textContent = win ? "Ish yakuni" : "Ochiq qolgan ish";
    if (!win || !F) {
      box.innerHTML = `<li>${esc(F ? F.lost : "Qotil izsiz ketdi.")}</li>`;
      return;
    }
    box.innerHTML = `<li class="real"><span class="pill">FOSH ETILDI</span>${esc(K.name)} (${esc(K.preTime)} / ${esc(K.postTime)}) dalillar bilan fosh etildi.</li>` +
      F.npcs.slice(0, 3).map((txt, i) => `<li><span class="pill">QAYD #${i + 1}</span>${esc(txt)}</li>`).join("");
  }
}

$("#btn-back-home").addEventListener("click", resetToHome);

(async () => {
  if (!saved || !saved.code) return;
  try {
    const snap = await db.ref("rooms/" + saved.code).once("value");
    const room = snap.val();
    if (room && room.players && room.players[S.pid]) {
      S.code = saved.code;
      S.host = room.hostId === S.pid;
      listen(S.code);
    } else {
      resetToHome();
    }
  } catch (_) {
    resetToHome();
  }
})();
