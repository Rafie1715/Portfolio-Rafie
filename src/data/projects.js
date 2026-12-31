import { caseStudyDetails } from './caseStudyDetails.js';
import { galleryCaptions } from './galleryCaptions.js';
export const projects = [
  {
    id: "OD60ttuTSwZW62TRJFm6",
    slug: "restup",
    github: "https://github.com/Rafie1715/Sleep-Quality-Monitoring-App-using-Random-Forest",
    evaluation: {
      source: "https://github.com/Rafie1715/Sleep-Quality-Monitoring-App-using-Random-Forest/blob/main/Machine_Learning_Code.ipynb",
      testSamples: 63,
      datasetSamples: 315,
      classCounts: { good: 61, fair: 156, poor: 98 },
      baselineAccuracy: 93.65, balancedAccuracy: 92.06,
      baselinePoorRecall: 0.83, balancedPoorRecall: 0.94,
    },
    title: {
      en: "RestUP - Sleep Quality Monitoring App",
      id: "RestUP - Aplikasi Pemantauan Kualitas Tidur"
    },
    category: "mobile",
    image: "/images/project-restup.jpg",
    imageFit: "contain",
    featuredOrder: 1,
    year: "2026",
    period: {"en":"October 2025 – June 2026","id":"Oktober 2025 – Juni 2026"},
    impact: {
      en: "Android & ML Developer | Sleep quality prediction | 92.06% test-set accuracy · 63 samples",
      id: "Android & ML Developer | Prediksi kualitas tidur | Akurasi data uji 92,06% · 63 sampel"
    },
    impactDetails: {
      role: {
        en: "Android & ML Developer — Undergraduate Thesis",
        id: "Android & ML Developer — Skripsi S1"
      },
      team: {
        en: "Independent thesis project",
        id: "Proyek skripsi mandiri"
      },
      result: {
        en: "92.06% test-set accuracy · 63 samples",
        id: "Akurasi data uji 92,06% · 63 sampel"
      },
      scope: {
        en: "Sleep quality monitoring and prediction",
        id: "Pemantauan dan prediksi kualitas tidur"
      }
    },
    shortDesc: {
      en: "An Android application that tracks, analyzes, and classifies sleep quality using a Random Forest machine learning algorithm.",
      id: "Aplikasi Android yang melacak, menganalisis, dan mengklasifikasikan kualitas tidur menggunakan algoritma machine learning Random Forest."
    },
    fullDesc: {
      en: "RestUP is my Informatics thesis project focused on helping users understand their sleep quality through a practical Android experience. The application combines sleep activity tracking, a guided daily check-in, classification results, weekly statistics, and educational content in one product flow.",
      id: "RestUP adalah proyek skripsi Informatika saya yang berfokus membantu pengguna memahami kualitas tidurnya melalui pengalaman Android yang praktis. Aplikasi ini menggabungkan pelacakan aktivitas tidur, check-in harian terpandu, hasil klasifikasi, statistik mingguan, dan konten edukasi dalam satu alur produk."
    },
    challenges: {
      en: "The central challenge was turning sleep activity and self-assessment data into a classification that remained understandable and useful inside a mobile interface.",
      id: "Tantangan utamanya adalah mengubah data aktivitas tidur dan penilaian mandiri menjadi klasifikasi yang tetap mudah dipahami dan berguna dalam antarmuka mobile."
    },
    solution: {
      en: "I designed a guided tracking and assessment flow in Kotlin, used Firebase for application data, and evaluated a Random Forest model with Scikit-Learn. The final model reached 92.06% classification accuracy.",
      id: "Saya merancang alur pelacakan dan penilaian terpandu dengan Kotlin, menggunakan Firebase untuk data aplikasi, serta mengevaluasi model Random Forest dengan Scikit-Learn. Model akhir mencapai akurasi klasifikasi 92,06%."
    },
    lessonLearned: {
      en: "This project strengthened my ability to connect machine learning evaluation with product decisions and to translate technical output into clear, actionable feedback for users.",
      id: "Proyek ini memperkuat kemampuan saya menghubungkan evaluasi machine learning dengan keputusan produk serta menerjemahkan keluaran teknis menjadi umpan balik yang jelas dan dapat ditindaklanjuti pengguna."
    },
    decisionReplay: {
      constraint: {
        en: "As an independent thesis project, the Android flow had to combine activity tracking, self-assessment, Firebase data, and model output while keeping the result understandable.",
        id: "Sebagai proyek skripsi mandiri, alur Android perlu menggabungkan pelacakan aktivitas, penilaian mandiri, data Firebase, dan keluaran model sambil menjaga hasil tetap mudah dipahami."
      },
      options: {
        en: "Make the prediction the entire experience, or treat it as one layer inside a guided tracking, statistics, and education flow.",
        id: "Menjadikan prediksi sebagai keseluruhan pengalaman, atau menempatkannya sebagai satu lapisan dalam alur pelacakan, statistik, dan edukasi terpandu."
      },
      decision: {
        en: "Use Kotlin and Firebase for the product flow, evaluate Random Forest with Scikit-Learn, and present classification alongside weekly context and educational content.",
        id: "Menggunakan Kotlin dan Firebase untuk alur produk, mengevaluasi Random Forest dengan Scikit-Learn, lalu menyajikan klasifikasi bersama konteks mingguan dan konten edukasi."
      },
      tradeoff: {
        en: "A guided and explainable result flow was prioritized over exposing a more technical prediction pipeline to users.",
        id: "Alur hasil yang terpandu dan mudah dijelaskan diprioritaskan dibanding menampilkan pipeline prediksi yang lebih teknis kepada pengguna."
      },
      evidence: {
        en: "The final Random Forest model reached 92.06% classification accuracy and was integrated with tracking, assessment, statistics, and education features.",
        id: "Model Random Forest akhir mencapai akurasi klasifikasi 92,06% dan terintegrasi dengan fitur pelacakan, penilaian, statistik, serta edukasi."
      }
    },
    features: {
      en: [
        "Sleep activity tracking",
        "Guided daily sleep assessment",
        "Random Forest quality classification",
        "Weekly statistics and sleep education"
      ],
      id: [
        "Pelacakan aktivitas tidur",
        "Penilaian tidur harian terpandu",
        "Klasifikasi kualitas dengan Random Forest",
        "Statistik mingguan dan edukasi tidur"
      ]
    },
    techStack: [
      { name: "Kotlin", icon: "devicon-kotlin-plain" },
      { name: "Android Studio", icon: "devicon-androidstudio-plain" },
      { name: "Firebase", icon: "devicon-firebase-plain" },
      { name: "Scikit-Learn", icon: "devicon-python-plain" },
      { name: "Machine Learning", icon: "fas fa-brain" }
    ],
    gallery: []
  },
  {
    "id": "mandiri-news",
    "title": {
      "en": "Mandiri News - Android News App",
      "id": "Mandiri News - Aplikasi Berita Android"
    },
    "category": "mobile",
    "image": "/images/mandiri-project-1.webp",
    "imageFit": "contain",
    "featuredOrder": 2,
    "year": "2026",
    "impact": {
      "en": "Mobile Apps Developer | 3 screens and 3 REST endpoints | 88.71/100",
      "id": "Mobile Apps Developer | 3 layar dan 3 REST endpoint | 88,71/100"
    },
    "impactDetails": {
      "role": {
        "en": "Mobile Apps Developer",
        "id": "Mobile Apps Developer"
      },
      "team": {
        "en": "Project-Based Virtual Internship",
        "id": "Project-Based Virtual Internship"
      },
      "result": {
        "en": "Excellent rating, 88.71/100",
        "id": "Predikat Excellent, 88,71/100"
      },
      "scope": {
        "en": "3 main screens and 3 REST endpoints",
        "id": "3 layar utama dan 3 REST endpoint"
      }
    },
    "shortDesc": {
      "en": "An Android news reader built during the Bank Mandiri x Rakamin virtual internship with paginated REST data and endless scrolling.",
      "id": "Aplikasi pembaca berita Android dari virtual internship Bank Mandiri x Rakamin dengan data REST terpaginasikan dan endless scrolling."
    },
    "fullDesc": {
      "en": "Mandiri News was developed for the Bank Mandiri x Rakamin Project-Based Virtual Internship in March 2026. I built three primary Android screens and connected them to three REST endpoints so users could browse and continuously load business news in a clear mobile flow.",
      "id": "Mandiri News dikembangkan dalam Project-Based Virtual Internship Bank Mandiri x Rakamin pada Maret 2026. Saya membangun tiga layar utama Android dan menghubungkannya ke tiga REST endpoint agar pengguna dapat menelusuri dan memuat berita bisnis secara berkelanjutan dalam alur mobile yang jelas."
    },
    "challenges": {
      "en": "The main challenge was keeping paginated API data predictable and the interface responsive while new pages were loaded continuously.",
      "id": "Tantangan utamanya adalah menjaga data API terpaginasikan tetap konsisten dan antarmuka tetap responsif saat halaman baru dimuat secara berkelanjutan."
    },
    "solution": {
      "en": "I structured the application with MVVM, used Retrofit for the REST layer, Kotlin Coroutines for asynchronous work, and Paging 3 to manage endless scrolling and loading states.",
      "id": "Saya menyusun aplikasi dengan MVVM, menggunakan Retrofit untuk lapisan REST, Kotlin Coroutines untuk proses asinkron, dan Paging 3 untuk mengelola endless scrolling serta loading state."
    },
    "lessonLearned": {
      "en": "This project strengthened my understanding of production-oriented Android architecture, API state handling, and paginated mobile experiences.",
      "id": "Proyek ini memperkuat pemahaman saya tentang arsitektur Android yang berorientasi produksi, penanganan state API, dan pengalaman mobile terpaginasikan."
    },
    "decisionReplay": {
      "constraint": {
        "en": "The internship scope required three Android screens and three REST endpoints while keeping loading, empty, failure, and appended-page states predictable.",
        "id": "Cakupan internship membutuhkan tiga layar Android dan tiga REST endpoint dengan loading, empty, failure, serta state penambahan halaman yang tetap konsisten."
      },
      "options": {
        "en": "Manage page counters and list mutation manually, or adopt Paging 3 as the source of truth for pagination and loading states.",
        "id": "Mengelola penghitung halaman dan mutasi daftar secara manual, atau menggunakan Paging 3 sebagai sumber utama untuk paginasi dan loading state."
      },
      "decision": {
        "en": "Structure the app with MVVM, use Retrofit for REST access, Coroutines for asynchronous work, and Paging 3 for endless scrolling.",
        "id": "Menyusun aplikasi dengan MVVM, menggunakan Retrofit untuk akses REST, Coroutines untuk proses asinkron, dan Paging 3 untuk endless scrolling."
      },
      "tradeoff": {
        "en": "The architecture required more setup than direct network calls, but produced clearer responsibilities and more reliable state handling.",
        "id": "Arsitektur membutuhkan setup lebih banyak daripada pemanggilan jaringan langsung, tetapi menghasilkan pembagian tanggung jawab dan penanganan state yang lebih andal."
      },
      "evidence": {
        "en": "All three screens and REST integrations were delivered, receiving an Excellent rating with a score of 88.71/100.",
        "id": "Ketiga layar dan integrasi REST selesai dikembangkan serta memperoleh predikat Excellent dengan nilai 88,71/100."
      }
    },
    "features": {
      "en": [
        "Three primary news screens",
        "Three REST API integrations",
        "Paginated news feed with Paging 3",
        "Responsive asynchronous loading"
      ],
      "id": [
        "Tiga layar berita utama",
        "Integrasi tiga REST API",
        "Feed berita terpaginasikan dengan Paging 3",
        "Pemuatan asinkron yang responsif"
      ]
    },
    "techStack": [
      {
        "name": "Kotlin",
        "icon": "devicon-kotlin-plain"
      },
      {
        "name": "Android Studio",
        "icon": "devicon-androidstudio-plain"
      },
      {
        "name": "Retrofit",
        "icon": "fas fa-code"
      },
      {
        "name": "Coroutines",
        "icon": "devicon-kotlin-plain"
      },
      {
        "name": "Paging 3",
        "icon": "fas fa-layer-group"
      }
    ],
    "gallery": [
      "/images/mandiri-project-1.webp",
      "/images/mandiri-project-2.webp"
    ],
    "github": "https://github.com/Rafie1715/MandiriNewsApp",
    "galleryCaptions": [
      {
        "en": "Home screen: breaking news cards and the Discover More article list.",
        "id": "Layar beranda: kartu breaking news dan daftar artikel Discover More."
      },
      {
        "en": "Internship presentation showing the application UI and its loading and error states.",
        "id": "Presentasi internship yang menjelaskan UI aplikasi serta penanganan loading dan error."
      }
    ]
  },
  {
    "id": "planetku",
    "title": {
      "en": "Planetku (Smart Waste Management App)",
      "id": "Planetku (Aplikasi Pengelolaan Sampah Cerdas)"
    },
    "category": "mobile",
    "image": "/images/project-planetku.webp",
    "featuredOrder": 3,
    "year": "2024",
    "impactDetails": {
      "role": {
        "en": "Android Developer",
        "id": "Android Developer"
      },
      "team": {
        "en": "6-member cross-functional team",
        "id": "Tim lintas fungsi beranggotakan 6 orang"
      },
      "result": {
        "en": "Integrated the ML team's waste classifier",
        "id": "Mengintegrasikan classifier sampah dari tim ML"
      },
      "scope": {
        "en": "UI/UX, authentication, Maps, backend and ML integration",
        "id": "UI/UX, autentikasi, Maps, integrasi backend dan ML"
      }
    },
    "impact": {
      "en": "Android Developer | UI/UX, Maps and ML integration | 6-member team",
      "id": "Android Developer | UI/UX, Maps dan integrasi ML | Tim 6 orang"
    },
    "shortDesc": {
      "en": "Bangkit capstone: an Android app for waste classification and finding nearby waste banks, built with a six-member team.",
      "id": "Capstone Bangkit: aplikasi Android untuk klasifikasi sampah dan pencarian bank sampah terdekat, dibangun bersama tim enam orang."
    },
    "fullDesc": {
      "en": "Waste management is a significant challenge in many urban areas. The goal of Planetku was to create a mobile application that empowers users to manage their waste more effectively and sustainably. The app aims to solve problems like incorrect waste sorting, lack of awareness about recycling value, and difficulty in finding nearby waste banks.",
      "id": "Pengelolaan sampah adalah tantangan besar di banyak daerah perkotaan. Tujuan Planetku adalah membuat aplikasi seluler yang memberdayakan pengguna untuk mengelola sampah mereka secara lebih efektif dan berkelanjutan. Aplikasi ini bertujuan untuk memecahkan masalah seperti pemilahan sampah yang salah, kurangnya kesadaran tentang nilai daur ulang, dan kesulitan menemukan bank sampah terdekat."
    },
    "challenges": {
      "en": "Connecting UI screens, account access, map locations, backend responses, and the ML team's classification output into one coherent Android flow.",
      "id": "Menghubungkan layar UI, akses akun, lokasi peta, respons backend, dan hasil klasifikasi tim ML dalam satu alur Android yang utuh."
    },
    "solution": {
      "en": "I worked on UI/UX, login and registration, Google Maps, backend integration, and bringing the ML team's model into the Android application. Model development and evaluation belonged to the ML team.",
      "id": "Saya mengerjakan UI/UX, login dan registrasi, Google Maps, integrasi backend, serta integrasi model tim ML ke aplikasi Android. Pengembangan dan evaluasi model merupakan bagian tim ML."
    },
    "lessonLearned": {
      "en": "Integrating a team's ML output involves more than displaying predictions: the Android flow must coordinate account state, backend data, maps, and clear feedback for users.",
      "id": "Mengintegrasikan hasil kerja tim ML bukan sekadar menampilkan prediksi: alur Android perlu menyelaraskan state akun, data backend, peta, dan umpan balik yang jelas."
    },
    "decisionReplay": {
      "constraint": {
        "en": "Mobile, backend, and ML work progressed in parallel.",
        "id": "Pekerjaan mobile, backend, dan ML berlangsung paralel."
      },
      "options": {
        "en": "Build each feature in isolation, or connect features around a consistent account and navigation flow.",
        "id": "Membangun fitur secara terpisah, atau menghubungkannya melalui alur akun dan navigasi yang konsisten."
      },
      "decision": {
        "en": "Connect authentication, Google Maps, backend data, and the ML team's output through a consistent Android interface.",
        "id": "Menghubungkan autentikasi, Google Maps, data backend, dan keluaran tim ML melalui antarmuka Android yang konsisten."
      },
      "tradeoff": {
        "en": "Integration required coordinating data formats and interface states with the backend and ML teams.",
        "id": "Integrasi membutuhkan koordinasi format data dan state antarmuka bersama tim backend dan ML."
      }
    },
    "features": {
      "en": [
        "Waste classification through ML integration",
        "Google Maps waste-bank locations",
        "Login and registration",
        "UI/UX and backend integration"
      ],
      "id": [
        "Klasifikasi sampah melalui integrasi ML",
        "Lokasi bank sampah dengan Google Maps",
        "Login dan registrasi",
        "UI/UX dan integrasi backend"
      ]
    },
    "techStack": [
      {
        "name": "Kotlin",
        "icon": "devicon-kotlin-plain"
      },
      {
        "name": "Android Studio",
        "icon": "devicon-androidstudio-plain"
      },
      {
        "name": "Firebase",
        "icon": "devicon-firebase-plain"
      },
      {
        "name": "TensorFlow",
        "icon": "devicon-tensorflow-original"
      }
    ],
    "github": "https://github.com/Rafie1715/PlanetKuApp",
    "gallery": [
      "/images/Planetku1.webp",
      "/images/Planetku2.webp",
      "/images/Planetku3.webp",
      "/images/Planetku4.webp",
      "/images/Planetku5.webp"
    ]
  },
  {
    "id": "cinemazone",
    "title": {
      "en": "CinemaZone - Movie Ticket Booking App",
      "id": "CinemaZone - Aplikasi Pemesanan Tiket Bioskop"
    },
    "category": "mobile",
    "image": "/images/project-cinemazone.webp",
    "featuredOrder": 4,
    year: "2025",
    period: {"en":"May – June 2025","id":"Mei – Juni 2025"},
    "impactDetails": {
      "role": {
        "en": "Solo Android Developer",
        "id": "Solo Android Developer"
      },
      "team": {
        "en": "Independent project",
        "id": "Proyek mandiri"
      },
      "result": {
        "en": "4 key booking features delivered",
        "id": "4 fitur utama pemesanan diselesaikan"
      },
      "scope": {
        "en": "2 real-time Firebase services",
        "id": "2 layanan Firebase real-time"
      }
    },
    "impact": {
      "en": "Solo Developer • Real-time seat booking • Firebase integration",
      "id": "Solo Developer • Booking kursi real-time • Integrasi Firebase"
    },
    "shortDesc": {
      "en": "Android app with Firebase Auth, Cloud Firestore for wishlists, and a QR Code e-ticket generator.",
      "id": "Aplikasi Android dengan Firebase Auth, Cloud Firestore untuk wishlist, dan generator e-tiket QR Code."
    },
    "fullDesc": {
      "en": "The CinemaZone project was developed to create a seamless and feature-rich movie ticket booking experience on an Android platform. The goal was to build an application that handles the entire user journey, from browsing movies and viewing details to selecting seats and generating a digital e-ticket.",
      "id": "Proyek CinemaZone dikembangkan untuk menciptakan pengalaman pemesanan tiket bioskop yang mulus dan kaya fitur di platform Android. Tujuannya adalah membangun aplikasi yang menangani seluruh perjalanan pengguna, mulai dari menelusuri film dan melihat detail hingga memilih kursi dan membuat e-tiket digital."
    },
    "challenges": {
      "en": "A primary challenge was designing and implementing the interactive seat picker, which needed to visually represent the cinema layout and handle seat selection state (available, selected, occupied) in real-time.",
      "id": "Tantangan utamanya adalah merancang dan mengimplementasikan pemilih kursi interaktif, yang perlu merepresentasikan tata letak bioskop secara visual dan menangani status pemilihan kursi (tersedia, dipilih, terisi) secara real-time."
    },
    "solution": {
      "en": "I implemented this using a dynamic GridView in Android. Each seat was an object with a specific state. I used Firebase's Realtime Database to listen for changes, ensuring that if another user booked a seat, the UI would update instantly.",
      "id": "Saya mengimplementasikan ini menggunakan GridView dinamis di Android. Setiap kursi adalah objek dengan status tertentu. Saya menggunakan Firebase Realtime Database untuk mendengarkan perubahan, memastikan bahwa jika pengguna lain memesan kursi, UI akan diperbarui secara instan."
    },
    "lessonLearned": {
      "en": "This project strengthened my understanding of Firebase Authentication, Cloud Firestore, and Realtime Database, particularly in managing booking data and synchronizing seat availability. Handling simultaneous booking requests is an area for further development.",
      "id": "Proyek ini memperkuat pemahaman saya tentang Firebase Authentication, Cloud Firestore, dan Realtime Database, terutama dalam mengelola data pemesanan dan menyinkronkan ketersediaan kursi. Penanganan permintaan pemesanan secara bersamaan masih menjadi area pengembangan berikutnya."
    },
    "features": {
      "en": [
        "User Authentication (Login/Register)",
        "Real-time Seat Selection Status",
        "E-Ticket QR Code Generation",
        "Movie Wishlist System"
      ],
      "id": [
        "Autentikasi Pengguna (Login/Register)",
        "Status Pemilihan Kursi Real-time",
        "Pembuatan Kode QR E-Ticket",
        "Sistem Wishlist Film"
      ]
    },
    "techStack": [
      {
        "name": "Kotlin",
        "icon": "devicon-kotlin-plain"
      },
      {
        "name": "Firebase",
        "icon": "devicon-firebase-plain"
      },
      {
        "name": "Android Studio",
        "icon": "devicon-androidstudio-plain"
      }
    ],
    "github": "https://github.com/Rafie1715/CinemaZone",
    "gallery": [
      "/images/project-cinemazone2.webp",
      "/images/project-cinemazone3.webp"
    ]
  },
  {
    "id": "computer-crafter",
    "title": {
      "en": "Computer Crafter Website",
      "id": "Website Computer Crafter"
    },
    "category": "web",
    "image": "/images/project-computercrafter.webp",
    "featuredOrder": 5,
    year: "2024",
    period: {"en":"May – June 2024","id":"Mei – Juni 2024"},
    "impactDetails": {
      "role": {
        "en": "Full-stack Developer",
        "id": "Full-stack Developer"
      },
      "team": {
        "en": "Collaborative web project",
        "id": "Proyek web kolaboratif"
      },
      "result": {
        "en": "Rule-based checks for 50+ PC components",
        "id": "Pemeriksaan berbasis aturan untuk 50+ komponen PC"
      },
      "scope": {
        "en": "50+ PC components managed",
        "id": "50+ komponen PC dikelola"
      }
    },
    "impact": {
      "en": "Full-stack Dev • Built compatibility logic • MySQL + PHP",
      "id": "Full-stack Dev • Logic kompatibilitas • MySQL + PHP"
    },
    "shortDesc": {
      "en": "A web-based PC building simulator for enthusiasts and beginners.",
      "id": "Simulator perakitan PC berbasis web untuk penggemar dan pemula."
    },
    "fullDesc": {
      "en": "Computer Crafter helps users select PC components, review a running price total, and check supported compatibility rules such as CPU and motherboard sockets.",
      "id": "Computer Crafter membantu pengguna memilih komponen PC, melihat total harga, dan memeriksa aturan kompatibilitas yang didukung, seperti soket CPU dan motherboard."
    },
    "challenges": {
      "en": "The most complex part of this project was managing the database of components and implementing the compatibility logic. For example, ensuring a selected CPU was compatible with the chosen motherboard's socket type.",
      "id": "Bagian paling kompleks dari proyek ini adalah mengelola database komponen dan menerapkan logika kompatibilitas. Misalnya, memastikan CPU yang dipilih kompatibel dengan jenis soket motherboard yang dipilih."
    },
    "solution": {
      "en": "I designed a relational database schema in MySQL to store components with their relevant specifications. Using PHP on the back-end, I created API endpoints that would dynamically filter the options available in the dropdown menus via AJAX.",
      "id": "Saya merancang skema database relasional di MySQL untuk menyimpan komponen dengan spesifikasi yang relevan. Menggunakan PHP di back-end, saya membuat endpoint API yang secara dinamis memfilter opsi yang tersedia di menu drop-down melalui AJAX."
    },
    "lessonLearned": {
      "en": "I gained solid experience in Relational Database Design and normalization. I also learned how to use AJAX for dynamic content loading without refreshing the page.",
      "id": "Saya memperoleh pengalaman yang kuat dalam Desain Database Relasional dan normalisasi. Saya juga belajar cara menggunakan AJAX untuk memuat konten dinamis tanpa me-refresh halaman."
    },
    "features": {
      "en": [
        "PC Part Picker Simulator",
        "Automatic Compatibility Check",
        "Real-time Price Estimation",
        "Component Database Management"
      ],
      "id": [
        "Simulator Pemilih Suku Cadang PC",
        "Pemeriksaan Kompatibilitas Otomatis",
        "Estimasi Harga Real-time",
        "Manajemen Database Komponen"
      ]
    },
    "techStack": [
      {
        "name": "HTML5",
        "icon": "devicon-html5-plain"
      },
      {
        "name": "CSS3",
        "icon": "devicon-css3-plain"
      },
      {
        "name": "JavaScript",
        "icon": "devicon-javascript-plain"
      },
      {
        "name": "PHP",
        "icon": "devicon-php-plain"
      },
      {
        "name": "MySQL",
        "icon": "devicon-mysql-plain"
      },
      {
        "name": "Bootstrap",
        "icon": "devicon-bootstrap-plain"
      }
    ],
    "github": "https://github.com/inotlusrabka/Project-Web",
    "gallery": [
      "/images/project-computercrafter2.webp"
    ]
  },
  {
    id: "lamimin",
    title: {
      en: "LaMiMin (Lapar Miskin Minus) UI/UX",
      id: "UI/UX LaMiMin (Lapar Miskin Minus)"
    },
    category: "ui",
    image: "/images/project-lamimin.webp",
    shortDesc: {
      en: "App interface design focused on SDG 1 (No Poverty) and SDG 2 (Zero Hunger).",
      id: "Desain antarmuka aplikasi yang berfokus pada SDG 1 (Tanpa Kemiskinan) dan SDG 2 (Tanpa Kelaparan)."
    },
    fullDesc: {
      en: "This application interface was designed to address two critical Sustainable Development Goals (SDGs): SDG 1 (No Poverty) and SDG 2 (Zero Hunger). We chose these themes because poverty and hunger are fundamental, interconnected issues.",
      id: "Antarmuka aplikasi ini dirancang untuk mengatasi dua Tujuan Pembangunan Berkelanjutan (SDGs) yang kritis: SDG 1 (Tanpa Kemiskinan) dan SDG 2 (Tanpa Kelaparan). Kami memilih tema-tema ini karena kemiskinan dan kelaparan adalah masalah mendasar yang saling berhubungan."
    },
    challenges: {
      en: "Creating an intuitive and trustworthy user experience. Key considerations included making the donation process as simple as possible and ensuring transparency in fund distribution.",
      id: "Menciptakan pengalaman pengguna yang intuitif dan tepercaya. Pertimbangan utama termasuk membuat proses donasi sesederhana mungkin dan memastikan transparansi dalam distribusi dana."
    },
    solution: {
      en: "We used Figma to create wireframes, high-fidelity mockups, and an interactive prototype to simulate the user flow from discovery to donation.",
      id: "Kami menggunakan Figma untuk membuat wireframe, mockup high-fidelity, dan prototipe interaktif untuk mensimulasikan alur pengguna dari penemuan hingga donasi."
    },
    lessonLearned: {
      en: "I learned the importance of Empathy Maps and User Personas in design. It taught me that a good UI is not just about aesthetics, but about solving user problems efficiently.",
      id: "Saya belajar pentingnya Peta Empati dan Persona Pengguna dalam desain. Ini mengajarkan saya bahwa UI yang baik bukan hanya tentang estetika, tetapi tentang memecahkan masalah pengguna secara efisien."
    },
    features: {
      en: [
        "Donation Tracking Dashboard",
        "Transparent Fund Reporting",
        "User Profile & History",
        "Social Sharing Integration"
      ],
      id: [
        "Dashboard Pelacakan Donasi",
        "Pelaporan Dana Transparan",
        "Profil & Riwayat Pengguna",
        "Integrasi Berbagi Sosial"
      ]
    },
    techStack: [
      { name: "Figma", icon: "devicon-figma-plain" }
    ],
    figma: "https://www.figma.com/design/abLUBq3MKWlLsFA70Foznn/Lamimin?node-id=0-1&node-type=canvas&t=PlGVttlcvHZiLx4B-0",
    prototype: "https://www.figma.com/proto/abLUBq3MKWlLsFA70Foznn/Lamimin?node-id=48-537&node-type=canvas&t=sdLMx6dqWfX4HUzo-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=2%3A2",
    gallery: [
      "/images/project-lamimin2.webp"
    ]
  },
  {
    id: "library-system",
    title: {
      en: "Library Book Lending System",
      id: "Sistem Peminjaman Buku Perpustakaan"
    },
    category: "java",
    image: "/images/project-library-system.webp",
    shortDesc: {
      en: "A Java-based program to efficiently manage book loans, featuring user registration and loan tracking.",
      id: "Program berbasis Java untuk mengelola pinjaman buku secara efisien, menampilkan pendaftaran pengguna dan pelacakan pinjaman."
    },
    fullDesc: {
      en: "This project was created to provide a simple yet robust solution for managing book loans in a small library. The application handles essential functions such as cataloging books, registering users, and tracking the status of each loan (borrowed or returned).",
      id: "Proyek ini dibuat untuk memberikan solusi sederhana namun kuat untuk mengelola pinjaman buku di perpustakaan kecil. Aplikasi ini menangani fungsi-fungsi penting seperti katalog buku, pendaftaran pengguna, dan pelacakan status setiap pinjaman (dipinjam atau dikembalikan)."
    },
    challenges: {
      en: "The primary challenge was designing an intuitive Graphical User Interface (GUI) using Java's Swing library, which can be less straightforward than modern UI frameworks.",
      id: "Tantangan utamanya adalah merancang Antarmuka Pengguna Grafis (GUI) yang intuitif menggunakan pustaka Swing Java, yang bisa kurang mudah dibandingkan kerangka kerja UI modern."
    },
    solution: {
      en: "I dedicated significant time to learning the intricacies of Swing's layout managers (like `BorderLayout`, `GridLayout`). By carefully nesting `JPanel` components, I built a structured and responsive layout manually.",
      id: "Saya mendedikasikan waktu yang signifikan untuk mempelajari seluk-beluk manajer tata letak Swing (seperti `BorderLayout`, `GridLayout`). Dengan menyusun komponen `JPanel` secara hati-hati, saya membangun tata letak yang terstruktur dan responsif secara manual."
    },
    lessonLearned: {
      en: "This project solidified my understanding of Object-Oriented Programming (OOP) concepts like Inheritance and Encapsulation. I also got comfortable with Desktop GUI development.",
      id: "Proyek ini memantapkan pemahaman saya tentang konsep Pemrograman Berorientasi Objek (OOP) seperti Pewarisan dan Enkapsulasi. Saya juga menjadi nyaman dengan pengembangan GUI Desktop."
    },
    features: {
      en: [
        "Book CRUD Operations",
        "Member Registration System",
        "Loan & Return Tracking",
        "Overdue Fine Calculation"
      ],
      id: [
        "Operasi CRUD Buku",
        "Sistem Pendaftaran Anggota",
        "Pelacakan Peminjaman & Pengembalian",
        "Perhitungan Denda Keterlambatan"
      ]
    },
    techStack: [
      { name: "Java", icon: "devicon-java-plain" },
      { name: "IntelliJ IDEA", icon: "devicon-intellij-plain" }
    ],
    github: "https://github.com/Rafie1715/ProjekUASPBOPerpustakaan",
    gallery: []
  },
  {
    id: "tools-launcher",
    title: {
      en: "Tools Launcher Program",
      id: "Program Peluncur Alat"
    },
    category: "python",
    image: "/images/project-tools-launcher.webp",
    shortDesc: {
      en: "A desktop tools launcher built with Python and the Tkinter library.",
      id: "Peluncur alat desktop yang dibuat dengan Python dan pustaka Tkinter."
    },
    fullDesc: {
      en: "This project aims to develop a tools launcher program using Python and the Tkinter library for the GUI. The launcher provides easy access to four essential tools: a calculator, a to-do list, a notepad, and a whiteboard.",
      id: "Proyek ini bertujuan untuk mengembangkan program peluncur alat menggunakan Python dan pustaka Tkinter untuk GUI. Peluncur menyediakan akses mudah ke empat alat penting: kalkulator, daftar tugas, notepad, dan papan tulis."
    },
    challenges: {
      en: "Integrating multiple distinct functionalities (calculator logic, canvas drawing for whiteboard) into a single cohesive application.",
      id: "Mengintegrasikan beberapa fungsionalitas berbeda (logika kalkulator, menggambar kanvas untuk papan tulis) ke dalam satu aplikasi yang kohesif."
    },
    solution: {
      en: "Used Python's modularity to separate the logic for each tool and integrated them into a main dashboard using Tkinter.",
      id: "Menggunakan modularitas Python untuk memisahkan logika setiap alat dan mengintegrasikannya ke dasbor utama menggunakan Tkinter."
    },
    lessonLearned: {
      en: "I learned how to manage multiple windows and contexts in a GUI application. It also improved my skills in writing modular and reusable Python code.",
      id: "Saya belajar cara mengelola beberapa jendela dan konteks dalam aplikasi GUI. Ini juga meningkatkan keterampilan saya dalam menulis kode Python yang modular dan dapat digunakan kembali."
    },
    features: {
      en: [
        "Scientific Calculator",
        "Persistent To-Do List",
        "Quick Note Editor",
        "Interactive Whiteboard Canvas"
      ],
      id: [
        "Kalkulator Ilmiah",
        "Daftar Tugas Persisten",
        "Editor Catatan Cepat",
        "Kanvas Papan Tulis Interaktif"
      ]
    },
    techStack: [
      { name: "Python", icon: "devicon-python-plain" }
    ],
    github: "https://github.com/Rafie1715/Projek_UAS_AlgoPro1",
    gallery: []
  },
  {
    id: "mangosteen-detect",
    title: {
      en: "Mangosteen Maturity Detection",
      id: "Deteksi Kematangan Manggis"
    },
    category: "python",
    image: "/images/project-mangosteen-detector.webp",
    shortDesc: {
      en: "A Python application using OpenCV to detect mangosteen maturity based on its skin color.",
      id: "Aplikasi Python menggunakan OpenCV untuk mendeteksi kematangan manggis berdasarkan warna kulitnya."
    },
    fullDesc: {
      en: "Manually sorting fruit by maturity is a time-consuming process. This project aimed to automate the detection of mangosteen maturity by analyzing the fruit's skin color using Image Processing.",
      id: "Menyortir buah secara manual berdasarkan kematangan adalah proses yang memakan waktu. Proyek ini bertujuan untuk mengotomatisasi deteksi kematangan manggis dengan menganalisis warna kulit buah menggunakan Pemrosesan Citra."
    },
    challenges: {
      en: "Accurately distinguishing between ripe and unripe fruit under varying lighting conditions. Simple RGB analysis was unreliable.",
      id: "Membedakan secara akurat antara buah matang dan mentah dalam kondisi pencahayaan yang bervariasi. Analisis RGB sederhana tidak dapat diandalkan."
    },
    solution: {
      en: "Implemented image processing using the HSV (Hue, Saturation, Value) color space, which is less sensitive to lighting. Applied thresholding on the Hue channel and morphological operations to isolate the fruit.",
      id: "Menerapkan pemrosesan citra menggunakan ruang warna HSV (Hue, Saturation, Value), yang kurang sensitif terhadap pencahayaan. Menerapkan ambang batas pada saluran Hue dan operasi morfologis untuk mengisolasi buah."
    },
    lessonLearned: {
      en: "I gained practical knowledge of Computer Vision concepts. I learned why HSV is often better than RGB for color detection and how to use OpenCV for image manipulation.",
      id: "Saya memperoleh pengetahuan praktis tentang konsep Computer Vision. Saya belajar mengapa HSV seringkali lebih baik daripada RGB untuk deteksi warna dan cara menggunakan OpenCV untuk manipulasi gambar."
    },
    features: {
      en: [
        "Image Upload & Capture",
        "HSV Color Space Analysis",
        "Automated Maturity Classification",
        "Visual Feedback Overlay"
      ],
      id: [
        "Unggah & Tangkap Gambar",
        "Analisis Ruang Warna HSV",
        "Klasifikasi Kematangan Otomatis",
        "Overlay Umpan Balik Visual"
      ]
    },
    techStack: [
      { name: "Python", icon: "devicon-python-plain" },
      { name: "OpenCV", icon: "devicon-opencv-plain" }
    ],
    github: "https://github.com/Rafie1715/Projek_UAS_PCD",
    gallery: []
  },
  {
    id: "temp-converter",
    title: {
      en: "Temperature Converter Website",
      id: "Website Konversi Suhu"
    },
    category: "web",
    image: "/images/project-temp-converter.webp",
    shortDesc: {
      en: "A user-friendly website for instant Celsius and Fahrenheit conversion.",
      id: "Situs web ramah pengguna untuk konversi instan Celcius dan Fahrenheit."
    },
    fullDesc: {
      en: "This project was created to demonstrate fundamental front-end web development skills. It is a user-friendly Temperature Converter website that enables instant and accurate conversion between Celsius and Fahrenheit.",
      id: "Proyek ini dibuat untuk mendemonstrasikan keterampilan dasar pengembangan web front-end. Ini adalah situs web Pengonversi Suhu yang ramah pengguna yang memungkinkan konversi instan dan akurat antara Celcius dan Fahrenheit."
    },
    challenges: {
      en: "Implementing the conversion logic dynamically and handling user input validation.",
      id: "Mengimplementasikan logika konversi secara dinamis dan menangani validasi input pengguna."
    },
    solution: {
      en: "Used vanilla JavaScript DOM manipulation to capture input events and calculate conversions in real-time.",
      id: "Menggunakan manipulasi DOM JavaScript vanilla untuk menangkap peristiwa input dan menghitung konversi secara real-time."
    },
    lessonLearned: {
      en: "This was my first step into interactive web development. I mastered DOM manipulation and event listeners without relying on frameworks.",
      id: "Ini adalah langkah pertama saya ke dalam pengembangan web interaktif. Saya menguasai manipulasi DOM dan pendengar acara tanpa bergantung pada kerangka kerja."
    },
    features: {
      en: [
        "Real-time Conversion",
        "Bidirectional Input Support",
        "Input Validation",
        "Responsive Design"
      ],
      id: [
        "Konversi Real-time",
        "Dukungan Input Dua Arah",
        "Validasi Input",
        "Desain Responsif"
      ]
    },
    techStack: [
      { name: "HTML5", icon: "devicon-html5-plain" },
      { name: "CSS3", icon: "devicon-css3-plain" },
      { name: "JavaScript", icon: "devicon-javascript-plain" }
    ],
    github: "https://github.com/revou-fundamental-course/5-feb-24-Rafie1715",
    live: "https://revou-fundamental-course.github.io/5-feb-24-Rafie1715",
    gallery: []
  },
  {
    id: "sdgs-web",
    title: {
      en: "Landing Page Website About SDGs",
      id: "Landing Page Website Tentang SDGs"
    },
    category: "web",
    image: "/images/project-sdgs-website.webp",
    shortDesc: {
      en: "A project-based landing page website to introduce the Sustainable Development Goals (SDGs).",
      id: "Website landing page berbasis proyek untuk memperkenalkan Tujuan Pembangunan Berkelanjutan (SDGs)."
    },
    fullDesc: {
      en: "This project was developed as a team-based landing page to provide a clear and concise introduction to the United Nations' Sustainable Development Goals (SDGs).",
      id: "Proyek ini dikembangkan sebagai landing page berbasis tim untuk memberikan pengantar yang jelas dan ringkas tentang Tujuan Pembangunan Berkelanjutan (SDGs) PBB."
    },
    challenges: {
      en: "Coordinating with a team to merge different sections of the website.",
      id: "Berkoordinasi dengan tim untuk menggabungkan berbagai bagian situs web."
    },
    solution: {
      en: "Used Git for version control and clearly defined sections for each team member.",
      id: "Menggunakan Git untuk kontrol versi dan bagian yang jelas untuk setiap anggota tim."
    },
    lessonLearned: {
      en: "I learned the basics of Git collaboration and conflict resolution. It also taught me how to structure a project for team development.",
      id: "Saya mempelajari dasar-dasar kolaborasi Git dan penyelesaian konflik. Ini juga mengajari saya cara menyusun proyek untuk pengembangan tim."
    },
    features: {
      en: [
        "Informational Sections for SDGs",
        "Team Member Section",
        "Contact Form Integration",
        "Bootstrap Responsive Grid"
      ],
      id: [
        "Bagian Informasi untuk SDGs",
        "Bagian Anggota Tim",
        "Integrasi Formulir Kontak",
        "Grid Responsif Bootstrap"
      ]
    },
    techStack: [
      { name: "HTML5", icon: "devicon-html5-plain" },
      { name: "CSS3", icon: "devicon-css3-plain" },
      { name: "Bootstrap", icon: "devicon-bootstrap-plain" }
    ],
    github: "https://github.com/samsamsemy/Landing-page",
    live: "https://landing-page-zeta-two-87.vercel.app",
    gallery: []
  },
  {
    id: "block-breaker",
    title: {
      en: "Block Breaker Game",
      id: "Game Block Breaker"
    },
    category: "web",
    image: "/images/project-blockbreaker.webp",
    shortDesc: {
      en: "A modern 'Breakout' arcade game built from scratch using HTML5 Canvas and AI assistance.",
      id: "Game arcade 'Breakout' modern yang dibuat dari nol menggunakan HTML5 Canvas dan bantuan AI."
    },
    fullDesc: {
      en: "This project is a modern, from-scratch implementation of the classic arcade game 'Breakout'. The game challenges the player to destroy all bricks on the screen by deflecting a ball with a paddle. The primary objective was to build a fully functional, interactive web application using fundamental web technologies, all while documenting how an AI assistant (IBM Granite) was used to accelerate development, optimize code, and debug issues.",
      id: "Proyek ini adalah implementasi modern dari nol untuk game arcade klasik 'Breakout'. Game ini menantang pemain untuk menghancurkan semua batu bata di layar dengan memantulkan bola menggunakan dayung. Tujuan utamanya adalah membangun aplikasi web interaktif yang berfungsi penuh menggunakan teknologi web dasar, sambil mendokumentasikan bagaimana asisten AI (IBM Granite) digunakan untuk mempercepat pengembangan, mengoptimalkan kode, dan men-debug masalah."
    },
    challenges: {
      en: "Building a fully functional game engine logic (rendering, physics, collision detection) from scratch using only the Canvas API without relying on external game libraries like Phaser.",
      id: "Membangun logika mesin game yang berfungsi penuh (rendering, fisika, deteksi tabrakan) dari nol hanya menggunakan Canvas API tanpa bergantung pada pustaka game eksternal seperti Phaser."
    },
    solution: {
      en: "Leveraged IBM Granite AI as a co-pilot to generate boilerplate code, develop complex algorithms for collision detection, and implement a state management system (Menu, Playing, Game Over) for smooth game flow.",
      id: "Memanfaatkan IBM Granite AI sebagai co-pilot untuk menghasilkan kode boilerplate, mengembangkan algoritma kompleks untuk deteksi tabrakan, dan menerapkan sistem manajemen status (Menu, Bermain, Game Over) untuk alur permainan yang lancar."
    },
    lessonLearned: {
      en: "I mastered the HTML5 Canvas API and game loop logic (`requestAnimationFrame`). It also taught me how to effectively prompt AI for complex algorithmic problems.",
      id: "Saya menguasai API HTML5 Canvas dan logika loop game (`requestAnimationFrame`). Ini juga mengajari saya cara meminta AI secara efektif untuk masalah algoritmik yang kompleks."
    },
    features: {
      en: [
        "Physics-based Collision Detection",
        "Score & High Score System",
        "Multiple Game States (Menu, Play, Over)",
        "Sound Effects & Animations"
      ],
      id: [
        "Deteksi Tabrakan Berbasis Fisika",
        "Sistem Skor & Skor Tinggi",
        "Beberapa Status Game (Menu, Main, Selesai)",
        "Efek Suara & Animasi"
      ]
    },
    techStack: [
      { name: "HTML5", icon: "devicon-html5-plain" },
      { name: "CSS3", icon: "devicon-css3-plain" },
      { name: "JavaScript", icon: "devicon-javascript-plain" },
    ],
    github: "https://github.com/Rafie1715/Capstone-Project-IBM-Granite",
    live: "https://block-breaker.netlify.app/",
    gallery: [
      "/images/project-blockbreaker2.webp",
      "/images/project-blockbreaker3.webp"
    ]
  },
  {
    id: "quick-quiz",
    title: {
      en: "QuickQuiz - Multi-Platform App",
      id: "QuickQuiz - Aplikasi Multi-Platform"
    },
    category: "flutter",
    image: "/images/project-quickquiz.webp",
    shortDesc: {
      en: "A simple, multi-platform quiz application built with Flutter demonstrating state management and clean UI.",
      id: "Aplikasi kuis sederhana multi-platform yang dibuat dengan Flutter mendemonstrasikan manajemen status dan UI yang bersih."
    },
    fullDesc: {
      en: "QuickQuiz is a general knowledge quiz app designed with a clean, user-friendly interface. The app guides users through a welcome screen, a quiz interface with a progress bar, and a results screen that calculates the score percentage. It demonstrates fundamental mobile development concepts like navigation, local data handling, and responsive UI design.",
      id: "QuickQuiz adalah aplikasi kuis pengetahuan umum yang dirancang dengan antarmuka yang bersih dan ramah pengguna. Aplikasi ini memandu pengguna melalui layar sambutan, antarmuka kuis dengan bilah kemajuan, dan layar hasil yang menghitung persentase skor. Ini mendemonstrasikan konsep dasar pengembangan seluler seperti navigasi, penanganan data lokal, dan desain UI responsif."
    },
    challenges: {
      en: "Building a consistent UI that works across Android, iOS, Web, and Windows from a single codebase while managing the quiz state (current question index and score) efficiently without external state management libraries.",
      id: "Membangun UI konsisten yang berfungsi di Android, iOS, Web, dan Windows dari satu basis kode sambil mengelola status kuis (indeks pertanyaan dan skor saat ini) secara efisien tanpa pustaka manajemen status eksternal."
    },
    solution: {
      en: "Utilized Flutter's built-in `StatefulWidget` for logic management and `MaterialPageRoute` for seamless navigation. Implemented a modular project structure separating UI widgets (Home, Quiz, Result) from the data models (`question_model.dart`) for better maintainability.",
      id: "Memanfaatkan `StatefulWidget` bawaan Flutter untuk manajemen logika dan `MaterialPageRoute` untuk navigasi yang mulus. Menerapkan struktur proyek modular yang memisahkan widget UI (Beranda, Kuis, Hasil) dari model data (`question_model.dart`) untuk pemeliharaan yang lebih baik."
    },
    lessonLearned: {
      en: "I learned the power of Flutter's 'Write Once, Run Anywhere'. I also understood the Widget Lifecycle and basic state management in Dart.",
      id: "Saya mempelajari kekuatan 'Tulis Sekali, Jalankan Di Mana Saja' Flutter. Saya juga memahami Siklus Hidup Widget dan manajemen status dasar di Dart."
    },
    features: {
      en: [
        "Multi-platform Support (Mobile/Web)",
        "Dynamic Question Progress Bar",
        "Score Calculation System",
        "Clean Material Design UI"
      ],
      id: [
        "Dukungan Multi-platform (Seluler/Web)",
        "Bilah Kemajuan Pertanyaan Dinamis",
        "Sistem Perhitungan Skor",
        "UI Material Design yang Bersih"
      ]
    },
    techStack: [
      { name: "Flutter", icon: "devicon-flutter-plain" },
      { name: "Dart", icon: "devicon-dart-plain" },
      { name: "Android Studio", icon: "devicon-androidstudio-plain" }
    ],
    github: "https://github.com/Rafie1715/quickquiz", 
    gallery: [
      "/images/project-quickquiz2.webp",
      "/images/project-quickquiz3.webp",
      "/images/project-quickquiz4.webp",
      "/images/project-quickquiz5.webp"
    ]
  },
  {
    id: "personal-notes",
    title: {
      en: "Personal Notes App (React)",
      id: "Aplikasi Catatan Pribadi (React)"
    },
    category: "web",
    image: "/images/project-notesapp.webp",
    shortDesc: {
      en: "A comprehensive note management app with authentication, archiving, and multi-language support.",
      id: "Aplikasi manajemen catatan lengkap dengan autentikasi, pengarsipan, dan dukungan multi-bahasa."
    },
    fullDesc: {
      en: "This web-based application allows users to manage their personal notes efficiently. It features a robust system for creating, archiving, and deleting notes, secured by user authentication. The app enhances user experience with real-time search, theme customization (Dark/Light mode), and multi-language support (English/Indonesian).",
      id: "Aplikasi berbasis web ini memungkinkan pengguna untuk mengelola catatan pribadi mereka secara efisien. Fitur sistem yang kuat untuk membuat, mengarsipkan, dan menghapus catatan, diamankan oleh autentikasi pengguna. Aplikasi ini meningkatkan pengalaman pengguna dengan pencarian real-time, kustomisasi tema (Mode Gelap/Terang), dan dukungan multi-bahasa (Inggris/Indonesia)."
    },
    challenges: {
      en: "Managing complex global states like theme and language preferences across the application while ensuring seamless navigation and protected routes for authenticated users.",
      id: "Mengelola status global yang kompleks seperti preferensi tema dan bahasa di seluruh aplikasi sambil memastikan navigasi yang mulus dan rute yang dilindungi untuk pengguna yang diautentikasi."
    },
    solution: {
      en: "Implemented React Context API for efficient global state management (Theme & Locale). Used React Router DOM for handling navigation and protecting routes requiring authentication. Integrated a REST API for persistent data storage and user management.",
      id: "Menerapkan React Context API untuk manajemen status global yang efisien (Tema & Lokal). Menggunakan React Router DOM untuk menangani navigasi dan melindungi rute yang memerlukan autentikasi. Mengintegrasikan REST API untuk penyimpanan data persisten dan manajemen pengguna."
    },
    lessonLearned: {
      en: "This project advanced my React skills significantly, especially in using Hooks (`useContext`, `useEffect`) and creating Custom Hooks. I also learned patterns for securing client-side routes.",
      id: "Proyek ini meningkatkan keterampilan React saya secara signifikan, terutama dalam menggunakan Hooks (`useContext`, `useEffect`) dan membuat Custom Hooks. Saya juga mempelajari pola untuk mengamankan rute sisi klien."
    },
    features: {
      en: [
        "User Registration & Login (JWT)",
        "Create, Archive, & Delete Notes",
        "Real-time Search & Filtering",
        "Dark/Light Mode & Multi-language"
      ],
      id: [
        "Registrasi & Login Pengguna (JWT)",
        "Buat, Arsipkan, & Hapus Catatan",
        "Pencarian & Pemfilteran Real-time",
        "Mode Gelap/Terang & Multi-bahasa"
      ]
    },
    techStack: [
      { name: "React", icon: "devicon-react-original" },
      { name: "Vite", icon: "devicon-vitejs-plain" },
      { name: "CSS3", icon: "devicon-css3-plain" }
    ],
    github: "https://github.com/Rafie1715/personal-notes-app-with-react", 
    live: "https://reactpersonalnotes.netlify.app",
    gallery: [
      "/images/project-notesapp2.webp",
      "/images/project-notesapp3.webp",
      "/images/project-notesapp4.webp"
    ] 
  },
  {
    id: "sentimen-deepseek",
    title: {
      en: "Deepseek App Sentiment Analysis",
      id: "Analisis Sentimen Aplikasi Deepseek"
    },
    category: "python",
    image: "/images/project-deepseek.webp",
    shortDesc: {
      en: "Sentiment analysis of Deepseek app reviews on Google Play Store using Naive Bayes algorithm.",
      id: "Analisis sentimen ulasan aplikasi Deepseek di Google Play Store menggunakan algoritma Naive Bayes."
    },
    fullDesc: {
      en: "With the rise of mobile app usage, user reviews on platforms like Google Play Store have become crucial data for product evaluation. This research aims to perform sentiment analysis on the Deepseek app reviews to classify user opinions into positive, negative, and neutral categories. The study utilizes text mining stages starting from data collection, preprocessing, feature extraction using TF-IDF, to classification using the Multinomial Naive Bayes algorithm.",
      id: "Seiring meningkatnya penggunaan aplikasi mobile, ulasan pengguna di platform seperti Google Play Store telah menjadi sumber data krusial untuk evaluasi produk. Penelitian ini bertujuan untuk melakukan analisis sentimen terhadap ulasan aplikasi Deepseek guna mengklasifikasikan opini pengguna ke dalam kategori positif, negatif, dan netral. Penelitian menerapkan tahapan text mining mulai dari pengumpulan data, preprocessing, ekstraksi fitur menggunakan TF-IDF, hingga klasifikasi dengan algoritma Multinomial Naive Bayes."
    },
    challenges: {
      en: "Validating manual sentiment labeling, especially for neutral categories which are prone to misinterpretation, and handling unstructured text data from user reviews.",
      id: "Melakukan validasi pelabelan sentimen secara manual, terutama untuk kategori netral yang rentan salah interpretasi, serta menangani data teks yang tidak terstruktur dari ulasan pengguna."
    },
    solution: {
      en: "Implemented a complete preprocessing pipeline (Case Folding, Tokenization, Stopword Removal, Lemmatization) and used TF-IDF for feature extraction. The Multinomial Naive Bayes model achieved an accuracy of 87.67%.",
      id: "Menerapkan pipeline preprocessing lengkap (Case Folding, Tokenisasi, Stopword Removal, Lemmatization) dan menggunakan TF-IDF untuk ekstraksi fitur. Model Multinomial Naive Bayes berhasil mencapai akurasi 87.67%."
    },
    lessonLearned: {
      en: "I learned how to apply Text Mining techniques effectively and analyze model performance using Confusion Matrix. It also highlighted the importance of preprocessing in NLP tasks.",
      id: "Saya belajar cara menerapkan teknik Text Mining secara efektif dan menganalisis kinerja model menggunakan Confusion Matrix. Ini juga menyoroti pentingnya preprocessing dalam tugas NLP."
    },
    features: {
      en: [
        "Text Preprocessing (Stopword, Lemmatization)",
        "TF-IDF Feature Extraction",
        "Multinomial Naive Bayes Classification",
        "87.67% Model Accuracy"
      ],
      id: [
        "Preprocessing Teks (Stopword, Lemmatization)",
        "Ekstraksi Fitur TF-IDF",
        "Klasifikasi Multinomial Naive Bayes",
        "Akurasi Model 87.67%"
      ]
    },
    techStack: [
      { name: "Python", icon: "devicon-python-plain" },
      { name: "Scikit-Learn", icon: "devicon-scikitlearn-plain" },
      { name: "Pandas", icon: "devicon-pandas-plain" }
    ],
    github: "https://github.com/Rafie1715/UAS-Machine-Learning",
    gallery: [
      "/images/project-deepseek2.webp",
      "/images/project-deepseek3.webp",
      "/images/project-deepseek4.webp"
    ] 
  },
  {
    id: "green-sort-unity",
    title: {
      en: "Green Sort: Waste Sorting Simulation",
      id: "Green Sort: Simulasi Pemilahan Sampah"
    },
    category: "game",
    image: "/images/project-greensort.webp",
    shortDesc: {
      en: "A first-person 3D simulation game built with Unity to educate users on waste sorting (Organic, Inorganic, B3).",
      id: "Game simulasi 3D sudut pandang orang pertama yang dibangun dengan Unity untuk edukasi pemilahan sampah (Organik, Anorganik, B3)."
    },
    fullDesc: {
      en: "Green Sort is a desktop-based Virtual Reality (VR) simulation aimed at educating users on proper waste disposal. Acting as a recycling plant officer, players face a conveyor belt bringing various types of trash. The objective is to grab and sort the waste into the correct bins: Organic, Inorganic, or Hazardous (B3). This project emphasizes interactive learning through gamification.",
      id: "Green Sort adalah simulasi Virtual Reality (VR) berbasis Desktop yang bertujuan mengedukasi pengguna tentang cara memilah sampah yang benar. Berperan sebagai petugas pabrik daur ulang, pemain menghadapi conveyor belt yang membawa berbagai jenis sampah. Tujuannya adalah mengambil dan memilah sampah ke tong yang sesuai: Organik, Anorganik, atau B3. Proyek ini menekankan pembelajaran interaktif melalui gamifikasi."
    },
    challenges: {
      en: "Building the 3D environment from scratch using ProBuilder without relying on pre-made scenes, and implementing realistic physics for the grab-and-throw mechanics on moving objects.",
      id: "Membangun environment 3D dari nol menggunakan ProBuilder tanpa mengandalkan scene jadi, serta mengimplementasikan fisika yang realistis untuk mekanika ambil-dan-lempar (grab-and-throw) pada objek yang bergerak."
    },
    solution: {
      en: "Utilized Unity's Physics engine and C# scripting to create a custom 'Object Grabbable' system. The environment was modeled manually using ProBuilder to fit the industrial recycling theme.",
      id: "Memanfaatkan engine Fisika Unity dan scripting C# untuk membuat sistem 'Object Grabbable' kustom. Lingkungan dimodelkan secara manual menggunakan ProBuilder agar sesuai dengan tema industri daur ulang."
    },
    features: {
      en: [
        "First-Person Perspective (FPP) Gameplay",
        "Conveyor Belt System",
        "Interactive Grab & Throw Mechanics",
        "Real-time Scoring System & Audio Feedback",
        "3 Waste Categories (Organic, Inorganic, B3)"
      ],
      id: [
        "Gameplay Sudut Pandang Orang Pertama (FPP)",
        "Sistem Conveyor Belt Berjalan",
        "Mekanik Interaktif Ambil & Lempar",
        "Sistem Skor Real-time & Umpan Balik Audio",
        "3 Kategori Sampah (Organik, Anorganik, B3)"
      ]
    },
    techStack: [
      { name: "Unity", icon: "devicon-unity-plain" },
      { name: "C#", icon: "devicon-csharp-plain" },
      { name: "ProBuilder", icon: "fas fa-cubes" },
    ],
    github: "https://github.com/Rafie1715/UAS-ARVR", 
    gallery: [
      "/images/project-greensort2.webp",
      "/images/project-greensort3.webp",
      "/images/project-greensort4.webp",
      "/images/project-greensort5.webp"
    ]
  },
  {
    id: "portfolio-website",
    title: {
      en: "Personal Portfolio Website",
      id: "Website Portfolio Pribadi"
    },
    category: "web",
    image: "/images/project-portfolio.webp",
    impact: {
      en: "Full-stack Portfolio • Interactive 3D section • Dynamic integrations",
      id: "Portfolio Full-stack • Section 3D interaktif • Integrasi dinamis"
    },
    shortDesc: {
      en: "A modern personal portfolio website to showcase projects, skills, achievements, and real-time integrations in one platform.",
      id: "Website portfolio pribadi modern untuk menampilkan proyek, skill, pencapaian, dan integrasi real-time dalam satu platform."
    },
    fullDesc: {
      en: "This portfolio website was built as a central hub for my professional identity as a software developer. The platform presents selected projects with detailed case studies, highlights my technical stack, and includes dynamic integrations such as GitHub statistics and visitor tracking. I focused on creating a polished user experience with smooth animations, responsive layouts, bilingual content (English and Indonesian), and an admin workflow for managing project data.",
      id: "Website portfolio ini dibangun sebagai pusat identitas profesional saya sebagai software developer. Platform ini menampilkan proyek-proyek pilihan dengan studi kasus yang detail, menyoroti tech stack saya, serta menyertakan integrasi dinamis seperti statistik GitHub dan visitor tracking. Saya berfokus pada pengalaman pengguna yang rapi dengan animasi halus, layout responsif, konten bilingual (Inggris dan Indonesia), serta alur admin untuk mengelola data proyek."
    },
    challenges: {
      en: "The main challenge was combining multiple complex features (multi-language support, API-driven widgets, SEO optimization, 3D interactive components, and admin content management) while maintaining strong performance and clean UX across desktop and mobile devices.",
      id: "Tantangan utama adalah menggabungkan banyak fitur kompleks (dukungan multi-bahasa, widget berbasis API, optimasi SEO, komponen 3D interaktif, dan manajemen konten admin) sambil tetap menjaga performa tinggi dan UX yang bersih di desktop maupun mobile."
    },
    solution: {
      en: "I implemented a modular React architecture with reusable components and route-based page composition. Tailwind CSS was used for fast UI iteration and consistent styling, while Firebase supported data workflows. For dynamic sections, I integrated serverless functions and external APIs with graceful fallbacks. I also applied SEO metadata per page and optimized media formats to keep the site lightweight.",
      id: "Saya menerapkan arsitektur React modular dengan komponen reusable dan komposisi halaman berbasis route. Tailwind CSS digunakan untuk iterasi UI yang cepat dan styling yang konsisten, sementara Firebase mendukung alur data. Untuk section dinamis, saya mengintegrasikan serverless functions dan API eksternal dengan fallback yang aman. Saya juga menerapkan metadata SEO per halaman dan mengoptimalkan format media agar situs tetap ringan."
    },
    lessonLearned: {
      en: "This project strengthened my end-to-end web engineering skills: architecting scalable frontend structure, managing asynchronous external data, improving Core Web Vitals, and balancing visual creativity with maintainable production code.",
      id: "Proyek ini memperkuat kemampuan web engineering end-to-end saya: merancang struktur frontend yang scalable, mengelola data eksternal asinkron, meningkatkan Core Web Vitals, serta menyeimbangkan kreativitas visual dengan kode production yang mudah dirawat."
    },
    features: {
      en: [
        "Bilingual Content (English/Indonesian) with i18n",
        "Dynamic Project Showcase with Detail Pages",
        "Real-time Integrations (GitHub, Visitor Counter)",
        "Interactive 3D ID Card Section",
        "Admin Dashboard for Project Management",
        "SEO Optimization and Social Metadata"
      ],
      id: [
        "Konten Bilingual (Inggris/Indonesia) dengan i18n",
        "Showcase Proyek Dinamis dengan Halaman Detail",
        "Integrasi Real-time (GitHub, Visitor Counter)",
        "Section Kartu ID 3D Interaktif",
        "Dashboard Admin untuk Manajemen Proyek",
        "Optimasi SEO dan Metadata Sosial"
      ]
    },
    techStack: [
      { name: "React", icon: "devicon-react-original" },
      { name: "Vite", icon: "devicon-vitejs-plain" },
      { name: "Tailwind CSS", icon: "devicon-tailwindcss-plain" },
      { name: "Firebase", icon: "devicon-firebase-plain" },
      { name: "Netlify", icon: "devicon-netlify-plain" },
      { name: "Three.js", icon: "devicon-threejs-original" }
    ],
    github: "https://github.com/Rafie1715/Portfolio-Rafie",
    live: "https://rafierb.me",
    gallery: []
  }
];

const evidenceById = {
  "OD60ttuTSwZW62TRJFm6": {
    "contribution": {
      "en": "Independent Informatics thesis: I built the Kotlin tracking and assessment flow, used Firebase for application data, and evaluated a Random Forest classifier with Scikit-Learn.",
      "id": "Skripsi Informatika mandiri: saya membangun alur pelacakan dan penilaian dengan Kotlin, menggunakan Firebase untuk data aplikasi, dan mengevaluasi klasifikasi Random Forest dengan Scikit-Learn."
    },
    "flow": [
      {
        "en": "Record sleep activity and complete the daily assessment.",
        "id": "Catat aktivitas tidur dan lengkapi penilaian harian."
      },
      {
        "en": "Review the sleep-quality classification.",
        "id": "Tinjau hasil klasifikasi kualitas tidur."
      },
      {
        "en": "Explore weekly statistics and educational content.",
        "id": "Lihat statistik mingguan dan konten edukasi."
      }
    ],
    "metricContext": {
      "en": "92.06% refers to the classification accuracy reported in the thesis evaluation. It describes model performance, rather than a measured improvement in users’ sleep.",
      "id": "92,06% merujuk pada akurasi klasifikasi yang dilaporkan dalam evaluasi skripsi. Angka ini menjelaskan kinerja model, bukan peningkatan kualitas tidur pengguna yang telah diukur."
    },
    "article": "/blog/restup-random-forest-android"
  },
  "mandiri-news": {
    "contribution": {
      "en": "In the Bank Mandiri x Rakamin project-based virtual internship, I built three Android screens and integrated three REST endpoints using MVVM, Retrofit, Coroutines, and Paging 3.",
      "id": "Dalam project-based virtual internship Bank Mandiri x Rakamin, saya membangun tiga layar Android dan mengintegrasikan tiga REST endpoint menggunakan MVVM, Retrofit, Coroutines, dan Paging 3."
    },
    "metricContext": {
      "en": "88.71/100 is the program assessment score (Excellent). The images show the implemented news feed and the project presentation.",
      "id": "88,71/100 merupakan nilai evaluasi program (Excellent). Gambar menampilkan implementasi feed berita dan presentasi proyek."
    },
    "article": "/blog/mandiri-news-paging-android"
  },
  "planetku": {
    "contribution": {
      "en": "I worked on UI/UX, login and registration, Google Maps, backend integration, and bringing the ML team's model into the Android application. Model development and evaluation belonged to the ML team.",
      "id": "Saya mengerjakan UI/UX, login dan registrasi, Google Maps, integrasi backend, serta integrasi model tim ML ke aplikasi Android. Pengembangan dan evaluasi model merupakan bagian tim ML."
    },
    "metricContext": {
      "en": "The ML team reported 90% classification accuracy. My contribution was Android development and model integration; a reproducible model evaluation is not included here.",
      "id": "Tim ML melaporkan akurasi klasifikasi 90%. Kontribusi saya adalah pengembangan Android dan integrasi model; evaluasi model yang dapat direproduksi belum disertakan di sini."
    }
  }
};
for (const project of projects) {
  Object.assign(project, caseStudyDetails[project.id] || {});
  if (galleryCaptions[project.id]) project.galleryCaptions = galleryCaptions[project.id];
  if (evidenceById[project.id]) project.evidence = evidenceById[project.id];
}
