export const FEATURED_PROJECT_IDS = ['OD60ttuTSwZW62TRJFm6', 'stLpQKeX8K2JXu8zGb5r', 'planetku'];

// Editorial copy for highlights when the published CMS record has no copy yet.
// Keep publication, images, descriptions, and routes sourced from the public catalog.
export const projectHighlights = {
  stLpQKeX8K2JXu8zGb5r: {
    title: {
      en: 'Sentry - Phishing and Spam Detection Website',
      id: 'Sentry - Website Deteksi Phishing dan Spam',
    },
    shortDesc: {
      en: 'A React web application for checking suspicious URLs and messages through a FastAPI backend, with risk explanations and limited guest access before registration.',
      id: 'Aplikasi web React untuk memeriksa URL dan pesan mencurigakan melalui backend FastAPI, dengan penjelasan risiko dan akses tamu terbatas sebelum registrasi.',
    },
    limitations: {
      en: 'URL and message analysis are implemented; screenshot analysis is a simulation. No verified detection accuracy or guarantee that a link is safe is recorded.',
      id: 'Analisis URL dan pesan sudah diimplementasikan; analisis screenshot masih berupa simulasi. Belum ada angka akurasi deteksi terverifikasi atau jaminan bahwa tautan aman.',
    },
    result: {
      en: 'URL & message analysis with FastAPI integration',
      id: 'Analisis URL & pesan dengan integrasi FastAPI',
    },
    lessonLearned: {
      en: 'Building Sentry taught me to make risk results understandable and preserve the scanning input during sign-in. I also distinguish working URL and message analysis from screenshot simulations, so users understand the system’s limits.',
      id: 'Melalui Sentry, saya belajar menyajikan hasil risiko yang mudah dipahami dan menjaga input pemeriksaan saat pengguna masuk ke akun. Saya juga membedakan analisis URL dan pesan yang sudah berfungsi dari simulasi screenshot, agar batasan sistem jelas bagi pengguna.',
    },
  },
};
