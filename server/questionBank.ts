import { CourseInfo, EssayQuestion, RubricCriterion } from '../src/types/cbt.js';

export const COURSE_INFO: CourseInfo = {
  kode: 'PGMI-IPI-301',
  nama: 'Ilmu Pendidikan Islam',
  sks: 3,
  prodi: 'S1 Pendidikan Guru Madrasah Ibtidaiyah (PGMI)',
  fakultas: 'Fakultas Tarbiyah dan Keguruan',
  universitas: 'UIN Sunan Ampel Surabaya',
  jenisUjian: 'Ujian Akhir Semester (UAS)',
  durasiMenit: 90,
  jumlahSoal: 4,
  maksPelanggaran: 5,
  deskripsi:
    'Evaluasi esai HOTS (C4–C6) berbasis 12 tema kajian Ilmu Pendidikan Islam dengan 4 soal terpilih (Paket A–D) dan pedoman rubrik analitik 5 aspek (Penguasaan Konsep, Argumentasi Ilmiah, Analisis Kritis, Sintesis-Inovasi, dan Relevansi-Sistematika).',
};

function buildStandardHotsRubric(keywords: {
  konsep: string[];
  argumentasi: string[];
  kritis: string[];
  sintesis: string[];
  sistematika: string[];
}): RubricCriterion[] {
  return [
    {
      id: 'R1',
      aspek: 'Penguasaan konsep (20%)',
      bobotMaksimal: 5,
      deskripsiSangatBaik:
        'Ketepatan memahami dan menguraikan teori serta konsep pendidikan Islam secara utuh dan mendalam.',
      deskripsiBaik:
        'Memahami konsep pendidikan Islam dengan tepat meski beberapa rincian masih ringkas.',
      deskripsiCukup:
        'Pemahaman konsep dasar cukup baik namun belum dielaborasi secara konseptual.',
      deskripsiKurang:
        'Tidak menunjukkan penguasaan konsep pendidikan Islam yang memadai.',
      kataKunci: keywords.konsep,
    },
    {
      id: 'R2',
      aspek: 'Argumentasi ilmiah (25%)',
      bobotMaksimal: 6,
      deskripsiSangatBaik:
        'Didukung kuat oleh dalil Al-Qur’an, Hadis, pendapat ulama, dan referensi akademik yang relevan.',
      deskripsiBaik:
        'Menyertakan dalil atau landasan teori ilmiah yang mendukung argumen dengan cukup kuat.',
      deskripsiCukup:
        'Argumentasi normatif dengan rujukan dalil/teori yang masih terbatas.',
      deskripsiKurang:
        'Jawaban cenderung deskriptif tanpa dukungan dalil, teori, atau argumentasi ilmiah.',
      kataKunci: keywords.argumentasi,
    },
    {
      id: 'R3',
      aspek: 'Analisis kritis (25%)',
      bobotMaksimal: 6,
      deskripsiSangatBaik:
        'Tajam mengidentifikasi akar persoalan, hubungan sebab-akibat, serta mengevaluasi kelemahan konsep/praktik.',
      deskripsiBaik:
        'Mampu mengevaluasi persoalan dan memaparkan alasan kritis secara logis.',
      deskripsiCukup:
        'Analisis masih bersifat permukaan atau mengulang deskripsi masalah pada soal.',
      deskripsiKurang:
        'Tidak menunjukkan kemampuan evaluasi atau analisis kritis terhadap persoalan.',
      kataKunci: keywords.kritis,
    },
    {
      id: 'R4',
      aspek: 'Sintesis dan inovasi (20%)',
      bobotMaksimal: 5,
      deskripsiSangatBaik:
        'Mampu mengintegrasikan teori dan merumuskan solusi, model, atau inovasi pendidikan Islam yang operasional.',
      deskripsiBaik:
        'Merumuskan gagasan atau model integratif yang relevan dengan persoalan.',
      deskripsiCukup:
        'Solusi masih bersifat imbauan umum tanpa kerangka model atau inovasi yang jelas.',
      deskripsiKurang:
        'Tidak menawarkan solusi, sintesis, atau rancangan model yang diminta soal.',
      kataKunci: keywords.sintesis,
    },
    {
      id: 'R5',
      aspek: 'Relevansi dan sistematika (10%)',
      bobotMaksimal: 3,
      deskripsiSangatBaik:
        'Solusi sangat sesuai dengan persoalan serta disajikan secara runtut, kohesif, dan jelas.',
      deskripsiBaik:
        'Penyajian cukup sistematis dan relevan dengan seluruh bagian pertanyaan.',
      deskripsiCukup:
        'Alur tulisan agak melompat namun gagasan inti masih dapat dipahami.',
      deskripsiKurang:
        'Jawaban tidak terstruktur, terlalu singkat, atau keluar dari fokus pertanyaan.',
      kataKunci: keywords.sistematika,
    },
  ];
}

export const QUESTION_BANK: EssayQuestion[] = [
  // =========================================================================
  // 1. Konsep Dasar Ilmu Pendidikan Islam (Cluster A)
  // =========================================================================
  {
    id: 'IPI-01',
    cluster: 'A',
    tema: 'Konsep Dasar Ilmu Pendidikan Islam',
    pertanyaan: `Pendidikan Islam tidak sekadar merupakan proses transfer pengetahuan keagamaan (transfer of knowledge), tetapi juga proses **internalisasi nilai-nilai Islam, pembentukan kepribadian, serta pengembangan seluruh potensi manusia** agar mampu menjalankan fungsi **kehambaan kepada Allah Swt. dan tugas kekhalifahan** di muka bumi. Namun, dalam praktik pendidikan saat ini, masih ditemukan lembaga pendidikan Islam yang lebih menekankan **pencapaian akademik dan penguasaan materi daripada pembentukan karakter, spiritualitas, dan tanggung jawab sosial** peserta didik.

Analisislah secara kritis **hakikat (tarbiyah, ta'lim, ta'dib), landasan (Al-Qur'an, Hadis, ijtihad, filosofis-sosiologis), dan ruang lingkup Ilmu Pendidikan Islam** dalam menghadapi persoalan **ketimpangan capaian akademik vs karakter** tersebut, kemudian rumuskan suatu **paradigma pendidikan Islam yang integratif antara dimensi spiritual, intelektual, moral, dan sosial** secara operasional agar mampu menghasilkan manusia yang beriman, berilmu, dan berakhlak mulia.`,
    kunciJawaban: `Inti jawaban yang diharapkan:
Mahasiswa mampu menjelaskan dan menganalisis hakikat Ilmu Pendidikan Islam sebagai disiplin ilmu yang membahas proses pendidikan berdasarkan nilai-nilai ajaran Islam, dengan tujuan mengembangkan seluruh potensi manusia agar menjadi hamba Allah dan khalifah di muka bumi.

Pokok-pokok jawaban:
1. Hakikat pendidikan Islam: proses pembinaan manusia secara menyeluruh (jasmani, rohani, intelektual, emosional, sosial); bukan sekadar transfer pengetahuan, melainkan pembentukan adab, akhlak, dan kepribadian muslim yang terkait erat dengan konsep tarbiyah, ta'lim, dan ta'dib.
2. Landasan pendidikan Islam: Al-Qur'an sebagai sumber utama nilai dan prinsip, Hadis sebagai penjelas dan praktik Rasulullah saw., ijtihad ulama/pemikiran pendidikan Islam, serta landasan filosofis, teologis, antropologis, dan sosiologis.
3. Ruang lingkup pendidikan Islam: tujuan pendidikan, pendidik dan peserta didik, kurikulum dan materi, metode/strategi/media pembelajaran, lingkungan dan lembaga pendidikan, serta evaluasi dan pengembangan.
4. Paradigma pendidikan Islam integratif: integrasi ilmu agama dan ilmu umum; integrasi ilmu, iman, dan amal; integrasi kecerdasan intelektual, emosional, spiritual, dan sosial; serta pendidikan berbasis nilai Al-Qur'an-Hadis yang responsif terhadap perkembangan teknologi.`,
    analisisSoal: {
      taksonomiBloom: 'C4–C6 (Analisis dan perumusan paradigma)',
      cpmk: 'CPMK-1: Menganalisis hakikat, landasan, dan ruang lingkup Ilmu Pendidikan Islam serta merumuskan paradigma integratif.',
      tingkatKesukaran: 'HOTS',
      konsepKunci: [
        'Hakikat pendidikan Islam (tarbiyah, ta’lim, ta’dib)',
        'Landasan (Al-Qur’an, Hadis, Ijtihad, Filosofis-Sosiologis)',
        'Ruang lingkup pendidikan Islam',
        'Integrasi ilmu, iman, dan amal',
        'Paradigma spiritual-intelektual-moral-sosial',
      ],
      rasionalButir:
        'Menguji kemampuan menganalisis ketimpangan praktik pendidikan yang berorientasi akademik semata dan merumuskan paradigma pendidikan Islam integratif.',
      analisisKritis:
        'Mahasiswa mampu menunjukkan bahwa pendidikan yang hanya menekankan capaian akademik belum cukup untuk mewujudkan tujuan pendidikan Islam. Diperlukan keseimbangan antara penguasaan ilmu, pembentukan karakter, penguatan spiritualitas, dan tanggung jawab sosial.',
      indikatorUnggul:
        'Mampu merumuskan paradigma pendidikan Islam integratif yang operasional, bukan sekadar menjelaskan konsep secara normatif.',
    },
    rubrik: buildStandardHotsRubric({
      konsep: ['hakikat', 'tarbiyah', 'talim', 'tadib', 'landasan', 'ruang lingkup', 'khalifah', 'hamba'],
      argumentasi: ['quran', 'hadis', 'ijtihad', 'ulama', 'teologis', 'filosofis', 'iman', 'amal'],
      kritis: ['akademik', 'karakter', 'ketimpangan', 'kelemahan', 'keseimbangan', 'kritis'],
      sintesis: ['paradigma', 'integratif', 'spiritual', 'intelektual', 'moral', 'sosial', 'model'],
      sistematika: ['pertama', 'kedua', 'kesimpulan', 'oleh karena itu', 'rumusan'],
    }),
  },

  // =========================================================================
  // 2. Fitrah Manusia dalam Perspektif Islam (Cluster A)
  // =========================================================================
  {
    id: 'IPI-02',
    cluster: 'A',
    tema: 'Fitrah Manusia dalam Perspektif Islam',
    pertanyaan: `Allah Swt. berfirman dalam QS. Ar-Rum ayat 30:
فَأَقِمْ وَجْهَكَ لِلدِّينِ حَنِيفًا ۚ فِطْرَتَ اللَّهِ الَّتِي فَطَرَ النَّاسَ عَلَيْهَا ۚ لَا تَبْدِيلَ لِخَلْقِ اللَّهِ ۚ ذَٰلِكَ الدِّينُ الْقَيِّمُ وَلَٰكِنَّ أَكْثَرَ النَّاسِ لَا يَعْلَمُونَ
Artinya: "Maka hadapkanlah wajahmu dengan lurus kepada agama (Islam); (sesuai) fitrah Allah disebabkan Dia telah menciptakan manusia menurut (fitrah) itu. Tidak ada perubahan pada ciptaan Allah. (Itulah) agama yang lurus, tetapi kebanyakan manusia tidak mengetahui." (QS. Ar-Rum: 30).

Dalam perspektif pendidikan Islam, manusia memiliki berbagai potensi dasar (fitrah), baik **fitrah ruhaniyah, aqliyah, maupun jasmaniyah**. Potensi tersebut membutuhkan proses pendidikan, pembiasaan, keteladanan, dan **faktor hereditas serta lingkungan** yang mendukung agar dapat berkembang secara optimal. Sementara itu, **perkembangan teknologi, budaya digital, dan perubahan lingkungan sosial** dapat memberikan pengaruh positif maupun negatif terhadap perkembangan fitrah manusia.

Analisislah hubungan antara **konsep fitrah manusia (berlandaskan QS. Ar-Rum: 30 dan Hadis fitrah)** dengan **tujuan dan proses pendidikan Islam**, evaluasilah **dampak positif dan risiko budaya digital terhadap fitrah**, kemudian rumuskan bagaimana **pendidikan Islam seharusnya dirancang secara holistik** untuk mengembangkan seluruh potensi fitrah manusia secara optimal di tengah tantangan lingkungan digital dan perubahan sosial kontemporer.`,
    kunciJawaban: `Inti jawaban yang diharapkan:
Mahasiswa mampu menjelaskan fitrah manusia sebagai potensi dasar yang diberikan Allah Swt. sejak penciptaan dan membutuhkan pendidikan agar berkembang secara optimal sesuai nilai-nilai Islam.

Pokok-pokok jawaban:
1. Pengertian fitrah: potensi dasar atau kecenderungan asli manusia dari Allah Swt. (QS. Ar-Rum: 30 dan hadis setiap anak lahir dalam keadaan fitrah, menegaskan pengaruh pendidikan dan lingkungan).
2. Dimensi potensi manusia: fitrah ruhaniyah (spiritual dan keberagamaan), fitrah aqliyah (berpikir, memahami, mengembangkan ilmu), fitrah jasmaniyah (fisik-biologis), serta potensi psikologis dan sosial.
3. Faktor yang memengaruhi perkembangan fitrah: hereditas/bawaan, pendidikan keluarga, lingkungan sekolah dan masyarakat, perkembangan budaya dan teknologi, serta pengalaman sepanjang hayat.
4. Implikasi terhadap pendidikan Islam: memperhatikan perbedaan potensi peserta didik, tidak hanya mengembangkan kognitif, tetapi menyeimbangkan aspek spiritual, intelektual, jasmani, dan sosial, serta memberi ruang kreativitas dan kebebasan berpikir bertanggung jawab.
5. Model pengembangan fitrah di era digital: literasi digital dan keagamaan, pembelajaran berpusat pada peserta didik, penguatan karakter dan pengendalian diri, pemanfaatan AI secara kritis dan etis, serta pembiasaan ibadah, akhlak, dan tanggung jawab sosial.`,
    analisisSoal: {
      taksonomiBloom: 'C4–C6 (Analisis dan pengembangan model)',
      cpmk: 'CPMK-2: Menganalisis konsep fitrah manusia dan merancang model pengembangannya di era digital.',
      tingkatKesukaran: 'HOTS',
      konsepKunci: [
        'QS. Ar-Rum: 30 & Hadis Fitrah',
        'Fitrah ruhaniyah, aqliyah, jasmaniyah',
        'Faktor hereditas & lingkungan',
        'Literasi digital & etika AI',
        'Pengembangan fitrah holistik',
      ],
      rasionalButir:
        'Mengukur kemampuan menghubungkan konsep fitrah dengan tujuan-proses pendidikan Islam serta merancang pengembangan potensi manusia di era digital.',
      analisisKritis:
        'Mahasiswa mampu menjelaskan bahwa teknologi dan lingkungan bukan hanya faktor eksternal, tetapi dapat menjadi sarana pengembangan ataupun faktor yang menghambat perkembangan fitrah manusia.',
      indikatorUnggul:
        'Mampu merancang pendidikan berbasis pengembangan potensi fitrah secara holistik, individual, dan kontekstual.',
    },
    rubrik: buildStandardHotsRubric({
      konsep: ['fitrah', 'ruhaniyah', 'aqliyah', 'jasmaniyah', 'potensi', 'psikologis', 'sosial'],
      argumentasi: ['ar-rum', 'rum', 'hadis', 'lingkungan', 'keluarga', 'hereditas', 'bawaan'],
      kritis: ['teknologi', 'digital', 'pengaruh', 'menghambat', 'positif', 'negatif', 'tantangan'],
      sintesis: ['rancangan', 'model', 'literasi', 'ai', 'etis', 'pembiasaan', 'holistik', 'seimbang'],
      sistematika: ['hubungan', 'implikasi', 'kesimpulan', 'sehingga', 'strategi'],
    }),
  },

  // =========================================================================
  // 3. Tujuan Pendidikan dalam Perspektif Islam (Cluster A)
  // =========================================================================
  {
    id: 'IPI-03',
    cluster: 'A',
    tema: 'Tujuan Pendidikan dalam Perspektif Islam',
    pertanyaan: `Allah Swt. berfirman dalam QS. Adz-Dzariyat ayat 56:
وَمَا خَلَقْتُ الْجِنَّ وَالْإِنْسَ إِلَّا لِيَعْبُدُونِ
Artinya: "Aku tidak menciptakan jin dan manusia melainkan agar mereka beribadah kepada-Ku." (QS. Adz-Dzariyat: 56).

Ayat tersebut memberikan landasan teologis bahwa tujuan penciptaan manusia berkaitan erat dengan pengabdian kepada Allah Swt. Dalam konteks pendidikan Islam, tujuan tersebut tidak hanya diwujudkan melalui peningkatan kualitas ibadah ritual, tetapi juga melalui **pengembangan ilmu pengetahuan, keterampilan, akhlak, tanggung jawab sosial, serta fungsi kekhalifahan**. Akan tetapi, pendidikan modern sering kali lebih berorientasi pada pencapaian **kompetensi, kebutuhan dunia kerja, dan keberhasilan material**.

Evaluasilah secara kritis kesesuaian antara **tujuan pendidikan Islam (dimensi teologis QS. Adz-Dzariyat: 56, individual, dan sosial)** yang berorientasi pada pembentukan insan beriman, berilmu, dan berakhlak dengan **orientasi kompetensi dunia kerja dan material pada pendidikan modern**, kemudian rumuskan **model tujuan pendidikan Islam integratif yang memadukan keunggulan profesional/IPTEK dan akhlak** tanpa kehilangan nilai-nilai fundamental Islam.`,
    kunciJawaban: `Inti jawaban yang diharapkan:
Mahasiswa mampu menjelaskan bahwa tujuan pendidikan Islam adalah membentuk manusia yang beriman, bertakwa, berilmu, berakhlak mulia, dan mampu menjalankan fungsi kehambaan serta kekhalifahan.

Pokok-pokok jawaban:
1. Tujuan teologis: membentuk manusia yang mengabdi kepada Allah Swt. berlandaskan QS. Adz-Dzariyat: 56 dan menjadikan seluruh aktivitas kehidupan sebagai ibadah.
2. Tujuan individual: mengembangkan potensi intelektual, spiritual, jasmani, emosional, membentuk kepribadian muslim, serta menumbuhkan kemandirian dan tanggung jawab.
3. Tujuan sosial: mewujudkan masyarakat adil, harmonis, berakhlak, peduli lingkungan/sesama, serta berkontribusi bagi peradaban.
4. Komparasi dengan pendidikan modern: pendidikan modern menekankan kompetensi, produktivitas, dan kesiapan kerja; pendidikan Islam menempatkan aspek tersebut dalam kerangka pengabdian kepada Allah dan kemaslahatan manusia sehingga kompetensi profesional disertai integritas moral-spiritual.
5. Rumusan tujuan pendidikan integratif: menghasilkan manusia dengan kedalaman spiritual, menguasai IPTEK, memiliki keterampilan profesional, berakhlak dan bertanggung jawab sosial, serta kompetitif secara global tanpa kehilangan identitas keislaman.`,
    analisisSoal: {
      taksonomiBloom: 'C5–C6 (Evaluasi dan perumusan tujuan)',
      cpmk: 'CPMK-3: Mengevaluasi orientasi tujuan pendidikan Islam dan modern serta merumuskan model tujuan integratif.',
      tingkatKesukaran: 'HOTS',
      konsepKunci: [
        'QS. Adz-Dzariyat: 56 (Ibadah & Kekhalifahan)',
        'Tujuan teologis, individual, sosial',
        'Komparasi kompetensi kerja vs akhlak',
        'Integritas moral-spiritual dalam profesionalisme',
        'Daya saing global beridentitas Islam',
      ],
      rasionalButir:
        'Menilai kemampuan mengevaluasi orientasi pragmatis-material pendidikan modern dan mengintegrasikannya ke dalam tujuan pendidikan Islam.',
      analisisKritis:
        'Mahasiswa mampu mengkritisi dikotomi antara orientasi duniawi dan ukhrawi. Pendidikan Islam tidak menolak kompetensi profesional, tetapi menempatkannya dalam kerangka tujuan hidup yang lebih luas.',
      indikatorUnggul:
        'Mampu menyusun tujuan pendidikan Islam yang memadukan dimensi teologis, individual, sosial, dan profesional.',
    },
    rubrik: buildStandardHotsRubric({
      konsep: ['tujuan', 'teologis', 'individual', 'sosial', 'kehambaan', 'kekhalifahan', 'berakhlak'],
      argumentasi: ['dzariyat', '56', 'ibadah', 'kemaslahatan', 'islam', 'quran'],
      kritis: ['dikotomi', 'modern', 'dunia kerja', 'material', 'produktivitas', 'evaluasi', 'kritis'],
      sintesis: ['integrasi', 'profesional', 'kompetensi', 'global', 'iptek', 'model', 'identitas'],
      sistematika: ['perbandingan', 'rumusan', 'kesimpulan', 'sehingga', 'pertama'],
    }),
  },

  // =========================================================================
  // 4. Kedudukan Guru dan Murid dalam Pandangan Islam (Cluster B)
  // =========================================================================
  {
    id: 'IPI-04',
    cluster: 'B',
    tema: 'Kedudukan Guru dan Murid dalam Pandangan Islam',
    pertanyaan: `Dalam pendidikan Islam, guru memiliki kedudukan strategis sebagai **mu'allim (pengajar), murabbi (pendidik/pembina), dan mu'addib (pembentuk adab)**. Sementara itu, murid bukan sekadar objek pembelajaran, melainkan **subjek pendidikan aktif** yang memiliki potensi, kehormatan, hak, dan tanggung jawab untuk mengembangkan dirinya.

Rasulullah saw. bersabda:
إِنَّمَا بُعِثْتُ لِأُتَمِّمَ مَكَارِمَ الْأَخْلَاقِ
Artinya: "Sesungguhnya aku diutus untuk menyempurnakan kemuliaan akhlak." (HR. Ahmad, dari Abu Hurairah).

Dalam perkembangan pendidikan kontemporer, hubungan guru dan murid mengalami perubahan. Guru tidak lagi menjadi satu-satunya sumber informasi karena peserta didik dapat memperoleh pengetahuan melalui **internet, kecerdasan buatan (Artificial Intelligence/AI), dan berbagai platform digital**. Kondisi ini menuntut perubahan peran guru tanpa menghilangkan nilai penghormatan, keteladanan, dan adab dalam pendidikan Islam.

Analisislah secara kritis bagaimana **kedudukan, peran, dan tanggung jawab guru (mu'allim, murabbi, mu'addib) serta murid (berlandaskan HR. Ahmad dan konsep adab)** dapat direkonstruksi untuk menjawab **perubahan hubungan pedagogis di era kecerdasan buatan (AI)**, kemudian rumuskan **pola relasi guru dan murid yang humanis-dialogis** serta tetap menjunjung tinggi **adab, keteladanan, dan kemandirian belajar**.`,
    kunciJawaban: `Inti jawaban yang diharapkan:
Mahasiswa mampu menjelaskan hubungan pendidik dan peserta didik dalam Islam sebagai hubungan edukatif yang dilandasi ilmu, keteladanan, penghormatan, adab, tanggung jawab, dan kasih sayang.

Pokok-pokok jawaban:
1. Kedudukan guru: mu'allim (menyampaikan ilmu), murabbi (membina potensi), mu'addib (membentuk adab dan kepribadian), serta teladan, pembimbing, fasilitator, dan motivator.
2. Kedudukan murid: subjek aktif, memiliki potensi dan hak memperoleh pendidikan bermutu, serta tanggung jawab menjaga adab terhadap ilmu dan pendidik.
3. Relasi guru dan murid: dilandasi penghormatan dan kasih sayang, keteladanan, dialog konstruktif, menghindari relasi otoriter maupun relasi yang menghilangkan adab.
4. Transformasi peran guru pada era AI: guru bukan lagi satu-satunya sumber informasi, melainkan kurator pengetahuan, mentor, pengarah nilai, pembimbing verifikasi informasi, dan pemandu etika penggunaan AI.
5. Model relasi kontemporer: humanis-dialogis, berorientasi pengembangan potensi, memadukan adab klasik dan pedagogi modern, serta menumbuhkan kemandirian dan tanggung jawab belajar.`,
    analisisSoal: {
      taksonomiBloom: 'C4–C6 (Analisis dan rekonstruksi relasi)',
      cpmk: 'CPMK-4: Merekonstruksi peran dan pola relasi guru-murid dalam pendidikan Islam di era AI.',
      tingkatKesukaran: 'HOTS',
      konsepKunci: [
        "Mu'allim, murabbi, mu'addib",
        'Murid sebagai subjek aktif',
        'HR. Ahmad (makarimal akhlaq)',
        'Kurator pengetahuan & literasi etis AI',
        'Relasi humanis-dialogis beradab',
      ],
      rasionalButir:
        'Mengukur kemampuan membedakan peran guru sebagai sumber informasi dengan kedudukan guru sebagai pendidik dan pembentuk karakter di era AI.',
      analisisKritis:
        'Mahasiswa mampu membedakan antara perubahan peran guru sebagai sumber informasi dengan kedudukan guru sebagai pendidik dan pembentuk karakter yang tidak dapat sepenuhnya digantikan teknologi.',
      indikatorUnggul:
        'Mampu merumuskan model relasi guru-murid yang mengintegrasikan adab, pedagogi humanis, dan literasi AI.',
    },
    rubrik: buildStandardHotsRubric({
      konsep: ['muallim', 'murabbi', 'muaddib', 'murid', 'subjek', 'adab', 'keteladanan'],
      argumentasi: ['ahmad', 'abu hurairah', 'akhlak', 'kasih sayang', 'ulama', 'hadis'],
      kritis: ['ai', 'kecerdasan buatan', 'otoriter', 'rekonstruksi', 'informasi', 'digantikan'],
      sintesis: ['kurator', 'mentor', 'dialogis', 'humanis', 'kemandirian', 'etis', 'pola relasi'],
      sistematika: ['kedudukan', 'transformasi', 'model', 'kesimpulan', 'sehingga'],
    }),
  },

  // =========================================================================
  // 5. Sikap, Pengetahuan, dan Keterampilan dalam Pendidikan Islam (Cluster B)
  // =========================================================================
  {
    id: 'IPI-05',
    cluster: 'B',
    tema: 'Sikap, Pengetahuan, dan Keterampilan dalam Pendidikan Islam',
    pertanyaan: `Pendidikan Islam pada hakikatnya mengembangkan manusia secara utuh melalui tiga ranah utama, yaitu **sikap (afektif), pengetahuan (kognitif), dan keterampilan (psikomotorik)**. Ketiga ranah tersebut saling berkaitan dalam **kesatuan ilmu, iman, dan amal** untuk membentuk kepribadian muslim. Namun, realitas pendidikan menunjukkan bahwa seseorang dapat memiliki pengetahuan agama yang luas, tetapi belum tentu menunjukkan perilaku yang sesuai dengan ajaran Islam, maupun memiliki keterampilan tinggi tanpa tanggung jawab moral-spiritual.

Evaluasilah secara kritis **kelemahan pendidikan Islam apabila hanya berorientasi pada penguasaan pengetahuan (kognitif) tanpa diimbangi pembentukan sikap dan keterampilan**, kemudian rancanglah sebuah **model pembelajaran integratif (tujuan, aktivitas, dan asesmen autentik)** yang mampu mengembangkan **kompetensi sikap, pengetahuan, dan keterampilan secara terpadu dengan berlandaskan nilai-nilai Al-Qur'an dan Hadis**.`,
    kunciJawaban: `Inti jawaban yang diharapkan:
Mahasiswa mampu menganalisis pentingnya integrasi aspek sikap, pengetahuan, dan keterampilan dalam pendidikan Islam untuk menghasilkan manusia yang memiliki kesatuan antara ilmu, iman, dan amal.

Pokok-pokok jawaban:
1. Aspek sikap (afektif): keimanan, ketakwaan, akhlak mulia, kejujuran, tanggung jawab, disiplin, kepedulian, serta adab terhadap Allah, manusia, dan lingkungan.
2. Aspek pengetahuan (kognitif): penguasaan ilmu agama dan umum, berpikir kritis-analitis, pengembangan ilmu, serta literasi keislaman dan digital.
3. Aspek keterampilan (psikomotorik): keterampilan beribadah dan mengamalkan ilmu, komunikasi-kolaborasi, pemecahan masalah, serta keterampilan profesional dan teknologi.
4. Kritik terhadap pendidikan yang tidak integratif: penguasaan teori belum tentu mencerminkan pengamalan; keterampilan tanpa moral memicu penyalahgunaan ilmu; sikap religius butuh pemahaman dan praktik benar; evaluasi tidak cukup hanya tes tertulis.
5. Model pembelajaran integratif: pembelajaran berbasis proyek berorientasi kemaslahatan, pembelajaran berbasis masalah sosial-keagamaan, pembiasaan perilaku dan refleksi nilai, serta penilaian autentik (observasi, portofolio, produk, tes).`,
    analisisSoal: {
      taksonomiBloom: 'C5–C6 (Evaluasi dan desain pembelajaran)',
      cpmk: 'CPMK-5: Mengevaluasi ketimpangan ranah belajar dan merancang pembelajaran terpadu afektif-kognitif-psikomotorik.',
      tingkatKesukaran: 'HOTS',
      konsepKunci: [
        'Ranah afektif, kognitif, psikomotorik',
        'Kesatuan ilmu, iman, dan amal',
        'Kritik penyalahgunaan ilmu tanpa moral',
        'Pembelajaran berbasis proyek/masalah',
        'Asesmen autentik (portofolio & observasi)',
      ],
      rasionalButir:
        'Menguji kemampuan mengevaluasi kegagalan pembelajaran kognitifistik dan merancang desain pembelajaran yang memadukan tiga ranah secara operasional.',
      analisisKritis:
        'Mahasiswa mampu menjelaskan bahwa ketiga ranah tersebut harus saling mendukung. Pengetahuan menjadi dasar tindakan, sikap menjadi orientasi moral, dan keterampilan menjadi sarana aktualisasi ilmu.',
      indikatorUnggul:
        'Mampu membuat desain pembelajaran yang memuat tujuan, aktivitas, dan evaluasi ketiga ranah secara terpadu.',
    },
    rubrik: buildStandardHotsRubric({
      konsep: ['sikap', 'afektif', 'pengetahuan', 'kognitif', 'keterampilan', 'psikomotorik', 'amal'],
      argumentasi: ['quran', 'hadis', 'iman', 'ilmu', 'akhlak', 'adab'],
      kritis: ['kelemahan', 'penyalahgunaan', 'teori', 'pengamalan', 'evaluasi', 'tertulis'],
      sintesis: ['model', 'proyek', 'masalah', 'refleksi', 'autentik', 'portofolio', 'observasi'],
      sistematika: ['tujuan', 'aktivitas', 'evaluasi', 'terpadu', 'kesimpulan'],
    }),
  },

  // =========================================================================
  // 6. Pendidikan Sepanjang Hayat dan Esensinya dalam Perspektif Pendidikan Islam (Cluster C)
  // =========================================================================
  {
    id: 'IPI-06',
    cluster: 'C',
    tema: 'Pendidikan Sepanjang Hayat dan Esensinya dalam Perspektif Pendidikan Islam',
    pertanyaan: `Pendidikan sepanjang hayat (long life education) merupakan prinsip bahwa proses pendidikan berlangsung sejak manusia dilahirkan hingga akhir kehidupannya. Dalam Islam, pencarian ilmu merupakan aktivitas yang memiliki kedudukan penting dan tidak terbatas pada usia, jenjang pendidikan formal, maupun lembaga tertentu.

Rasulullah saw. bersabda:
مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ
Artinya: "Barang siapa menempuh suatu jalan untuk mencari ilmu, Allah akan memudahkan baginya jalan menuju surga." (HR. Muslim, no. 2699).

Di era transformasi digital, masyarakat memiliki kesempatan belajar melalui **pendidikan formal, nonformal, informal, kursus daring, komunitas belajar, dan sumber pengetahuan berbasis teknologi**. Namun, kemudahan akses informasi belum tentu menjamin kualitas ilmu, kedalaman pemahaman, dan pembentukan karakter seseorang.

Analisislah **konsep dan landasan pendidikan sepanjang hayat (long life education, berlandaskan HR. Muslim no. 2699)** serta **relevansi dan tantangan kualitas keilmuan maupun moral pada masyarakat digital** saat ini, kemudian rumuskan suatu **ekosistem pendidikan Islam sepanjang hayat yang mengintegrasikan keluarga, sekolah, masyarakat, masjid, dan teknologi digital** dengan tetap menjaga mutu keilmuan dan pembentukan akhlak.`,
    kunciJawaban: `Inti jawaban yang diharapkan:
Mahasiswa mampu menganalisis pendidikan sepanjang hayat sebagai prinsip pendidikan Islam yang menempatkan pencarian ilmu sebagai proses berkelanjutan selama manusia hidup.

Pokok-pokok jawaban:
1. Konsep pendidikan sepanjang hayat: tidak terbatas usia dan jenjang formal; berlangsung dalam keluarga, sekolah, masyarakat, dan lingkungan kerja (formal, nonformal, informal).
2. Landasan pendidikan Islam: kewajiban dan keutamaan menuntut ilmu (HR. Muslim no. 2699), sebagai proses pengembangan potensi dan tanggung jawab manusia.
3. Relevansi dengan masyarakat digital: akses pengetahuan terbuka dan fleksibel melalui kursus daring, komunitas belajar, dan sumber digital, namun menuntut kemampuan memilah informasi yang benar dan bermanfaat.
4. Tantangan pendidikan sepanjang hayat: kesenjangan akses teknologi, informasi tidak valid, rendahnya motivasi belajar, ketergantungan teknologi, dan minimnya pembinaan moral-spiritual dalam belajar mandiri.
5. Ekosistem pendidikan Islam sepanjang hayat: sinergi keluarga (lingkungan pertama), sekolah/perguruan tinggi (pusat keilmuan), masyarakat (praktik nilai), masjid/lembaga keagamaan (pusat belajar), serta platform digital yang terkurasi.`,
    analisisSoal: {
      taksonomiBloom: 'C4–C6 (Analisis dan perancangan ekosistem)',
      cpmk: 'CPMK-6: Menganalisis esensi pendidikan sepanjang hayat dalam Islam dan merancang ekosistem belajar digital berakhlak.',
      tingkatKesukaran: 'HOTS',
      konsepKunci: [
        'Long life education (formal, nonformal, informal)',
        'HR. Muslim no. 2699',
        'Relevansi & risiko informasi digital',
        'Tantangan moral belajar mandiri',
        'Ekosistem keluarga-sekolah-masjid-digital',
      ],
      rasionalButir:
        'Menguji pemahaman relevansi konsep belajar sepanjang hayat dalam Islam terhadap ekosistem belajar daring dan seleksi mutu ilmu.',
      analisisKritis:
        'Mahasiswa mampu menjelaskan bahwa kemudahan akses informasi belum tentu menghasilkan pengetahuan yang berkualitas. Pendidikan sepanjang hayat membutuhkan pembimbingan, literasi, seleksi pengetahuan, dan orientasi moral.',
      indikatorUnggul:
        'Mampu merancang ekosistem pendidikan sepanjang hayat yang mengintegrasikan pendidikan formal, nonformal, informal, dan digital.',
    },
    rubrik: buildStandardHotsRubric({
      konsep: ['sepanjang hayat', 'long life', 'formal', 'nonformal', 'informal', 'ilmu'],
      argumentasi: ['muslim', '2699', 'surga', 'hadis', 'tanggung jawab', 'islam'],
      kritis: ['digital', 'informasi', 'valid', 'kualitas', 'tantangan', 'ketergantungan', 'seleksi'],
      sintesis: ['ekosistem', 'keluarga', 'sekolah', 'masyarakat', 'masjid', 'platform', 'integrasi'],
      sistematika: ['relevansi', 'tantangan', 'rancangan', 'kesimpulan', 'pertama'],
    }),
  },

  // =========================================================================
  // 7. Penanggung Jawab Pendidikan Menurut Al-Qur'an, Al-Hadis, dan Ulama (Cluster C)
  // =========================================================================
  {
    id: 'IPI-07',
    cluster: 'C',
    tema: "Penanggung Jawab Pendidikan Menurut Al-Qur'an, Al-Hadis, dan Ulama",
    pertanyaan: `Allah Swt. berfirman dalam QS. At-Tahrim ayat 6:
يَا أَيُّهَا الَّذِينَ آمَنُوا قُوا أَنْفُسَكُمْ وَأَهْلِيكُمْ نَارًا وَقُودُهَا النَّاسُ وَالْحِجَارَةُ عَلَيْهَا مَلَائِكَةٌ غِلَاظٌ شِدَادٌ لَا يَعْصُونَ اللَّهَ مَا أَمَرَهُمْ وَيَفْعَلُونَ مَا يُؤْمَرُونَ
Artinya: "Wahai orang-orang yang beriman! Peliharalah dirimu dan keluargamu dari api neraka yang bahan bakarnya adalah manusia dan batu; penjaganya malaikat-malaikat yang kasar dan keras, yang tidak durhaka kepada Allah terhadap apa yang Dia perintahkan kepada mereka dan selalu mengerjakan apa yang diperintahkan." (QS. At-Tahrim: 6).

Ayat tersebut menegaskan tanggung jawab pendidikan dan pembinaan keluarga. Namun, pendidikan anak dan generasi muda tidak hanya menjadi tanggung jawab orang tua, melainkan juga melibatkan **guru, lembaga pendidikan, masyarakat, pemerintah, dan lingkungan sosial**. Dalam perkembangan masyarakat modern, muncul pula tantangan berupa pengaruh **media sosial, budaya digital, dan melemahnya sebagian fungsi pendidikan keluarga**.

Analisislah secara kritis **pembagian peran dan tanggung jawab pendidikan antara keluarga (QS. At-Tahrim: 6), sekolah, masyarakat, dan pemerintah** berdasarkan **perspektif Al-Qur'an, Hadis, serta pemikiran ulama**, kemudian rumuskan **pola sinergi operasional (program, peran, dan evaluasi) antarpihak tersebut** dalam membangun sistem pendidikan Islam yang bertanggung jawab dan berkelanjutan di era digital kontemporer.`,
    kunciJawaban: `Inti jawaban yang diharapkan:
Mahasiswa mampu menjelaskan bahwa pendidikan merupakan tanggung jawab bersama yang melibatkan keluarga, sekolah, masyarakat, dan pemerintah.

Pokok-pokok jawaban:
1. Tanggung jawab keluarga: orang tua sebagai pendidik pertama dan utama (pendidikan akidah, ibadah, akhlak, pembiasaan, keteladanan, dan pengawasan berdasarkan QS. At-Tahrim: 6).
2. Tanggung jawab sekolah: mengembangkan pengetahuan dan keterampilan, membina karakter dan kedisiplinan, menciptakan lingkungan aman-religius, serta mengintegrasikan ilmu dan nilai Islam.
3. Tanggung jawab masyarakat: menciptakan lingkungan sosial kondusif, menyediakan ruang pembinaan karakter, serta menjadi lingkungan praktik nilai sosial-keagamaan.
4. Tanggung jawab pemerintah: menjamin akses dan pemerataan, menyusun regulasi dan standar, menyediakan sarana prasarana, serta melaksanakan pengawasan dan peningkatan mutu.
5. Sinergi tanggung jawab pendidikan: komunikasi keluarga–sekolah, kolaborasi lembaga pendidikan–masyarakat, kemitraan pemerintah–lembaga keagamaan, serta penguatan literasi digital dan pengawasan lingkungan virtual.`,
    analisisSoal: {
      taksonomiBloom: 'C4–C6 (Analisis dan perumusan sinergi)',
      cpmk: 'CPMK-7: Menguraikan pembagian peran penanggung jawab pendidikan dan merumuskan model kolaborasi berkelanjutan.',
      tingkatKesukaran: 'HOTS',
      konsepKunci: [
        'QS. At-Tahrim: 6 (keluarga)',
        'Pembagian peran keluarga, sekolah, masyarakat, pemerintah',
        'Melemahnya fungsi keluarga & budaya digital',
        'Kemitraan & literasi digital bersama',
        'Mekanisme program & evaluasi kolaborasi',
      ],
      rasionalButir:
        'Menguji kemampuan menganalisis tanggung jawab kolektif pendidikan Islam dan merancang pola sinergi yang operasional.',
      analisisKritis:
        'Mahasiswa mampu menunjukkan bahwa kegagalan pendidikan tidak dapat dibebankan hanya kepada sekolah atau guru. Diperlukan tanggung jawab kolektif dan pembagian peran yang jelas.',
      indikatorUnggul:
        'Mampu mengembangkan model kolaborasi pendidikan berbasis keluarga, sekolah, masyarakat, dan pemerintah yang memiliki program, peran, serta mekanisme evaluasi yang jelas.',
    },
    rubrik: buildStandardHotsRubric({
      konsep: ['keluarga', 'orang tua', 'sekolah', 'masyarakat', 'pemerintah', 'tanggung jawab'],
      argumentasi: ['tahrim', '6', 'hadis', 'ulama', 'akidah', 'keteladanan', 'amanah'],
      kritis: ['beban', 'melemahnya', 'media sosial', 'kolektif', 'kegagalan', 'pembagian'],
      sintesis: ['sinergi', 'kolaborasi', 'kemitraan', 'program', 'evaluasi', 'virtual', 'berkelanjutan'],
      sistematika: ['pertama', 'peran', 'mekanisme', 'kesimpulan', 'sehingga'],
    }),
  },

  // =========================================================================
  // 8. Kurikulum dalam Perspektif Pendidikan Islam (Cluster D)
  // =========================================================================
  {
    id: 'IPI-08',
    cluster: 'D',
    tema: 'Kurikulum dalam Perspektif Pendidikan Islam',
    pertanyaan: `Kurikulum merupakan komponen fundamental dalam sistem pendidikan karena menjadi pedoman dalam menentukan **tujuan, materi, pengalaman belajar, strategi pembelajaran, dan evaluasi pendidikan**. Dalam perspektif Islam, kurikulum harus mengintegrasikan ilmu keislaman, ilmu pengetahuan umum, teknologi, keterampilan hidup, dan pembentukan akhlak.

Namun, dalam praktiknya masih ditemukan **dikotomi antara ilmu agama dan ilmu umum**. Selain itu, perkembangan teknologi dan kecerdasan buatan menuntut kurikulum pendidikan Islam agar lebih adaptif, inovatif, dan relevan dengan kebutuhan masyarakat global tanpa meninggalkan identitas keislaman.

Evaluasilah secara kritis **kelemahan kurikulum pendidikan Islam yang bersifat dikotomis (termasuk membedakan integrasi substantif vs artifisial)**, kemudian kembangkan suatu **desain kurikulum pendidikan Islam integratif (landasan Al-Qur'an–Hadis, struktur kompetensi, pengalaman belajar, dan evaluasi)** yang **adaptif terhadap perkembangan IPTEK, pemanfaatan AI etis, dan kompetensi masyarakat global**.`,
    kunciJawaban: `Inti jawaban yang diharapkan:
Mahasiswa mampu menjelaskan kurikulum pendidikan Islam sebagai rancangan pengalaman belajar yang berlandaskan nilai-nilai Islam dan bertujuan mengembangkan manusia secara utuh.

Pokok-pokok jawaban:
1. Hakikat kurikulum pendidikan Islam: memuat tujuan, materi, metode, pengalaman belajar, dan evaluasi sebagai pedoman menuju manusia beriman, berilmu, dan berakhlak.
2. Prinsip kurikulum pendidikan Islam: berlandaskan Al-Qur'an dan Hadis, seimbang dunia-akhirat, integratif agama-umum, relevan dengan kebutuhan peserta didik/masyarakat, dan adaptif terhadap IPTEK.
3. Kritik terhadap dikotomi ilmu: pemisahan ilmu agama dan umum memicu ketimpangan kompetensi; ilmu agama berisiko terpisah dari realitas kehidupan; ilmu umum berkembang tanpa landasan moral-spiritual.
4. Desain kurikulum integratif: integrasi ilmu keislaman, sains, teknologi, dan humaniora; penguatan moderasi, akhlak, dan tanggung jawab sosial; kompetensi abad ke-21; pemanfaatan AI secara etis; berakar lokal dan berorientasi global.
5. Evaluasi kurikulum: kesesuaian tujuan, relevansi materi dengan perkembangan ilmu, efektivitas metode, dan capaian kompetensi-karakter lulusan.`,
    analisisSoal: {
      taksonomiBloom: 'C5–C6 (Evaluasi dan pengembangan kurikulum)',
      cpmk: 'CPMK-8: Mengkritisi dikotomi kurikulum dan merancang desain kurikulum pendidikan Islam integratif.',
      tingkatKesukaran: 'HOTS',
      konsepKunci: [
        'Hakikat & prinsip kurikulum Islam',
        'Kritik dikotomi ilmu agama vs umum',
        'Integrasi substantif vs sekadar tempelan ayat',
        'Kompetensi abad 21 & pemanfaatan AI etis',
        'Struktur tujuan-materi-pengalaman-evaluasi',
      ],
      rasionalButir:
        'Menilai kemampuan membedakan integrasi kurikulum substantif dari integrasi artifisial dan merancang struktur kurikulum lengkap.',
      analisisKritis:
        'Mahasiswa mampu membedakan integrasi kurikulum yang substantif dengan integrasi yang hanya menambahkan ayat atau hadis ke dalam materi ilmu umum tanpa hubungan konseptual yang jelas.',
      indikatorUnggul:
        'Mampu merumuskan desain kurikulum integratif lengkap dengan landasan, struktur kompetensi, pengalaman belajar, dan sistem evaluasi.',
    },
    rubrik: buildStandardHotsRubric({
      konsep: ['kurikulum', 'hakikat', 'prinsip', 'pengalaman belajar', 'evaluasi', 'seimbang'],
      argumentasi: ['quran', 'hadis', 'tauhid', 'akhlak', 'moderasi', 'islam'],
      kritis: ['dikotomi', 'kelemahan', 'terpisah', 'substantif', 'ketimpangan', 'moral'],
      sintesis: ['desain', 'integratif', 'sains', 'teknologi', 'ai', 'abad 21', 'global'],
      sistematika: ['landasan', 'struktur', 'kompetensi', 'evaluasi', 'kesimpulan'],
    }),
  },

  // =========================================================================
  // 9. Lingkungan dan Lembaga Pendidikan Islam Menurut Pandangan Islam (Cluster D)
  // =========================================================================
  {
    id: 'IPI-09',
    cluster: 'D',
    tema: 'Lingkungan dan Lembaga Pendidikan Islam Menurut Pandangan Islam',
    pertanyaan: `Lingkungan pendidikan memiliki pengaruh besar terhadap perkembangan kepribadian dan perilaku peserta didik. Dalam perspektif Islam, pendidikan berlangsung melalui tiga lingkungan utama, yaitu keluarga, sekolah, dan masyarakat. Ketiganya memiliki peran yang saling melengkapi dalam membentuk kepribadian muslim.

Allah Swt. berfirman dalam QS. Al-A'raf ayat 56:
وَلَا تُفْسِدُوا فِي الْأَرْضِ بَعْدَ إِصْلَاحِهَا وَادْعُوهُ خَوْفًا وَطَمَعًا ۚ إِنَّ رَحْمَتَ اللَّهِ قَرِيبٌ مِنَ الْمُحْسِنِينَ
Artinya: "Dan janganlah kamu berbuat kerusakan di bumi setelah (diciptakan) dengan baik. Berdoalah kepada-Nya dengan rasa takut dan penuh harap. Sesungguhnya rahmat Allah sangat dekat kepada orang yang berbuat kebaikan." (QS. Al-A'raf: 56).

Saat ini, lingkungan pendidikan tidak hanya berbentuk lingkungan fisik, tetapi juga **lingkungan virtual** yang dapat memberikan pengaruh besar terhadap pola pikir, perilaku, dan moral peserta didik. Lembaga pendidikan Islam dituntut mampu menciptakan lingkungan yang kondusif, religius, inklusif, dan responsif terhadap perkembangan zaman.

Analisislah **pengaruh lingkungan keluarga, sekolah, masyarakat, serta risiko dan peluang lingkungan digital** terhadap **pembentukan kepribadian peserta didik (berlandaskan QS. Al-A'raf: 56)**, kemudian rumuskan **strategi pengembangan ekosistem lembaga pendidikan Islam yang religius, inklusif, aman, dan adaptif** terhadap tantangan masyarakat kontemporer.`,
    kunciJawaban: `Inti jawaban yang diharapkan:
Mahasiswa mampu menjelaskan lingkungan pendidikan sebagai faktor yang memengaruhi perkembangan peserta didik, baik secara langsung maupun tidak langsung.

Pokok-pokok jawaban:
1. Lingkungan keluarga: lingkungan pertama pembentuk kebiasaan, akhlak, karakter, dan dasar keagamaan.
2. Lingkungan sekolah: mengembangkan kemampuan intelektual-keterampilan serta budaya akademik dan karakter secara terstruktur.
3. Lingkungan masyarakat: membentuk perilaku sosial, ruang interaksi, praktik nilai, dan aktualisasi ilmu.
4. Lingkungan digital: sumber informasi dan jejaring komunikasi pembelajaran, namun berisiko menghadirkan hoaks, ujaran kebencian, konten tidak pantas, dan perilaku konsumtif.
5. Pengembangan ekosistem lembaga pendidikan Islam: membangun budaya religius dan akademik, lingkungan inklusif dan ramah peserta didik, kemitraan keluarga-masyarakat, literasi dan etika bermedia digital, serta sistem pengawasan dan perlindungan peserta didik.`,
    analisisSoal: {
      taksonomiBloom: 'C4–C6 (Analisis dan pengembangan ekosistem)',
      cpmk: 'CPMK-9: Menganalisis pengaruh tri pusat + ruang virtual dan merancang ekosistem lembaga pendidikan Islam.',
      tingkatKesukaran: 'HOTS',
      konsepKunci: [
        'Keluarga, sekolah, masyarakat, lingkungan digital',
        "QS. Al-A'raf: 56 (larangan merusak & ihsan)",
        'Risiko hoaks, ujaran kebencian & budaya konsumtif',
        'Budaya religius, inklusif & ramah anak',
        'Literasi digital & perlindungan peserta didik',
      ],
      rasionalButir:
        'Menilai pemahaman komprehensif mengenai lingkungan pendidikan fisik dan virtual serta strategi tata kelola lembaga pendidikan Islam.',
      analisisKritis:
        'Mahasiswa mampu menjelaskan bahwa lingkungan pendidikan digital memiliki pengaruh yang sama pentingnya dengan lingkungan fisik. Karena itu, lembaga pendidikan Islam harus mengembangkan pengelolaan lingkungan secara menyeluruh.',
      indikatorUnggul:
        'Mampu merancang ekosistem lembaga pendidikan Islam yang mengintegrasikan lingkungan keluarga, sekolah, masyarakat, dan digital.',
    },
    rubrik: buildStandardHotsRubric({
      konsep: ['lingkungan', 'keluarga', 'sekolah', 'masyarakat', 'lembaga', 'kepribadian'],
      argumentasi: ['araf', '56', 'muhsinin', 'kebaikan', 'religius', 'islam'],
      kritis: ['virtual', 'digital', 'hoaks', 'ujaran kebencian', 'konsumtif', 'pengaruh'],
      sintesis: ['ekosistem', 'inklusif', 'aman', 'ramah', 'literasi', 'perlindungan', 'strategi'],
      sistematika: ['analisis', 'strategi', 'integrasi', 'kesimpulan', 'sehingga'],
    }),
  },

  // =========================================================================
  // 10. Pendekatan, Metode, dan Strategi Pembelajaran dalam Konsep Pendidikan Islam (Cluster D)
  // =========================================================================
  {
    id: 'IPI-10',
    cluster: 'D',
    tema: 'Pendekatan, Metode, dan Strategi Pembelajaran dalam Konsep Pendidikan Islam',
    pertanyaan: `Al-Qur'an memberikan landasan penting mengenai pendekatan dan metode pendidikan melalui QS. An-Nahl ayat 125:
ادْعُ إِلَىٰ سَبِيلِ رَبِّكَ بِالْحِكْمَةِ وَالْمَوْعِظَةِ الْحَسَنَةِ وَجَادِلْهُمْ بِالَّتِي هِيَ أَحْسَنُ ۚ إِنَّ رَبَّكَ هُوَ أَعْلَمُ بِمَنْ ضَلَّ عَنْ سَبِيلِهِ وَهُوَ أَعْلَمُ بِالْمُهْتَدِينَ
Artinya: "Serulah (manusia) kepada jalan Tuhanmu dengan hikmah dan pengajaran yang baik, dan berdebatlah dengan mereka dengan cara yang baik. Sesungguhnya Tuhanmu, Dialah yang lebih mengetahui siapa yang sesat dari jalan-Nya dan Dialah yang lebih mengetahui siapa yang mendapat petunjuk." (QS. An-Nahl: 125).

Ayat tersebut menunjukkan pentingnya penggunaan pendekatan dan metode yang bijaksana, persuasif, dan dialogis dalam pendidikan. Sementara itu, perkembangan pembelajaran modern telah menghadirkan berbagai strategi seperti **Problem Based Learning (PBL), Project Based Learning (PjBL), Discovery Learning, pembelajaran kolaboratif, serta pemanfaatan teknologi kecerdasan buatan (AI)**.

Analisislah **relevansi prinsip hikmah, mau'izhah hasanah, dan mujadalah dalam QS. An-Nahl ayat 125** serta **metode Qurani-Nabawi** dengan **pendekatan, metode, dan strategi pembelajaran modern (PBL, PjBL, Discovery Learning)**, kemudian rancanglah suatu **model pembelajaran inovatif (tujuan, sintaks, peran guru, aktivitas siswa, pemanfaatan teknologi/AI sebagai alat bantu berpikir, dan evaluasi)** berbasis nilai-nilai pendidikan Islam.`,
    kunciJawaban: `Inti jawaban yang diharapkan:
Mahasiswa mampu menjelaskan hubungan pendekatan, metode, dan strategi pembelajaran serta relevansinya dengan prinsip-prinsip pendidikan Islam.

Pokok-pokok jawaban:
1. Pendekatan pembelajaran: teologis-normatif, humanistik, kontekstual, psikologis, dan sosial.
2. Metode pembelajaran dalam Islam: hiwar (dialog), mau'izhah (nasihat), uswah hasanah (keteladanan), qishshah (cerita), amtsal (perumpamaan), serta pembiasaan dan praktik langsung.
3. Landasan QS. An-Nahl: 125: hikmah (bijaksana sesuai kondisi peserta didik), mau'izhah hasanah (pengajaran/nasihat yang baik), dan mujadalah billati hiya ahsan (dialog/argumentasi santun terbaik).
4. Strategi pembelajaran modern: Problem Based Learning (PBL), Project Based Learning (PjBL), Discovery Learning, Collaborative Learning, dan pemanfaatan teknologi/AI.
5. Model pembelajaran inovatif: memadukan hikmah, dialog, dan keteladanan; berbasis masalah nyata; mendorong kolaborasi dan kreativitas; memanfaatkan AI sebagai alat bantu bukan pengganti berpikir; disertai refleksi nilai Islam.`,
    analisisSoal: {
      taksonomiBloom: 'C4–C6 (Analisis dan desain model)',
      cpmk: 'CPMK-10: Menghubungkan prinsip QS. An-Nahl: 125 dengan strategi aktif modern dan merancang model pembelajaran berteknologi.',
      tingkatKesukaran: 'HOTS',
      konsepKunci: [
        'QS. An-Nahl: 125 (Hikmah, Mau’izhah Hasanah, Mujadalah)',
        'Metode Qurani (Hiwar, Uswah, Qishshah, Amtsal)',
        'PBL, PjBL, Discovery & Collaborative Learning',
        'AI sebagai alat bantu berpikir, bukan pengganti',
        'Sintaks, peran guru, aktivitas siswa & refleksi nilai',
      ],
      rasionalButir:
        'Menguji kemampuan mengawinkan prinsip metodologi pendidikan Qurani dengan sintaks pembelajaran aktif modern dan AI.',
      analisisKritis:
        'Mahasiswa mampu menjelaskan bahwa metode pembelajaran modern dapat digunakan dalam pendidikan Islam sepanjang sesuai dengan tujuan, prinsip, etika, dan nilai-nilai Islam.',
      indikatorUnggul:
        'Mampu merancang model pembelajaran yang memiliki tujuan, sintaks, aktivitas peserta didik, peran guru, penggunaan teknologi, dan evaluasi yang jelas.',
    },
    rubrik: buildStandardHotsRubric({
      konsep: ['pendekatan', 'metode', 'strategi', 'hiwar', 'uswah', 'qishshah', 'amtsal'],
      argumentasi: ['nahl', '125', 'hikmah', 'mauizhah', 'mujadalah', 'etika', 'islam'],
      kritis: ['relevansi', 'pbl', 'pjbl', 'discovery', 'kolaboratif', 'pengganti', 'berpikir'],
      sintesis: ['sintaks', 'model', 'ai', 'teknologi', 'refleksi', 'aktivitas', 'evaluasi'],
      sistematika: ['tujuan', 'langkah', 'peran guru', 'kesimpulan', 'sehingga'],
    }),
  },

  // =========================================================================
  // 11. Media dan Evaluasi Pembelajaran dalam Konsep Pendidikan Islam (Cluster E)
  // =========================================================================
  {
    id: 'IPI-11',
    cluster: 'E',
    tema: 'Media dan Evaluasi Pembelajaran dalam Konsep Pendidikan Islam',
    pertanyaan: `Media pembelajaran merupakan sarana yang membantu pendidik menyampaikan materi agar lebih efektif, menarik, dan mudah dipahami peserta didik. Dalam pendidikan Islam, penggunaan media harus memperhatikan **aspek pedagogis, etis, dan nilai-nilai keislaman**. Sementara itu, evaluasi pembelajaran tidak hanya bertujuan mengukur penguasaan materi, tetapi juga menilai **perkembangan sikap, keterampilan, dan pengamalan nilai-nilai Islam**.

Perkembangan teknologi telah menghadirkan media pembelajaran digital, multimedia interaktif, platform daring, dan aplikasi berbasis kecerdasan buatan. Namun, penggunaannya juga menghadirkan persoalan, seperti **ketergantungan media digital, plagiarisme, manipulasi informasi, dan kurangnya kejujuran akademik**.

Evaluasilah secara kritis **efektivitas media pembelajaran digital serta tantangan validitas dan integritas sistem evaluasi berbasis teknologi (plagiarisme dan penyalahgunaan AI)**, kemudian rancanglah suatu **model media dan evaluasi pembelajaran yang inovatif, autentik (berbasis proses & portofolio), dan berorientasi pada kompetensi pengetahuan, sikap, keterampilan, serta integritas moral**.`,
    kunciJawaban: `Inti jawaban yang diharapkan:
Mahasiswa mampu menjelaskan media sebagai sarana penyampaian pesan pembelajaran dan evaluasi sebagai proses pengukuran serta penilaian keberhasilan pendidikan.

Pokok-pokok jawaban:
1. Media pembelajaran & prinsip pemilihannya: visual, audio, audiovisual, multimedia interaktif, platform daring, aplikasi AI; dipilih sesuai tujuan, karakteristik peserta didik, nilai edukatif, kemudahan akses, serta etika dan nilai Islam.
2. Hakikat & bentuk evaluasi dalam Islam: mengukur ketercapaian tujuan, perkembangan pengetahuan-sikap-keterampilan, dasar perbaikan pembelajaran, serta menjunjung kejujuran dan tanggung jawab (tes lisan/tulisan, observasi sikap, praktik, portofolio, proyek, autentik-reflektif).
3. Tantangan evaluasi digital: plagiarisme, penggunaan AI tanpa tanggung jawab, validitas dan reliabilitas instrumen, keamanan/privasi data, serta manipulasi hasil penilaian.
4. Model media & evaluasi inovatif: memadukan evaluasi digital dan tatap muka, asesmen autentik yang memeriksa proses bukan hanya hasil akhir, mengintegrasikan tiga ranah kompetensi, dan menanamkan etika akademik dalam penggunaan AI.`,
    analisisSoal: {
      taksonomiBloom: 'C5–C6 (Evaluasi dan perancangan sistem)',
      cpmk: 'CPMK-11: Mengevaluasi efektivitas media/evaluasi digital dan merancang sistem asesmen autentik berintegritas.',
      tingkatKesukaran: 'HOTS',
      konsepKunci: [
        'Prinsip pemilihan media etis-pedagogis',
        'Evaluasi holistik (pengetahuan, sikap, keterampilan)',
        'Tantangan plagiarisme, AI & validitas digital',
        'Asesmen autentik berbasis proses & portofolio',
        'Integritas moral & kejujuran akademik',
      ],
      rasionalButir:
        'Mengukur daya kritis mahasiswa atas keterbatasan teknologi pembelajaran serta kemampuannya merancang asesmen autentik anti-plagiarisme.',
      analisisKritis:
        'Mahasiswa mampu menjelaskan bahwa kecanggihan media tidak otomatis meningkatkan kualitas pembelajaran. Efektivitasnya ditentukan oleh kesesuaian dengan tujuan, karakteristik peserta didik, dan kualitas pedagogis.',
      indikatorUnggul:
        'Mampu merancang sistem media dan evaluasi yang mengukur kompetensi secara menyeluruh, autentik, adil, dan dapat dipertanggungjawabkan.',
    },
    rubrik: buildStandardHotsRubric({
      konsep: ['media', 'evaluasi', 'prinsip', 'autentik', 'portofolio', 'observasi', 'proyek'],
      argumentasi: ['etis', 'kejujuran', 'tanggung jawab', 'islam', 'integritas', 'pedagogis'],
      kritis: ['efektivitas', 'ketergantungan', 'plagiarisme', 'manipulasi', 'validitas', 'reliabilitas'],
      sintesis: ['model', 'kombinasi', 'tatap muka', 'proses', 'ai', 'reflektif', 'inovatif'],
      sistematika: ['pertama', 'tantangan', 'rancangan', 'kesimpulan', 'sehingga'],
    }),
  },

  // =========================================================================
  // 12. Komparasi Lembaga Pendidikan Dasar Islam di Indonesia dan Dunia Islam (Cluster E)
  // =========================================================================
  {
    id: 'IPI-12',
    cluster: 'E',
    tema: 'Komparasi Lembaga Pendidikan Dasar Islam di Indonesia dan Dunia Islam',
    pertanyaan: `Lembaga pendidikan dasar Islam di Indonesia memiliki karakteristik yang beragam, seperti **Raudhatul Athfal (RA), Madrasah Ibtidaiyah (MI), dan Sekolah Dasar Islam Terpadu (SDIT)**. Sementara itu, di berbagai negara Muslim terdapat model pendidikan dasar Islam dengan sistem, kurikulum, tata kelola, dan orientasi pendidikan yang berbeda-beda, misalnya di **Malaysia, Brunei Darussalam, Arab Saudi, dan negara-negara Muslim lainnya**.

Perbedaan tersebut dipengaruhi oleh kebijakan pendidikan nasional, kondisi sosial budaya, sistem pendidikan keagamaan, perkembangan ilmu pengetahuan, serta kebutuhan masyarakat masing-masing negara.

Bandingkanlah **karakteristik, kurikulum, sistem pembelajaran, tata kelola, dan orientasi mutu lembaga pendidikan dasar Islam di Indonesia (RA, MI, SDIT) dengan salah satu atau beberapa negara Muslim lainnya (didukung data/referensi terverifikasi)**, evaluasilah **kelebihan, kelemahan, dan kesesuaian konteks sosial-budaya masing-masing sistem**, kemudian rumuskan **model pengembangan lembaga pendidikan dasar Islam di Indonesia yang inovatif, kompetitif, berkarakter keislaman, dan berorientasi global**.`,
    kunciJawaban: `Inti jawaban yang diharapkan:
Mahasiswa mampu membandingkan karakteristik lembaga pendidikan dasar Islam di Indonesia dengan lembaga pendidikan dasar Islam di negara Muslim lainnya berdasarkan aspek kelembagaan, kurikulum, tata kelola, pembelajaran, dan mutu pendidikan.

Pokok-pokok jawaban:
1. Karakteristik lembaga pendidikan dasar Islam di Indonesia: RA, MI (di bawah Kementerian Agama dalam sistem pendidikan nasional), dan SDIT (integrasi kurikulum nasional dan kekhasan sekolah Islam); kekhasannya adalah integrasi pendidikan agama dan pendidikan nasional.
2. Perbandingan dengan negara Muslim lainnya (berbasis data/referensi terverifikasi): misalnya Malaysia (sekolah kebangsaan, sekolah agama/KAFA/SABK), Brunei Darussalam (pendidikan agama terstruktur dan falsafah Melayu Islam Beraja/MIB), Arab Saudi (penguatan pendidikan Islam terpusat dalam sistem nasional), atau negara Muslim lainnya.
3. Aspek pembanding: sistem dan regulasi, struktur kurikulum, proporsi agama-umum, kualifikasi guru, penggunaan teknologi, tata kelola dan pembiayaan, penjaminan mutu, serta capaian peserta didik.
4. Analisis kelebihan dan kelemahan: mengidentifikasi praktik baik serta faktor sosial-budaya-kebijakan, tidak hanya membandingkan jumlah jam agama melainkan mutu pembelajaran dan hasilnya.
5. Model pengembangan lembaga pendidikan dasar Islam Indonesia: integrasi kurikulum agama-umum, penguatan kompetensi guru, pembelajaran berbasis teknologi, karakter dan moderasi beragama, penjaminan mutu, serta orientasi dan jejaring global.

Catatan akademik: Perbandingan harus didukung data atau referensi yang dapat diverifikasi dan mempertimbangkan konteks sosial-budaya Indonesia.`,
    analisisSoal: {
      taksonomiBloom: 'C4–C6 (Analisis komparatif dan rekomendasi)',
      cpmk: 'CPMK-12: Membandingkan sistem pendidikan dasar Islam Indonesia dengan negara Muslim lain dan merumuskan model pengembangan MI/SDIT.',
      tingkatKesukaran: 'HOTS',
      konsepKunci: [
        'RA, MI (Kemenag), SDIT Indonesia',
        'Komparasi Malaysia / Brunei / Arab Saudi / lainnya',
        'Aspek regulasi, kurikulum, guru, mutu & pembiayaan',
        'Analisis kontekstual (tidak adopsi mentah)',
        'Model pengembangan kompetitif-islami-global',
      ],
      rasionalButir:
        'Menguji keluasan wawasan komparatif mahasiswa PGMI tentang kelembagaan pendidikan dasar Islam lintas negara secara objektif dan kontekstual.',
      analisisKritis:
        'Mahasiswa mampu menunjukkan bahwa praktik pendidikan dari negara lain tidak dapat diadopsi secara langsung tanpa mempertimbangkan konteks sosial, budaya, kebijakan, dan karakteristik masyarakat Indonesia.',
      indikatorUnggul:
        'Mampu menghasilkan rekomendasi model pengembangan lembaga pendidikan dasar Islam yang didukung data komparatif, argumentasi akademik, dan pertimbangan kontekstual.',
    },
    rubrik: buildStandardHotsRubric({
      konsep: ['ra', 'mi', 'madrasah ibtidaiyah', 'sdit', 'kementerian agama', 'kurikulum', 'tata kelola'],
      argumentasi: ['malaysia', 'brunei', 'arab saudi', 'mib', 'regulasi', 'data', 'referensi'],
      kritis: ['kelebihan', 'kelemahan', 'konteks', 'adopsi', 'budaya', 'kebijakan', 'mutu'],
      sintesis: ['model pengembangan', 'inovatif', 'kompetitif', 'moderasi', 'teknologi', 'global'],
      sistematika: ['perbandingan', 'evaluasi', 'rekomendasi', 'kesimpulan', 'sehingga'],
    }),
  },
];

export const ALL_THEMES = QUESTION_BANK.map((q) => q.tema);

export type ExamPackageCode = 'A' | 'B' | 'C' | 'D';

/**
 * Distribusi 4 Paket Soal (masing-masing 4 soal):
 * - Tema 1–3 dipisah ke paket yang berbeda (tidak disatukan dalam satu paket).
 * - Paket A: Tema 1, 4, 7, 10
 * - Paket B: Tema 2, 5, 8, 11
 * - Paket C: Tema 3, 6, 9, 12
 * - Paket D: Tema 1, 5, 8, 11
 */
export const EXAM_PACKAGES: Record<ExamPackageCode, readonly string[]> = {
  A: ['IPI-01', 'IPI-04', 'IPI-07', 'IPI-10'],
  B: ['IPI-02', 'IPI-05', 'IPI-08', 'IPI-11'],
  C: ['IPI-03', 'IPI-06', 'IPI-09', 'IPI-12'],
  D: ['IPI-01', 'IPI-05', 'IPI-08', 'IPI-11'],
};

const PACKAGE_CODES: readonly ExamPackageCode[] = ['A', 'B', 'C', 'D'];

function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function selectSystematicQuestionsForStudent(
  nim: string,
  bank: EssayQuestion[]
): EssayQuestion[] {
  const normalizedNim = nim.trim().toUpperCase();
  const seed = hashString(`PGMI-UINSA-IPI-HOTS-V2::${normalizedNim}`);
  const rng = mulberry32(seed);
  const packageCode = PACKAGE_CODES[seed % PACKAGE_CODES.length];
  const targetIds = EXAM_PACKAGES[packageCode];

  const byId = new Map(bank.map((q) => [q.id, q]));
  const picked = targetIds
    .map((id) => byId.get(id))
    .filter((q): q is EssayQuestion => Boolean(q));

  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }

  return picked;
}
