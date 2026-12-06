export const emotionList = [
  { name: "Happy", label: "Senang", icon: "sun", color: "#e5bd6a" },
  { name: "Calm", label: "Tenang", icon: "leaf", color: "#74c9ac" },
  { name: "Sad", label: "Sedih", icon: "rain", color: "#79b9ea" },
  { name: "Angry", label: "Marah", icon: "zap", color: "#e5ac63" },
  { name: "Disgusted", label: "Muak", icon: "cloud", color: "#a1aab5" },
  { name: "Anxious", label: "Cemas", icon: "wind", color: "#9abbe7" },
  { name: "Overwhelmed", label: "Kewalahan", icon: "waves", color: "#88b7bf" },
  { name: "Tired", label: "Lelah", icon: "moon", color: "#91a5d4" },
  { name: "Lonely", label: "Kesepian", icon: "orbit", color: "#97b1bc" },
  { name: "Disappointed", label: "Kecewa", icon: "rain", color: "#81a7c0" },
  { name: "Hurt", label: "Terluka", icon: "heart", color: "#c3a596" },
  { name: "Afraid", label: "Takut", icon: "shield", color: "#99aadb" },
  { name: "Confused", label: "Bingung", icon: "orbit", color: "#8fc5c5" },
  { name: "Numb", label: "Hampa", icon: "circle", color: "#a2b3b9" },
  { name: "Bored", label: "Jenuh", icon: "cloud", color: "#92ad9f" },
  {
    name: "Insecure",
    label: "Tidak percaya diri",
    icon: "shield",
    color: "#b0b4c7",
  },
  { name: "Guilty", label: "Merasa bersalah", icon: "heart", color: "#bbaf91" },
  { name: "Ashamed", label: "Malu", icon: "moon", color: "#b7a397" },
  { name: "Jealous", label: "Iri", icon: "leaf", color: "#96b58b" },
  { name: "Missing", label: "Rindu", icon: "orbit", color: "#b4c2da" },
  { name: "Grateful", label: "Bersyukur", icon: "flower", color: "#d4c58c" },
  { name: "Relieved", label: "Lega", icon: "wind", color: "#86cebb" },
  { name: "Hopeful", label: "Berharap", icon: "star", color: "#d3ca8c" },
  { name: "Proud", label: "Bangga", icon: "star", color: "#e2c47b" },
  { name: "Excited", label: "Antusias", icon: "sparkles", color: "#e6cf85" },
  { name: "Other", label: "Belum tahu", icon: "circle", color: "#a6bcb5" },
] as const;
export type Mood = (typeof emotionList)[number]["name"];
export const moods = emotionList.map((m) => ({
  ...m,
  icon: (
    {
      sun: "☀",
      leaf: "❋",
      rain: "☂",
      zap: "ϟ",
      cloud: "☁",
      wind: "≈",
      waves: "≈",
      moon: "☾",
      orbit: "◌",
      heart: "♡",
      shield: "◇",
      circle: "◌",
      flower: "✿",
      star: "✦",
      sparkles: "✧",
    } as Record<string, string>
  )[m.icon],
  weather: "Hutan senyap",
}));
export const moodLabel = (mood: Mood) =>
  emotionList.find((m) => m.name === mood)?.label ?? "Belum tahu";
export function validMood(value: unknown): value is Mood {
  return emotionList.some((m) => m.name === value);
}
export function cleanFeelings(value: unknown, fallback: Mood[] = []): Mood[] {
  return Array.isArray(value)
    ? [...new Set(value.filter(validMood))]
    : [...fallback];
}
/** Effects compose, rather than letting a single selected feeling erase the others. */
export function emotionVisual(feelings: readonly Mood[]) {
  const has = (...names: Mood[]) => names.some((n) => feelings.includes(n));
  return {
    dark: has("Disgusted"),
    lightning: has("Angry"),
    tears: has("Sad", "Hurt", "Disappointed"),
    nervous: has("Anxious", "Afraid", "Overwhelmed"),
    sleepy: has("Tired"),
    close: has("Lonely", "Missing", "Insecure"),
    curious: has("Confused", "Other"),
    bright: has("Happy", "Grateful", "Proud", "Relieved", "Hopeful"),
    excited: has("Excited"),
    muted: has("Numb", "Bored"),
    shy: has("Ashamed", "Guilty", "Jealous", "Insecure"),
    calm: has("Calm"),
    color: has("Disgusted")
      ? "#333d48"
      : has("Angry")
        ? "#8b9ba9"
        : has("Numb", "Bored")
          ? "#b4c5cb"
          : "#eef5f0",
  };
}
export function dominantMood(feelings: readonly Mood[]): Mood {
  const order: Mood[] = [
    "Disgusted",
    "Angry",
    "Sad",
    "Hurt",
    "Overwhelmed",
    "Anxious",
    "Afraid",
    "Tired",
    "Lonely",
    "Disappointed",
    "Numb",
    "Guilty",
    "Ashamed",
    "Insecure",
    "Jealous",
    "Missing",
    "Confused",
    "Bored",
    "Excited",
    "Happy",
    "Proud",
    "Relieved",
    "Grateful",
    "Hopeful",
    "Other",
    "Calm",
  ];
  return order.find((m) => feelings.includes(m)) ?? "Calm";
}
const passages: Record<Mood, string[]> = {
  Happy: [
    "Senang bisa terasa sederhana.",
    "Ada hal yang menyenangkan hari ini.",
    "Kamu boleh menikmati yang sedang terasa baik.",
    "Momen yang ringan juga layak punya tempat.",
  ],
  Calm: [
    "Untuk sekarang, tidak perlu mengejar apa-apa.",
    "Kita bisa tinggal di momen yang tenang ini.",
    "Tidak harus ada yang diisi dalam setiap jeda.",
    "Diam juga boleh jadi cara beristirahat.",
  ],
  Sad: [
    "Sedihnya tidak perlu buru-buru hilang.",
    "Kamu tidak harus mencari sisi baiknya sekarang.",
    "Ada hari yang memang terasa berat.",
    "Tidak apa-apa kalau hari ini belum terasa ringan.",
  ],
  Angry: [
    "Ada sesuatu yang membuatmu marah.",
    "Marah bisa terasa penuh di kepala.",
    "Kamu boleh mengambil jarak sebelum merespons.",
    "Perasaan marahmu bisa diakui tanpa menyakiti siapa pun.",
  ],
  Disgusted: [
    "Rasanya sudah terlalu banyak, ya.",
    "Muak bisa jadi tanda kamu butuh ruang.",
    "Kamu tidak harus terus dekat dengan hal yang mengurasmu.",
    "Ada hal yang memang sulit untuk terus ditoleransi.",
  ],
  Anxious: [
    "Banyak kemungkinan bisa terasa memenuhi kepala.",
    "Kamu tidak perlu menjawab semuanya sekarang.",
    "Rasa cemas ini sedang ada; kita tidak perlu melawannya di sini.",
    "Tidak harus memikirkan semua langkah sekaligus.",
  ],
  Overwhelmed: [
    "Sepertinya banyak hal datang bersamaan.",
    "Kamu tidak harus memegang semuanya sekaligus.",
    "Saat semuanya terasa penuh, jeda kecil juga berarti.",
    "Kita bisa berhenti sebentar dari yang menumpuk.",
  ],
  Tired: [
    "Lelah tidak harus dibuktikan dulu.",
    "Kamu boleh berhenti tanpa menuntaskan semuanya.",
    "Tidak semua hari punya tenaga yang sama.",
    "Istirahat bukan hadiah yang harus kamu menangkan.",
  ],
  Lonely: [
    "Sepi bisa terasa berat, bahkan saat ada orang di sekitar.",
    "Keinginan untuk ditemani itu wajar.",
    "Kamu tidak harus banyak bicara untuk ditemani.",
    "Aku bisa menemanimu di sini sebentar.",
  ],
  Disappointed: [
    "Hasil yang berbeda dari harapan bisa menyakitkan.",
    "Kecewa tidak berarti kamu kurang bersyukur.",
    "Kamu boleh mengakui bahwa ini tidak sesuai harapan.",
    "Tidak harus langsung menerima semuanya hari ini.",
  ],
  Hurt: [
    "Yang menyakitkan tidak perlu dikecilkan.",
    "Kamu boleh merasa terluka oleh hal yang terjadi.",
    "Tidak perlu berpura-pura bahwa ini baik-baik saja.",
    "Butuh waktu untuk mencerna sesuatu yang menyakitkan.",
  ],
  Afraid: [
    "Rasa takutmu layak didengar.",
    "Tidak harus memaksakan langkah saat belum siap.",
    "Kita bisa fokus pada yang ada di dekatmu dulu.",
    "Mengakui takut bukan berarti kamu lemah.",
  ],
  Confused: [
    "Belum tahu jawabannya juga sebuah keadaan.",
    "Kamu tidak perlu langsung memilih arah.",
    "Ada hal yang baru jelas setelah diberi waktu.",
    "Belum punya jawaban tidak harus dipaksakan jadi keputusan.",
  ],
  Numb: [
    "Tidak merasakan banyak hal juga boleh diakui.",
    "Kamu tidak perlu memaksa diri merasakan sesuatu.",
    "Tidak harus ada nama yang pas untuk keadaan ini.",
    "Kita bisa diam tanpa harus mengubah apa pun.",
  ],
  Bored: [
    "Jenuh bisa muncul meski tidak ada yang salah.",
    "Mungkin yang kamu butuhkan hanya suasana yang berbeda.",
    "Tidak semua jeda perlu jadi produktif.",
    "Kita bisa mencoba sesuatu yang kecil, kalau kamu ingin.",
  ],
  Insecure: [
    "Keraguan pada diri sendiri bisa melelahkan.",
    "Kamu tidak harus merasa yakin untuk tetap punya tempat.",
    "Satu perbandingan tidak menceritakan seluruh dirimu.",
    "Boleh belum percaya diri sepenuhnya hari ini.",
  ],
  Guilty: [
    "Rasa bersalah tidak perlu jadi hukuman tanpa akhir.",
    "Mengakui kesalahan dan merawat diri bisa berjalan bersama.",
    "Kalau ada yang ingin diperbaiki, kamu bisa memikirkannya saat lebih siap.",
    "Satu kesalahan bukan seluruh ceritamu.",
  ],
  Ashamed: [
    "Malu kadang membuat kita ingin menghilang sebentar.",
    "Kamu tidak perlu mengulang kejadian itu terus di kepala.",
    "Kejadian yang canggung tidak merangkum siapa dirimu.",
    "Kamu boleh memberi diri sendiri sedikit ruang.",
  ],
  Jealous: [
    "Iri bisa menunjukkan sesuatu yang kamu inginkan.",
    "Membandingkan diri kadang terjadi tanpa kita minta.",
    "Perasaan iri tidak menjadikanmu orang buruk.",
    "Kamu boleh mengakui keinginanmu tanpa menyalahkan diri.",
  ],
  Missing: [
    "Rindu kadang datang tanpa ada yang bisa langsung dilakukan.",
    "Seseorang atau sesuatu sedang terasa jauh.",
    "Kamu boleh merindukan tanpa harus mengambil keputusan.",
    "Ada hal yang tetap berarti walau sedang tidak di dekatmu.",
  ],
  Grateful: [
    "Ada hal yang ingin kamu hargai hari ini.",
    "Hal kecil yang kamu sadari juga berarti.",
    "Rasa syukur tidak harus meniadakan rasa sulit.",
    "Kamu boleh menyimpan momen baik ini tanpa membesarkannya.",
  ],
  Relieved: [
    "Untuk sesaat, beban itu berkurang.",
    "Ada ruang untuk bernapas sedikit lebih lega.",
    "Kamu boleh menikmati jeda setelah yang melelahkan.",
    "Tidak harus langsung mengisi ruang yang baru terasa lapang.",
  ],
  Hopeful: [
    "Ada sesuatu yang sedang kamu harapkan.",
    "Berharap boleh, meski hasilnya belum pasti.",
    "Kamu bisa menyisakan tempat untuk kemungkinan yang baik.",
    "Harapan kecil tetaplah harapan.",
  ],
  Proud: [
    "Ada usaha yang ingin kamu akui.",
    "Kamu boleh menghargai apa yang sudah kamu lakukan.",
    "Pencapaianmu tidak harus besar untuk berarti.",
    "Tidak apa-apa memberi ruang untuk rasa bangga.",
  ],
  Excited: [
    "Ada hal yang sedang membuatmu bersemangat.",
    "Kamu boleh menikmati rasa antusias ini.",
    "Aku ikut senang melihatmu menantikan sesuatu.",
    "Semangatmu tidak harus dijelaskan ke semua orang.",
  ],
  Other: [
    "Tidak harus tahu persis apa yang sedang terasa.",
    "Perasaanmu tidak perlu cocok dengan satu nama.",
    "Kamu boleh datang tanpa penjelasan.",
    "Kita bisa mulai dari belum tahu.",
  ],
};
const endings = [
  "Aku di sini.",
  "Kita bisa diam dulu.",
  "Tidak perlu buru-buru.",
  "Kamu yang menentukan langkah berikutnya.",
  "Kita jalani sebentar-sebentar saja.",
  "Kalau ingin, kita bisa bermain sebentar.",
  "Tidak harus dibereskan saat ini juga.",
  "Kamu tidak perlu menjelaskan lebih banyak.",
  "Satu hal saja dulu juga cukup.",
  "Kamu boleh memilih untuk istirahat sebentar.",
  "Tidak semuanya harus diputuskan hari ini.",
  "Kalau mau, beri dirimu waktu sebelum melanjutkan.",
];
const contexts = [
  {
    test: /\b(kerja|pekerjaan|kantor|atasan|deadline|work|job)\b/i,
    lines: [
      "Urusan pekerjaan bisa menyita banyak ruang.",
      "Yang terjadi di pekerjaan bukan ukuran seluruh dirimu.",
      "Pekerjaan itu penting, tapi kebutuhanmu juga ada.",
      "Tidak semua urusan kerja harus kamu bawa sendirian.",
    ],
  },
  {
    test: /\b(ujian|sekolah|kuliah|belajar|nilai|exam|school)\b/i,
    lines: [
      "Satu hasil belajar tidak merangkum kemampuanmu.",
      "Belajar dan tuntutannya bisa menguras tenaga.",
      "Tekanan soal nilai bisa terasa nyata.",
      "Yang sedang kamu hadapi dalam belajar tidak harus dianggap sepele.",
    ],
  },
  {
    test: /\b(teman|keluarga|pasangan|pacar|ibu|ayah|putus|friend|family)\b/i,
    lines: [
      "Urusan dengan orang dekat bisa menyentuh bagian yang sensitif.",
      "Kebutuhanmu untuk dipahami juga penting.",
      "Hubungan dengan orang lain kadang tidak sederhana.",
      "Kamu boleh punya batas dalam hubunganmu.",
    ],
  },
  {
    test: /\b(gagal|kalah|ditolak|penolakan)\b/i,
    lines: [
      "Satu hasil yang mengecewakan bukan keseluruhan dirimu.",
      "Ditolak atau gagal bisa terasa menyakitkan.",
      "Tidak harus langsung bangkit setelah hasil yang sulit.",
      "Butuh waktu untuk mencerna hasil yang tidak kamu inginkan.",
    ],
  },
];
/** Local authored responses. Avoid recent messages; no stories or audio leave the device. */
export function composeResponse(
  feelings: readonly Mood[],
  note: string,
  recent: string[] = [],
  random = Math.random,
): string {
  const selected = cleanFeelings(feelings);
  const primary = selected.length ? dominantMood(selected) : "Other";
  const choices = passages[primary];
  const context = contexts.find((c) => c.test.test(note));
  const mixed =
    selected.length > 1
      ? [
          `Rasa ${selected
            .slice(0, 3)
            .map((m) => moodLabel(m).toLowerCase())
            .join(", ")} bisa hadir bersamaan.`,
          "Tidak aneh kalau yang terasa lebih dari satu hal.",
          "Kamu tidak harus memilih satu perasaan saja.",
          "Ada beberapa hal yang sedang kamu rasakan.",
        ]
      : [""];
  const candidates: string[] = [];
  for (const opening of choices)
    for (const ending of endings)
      for (const mix of mixed) {
        if (context)
          for (const line of context.lines)
            candidates.push(
              [mix, line, opening, ...(mix ? [] : [ending])]
                .filter(Boolean)
                .join(" "),
            );
        else candidates.push([mix, opening, ending].filter(Boolean).join(" "));
      }
  const available = candidates.filter((c) => !recent.slice(-40).includes(c));
  const pool = available.length ? available : candidates;
  // Prefer sentences that have not appeared in the last three messages.
  const lastSentences = recent
    .slice(-3)
    .flatMap((s) => s.split(/(?<=[.!?])\s+/));
  const score = (s: string) =>
    s.split(/(?<=[.!?])\s+/).filter((line) => lastSentences.includes(line))
      .length;
  const bestScore = Math.min(...pool.map(score));
  const varied = pool.filter((s) => score(s) === bestScore);
  return varied[
    Math.min(
      varied.length - 1,
      Math.floor(Math.max(0, random()) * varied.length),
    )
  ];
}
