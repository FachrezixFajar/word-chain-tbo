/* =====================================================================
 * js/dictionary.js — Kamus Internal Bahasa Indonesia (Σ) & Alfabet A–Z
 * ===================================================================== */
(function (global) {
  "use strict";

  const WordChain = (global.WordChain = global.WordChain || {});

  const RAW_DICTIONARY = [
    // A
    "abadi", "adil", "agama", "air", "akar", "aksara", "aktif", "alam", "alamat",
    "alasan", "anak", "anggur", "angin", "angka", "angsa", "anjing", "apel", "api",
    "aroma", "asap", "asrama", "atap", "aturan", "awan", "ayam",
    // B
    "badai", "bahasa", "baju", "bakso", "bangku", "bangsa", "bantal", "batu",
    "bawang", "bayam", "bebek", "benua", "beras", "berita", "beruang", "bintang",
    "biola", "bola", "botol", "buaya", "buku", "bulan", "bumi", "bunga", "burung",
    // C
    "cabai", "cacing", "cahaya", "candi", "cangkir", "celana", "cendol", "cepat",
    "cerdas", "cerita", "cermin", "cicak", "cincin", "cinta", "citra", "cokelat",
    "contoh", "cuaca", "cukup", "cumi",
    // D
    "dagang", "daging", "danau", "dapur", "darah", "dasar", "data", "daun", "daya",
    "debu", "deras", "desa", "dinding", "dingin", "dokter", "domba", "duku", "dunia",
    "duri", "durian",
    // E
    "edukasi", "ekonomi", "ekor", "elang", "elemen", "elok", "emas", "ember",
    "embun", "emosi", "empat", "enam", "energi", "erat", "esensi", "etika",
    // F
    "fajar", "fakta", "fauna", "festival", "film", "fisika", "fitur", "flora",
    "fokus", "format", "forum", "foto", "frasa", "fungsi",
    // G
    "gagak", "gajah", "gambar", "gandum", "garam", "garis", "gasing", "gedung",
    "gelas", "gembira", "gempa", "gerak", "gerbang", "gigi", "gitar", "gula",
    "guntur", "gunung", "guru",
    // H
    "hadiah", "hakim", "halaman", "handuk", "harapan", "harga", "hari", "harimau",
    "harmoni", "harta", "hati", "hewan", "hidung", "hidup", "hijau", "hitam",
    "hujan", "hukum", "huruf", "hutan",
    // I
    "ibu", "iguana", "ijazah", "ikan", "ikatan", "iklim", "ikon", "ilmu", "impian",
    "indah", "indra", "industri", "informasi", "ingat", "inisiatif", "insan", "intan",
    "irama", "istana", "itik",
    // J
    "jadwal", "jagung", "jalan", "jambu", "jamur", "jangkrik", "jantung", "jarak",
    "jarum", "jasa", "jatuh", "jauh", "jelas", "jembatan", "jendela", "jenis",
    "jeruk", "jiwa", "juara", "jujur",
    // K
    "kaca", "kacang", "kain", "kaki", "kalimat", "kamar", "kambing", "kampung",
    "kamus", "kantor", "kapal", "karya", "kasur", "katak", "kayu", "kelapa",
    "kelinci", "kentang", "kepala", "kereta", "kertas", "kopi", "kota", "kuat",
    "kucing", "kuda", "kue", "kunci", "kuning", "kursi",
    // L
    "labu", "lada", "ladang", "lagu", "lampu", "langit", "lantai", "lapis", "laut",
    "layar", "lebah", "lebar", "lemari", "lembah", "lensa", "lidah", "lilin",
    "lincah", "logika", "lokasi", "lomba", "luas", "luka", "lumpur", "lurus",
    // M
    "macan", "madu", "makan", "makna", "malam", "mangga", "masa", "masjid", "mata",
    "matahari", "mawar", "media", "meja", "melati", "melon", "mentega", "merah",
    "mesin", "mimpi", "minum", "minyak", "mobil", "monyet", "motor", "mudah",
    "mulia", "murid", "musik", "musim", "mutiara",
    // N
    "nada", "naga", "nama", "nanas", "nangka", "napas", "nasi", "naskah", "negara",
    "nelayan", "nenek", "niat", "nikmat", "nilai", "nomor", "norma", "nusantara",
    "nyaman", "nyamuk", "nyata",
    // O
    "obat", "objek", "obor", "oksigen", "olahraga", "ombak", "opini", "optimal",
    "orang", "orbit", "organ", "otak", "otomatis", "otot", "oven",
    // P
    "padi", "pagi", "paku", "panas", "panjang", "pantai", "papan", "pasar", "pasir",
    "pelajar", "pelangi", "pena", "pensil", "pepaya", "perahu", "pesawat", "peta",
    "petani", "petir", "piala", "pikiran", "pintu", "piring", "pisang", "pisau",
    "pohon", "puisi", "pulau", "pustaka", "putih",
    // Q
    "qariah", "quran",
    // R
    "ragam", "rahasia", "raja", "rakit", "rakyat", "ramah", "rambut", "ranting",
    "rapi", "rasa", "ratu", "redup", "rempah", "rencana", "riang", "rimba", "ringan",
    "roda", "roti", "ruang", "rubah", "rumah", "rumput", "rupiah", "rusa",
    // S
    "sabun", "salak", "samudra", "sandal", "sapi", "sate", "sawah", "sayur",
    "sejarah", "sekolah", "semangka", "semut", "sendok", "seni", "senja", "sepatu",
    "serigala", "siang", "sinar", "singa", "sisir", "sistem", "sore", "soto",
    "suara", "sukses", "sumber", "sungai", "surat", "susu",
    // T
    "tahu", "tali", "taman", "tanah", "tangan", "tangga", "tas", "tebu", "teduh",
    "teh", "telinga", "telur", "teman", "tempat", "tempe", "tenaga", "teori",
    "terang", "terong", "tikus", "timun", "tinggi", "toko", "tomat", "topi",
    "tradisi", "tugas", "tujuan", "tumbuhan", "tupai",
    // U
    "uang", "udang", "udara", "ujian", "ujung", "ukiran", "ukuran", "ular", "ulasan",
    "ulat", "umum", "umur", "undang", "ungu", "unik", "unsur", "untung", "usaha",
    "utama", "utara",
    // V
    "vaksin", "vas", "video", "vila", "virus", "visi", "visual", "vitamin", "vokal",
    "volume",
    // W
    "wajah", "wajar", "wajib", "wakil", "waktu", "wangi", "wanita", "warga",
    "warisan", "warna", "warung", "wawasan", "wayang", "wisata", "wujud",
    // X
    "xenon", "xilofon",
    // Y
    "yakin", "yatim", "yayasan", "yodium", "yoga", "yogurt", "yunior",
    // Z
    "zaitun", "zakat", "zaman", "zamrud", "zat", "zebra", "ziarah", "zikir",
    "zodiak", "zona"
  ];

  const DICTIONARY_LIST = Array.from(
    new Set(
      RAW_DICTIONARY
        .map((w) => w.trim().toLowerCase())
        .filter((w) => /^[a-z]+$/.test(w))
    )
  );

  WordChain.ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  WordChain.DICTIONARY_LIST = DICTIONARY_LIST;
  WordChain.DICTIONARY_SET = new Set(DICTIONARY_LIST);
})(window);
