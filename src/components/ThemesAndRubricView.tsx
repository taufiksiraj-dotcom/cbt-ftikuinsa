import React from 'react';
import { BookMarked, CheckSquare } from 'lucide-react';

interface ThemesAndRubricViewProps {
  mode: 'themes' | 'rubric';
  onGoToStudent: () => void;
}

const THEMES_SUMMARY = [
  {
    no: '01',
    cluster: 'Klaster A',
    level: 'C4–C6',
    judul: 'Konsep Dasar Ilmu Pendidikan Islam',
    kompetensi: 'Analisis dan perumusan paradigma',
    cakupan:
      'Hakikat pembinaan menyeluruh (tarbiyah, ta’lim, ta’dib), landasan Al-Qur’an–Hadis–ijtihad, ruang lingkup, serta paradigma integratif spiritual, intelektual, moral, dan sosial.',
  },
  {
    no: '02',
    cluster: 'Klaster A',
    level: 'C4–C6',
    judul: 'Fitrah Manusia dalam Perspektif Islam',
    kompetensi: 'Analisis dan pengembangan model',
    cakupan:
      'QS. Ar-Rum: 30 dan hadis fitrah; potensi ruhaniyah, aqliyah, jasmaniyah, psikososial; faktor hereditas-lingkungan; serta model pengembangan fitrah di era digital.',
  },
  {
    no: '03',
    cluster: 'Klaster A',
    level: 'C5–C6',
    judul: 'Tujuan Pendidikan dalam Perspektif Islam',
    kompetensi: 'Evaluasi dan perumusan tujuan',
    cakupan:
      'QS. Adz-Dzariyat: 56 (kehambaan & kekhalifahan), tujuan teologis-individual-sosial, serta integrasi kompetensi dunia kerja modern dengan nilai fundamental Islam.',
  },
  {
    no: '04',
    cluster: 'Klaster B',
    level: 'C4–C6',
    judul: 'Kedudukan Guru dan Murid dalam Pandangan Islam',
    kompetensi: 'Analisis dan rekonstruksi relasi',
    cakupan:
      "Peran guru sebagai mu'allim, murabbi, mu'addib, kurator pengetahuan & mentor di era AI; murid sebagai subjek aktif beradab sesuai HR. Ahmad tentang kemuliaan akhlak.",
  },
  {
    no: '05',
    cluster: 'Klaster B',
    level: 'C5–C6',
    judul: 'Sikap, Pengetahuan, dan Keterampilan dalam Pendidikan Islam',
    kompetensi: 'Evaluasi dan desain pembelajaran',
    cakupan:
      'Kesatuan ranah afektif, kognitif, dan psikomotorik (ilmu, iman, dan amal), kritik pembelajaran kognitifistik, serta model proyek integratif dan asesmen autentik.',
  },
  {
    no: '06',
    cluster: 'Klaster C',
    level: 'C4–C6',
    judul: 'Pendidikan Sepanjang Hayat dalam Perspektif Pendidikan Islam',
    kompetensi: 'Analisis dan perancangan ekosistem',
    cakupan:
      'Prinsip long life education berlandaskan HR. Muslim no. 2699 serta ekosistem formal, nonformal, informal, masjid, dan platform digital berorientasi mutu ilmu-akhlak.',
  },
  {
    no: '07',
    cluster: 'Klaster C',
    level: 'C4–C6',
    judul: "Penanggung Jawab Pendidikan Menurut Al-Qur'an, Al-Hadis, dan Ulama",
    kompetensi: 'Analisis dan perumusan sinergi',
    cakupan:
      'Pembagian peran keluarga (QS. At-Tahrim: 6), sekolah, masyarakat, dan pemerintah serta pola kolaborasi dalam menghadapi budaya digital dan pelemahan fungsi keluarga.',
  },
  {
    no: '08',
    cluster: 'Klaster D',
    level: 'C5–C6',
    judul: 'Kurikulum dalam Perspektif Pendidikan Islam',
    kompetensi: 'Evaluasi dan pengembangan kurikulum',
    cakupan:
      'Evaluasi dikotomi ilmu agama vs umum (integrasi substantif vs artifisial), prinsip tauhid-keseimbangan, serta desain kurikulum integratif abad ke-21 dan AI etis.',
  },
  {
    no: '09',
    cluster: 'Klaster D',
    level: 'C4–C6',
    judul: 'Lingkungan dan Lembaga Pendidikan Islam Menurut Pandangan Islam',
    kompetensi: 'Analisis dan pengembangan ekosistem',
    cakupan:
      "QS. Al-A'raf: 56; pengaruh lingkungan keluarga, sekolah, masyarakat, dan ruang virtual; serta strategi ekosistem lembaga Islam yang religius, inklusif, aman, dan adaptif.",
  },
  {
    no: '10',
    cluster: 'Klaster D',
    level: 'C4–C6',
    judul: 'Pendekatan, Metode, dan Strategi Pembelajaran dalam Konsep Pendidikan Islam',
    kompetensi: 'Analisis dan desain model',
    cakupan:
      'Prinsip QS. An-Nahl: 125 (hikmah, mau’izhah hasanah, mujadalah), metode Qurani-Nabawi, serta integrasi PBL/PjBL/Discovery Learning dengan AI sebagai alat bantu berpikir.',
  },
  {
    no: '11',
    cluster: 'Klaster E',
    level: 'C5–C6',
    judul: 'Media dan Evaluasi Pembelajaran dalam Konsep Pendidikan Islam',
    kompetensi: 'Evaluasi dan perancangan sistem',
    cakupan:
      'Efektivitas dan etika media digital, mitigasi plagiarisme dan manipulasi AI, serta model evaluasi autentik berbasis proses untuk ranah pengetahuan, sikap, dan keterampilan.',
  },
  {
    no: '12',
    cluster: 'Klaster E',
    level: 'C4–C6',
    judul: 'Komparasi Lembaga Pendidikan Dasar Islam di Indonesia dan Dunia Islam',
    kompetensi: 'Analisis komparatif dan rekomendasi',
    cakupan:
      'Komparasi RA/MI/SDIT Indonesia dengan Malaysia, Brunei, Arab Saudi, dan dunia Islam (kurikulum, regulasi, mutu, tata kelola) berbasis data terverifikasi dan konteks lokal.',
  },
];

const RUBRIC_ANALYTIC = [
  {
    aspek: '1. Penguasaan konsep',
    bobot: '20% (Maks. 5 pt / soal)',
    indikator: 'Ketepatan memahami teori dan konsep pendidikan Islam.',
  },
  {
    aspek: '2. Argumentasi ilmiah',
    bobot: '25% (Maks. 6 pt / soal)',
    indikator:
      "Penggunaan Al-Qur'an, Hadis, pendapat ulama, dan referensi akademik.",
  },
  {
    aspek: '3. Analisis kritis',
    bobot: '25% (Maks. 6 pt / soal)',
    indikator:
      'Kemampuan mengidentifikasi persoalan, hubungan sebab-akibat, dan kelemahan suatu konsep.',
  },
  {
    aspek: '4. Sintesis dan inovasi',
    bobot: '20% (Maks. 5 pt / soal)',
    indikator:
      'Kemampuan mengintegrasikan teori dan mengembangkan gagasan atau model.',
  },
  {
    aspek: '5. Relevansi dan sistematika',
    bobot: '10% (Maks. 3 pt / soal)',
    indikator:
      'Kesesuaian solusi dengan persoalan serta kejelasan penyajian.',
  },
];

export const ThemesAndRubricView: React.FC<ThemesAndRubricViewProps> = ({
  mode,
  onGoToStudent,
}) => {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-emerald-800/70">
        <div>
          <p className="text-xs font-medium text-emerald-200">
            Ilmu Pendidikan Islam · S1 PGMI FTK UIN Sunan Ampel Surabaya
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1">
            {mode === 'themes'
              ? 'Kisi-Kisi 12 Tema Kajian Esai HOTS (C4–C6)'
              : 'Pedoman & Rubrik Penilaian Esai HOTS'}
          </h1>
        </div>
        <button
          type="button"
          onClick={onGoToStudent}
          className="px-4 py-2 text-xs font-semibold text-emerald-950 bg-white hover:bg-emerald-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Ke Portal Ujian Mahasiswa
        </button>
      </div>

      {mode === 'themes' ? (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {THEMES_SUMMARY.map((item) => (
              <article
                key={item.no}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                    <span className="font-mono font-semibold text-emerald-800">
                      Tema {item.no} · {item.level}
                    </span>
                    <span>{item.cluster}</span>
                  </div>
                  <h2 className="font-editorial text-lg font-semibold text-slate-900 leading-snug">
                    {item.judul}
                  </h2>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {item.cakupan}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                  <BookMarked className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{item.kompetensi}</span>
                </div>
              </article>
            ))}
          </div>

          {/* Competency & HOTS Recapitulation Table */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <h2 className="font-editorial text-xl font-semibold text-slate-900 mb-4">
              Rekapitulasi Analisis Kompetensi dan Level Kognitif
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 pr-4 font-semibold">No.</th>
                    <th className="py-2.5 pr-4 font-semibold">Tema Kajian</th>
                    <th className="py-2.5 pr-4 font-semibold">Kompetensi Utama</th>
                    <th className="py-2.5 font-semibold text-right">Level HOTS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {THEMES_SUMMARY.map((item) => (
                    <tr key={item.no}>
                      <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-500">
                        {item.no}
                      </td>
                      <td className="py-2.5 pr-4 font-medium text-slate-900">
                        {item.judul}
                      </td>
                      <td className="py-2.5 pr-4">{item.kompetensi}</td>
                      <td className="py-2.5 text-right font-mono font-semibold text-emerald-800 whitespace-nowrap">
                        {item.level}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <h2 className="font-editorial text-xl font-semibold text-slate-900">
              Rubrik Analitik Penilaian Jawaban Mahasiswa (Skala 0 – 100)
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed max-w-3xl">
              Karena seluruh soal berada pada level <strong>HOTS (C4–C6)</strong>,
              penilaian tidak menuntut hafalan kata per kata, melainkan mengukur
              kualitas berpikir analitis, ketepatan dalil/teori, dan gagasan
              solutif pada <strong>5 aspek rubrik (25 poin per soal × 4 soal = 100 poin)</strong>.
              Apabila jawaban mahasiswa kurang tepat secara substansi tetapi tetap
              menuliskan uraian minimal <strong>20 suku kata</strong>, sistem tetap
              memberikan <strong>skor minimal 5 poin per soal</strong> sebagai
              penghargaan atas usaha menjawab.
            </p>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {RUBRIC_ANALYTIC.map((r) => (
                <div
                  key={r.aspek}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {r.aspek}
                    </h3>
                    <span className="text-xs font-mono font-semibold text-emerald-800 whitespace-nowrap">
                      {r.bobot}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {r.indikator}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-base mb-4">
              <CheckSquare className="w-5 h-5 text-emerald-700" />
              <span>Kategori Capaian Nilai Mahasiswa</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 pr-4 font-semibold">Rentang Nilai</th>
                    <th className="py-2.5 pr-4 font-semibold">Kategori</th>
                    <th className="py-2.5 font-semibold">Deskripsi Capaian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="py-2.5 pr-4 font-mono tabular-nums">86 – 100</td>
                    <td className="py-2.5 pr-4 font-semibold text-emerald-800">
                      Sangat baik
                    </td>
                    <td className="py-2.5">
                      Analisis mendalam, argumentasi kuat, dan gagasan inovatif
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-mono tabular-nums">76 – 85</td>
                    <td className="py-2.5 pr-4 font-semibold text-emerald-800">
                      Baik
                    </td>
                    <td className="py-2.5">
                      Analisis tepat, argumentasi cukup kuat, dan solusi relevan
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-mono tabular-nums">66 – 75</td>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900">
                      Cukup
                    </td>
                    <td className="py-2.5">
                      Pemahaman konsep baik, tetapi analisis dan pengembangan gagasan terbatas
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-mono tabular-nums">56 – 65</td>
                    <td className="py-2.5 pr-4 font-semibold text-amber-800">
                      Kurang
                    </td>
                    <td className="py-2.5">
                      Jawaban cenderung deskriptif dan kurang didukung argumentasi
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-mono tabular-nums">
                      Di bawah 56
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-red-700">
                      Sangat kurang
                    </td>
                    <td className="py-2.5">
                      Tidak menunjukkan penguasaan konsep dan kemampuan analisis yang memadai
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
