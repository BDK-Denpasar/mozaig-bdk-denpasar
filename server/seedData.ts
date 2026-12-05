import type {
  AreaCode,
  IndicatorStatus,
  QuarterCode,
  QuarterStatus,
  ValidationStatus,
  WbbmReqStatus,
} from '../src/types/mozaig.ts';

export const FORMULA_NOTE =
  'Nilai di MOZAIG dihitung dengan rumus yang sama dengan LKE KemenPANRB: Pengungkit (maks. 60) + Reform (maks. 30) + Hasil (maks. 10) = Total 100.';

export interface SeedArea {
  code: AreaCode;
  roman: string;
  name: string;
  shortName: string;
  description: string;
  weightPengungkit: number;
  weightReform: number;
  sortOrder: number;
}

export const DEFAULT_WEIGHT_HASIL = 10;

export const SEED_AREAS: SeedArea[] = [
  {
    code: 'AREA_1',
    roman: 'I',
    name: 'Manajemen Perubahan',
    shortName: 'Manajemen Perubahan',
    description:
      'Transformasi sistematis dan konsisten atas pola pikir, budaya kerja, peran pimpinan, dan agen perubahan menuju WBK/WBBM.',
    weightPengungkit: 8,
    weightReform: 4,
    sortOrder: 1,
  },
  {
    code: 'AREA_2',
    roman: 'II',
    name: 'Penataan Tatalaksana',
    shortName: 'Penataan Tatalaksana',
    description:
      'Peningkatan efisiensi dan efektivitas sistem, SOP, peta proses bisnis, SPBE, serta keterbukaan informasi publik.',
    weightPengungkit: 7,
    weightReform: 3.5,
    sortOrder: 2,
  },
  {
    code: 'AREA_3',
    roman: 'III',
    name: 'Penataan Sistem Manajemen SDM Aparatur',
    shortName: 'Penataan SDM',
    description:
      'Penguatan profesionalisme ASN melalui perencanaan Anjab/ABK, mutasi berbasis kompetensi, pengembangan TNA, dan disiplin.',
    weightPengungkit: 10,
    weightReform: 5,
    sortOrder: 3,
  },
  {
    code: 'AREA_4',
    roman: 'IV',
    name: 'Penguatan Akuntabilitas Kinerja',
    shortName: 'Akuntabilitas Kinerja',
    description:
      'Keterlibatan pimpinan dalam perencanaan kinerja berorientasi hasil, IKU SMART, SAKIP minimal BB, dan efisiensi anggaran.',
    weightPengungkit: 10,
    weightReform: 5,
    sortOrder: 4,
  },
  {
    code: 'AREA_5',
    roman: 'V',
    name: 'Penguatan Pengawasan',
    shortName: 'Penguatan Pengawasan',
    description:
      'Pengendalian gratifikasi, SPIP, pengaduan masyarakat, WBS, benturan kepentingan, LHKPN/LHKAN 100%, dan APIP aktif.',
    weightPengungkit: 12,
    weightReform: 6,
    sortOrder: 5,
  },
  {
    code: 'AREA_6',
    roman: 'VI',
    name: 'Peningkatan Kualitas Pelayanan Publik',
    shortName: 'Pelayanan Publik',
    description:
      'Standar pelayanan, budaya prima, SP4N-Lapor!, SKM terbuka, pemanfaatan TI, inovasi berkelanjutan, dan sarana inklusif.',
    weightPengungkit: 13,
    weightReform: 6.5,
    sortOrder: 6,
  },
];

export interface SeedIndicator {
  id: string;
  areaCode: AreaCode;
  numberInArea: number;
  title: string;
  criteria: string;
  bestPracticeRef: string;
}

export const SEED_INDICATORS: SeedIndicator[] = [
  // AREA I - Manajemen Perubahan (6 indikator)
  {
    id: 'A1-01',
    areaCode: 'AREA_1',
    numberInArea: 1,
    title: 'Tim Kerja ZI dibentuk dengan SK + pembagian tugas jelas',
    criteria:
      'Tersedia SK Tim Kerja Pembangunan ZI terbaru, mekanisme pemilihan anggota transparan, serta matriks uraian tugas dan penanggung jawab tiap area.',
    bestPracticeRef: 'LKE Resmi · BPS Bali & KPPN Parepare',
  },
  {
    id: 'A1-02',
    areaCode: 'AREA_1',
    numberInArea: 2,
    title: 'Dokumen Rencana Pembangunan ZI ada + target prioritas relevan',
    criteria:
      'Dokumen rencana aksi pembangunan ZI tersusun lengkap memuat target prioritas terukur, jadwal pelaksanaan, dan media sosialisasi internal/eksternal.',
    bestPracticeRef: 'LKE Resmi · BPS Jateng',
  },
  {
    id: 'A1-03',
    areaCode: 'AREA_1',
    numberInArea: 3,
    title: 'Mekanisme Monev pembangunan ZI ada + dilaksanakan sesuai rencana',
    criteria:
      'Pemantauan dan evaluasi berkala dilaksanakan tiap triwulan disertai notulen rapat, matriks progres, dan tindak lanjut rekomendasi perbaikan.',
    bestPracticeRef: 'LKE Resmi · Itjen Kemenag',
  },
  {
    id: 'A1-04',
    areaCode: 'AREA_1',
    numberInArea: 4,
    title: 'Pimpinan berperan sebagai role model',
    criteria:
      'Kepala BDK dan jajaran struktural menunjukkan keteladanan disiplin, integritas, kehadiran, kepatuhan LHKPN, dan keterlibatan langsung dalam layanan.',
    bestPracticeRef: 'LKE Resmi · Kejati Bali',
  },
  {
    id: 'A1-05',
    areaCode: 'AREA_1',
    numberInArea: 5,
    title: 'Agen Perubahan ditetapkan + aktif',
    criteria:
      'Agen Perubahan ditetapkan melalui SK dengan kriteria jelas, memiliki rencana aksi perubahan konkret, dan melaporkan capaian implementasi secara berkala.',
    bestPracticeRef: 'LKE Resmi · Imigrasi Denpasar',
  },
  {
    id: 'A1-06',
    areaCode: 'AREA_1',
    numberInArea: 6,
    title: 'Budaya kerja & pola pikir dibangun + anggota organisasi terlibat',
    criteria:
      'Program internalisasi nilai BerAKHLAK dan 5 Nilai Budaya Kerja Kemenag berjalan aktif dengan partisipasi seluruh pegawai (pakta integritas, morning briefing, forum budaya).',
    bestPracticeRef: 'LKE Resmi · BPS Bali',
  },

  // AREA II - Penataan Tatalaksana (5 indikator)
  {
    id: 'A2-01',
    areaCode: 'AREA_2',
    numberInArea: 1,
    title: 'SOP mengacu peta proses bisnis + SOP diterapkan + dievaluasi berkala',
    criteria:
      'Seluruh SOP utama dan pendukung merujuk pada peta proses bisnis instansi, diimplementasikan konsisten di unit kerja, dan direviu minimal setahun sekali.',
    bestPracticeRef: 'LKE Resmi · KPPN Parepare',
  },
  {
    id: 'A2-02',
    areaCode: 'AREA_2',
    numberInArea: 2,
    title: 'SPBE / teknologi informasi digunakan untuk pengukuran kinerja, SDM, pelayanan',
    criteria:
      'Sistem elektronik terimplementasi pada pengukuran kinerja organisasi, manajemen kepegawaian, dan penyelenggaraan kediklatan/pelayanan publik.',
    bestPracticeRef: 'LKE Resmi · BPS Jateng',
  },
  {
    id: 'A2-03',
    areaCode: 'AREA_2',
    numberInArea: 3,
    title: 'Keterbukaan Informasi Publik: kebijakan + monev diterapkan',
    criteria:
      'Kebijakan PPID dan daftar informasi publik tersedia, kanal akses informasi aktif, serta evaluasi pelaksanaan keterbukaan informasi dilakukan berkala.',
    bestPracticeRef: 'LKE Resmi · BPS Bali',
  },
  {
    id: 'A2-04',
    areaCode: 'AREA_2',
    numberInArea: 4,
    title: 'Peta proses bisnis disusun + penyederhanaan proses/jabatan dilakukan',
    criteria:
      'Peta proses bisnis dan peta lintas fungsi telah ditetapkan dan diikuti langkah penyederhanaan alur kerja serta mekanisme kerja pascapenyederhanaan birokrasi.',
    bestPracticeRef: 'LKE Resmi · Kejati Bali',
  },
  {
    id: 'A2-05',
    areaCode: 'AREA_2',
    numberInArea: 5,
    title: 'Sistem pemerintahan terintegrasi / layanan terpadu berjalan',
    criteria:
      'Alur layanan kediklatan, surat-menyurat, dan informasi publik saling terhubung dalam ekosistem layanan terpadu tanpa duplikasi entri manual.',
    bestPracticeRef: 'LKE Resmi · Imigrasi Denpasar',
  },

  // AREA III - Penataan SDM (6 indikator)
  {
    id: 'A3-01',
    areaCode: 'AREA_3',
    numberInArea: 1,
    title: 'Perencanaan kebutuhan pegawai sesuai Anjab + ABK + peta jabatan',
    criteria:
      'Usulan kebutuhan dan formasi pegawai disusun berdasarkan Analisis Jabatan, Analisis Beban Kerja, serta peta jabatan yang dimutakhirkan.',
    bestPracticeRef: 'LKE Resmi · BPS Bali',
  },
  {
    id: 'A3-02',
    areaCode: 'AREA_3',
    numberInArea: 2,
    title: 'Penempatan pegawai sesuai kebutuhan + rekrutmen transparan + monev penempatan',
    criteria:
      'Penempatan pegawai baru/mutasi selaras dengan kompetensi dan peta jabatan, proses rekrutmen akuntabel, serta dilakukan evaluasi kinerja hasil penempatan.',
    bestPracticeRef: 'LKE Resmi · KPPN Parepare',
  },
  {
    id: 'A3-03',
    areaCode: 'AREA_3',
    numberInArea: 3,
    title: 'Mutasi internal memperhatikan kompetensi + pola mutasi + monev mutasi',
    criteria:
      'Rotasi/mutasi internal mengacu pada pola karier dan kompetensi pegawai serta dievaluasi dampaknya terhadap perbaikan kinerja unit.',
    bestPracticeRef: 'LKE Resmi · BPS Jateng',
  },
  {
    id: 'A3-04',
    areaCode: 'AREA_3',
    numberInArea: 4,
    title:
      'Pengembangan kompetensi berbasis TNA + rencana pengembangan + kesenjangan kompetensi + diklat + inhouse training/coaching/mentoring + monev pengembangan',
    criteria:
      'Tersedia hasil Training Need Analysis (TNA), pemetaan gap kompetensi, rencana pengembangan pegawai, pelaksanaan diklat/coaching/mentoring, serta evaluasi pascapelatihan.',
    bestPracticeRef: 'LKE Resmi · BPS Jateng & BDK',
  },
  {
    id: 'A3-05',
    areaCode: 'AREA_3',
    numberInArea: 5,
    title:
      'Penetapan kinerja individu: PK individu + IKU selaras + pengukuran periodik + hasil jadi dasar reward',
    criteria:
      'SKP dan Perjanjian Kinerja individu ter-cascading dengan IKU organisasi, diukur secara periodik (bulanan/triwulanan), dan menjadi dasar pemberian reward/pegawai teladan.',
    bestPracticeRef: 'LKE Resmi · Kejati Bali',
  },
  {
    id: 'A3-06',
    areaCode: 'AREA_3',
    numberInArea: 6,
    title: 'Penegakan aturan disiplin/kode etik + sistem informasi kepegawaian dimutakhirkan',
    criteria:
      'Aturan disiplin ASN dan kode etik diterapkan konsisten dengan laporan evaluasi, serta data kepegawaian (SIMPEG/MyASN) dimutakhirkan secara berkala.',
    bestPracticeRef: 'LKE Resmi · Imigrasi Denpasar',
  },

  // AREA IV - Akuntabilitas Kinerja (5 indikator)
  {
    id: 'A4-01',
    areaCode: 'AREA_4',
    numberInArea: 1,
    title:
      'Pimpinan terlibat langsung dalam penyusunan perencanaan + penetapan kinerja + pemantauan pencapaian',
    criteria:
      'Terdapat bukti keterlibatan langsung pimpinan dalam penyusunan Renstra/RKT, penandatanganan PK, serta rapat pemantauan capaian kinerja berkala.',
    bestPracticeRef: 'LKE Resmi · BPS Bali',
  },
  {
    id: 'A4-02',
    areaCode: 'AREA_4',
    numberInArea: 2,
    title:
      'Dokumen perencanaan kinerja ada + berorientasi hasil + IKU ditetapkan + IKU SMART + laporan kinerja tepat waktu + memberi informasi kinerja + sistem informasi kinerja',
    criteria:
      'Dokumen Renstra, RKT, PK, dan LAKIP lengkap, berorientasi outcome, IKU memenuhi kriteria SMART, disampaikan tepat waktu, serta terpantau pada sistem kinerja.',
    bestPracticeRef: 'LKE Resmi · KPPN Parepare',
  },
  {
    id: 'A4-03',
    areaCode: 'AREA_4',
    numberInArea: 3,
    title: 'SAKIP minimal B untuk WBK, BB untuk WBBM',
    criteria:
      'Hasil evaluasi Akuntabilitas Kinerja Instansi Pemerintah (SAKIP) telah mencapai predikat minimal B (WBK) dan terus ditingkatkan memenuhi minimal BB (syarat WBBM).',
    bestPracticeRef: 'Syarat KemenPANRB · WBK/WBBM',
  },
  {
    id: 'A4-04',
    areaCode: 'AREA_4',
    numberInArea: 4,
    title: 'Perencanaan dan penganggaran terintegrasi + efisien',
    criteria:
      'DIPA/RKA-KL selaras dengan target IKU prioritas, dilengkapi analisis efisiensi anggaran serta penajaman kegiatan yang berdampak langsung pada kualitas diklat.',
    bestPracticeRef: 'LKE Resmi · BPS Jateng',
  },
  {
    id: 'A4-05',
    areaCode: 'AREA_4',
    numberInArea: 5,
    title: 'Monev akuntabilitas + tindak lanjut hasil evaluasi',
    criteria:
      'Pemantauan capaian kinerja dan realisasi anggaran dilaksanakan periodik, dan rekomendasi LHE SAKIP ditindaklanjuti secara terdokumentasi.',
    bestPracticeRef: 'LKE Resmi · Kejati Bali',
  },

  // AREA V - Penguatan Pengawasan (7 indikator)
  {
    id: 'A5-01',
    areaCode: 'AREA_5',
    numberInArea: 1,
    title: 'Pengendalian gratifikasi: public campaign + implementasi + UPG aktif',
    criteria:
      'Kampanye publik tolak gratifikasi berjalan rutin (media fisik & digital), Unit Pengendali Gratifikasi (UPG) aktif melapor dan mengevaluasi kepatuhan.',
    bestPracticeRef: 'LKE Resmi · Kejati Bali',
  },
  {
    id: 'A5-02',
    areaCode: 'AREA_5',
    numberInArea: 2,
    title:
      'SPIP: lingkungan pengendalian + penilaian risiko + pengendalian risiko + informasi & komunikasi SPIP',
    criteria:
      'Lingkungan pengendalian terbangun, register risiko dan rencana tindak pengendalian (RTP) disusun serta dikomunikasikan kepada seluruh pegawai (target Level 3).',
    bestPracticeRef: 'Syarat KemenPANRB · SPIP Level 3',
  },
  {
    id: 'A5-03',
    areaCode: 'AREA_5',
    numberInArea: 3,
    title: 'Pengaduan masyarakat: kebijakan + ditindaklanjuti + monev + hasil ditindaklanjuti',
    criteria:
      'Kebijakan pengelolaan dumas diterapkan, setiap aduan ditindaklanjuti sesuai SLA, dimonitor secara berkala, dan hasil evaluasi menjadi dasar perbaikan layanan.',
    bestPracticeRef: 'LKE Resmi · Imigrasi Denpasar',
  },
  {
    id: 'A5-04',
    areaCode: 'AREA_5',
    numberInArea: 4,
    title:
      'Whistle-Blowing System (WBS): diterapkan + dievaluasi + hasil ditindaklanjuti + pelapor terlindungi',
    criteria:
      'Kanal WBS terinternalisasi dengan jaminan kerahasiaan/perlindungan pelapor, dilakukan evaluasi efektivitas, dan ditindaklanjuti secara objektif.',
    bestPracticeRef: 'LKE Resmi · KPPN Parepare',
  },
  {
    id: 'A5-05',
    areaCode: 'AREA_5',
    numberInArea: 5,
    title:
      'Benturan kepentingan: identifikasi/pemetaan + sosialisasi + implementasi + evaluasi + tindak lanjut',
    criteria:
      'Pemetaan potensi benturan kepentingan per jabatan tersedia, disosialisasikan, disertai surat pernyataan bebas konflik kepentingan dan evaluasi berkala.',
    bestPracticeRef: 'LKE Resmi · BPS Bali',
  },
  {
    id: 'A5-06',
    areaCode: 'AREA_5',
    numberInArea: 6,
    title: 'LHKPN/LHKAN 100% + tindak lanjut hasil audit 100%',
    criteria:
      'Kepatuhan pelaporan LHKPN/LHKAN wajib lapor mencapai 100% tepat waktu dan seluruh temuan/rekomendasi audit BPK/Itjen telah ditindaklanjuti 100%.',
    bestPracticeRef: 'Syarat Mutlak WBBM · KemenPANRB',
  },
  {
    id: 'A5-07',
    areaCode: 'AREA_5',
    numberInArea: 7,
    title: 'Pengawasan internal / APIP aktif + audit internal berkala',
    criteria:
      'Koordinasi pengawasan internal bersama APIP/Itjen serta reviu kepatuhan internal berjalan terjadwal dengan tindak lanjut rekomendasi terpantau.',
    bestPracticeRef: 'LKE Resmi · Itjen Kemenag',
  },

  // AREA VI - Pelayanan Publik (7 indikator)
  {
    id: 'A6-01',
    areaCode: 'AREA_6',
    numberInArea: 1,
    title:
      'Standar pelayanan: ada kebijakan + dimaklumatkan + reviu/perbaikan + publikasi maklumat',
    criteria:
      'SK Standar Pelayanan dan Maklumat Pelayanan ditetapkan bersama masyarakat/pengguna layanan, dipublikasikan terbuka, serta direviu berkala.',
    bestPracticeRef: 'LKE Resmi · BPS Bali',
  },
  {
    id: 'A6-02',
    areaCode: 'AREA_6',
    numberInArea: 2,
    title:
      'Budaya pelayanan prima: peningkatan kompetensi petugas + info mudah diakses + reward/sanksi + kompensasi + sarana terpadu',
    criteria:
      'Petugas layanan terlatih (service excellence), informasi tarif/waktu jelas, mekanisme kompensasi keterlambatan tersedia, dan ruang layanan PTSP terpadu rapi.',
    bestPracticeRef: 'LKE Resmi · Imigrasi Denpasar',
  },
  {
    id: 'A6-03',
    areaCode: 'AREA_6',
    numberInArea: 3,
    title:
      'Pengelolaan pengaduan: media terintegrasi SP4N-Lapor! + unit pengelola + evaluasi penanganan',
    criteria:
      'Saluran pengaduan terhubung dengan SP4N-Lapor!, ditangani tim pengelola ber-SK, dan disertai laporan evaluasi penyelesaian pengaduan.',
    bestPracticeRef: 'LKE Resmi · KPPN Parepare',
  },
  {
    id: 'A6-04',
    areaCode: 'AREA_6',
    numberInArea: 4,
    title:
      'Survei Kepuasan Masyarakat (SKM): dilakukan + hasil dapat diakses terbuka + tindak lanjut hasil',
    criteria:
      'SKM eksternal dilaksanakan periodik sesuai PermenPANRB, nilai IKM dipublikasikan di website/lobi, dan unsur terendah ditindaklanjuti secara nyata.',
    bestPracticeRef: 'LKE Resmi · BPS Jateng',
  },
  {
    id: 'A6-05',
    areaCode: 'AREA_6',
    numberInArea: 5,
    title: 'Pemanfaatan TI: TI dalam pelayanan + database terintegrasi',
    criteria:
      'Pelayanan kediklatan, sertifikat elektronik, registrasi peserta, dan basis data alumni dikelola melalui platform digital terintegrasi.',
    bestPracticeRef: 'LKE Resmi · BPS Bali',
  },
  {
    id: 'A6-06',
    areaCode: 'AREA_6',
    numberInArea: 6,
    title:
      'Inovasi pelayanan: ada inovasi + direplikasi / berkelanjutan (contoh best practice: inovasi digital + layanan jemput bola)',
    criteria:
      'Tersedia inovasi layanan unggulan yang terbukti mempermudah peserta diklat (digital maupun jemput bola), berkelanjutan, dan siap direplikasi unit lain.',
    bestPracticeRef: 'Best Practice WBBM · Imigrasi Denpasar & KPPN',
  },
  {
    id: 'A6-07',
    areaCode: 'AREA_6',
    numberInArea: 7,
    title:
      'Sarana prasarana ramah disabilitas / kelompok rentan + standar pelayanan kelompok rentan',
    criteria:
      'Tersedia jalur landai, toilet difabel, ruang laktasi, loket prioritas, alat bantu komunikasi, serta SOP khusus pelayanan bagi kelompok rentan.',
    bestPracticeRef: 'LKE Resmi · Kejati Bali',
  },
];

export interface SeedQuarter {
  code: QuarterCode;
  label: string;
  period: string;
  year: number;
  targetPct: number;
  deadlineDate: string;
  status: QuarterStatus;
  manualHasilBersih: number;
  manualHasilLayanan: number;
}

export const SEED_QUARTERS: SeedQuarter[] = [
  {
    code: 'TW1',
    label: 'TW I',
    period: 'Jan–Mar 2026',
    year: 2026,
    targetPct: 25,
    deadlineDate: '2026-03-31',
    status: 'selesai',
    manualHasilBersih: 36,
    manualHasilLayanan: 38,
  },
  {
    code: 'TW2',
    label: 'TW II',
    period: 'Apr–Jun 2026',
    year: 2026,
    targetPct: 50,
    deadlineDate: '2026-06-30',
    status: 'selesai',
    manualHasilBersih: 58,
    manualHasilLayanan: 62,
  },
  {
    code: 'TW3',
    label: 'TW III',
    period: 'Jul–Sep 2026',
    year: 2026,
    targetPct: 75,
    deadlineDate: '2026-09-30',
    status: 'selesai',
    manualHasilBersih: 78,
    manualHasilLayanan: 81,
  },
  {
    code: 'TW4',
    label: 'TW IV',
    period: 'Okt–Des 2026',
    year: 2026,
    targetPct: 100,
    deadlineDate: '2026-12-20',
    status: 'berjalan',
    manualHasilBersih: 86,
    manualHasilLayanan: 88,
  },
];

export interface SeedMilestone {
  stageOrder: number;
  title: string;
  description: string;
  quarterCode: QuarterCode;
  scheduleDate: string;
  pic: string;
  status: QuarterStatus;
}

export const SEED_MILESTONES: SeedMilestone[] = [
  {
    stageOrder: 1,
    title: 'Penetapan Pedoman & Sosialisasi',
    description:
      'Penerbitan SK Tim ZI 2026, sosialisasi indikator LKE WBBM, dan penyelarasan target tiap triwulan.',
    quarterCode: 'TW1',
    scheduleDate: '15 Jan 2026',
    pic: 'Ketua Tim ZI & Sekretaris',
    status: 'selesai',
  },
  {
    stageOrder: 2,
    title: 'Input Data / Pengisian Survei',
    description:
      'Pengumpulan data dukung awal, pencatatan nomor dokumen bukti, dan kompilasi capaian per area.',
    quarterCode: 'TW1',
    scheduleDate: '10 Mar 2026',
    pic: 'Koordinator Area I–VI',
    status: 'selesai',
  },
  {
    stageOrder: 3,
    title: 'Rekap Data',
    description:
      'Kompilasi kelengkapan indikator dan identifikasi area dengan catatan tindak lanjut prioritas.',
    quarterCode: 'TW2',
    scheduleDate: '18 Jun 2026',
    pic: 'Sekretariat Tim ZI',
    status: 'selesai',
  },
  {
    stageOrder: 4,
    title: 'Self-Assessment',
    description:
      'Pengisian mandiri 36 indikator WBBM beserta nilai % Pemenuhan dan % Reform di MOZAIG.',
    quarterCode: 'TW4',
    scheduleDate: '12 Des 2026',
    pic: 'Koordinator Area I–VI',
    status: 'berjalan',
  },
  {
    stageOrder: 5,
    title: 'Monitoring Unit',
    description:
      'Validasi silang oleh Ketua Tim ZI atas catatan bukti, status revisi, dan progres Area 0%.',
    quarterCode: 'TW4',
    scheduleDate: '16 Des 2026',
    pic: 'Ketua Tim ZI',
    status: 'berjalan',
  },
  {
    stageOrder: 6,
    title: 'Evaluasi Internal',
    description:
      'Desk evaluation internal menuju pra-penilaian TPI Itjen Kementerian Agama.',
    quarterCode: 'TW4',
    scheduleDate: '21 Des 2026',
    pic: 'Tim Evaluator Internal / SPI',
    status: 'belum_mulai',
  },
  {
    stageOrder: 7,
    title: 'Penyampaian Hasil & Tindak Lanjut',
    description:
      'Pelaporan resmi capaian Monev ZI TW IV kepada Kepala BDK Denpasar dan rencana aksi lanjutan.',
    quarterCode: 'TW4',
    scheduleDate: '28 Des 2026',
    pic: 'Kepala BDK & Ketua Tim ZI',
    status: 'belum_mulai',
  },
];

export interface SeedWbbmReq {
  id: string;
  code: string;
  title: string;
  threshold: string;
  currentValue: string;
  status: WbbmReqStatus;
  note: string;
}

export const SEED_WBBM_REQUIREMENTS: SeedWbbmReq[] = [
  {
    id: 'req-sakip',
    code: 'SAKIP',
    title: 'Nilai SAKIP',
    threshold: 'Minimal BB (WBBM)',
    currentValue: 'B (74,80) — target BB',
    status: 'proses',
    note: 'Sedang finalisasi tindak lanjut LHE SAKIP untuk menembus skor >= 75,00 (BB).',
  },
  {
    id: 'req-rb',
    code: 'RB_INDEX',
    title: 'Indeks Reformasi Birokrasi',
    threshold: 'Minimal B / BB',
    currentValue: 'BB (77,20)',
    status: 'terpenuhi',
    note: 'Mengacu capaian RB Kementerian Agama tahun berjalan.',
  },
  {
    id: 'req-spip',
    code: 'SPIP',
    title: 'Maturitas SPIP',
    threshold: 'Minimal Level 3',
    currentValue: 'Level 3 (Terdefinisi)',
    status: 'terpenuhi',
    note: 'Register risiko 2026 dan RTP telah ditetapkan; pemantauan TW IV perlu dilengkapi Area V.',
  },
  {
    id: 'req-bpk',
    code: 'OPINI_BPK',
    title: 'Opini BPK',
    threshold: 'WTP',
    currentValue: 'WTP',
    status: 'terpenuhi',
    note: 'Opini Wajar Tanpa Pengecualian atas laporan keuangan kementerian.',
  },
  {
    id: 'req-lhkpn',
    code: 'LHKPN',
    title: 'Kepatuhan LHKPN / LHKAN',
    threshold: '100%',
    currentValue: '100% (Tepat Waktu)',
    status: 'terpenuhi',
    note: 'Seluruh wajib lapor BDK Denpasar telah menyampaikan LHKPN/LHKAN.',
  },
  {
    id: 'req-audit',
    code: 'TLHP',
    title: 'Tindak Lanjut Hasil Audit',
    threshold: '100%',
    currentValue: '96% — 1 rekomendasi proses',
    status: 'perhatian',
    note: 'Segera selesaikan verifikasi 1 rekomendasi pengawasan sebelum batas TW IV.',
  },
];

export interface SeedAssessment {
  indicatorId: string;
  quarterCode: QuarterCode;
  status: IndicatorStatus;
  score: number;
  reformScore: number;
  evidenceNote: string;
  followUpNote: string;
  validationStatus: ValidationStatus;
  validatorNote: string;
  validatedBy: string | null;
  updatedBy: string;
  updatedAt: string;
}

const DEFAULT_COORDINATORS: Record<AreaCode, string> = {
  AREA_1: 'I Made Suardika, M.Pd.',
  AREA_2: 'Ni Luh Putu Ratna Dewi, S.Kom.',
  AREA_3: 'I Wayan Gede Mahendra, S.Sos.',
  AREA_4: 'Ni Ketut Sri Wahyuni, S.E., M.Si.',
  AREA_5: 'Drs. I Nyoman Budiarta',
  AREA_6: 'Ida Ayu Komang Kartika, M.A.',
};

export function buildSeedAssessments(): SeedAssessment[] {
  const rows: SeedAssessment[] = [];

  // Historical TW1, TW2, TW3 progressive realistic data across all 36 indicators
  SEED_INDICATORS.forEach((ind, idx) => {
    const coord = DEFAULT_COORDINATORS[ind.areaCode];
    const variance = (idx % 4) * 3;

    // TW1: ~30% pemenuhan, ~24% reform (all areas submitted baseline)
    rows.push({
      indicatorId: ind.id,
      quarterCode: 'TW1',
      status: idx % 3 === 0 ? 'proses' : idx % 5 === 0 ? 'ya' : 'proses',
      score: Math.min(48, 26 + variance + (ind.areaCode === 'AREA_1' ? 8 : 0)),
      reformScore: Math.min(40, 20 + variance),
      evidenceNote: `Baseline TW I tercatat pada dokumen rencana aksi ${ind.id} (Nomor Agenda BDK-DPS/ZI-2026/${String(idx + 1).padStart(2, '0')}).`,
      followUpNote: 'Lanjutkan penyusunan instrumen implementasi pada TW II.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Baseline TW I sesuai jadwal penetapan pedoman.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedBy: coord,
      updatedAt: '2026-03-27T09:15:00.000Z',
    });

    // TW2: ~55% pemenuhan, ~48% reform
    rows.push({
      indicatorId: ind.id,
      quarterCode: 'TW2',
      status: idx % 2 === 0 ? 'proses' : 'ya',
      score: Math.min(72, 48 + variance + (ind.areaCode === 'AREA_3' ? 10 : 0)),
      reformScore: Math.min(64, 42 + variance + (ind.areaCode === 'AREA_6' ? 6 : 0)),
      evidenceNote: `Progres semester I ${ind.id}: dokumen kebijakan dan notulen sosialisasi internal telah dicatat pada arsip Tim ZI.`,
      followUpNote: 'Perkuat bukti implementasi lapangan dan evaluasi berkala di TW III.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Progres melampaui target TW II (50%).',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedBy: coord,
      updatedAt: '2026-06-26T10:40:00.000Z',
    });

    // TW3: ~78% pemenuhan, ~72% reform (leave 2 items in Area 5 incomplete in TW3 to show weakest area clearly)
    if (!(ind.areaCode === 'AREA_5' && ind.numberInArea >= 6)) {
      const areaBoost =
        ind.areaCode === 'AREA_3'
          ? 9
          : ind.areaCode === 'AREA_1'
            ? 7
            : ind.areaCode === 'AREA_5'
              ? -8
              : 2;
      rows.push({
        indicatorId: ind.id,
        quarterCode: 'TW3',
        status: ind.areaCode === 'AREA_5' ? 'proses' : 'ya',
        score: Math.max(55, Math.min(92, 74 + variance + areaBoost)),
        reformScore: Math.max(48, Math.min(86, 68 + variance + areaBoost)),
        evidenceNote: `Evaluasi TW III ${ind.id}: pelaksanaan berjalan sesuai SOP dan laporan triwulanan telah direviu internal.`,
        followUpNote: 'Finalisasi capaian dampak dan konsistensi bukti pada TW IV.',
        validationStatus: 'tervalidasi',
        validatorNote: 'Capaian TW III terverifikasi.',
        validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
        updatedBy: coord,
        updatedAt: '2026-09-28T14:20:00.000Z',
      });
    }
  });

  // TW4 (Berjalan):
  // AREA_1: 6/6 (Sudah Lengkap)
  const tw4Area1: Array<Omit<SeedAssessment, 'quarterCode' | 'updatedBy'>> = [
    {
      indicatorId: 'A1-01',
      status: 'ya',
      score: 95,
      reformScore: 88,
      evidenceNote: 'SK Kepala BDK Denpasar No. 14/Bdl.08/KP.01/01/2026 tentang Tim Kerja ZI WBBM beserta matriks tupoksi tiap area.',
      followUpNote: 'Pemutakhiran lampiran SK jika ada mutasi pegawai awal tahun.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Lengkap, SK dan matriks pembagian tugas sudah diverifikasi.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-02T08:30:00.000Z',
    },
    {
      indicatorId: 'A1-02',
      status: 'ya',
      score: 90,
      reformScore: 84,
      evidenceNote: 'Dokumen Rencana Aksi Pembangunan ZI 2026 disahkan dan dipublikasikan di laman resmi serta papan informasi kantor.',
      followUpNote: 'Selaraskan target prioritas 2027 dengan hasil evaluasi TPI.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Target prioritas relevan dengan layanan kediklatan.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-02T08:45:00.000Z',
    },
    {
      indicatorId: 'A1-03',
      status: 'ya',
      score: 92,
      reformScore: 85,
      evidenceNote: 'Rapat Monev ZI TW I–III terlaksana lengkap dengan daftar hadir, notulen, dan matriks tindak lanjut (Agenda No. 03, 07, 11).',
      followUpNote: 'Jadwalkan rapat evaluasi akhir TW IV minggu ketiga Desember.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Konsisten per triwulan.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-02T09:00:00.000Z',
    },
    {
      indicatorId: 'A1-04',
      status: 'ya',
      score: 94,
      reformScore: 90,
      evidenceNote: 'Rekap presensi pimpinan 100%, LHKPN tepat waktu, serta pimpinan memimpin langsung apel integritas dan monev layanan.',
      followUpNote: 'Pertahankan sesi dialog langsung pimpinan dengan peserta diklat.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Keteladanan terdokumentasi dengan baik.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-02T09:15:00.000Z',
    },
    {
      indicatorId: 'A1-05',
      status: 'ya',
      score: 85,
      reformScore: 80,
      evidenceNote: 'SK Agen Perubahan No. 22/2026; 3 proyek perubahan berjalan (digitalisasi arsip diklat, Pojok Integritas, sapa peserta).',
      followUpNote: 'Lengkapi laporan dampak proyek perubahan TW IV sebelum 15 Des.',
      validationStatus: 'menunggu',
      validatorNote: '',
      validatedBy: null,
      updatedAt: '2026-12-04T06:10:00.000Z',
    },
    {
      indicatorId: 'A1-06',
      status: 'proses',
      score: 80,
      reformScore: 76,
      evidenceNote: 'Pakta integritas ditandatangani 100% pegawai; morning briefing rutin tiap Senin dengan nilai BerAKHLAK.',
      followUpNote: 'Rekap tingkat partisipasi survei internal budaya kerja TW IV.',
      validationStatus: 'menunggu',
      validatorNote: '',
      validatedBy: null,
      updatedAt: '2026-12-04T06:25:00.000Z',
    },
  ];
  tw4Area1.forEach((r) =>
    rows.push({ ...r, quarterCode: 'TW4', updatedBy: DEFAULT_COORDINATORS.AREA_1 })
  );

  // AREA_2: 4/5 filled (Belum Lengkap, 1 perlu revisi)
  const tw4Area2: Array<Omit<SeedAssessment, 'quarterCode' | 'updatedBy'>> = [
    {
      indicatorId: 'A2-01',
      status: 'ya',
      score: 88,
      reformScore: 80,
      evidenceNote: '42 SOP layanan kediklatan & ketatausahaan mengacu peta proses bisnis, telah direviu pada Oktober 2026 (BA Reviu No. 08/2026).',
      followUpNote: 'Finalisasi sosialisasi 4 SOP hasil pembaruan kepada panitia diklat.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Sudah sesuai format PermenPANRB.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-01T11:00:00.000Z',
    },
    {
      indicatorId: 'A2-02',
      status: 'ya',
      score: 85,
      reformScore: 78,
      evidenceNote: 'Pemanfaatan e-Kinerja, SIMDIKLAT, SRIKANDI, dan absensi Pusaka berjalan aktif di seluruh unit.',
      followUpNote: 'Sinkronisasi dashboard pemantauan bulanan antar aplikasi.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Terverifikasi aktif.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-01T11:20:00.000Z',
    },
    {
      indicatorId: 'A2-03',
      status: 'proses',
      score: 68,
      reformScore: 60,
      evidenceNote: 'SK PPID Pelaksana dan Daftar Informasi Publik (DIP) sudah terbit, namun laporan monev layanan informasi TW IV masih disusun.',
      followUpNote: 'Tambahkan ringkasan jumlah permohonan informasi & waktu respons.',
      validationStatus: 'revisi',
      validatorNote: 'Mohon cantumkan nomor SK PPID terbaru dan hasil evaluasi keterbukaan informasi semester II.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-03T07:45:00.000Z',
    },
    {
      indicatorId: 'A2-04',
      status: 'ya',
      score: 82,
      reformScore: 74,
      evidenceNote: 'Peta proses bisnis BDK Denpasar disahkan dan alur pengusulan surat tugas telah dipangkas dari 5 menjadi 3 tahap.',
      followUpNote: 'Dokumentasikan perbandingan waktu layanan sebelum dan sesudah penyederhanaan.',
      validationStatus: 'menunggu',
      validatorNote: '',
      validatedBy: null,
      updatedAt: '2026-12-04T04:15:00.000Z',
    },
    // A2-05 intentionally unfilled in TW4
  ];
  tw4Area2.forEach((r) =>
    rows.push({ ...r, quarterCode: 'TW4', updatedBy: DEFAULT_COORDINATORS.AREA_2 })
  );

  // AREA_3: 6/6 filled (Sudah Lengkap, all validated)
  const tw4Area3: Array<Omit<SeedAssessment, 'quarterCode' | 'updatedBy'>> = [
    {
      indicatorId: 'A3-01',
      status: 'ya',
      score: 96,
      reformScore: 90,
      evidenceNote: 'Dokumen Anjab, ABK, dan peta jabatan 2026 telah diinput pada e-Formasi dan diverifikasi Biro Kepegawaian.',
      followUpNote: 'Pemutakhiran berkala untuk jabatan fungsional widyaiswara.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Sangat baik, data lengkap dan mutakhir.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-01T08:00:00.000Z',
    },
    {
      indicatorId: 'A3-02',
      status: 'ya',
      score: 92,
      reformScore: 86,
      evidenceNote: 'Penempatan CPNS/PPPK sesuai peta jabatan disertai berita acara orientasi dan laporan monev kinerja 6 bulan.',
      followUpNote: 'Lanjutkan pendampingan mentor bagi pegawai baru.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Tervalidasi.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-01T08:20:00.000Z',
    },
    {
      indicatorId: 'A3-03',
      status: 'ya',
      score: 88,
      reformScore: 82,
      evidenceNote: 'Mutasi/rotasi internal mempertimbangkan uji kompetensi dan rekam kinerja; laporan evaluasi dampak mutasi tersedia.',
      followUpNote: 'Susun peta rencana rotasi 2027.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Tervalidasi.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-01T08:35:00.000Z',
    },
    {
      indicatorId: 'A3-04',
      status: 'ya',
      score: 95,
      reformScore: 91,
      evidenceNote: 'TNA internal selesai, pemetaan gap kompetensi tersedia, 100% pegawai memenuhi >= 20 JP melalui diklat & coaching clinic.',
      followUpNote: 'Evaluasi pascapelatihan level 3 pada awal Q1 2027.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Menjadi keunggulan utama BDK Denpasar.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-01T08:50:00.000Z',
    },
    {
      indicatorId: 'A3-05',
      status: 'ya',
      score: 90,
      reformScore: 85,
      evidenceNote: 'SKP seluruh pegawai selaras IKU pimpinan (dialog kinerja terdokumentasi), penilaian periodik menjadi dasar pemilihan Pegawai Teladan.',
      followUpNote: 'Penetapan Pegawai Teladan Semester II Desember 2026.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Tervalidasi.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-01T09:10:00.000Z',
    },
    {
      indicatorId: 'A3-06',
      status: 'ya',
      score: 94,
      reformScore: 88,
      evidenceNote: 'Rekap disiplin bulanan nihil pelanggaran berat; pemutakhiran data SIMPEG & MyASN mencapai 100%.',
      followUpNote: 'Audit silang data kepegawaian tiap awal triwulan.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Tervalidasi.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-01T09:25:00.000Z',
    },
  ];
  tw4Area3.forEach((r) =>
    rows.push({ ...r, quarterCode: 'TW4', updatedBy: DEFAULT_COORDINATORS.AREA_3 })
  );

  // AREA_4: 3/5 filled (Belum Lengkap)
  const tw4Area4: Array<Omit<SeedAssessment, 'quarterCode' | 'updatedBy'>> = [
    {
      indicatorId: 'A4-01',
      status: 'ya',
      score: 90,
      reformScore: 82,
      evidenceNote: 'Kepala BDK memimpin langsung rapat penyusunan Renstra/RKT, penandatanganan PK 2026, serta reviu capaian tiap bulan.',
      followUpNote: 'Tambahkan ringkasan arahan pimpinan rapat evaluasi November.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Tervalidasi.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-02T13:10:00.000Z',
    },
    {
      indicatorId: 'A4-02',
      status: 'ya',
      score: 86,
      reformScore: 79,
      evidenceNote: 'Dokumen Renstra, PK, IKU SMART, dan LAKIP disampaikan tepat waktu melalui SIPKA; data kinerja termonitor real-time.',
      followUpNote: 'Siapkan draft awal LKjIP 2026.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Tervalidasi.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-02T13:30:00.000Z',
    },
    {
      indicatorId: 'A4-03',
      status: 'proses',
      score: 75,
      reformScore: 70,
      evidenceNote: 'Nilai SAKIP terakhir 74,80 (B). Telah dilakukan pendampingan penajaman pohon kinerja menuju BB (>= 75,00) untuk syarat WBBM.',
      followUpNote: 'Prioritas utama: tuntaskan 2 catatan LHE SAKIP pada komponen evaluasi internal.',
      validationStatus: 'menunggu',
      validatorNote: '',
      validatedBy: null,
      updatedAt: '2026-12-04T05:00:00.000Z',
    },
    // A4-04 and A4-05 intentionally unfilled in TW4
  ];
  tw4Area4.forEach((r) =>
    rows.push({ ...r, quarterCode: 'TW4', updatedBy: DEFAULT_COORDINATORS.AREA_4 })
  );

  // AREA_5: INTENTIONALLY 0/7 UNFILLED IN TW4!
  // So the dashboard prominently renders red "Belum Mengisi - Segera Tindak Lanjut" & warning banner.

  // AREA_6: 5/7 filled (Belum Lengkap)
  const tw4Area6: Array<Omit<SeedAssessment, 'quarterCode' | 'updatedBy'>> = [
    {
      indicatorId: 'A6-01',
      status: 'ya',
      score: 92,
      reformScore: 86,
      evidenceNote: 'SK Standar Pelayanan No. 31/2026 ditetapkan melalui Forum Konsultasi Publik; Maklumat Pelayanan terpasang di PTSP & website.',
      followUpNote: 'Jadwalkan FKP evaluasi tahunan awal 2027.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Tervalidasi.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-02T10:15:00.000Z',
    },
    {
      indicatorId: 'A6-02',
      status: 'ya',
      score: 88,
      reformScore: 84,
      evidenceNote: 'Pelatihan service excellence petugas PTSP bersama bank mitra terlaksana; kebijakan kompensasi layanan tersedia.',
      followUpNote: 'Tambahkan ringkasan pemberian reward petugas terbaik TW IV.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Tervalidasi.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-02T10:35:00.000Z',
    },
    {
      indicatorId: 'A6-03',
      status: 'ya',
      score: 90,
      reformScore: 82,
      evidenceNote: 'Pengaduan terintegrasi SP4N-Lapor! dengan admin ber-SK; rata-rata waktu tindak lanjut 1,4 hari kerja.',
      followUpNote: 'Publikasikan rekap penyelesaian aduan TW IV.',
      validationStatus: 'tervalidasi',
      validatorNote: 'Tervalidasi.',
      validatedBy: 'Dr. H. Ahmad Fauzi, M.Ag.',
      updatedAt: '2026-12-02T10:50:00.000Z',
    },
    {
      indicatorId: 'A6-04',
      status: 'ya',
      score: 93,
      reformScore: 89,
      evidenceNote: 'SKM Semester II mencatat IKM 92,40 (Sangat Baik), dipublikasikan terbuka pada portal BDK Denpasar.',
      followUpNote: 'Tindak lanjuti masukan terkait kecepatan penerbitan e-sertifikat.',
      validationStatus: 'menunggu',
      validatorNote: '',
      validatedBy: null,
      updatedAt: '2026-12-04T07:20:00.000Z',
    },
    {
      indicatorId: 'A6-05',
      status: 'proses',
      score: 80,
      reformScore: 76,
      evidenceNote: 'Portal registrasi diklat digital, e-sertifikat QR verifikasi, dan database alumni lintas provinsi (Bali-NTB-NTT) aktif.',
      followUpNote: 'Migrasi arsip alumni 2021–2022 ke basis data terintegrasi.',
      validationStatus: 'menunggu',
      validatorNote: '',
      validatedBy: null,
      updatedAt: '2026-12-04T07:40:00.000Z',
    },
    // A6-06 and A6-07 intentionally unfilled in TW4
  ];
  tw4Area6.forEach((r) =>
    rows.push({ ...r, quarterCode: 'TW4', updatedBy: DEFAULT_COORDINATORS.AREA_6 })
  );

  return rows;
}
