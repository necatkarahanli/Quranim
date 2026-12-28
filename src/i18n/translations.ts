import type { Language } from '../types';

export interface Translations {
  brand: string;
  dir: 'ltr' | 'rtl';
  langName: string;
  nav: {
    today: string;
    mushaf: string;
    course: string;
    mistakes: string;
    index: string;
    progress: string;
  };
  actions: {
    memorize: string;
    read: string;
    startRecording: string;
    stopRecording: string;
    analyzing: string;
    voiceCorrection: string;
    stopVoice: string;
    generatingVoice: string;
    hearWord: string;
    playAyah: string;
    pauseAyah: string;
    prevPage: string;
    nextPage: string;
    go: string;
    reset: string;
    checkText: string;
    bookmark: string;
    bookmarked: string;
    revealAll: string;
    hideAll: string;
    showTranslation: string;
    hideTranslation: string;
    openPage: string;
    practiceThisVerse: string;
    fullPageScope: string;
    retry: string;
    getTip: string;
    clearResults: string;
    hintNextWord: string;
    layoutMenu: string;
    settings: string;
    close: string;
    installApp: string;
    markResolved: string;
    clearResolved: string;
    downloadPage: string;
    downloadJuz: string;
    downloadJuz30: string;
    downloadAllText: string;
    cancelDownload: string;
    clearOfflineCache: string;
    startCourse: string;
  };
  views: {
    medina: string;
    medinaDesc: string;
    adaptive: string;
    adaptiveDesc: string;
    ayah: string;
    ayahDesc: string;
    word: string;
    wordDesc: string;
  };
  hideModes: {
    label: string;
    none: string;
    blur: string;
    blocks: string;
    lines: string;
    firstLetter: string;
    linesActiveToast: string;
  };
  labels: {
    juz: string;
    page: string;
    pages: string;
    surah: string;
    ayah: string;
    ayahs: string;
    words: string;
    accuracy: string;
    correct: string;
    wrong: string;
    skipped: string;
    extra: string;
    legendUncertain: string;
    legendUnclear: string;
    recitedTextTitle: string;
    recitedPlaceholder: string;
    mistakesTitle: string;
    noMistakes: string;
    expected: string;
    youSaid: string;
    manualInputTitle: string;
    manualInputHint: string;
    manualTextareaPlaceholder: string;
    referenceAudio: string;
    tapWordHint: string;
    tapHiddenHint: string;
    recordingHint: string;
    unclearSpeechHint: string;
    bismillah: string;
    meccan: string;
    medinan: string;
    searchSurah: string;
    allSurahs: string;
    selectedVerseScope: string;
    coachTipTitle: string;
    voiceSpeaking: string;
    listeningMic: string;
    emptyTranscript: string;
    onlineEnhanced: string;
    offlineLocal: string;
    cachedSource: string;
    mutashabihatTitle: string;
    tajweedLegendTitle: string;
    qalqalah: string;
    ghunnah: string;
    madd: string;
    silent: string;
  };
  settingsSheet: {
    title: string;
    layoutSection: string;
    tajweedLabel: string;
    tajweedDesc: string;
    feedbackSection: string;
    hapticLabel: string;
    hapticDesc: string;
    soundAlertLabel: string;
    soundAlertDesc: string;
    autoVoiceLabel: string;
    autoVoiceDesc: string;
    engineSection: string;
    engineAuto: string;
    engineAutoDesc: string;
    engineOffline: string;
    engineOfflineDesc: string;
    offlineSection: string;
    offlineStats: string;
    audioFilesCount: string;
    downloading: string;
    offlineReadyHint: string;
    iosInstallTitle: string;
    iosInstallSteps: string;
    audioSection: string;
    reciterLabel: string;
    speedLabel: string;
    repeatLabel: string;
  };
  courseView: {
    title: string;
    subtitle: string;
    tabTaklit: string;
    tabExam: string;
    tabPlan: string;
    startSession: string;
    stopSession: string;
    phaseIdle: string;
    phaseTeaching: string;
    phaseReady: string;
    phaseListening: string;
    phaseChecking: string;
    phasePassed: string;
    phaseRetry: string;
    phaseCompleted: string;
    replayAyah: string;
    imitateNow: string;
    skipAyah: string;
    prevAyah: string;
    passThresholdLabel: string;
    autoAdvanceLabel: string;
    autoAdvanceDesc: string;
    hideWordsLabel: string;
    repeatBeforeLabel: string;
    progressCount: string;
    passedMessage: string;
    retryMessage: string;
    reteachingMessage: string;
    completedTitle: string;
    completedSubtitle: string;
    testFullPage: string;
    nextPageCourse: string;
    restartCourse: string;
    examTitle: string;
    examSubtitle: string;
    scopePage: string;
    scopePracticed: string;
    scopeJuz30: string;
    newQuestion: string;
    playCue: string;
    revealAnswer: string;
    checkAnswer: string;
    examScore: string;
    examHint: string;
    examNoPages: string;
    planTitle: string;
    planSubtitle: string;
    systemOttoman: string;
    systemOttomanDesc: string;
    systemLinear: string;
    systemLinearDesc: string;
    lessonHam: string;
    lessonHas: string;
    distantReview: string;
    completeLesson: string;
    completedToday: string;
    completedTotal: string;
    openInTaklit: string;
    juzSelector: string;
  };
  todayView: {
    greeting: string;
    streakLabel: string;
    streakUnit: string;
    startStreak: string;
    dailyGoalTitle: string;
    dailyGoalSubtitle: string;
    resumeCardTitle: string;
    weakSpotsCardTitle: string;
    weakSpotsCount: string;
    quickActionsTitle: string;
    openMedina: string;
    offlineHubTitle: string;
  };
  mistakesView: {
    title: string;
    subtitle: string;
    filterOpen: string;
    filterAll: string;
    filterResolved: string;
    emptyOpen: string;
    resolvedLabel: string;
  };
  juzView: {
    title: string;
    subtitle: string;
    tabJuz: string;
    tabSurahs: string;
  };
  surahView: {
    title: string;
    subtitle: string;
    noMatches: string;
  };
  progressView: {
    title: string;
    subtitle: string;
    practicedPages: string;
    masteredPages: string;
    averageAccuracy: string;
    dailyGoalLabel: string;
    bookmarksTitle: string;
    noBookmarks: string;
    recentHistory: string;
    noHistory: string;
    dateCol: string;
    pageCol: string;
    accuracyCol: string;
    mistakesCol: string;
    actionCol: string;
    continueReading: string;
    heatmapTitle: string;
    heatmapSubtitle: string;
    hifzPlanPages: string;
  };
  errors: {
    micDenied: string;
    micUnsupported: string;
    offlineSpeechUnsupported: string;
    pageLoadFailed: string;
    pageOfflineMissing: string;
    transcribeFailed: string;
    ttsFailed: string;
    noSpeechDetected: string;
    audioPlayFailed: string;
    audioOfflineMissing: string;
  };
  footerNote: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  tr: {
    brand: "Kur'an'ım",
    dir: 'ltr',
    langName: 'Türkçe',
    nav: {
      today: 'Bugün',
      mushaf: 'Mushaf',
      course: 'Öğrenme Kursu',
      mistakes: 'Hatalar',
      index: '30 Cüz',
      progress: 'İlerleme',
    },
    actions: {
      memorize: 'Ezberden',
      read: 'Oku',
      startRecording: 'Okuyuşumu Dinle',
      stopRecording: 'Durdur',
      analyzing: 'Tilavet çözümleniyor…',
      voiceCorrection: 'Sesli Yanıt',
      stopVoice: 'Sesi Durdur',
      generatingVoice: 'Sesli düzeltme hazırlanıyor…',
      hearWord: 'Kelimeyi Dinle',
      playAyah: 'Dinle',
      pauseAyah: 'Duraklat',
      prevPage: 'Önceki',
      nextPage: 'Sonraki',
      go: 'Git',
      reset: 'Sıfırla',
      checkText: 'Metni Kontrol Et',
      bookmark: 'İşaretle',
      bookmarked: 'İşaretli',
      revealAll: 'Tümünü Göster',
      hideAll: 'Tümünü Gizle',
      showTranslation: 'Tercümeyi Göster',
      hideTranslation: 'Tercümeyi Gizle',
      openPage: 'Sayfayı Aç',
      practiceThisVerse: 'Bu Ayeti Ezberle',
      fullPageScope: 'Tüm Sayfa',
      retry: 'Tekrar Dene',
      getTip: 'Hoca Notu Al',
      clearResults: 'Temizle',
      hintNextWord: 'İpucu',
      layoutMenu: 'Mushaf Düzeni',
      settings: 'Ayarlar',
      close: 'Kapat',
      installApp: 'Uygulamayı Yükle',
      markResolved: 'Düzelttim',
      clearResolved: 'Çözülenleri Temizle',
      downloadPage: 'Bu Sayfayı Kaydet (Ses + Metin)',
      downloadJuz: 'Bu Cüzü Kaydet (Metin + Ses)',
      downloadJuz30: '30. Cüzü İndir (Sayfa 582–604)',
      downloadAllText: 'Tüm Kur’an Metnini İndir (604 Sayfa)',
      cancelDownload: 'İndirmeyi İptal Et',
      clearOfflineCache: 'Önbelleği Temizle',
      startCourse: 'Taklit Kursu',
    },
    views: {
      medina: 'Medine Mushafı (1405)',
      medinaDesc: 'Klasik sayfa düzeni, süslü sure başlığı ve isteğe bağlı tecvid renkleri',
      adaptive: 'Uyarlanabilir Metin',
      adaptiveDesc: 'Boyutlandırılabilir akıcı Kur’an metni ve satır aralığı',
      ayah: 'Ayet Ayet & Tercüme',
      ayahDesc: 'Her ayet ayrı satırda — tercüme yalnızca istediğinizde açılır',
      word: 'Kelime Kelime',
      wordDesc: 'Her kelime ayrı kartta — tek dokunuşla dinleme ve gizleme',
    },
    hideModes: {
      label: 'Gizleme şekli',
      none: 'Açık',
      blur: 'Bulanık',
      blocks: 'Blok',
      lines: 'Satırlar',
      firstLetter: 'İlk Harf',
      linesActiveToast: 'Ayetleri gizle: Aktif',
    },
    labels: {
      juz: 'Cüz',
      page: 'Sayfa',
      pages: 'sayfa',
      surah: 'Sure',
      ayah: 'Ayet',
      ayahs: 'ayet',
      words: 'kelime',
      accuracy: 'Doğruluk',
      correct: 'Doğru',
      wrong: 'Hata',
      skipped: 'Atlandı',
      extra: 'Fazla',
      legendUncertain: 'Emin değilim',
      legendUnclear: 'Sesini anlamadım',
      recitedTextTitle: 'Okuduklarınız',
      recitedPlaceholder: 'Mikrofona basıp okuyun; kelimeleriniz burada görünecek.',
      mistakesTitle: 'Renkli Hata Kaydı',
      noMistakes: 'Maşallah! Bu okumada hata bulunmadı.',
      expected: 'Doğrusu',
      youSaid: 'Okuduğunuz',
      manualInputTitle: 'Yazarak Test Et',
      manualInputHint: 'Mikrofon olmadan denemek için okuduğunuz Arapça metni girin.',
      manualTextareaPlaceholder: 'Örn: تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ ...',
      referenceAudio: 'Tilavet (El-Afâsî)',
      tapWordHint: 'Kelimeyi dinlemek veya hata ayrıntısını görmek için dokunun.',
      tapHiddenHint: 'Gizli kelimeyi açmak için dokunun veya İpucu düğmesine basın.',
      recordingHint: 'Dinleniyor… Okumanızı bitirince Durdur düğmesine basın.',
      unclearSpeechHint: 'Sesini iyi anlayamadım. Yaklaşarak tane tane oku.',
      bismillah: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
      meccan: 'Mekkî',
      medinan: 'Medenî',
      searchSurah: 'Sure adı veya numarası ara…',
      allSurahs: 'Tümü',
      selectedVerseScope: 'Seçili ayet',
      coachTipTitle: 'Hoca Notu',
      voiceSpeaking: 'Sesli düzeltme oynatılıyor…',
      listeningMic: 'Kayıt sürüyor',
      emptyTranscript: 'Sesini iyi anlayamadım. Yaklaşarak tane tane oku.',
      onlineEnhanced: 'Çevrimiçi · Gelişmiş',
      offlineLocal: 'Çevrimdışı · Cihaz Modu',
      cachedSource: 'Çevrimdışı hazır',
      mutashabihatTitle: 'Benzer Ayet Uyarısı',
      tajweedLegendTitle: 'Tecvid renkleri',
      qalqalah: 'Kalkale',
      ghunnah: 'Gunne / İhfa',
      madd: 'Med',
      silent: 'Sakin / Vasıl',
    },
    settingsSheet: {
      title: 'Ayarlar ve Çevrimdışı Paketler',
      layoutSection: 'Mushaf Düzeni ve Yazı Tipi',
      tajweedLabel: 'Tecvid Renkleri',
      tajweedDesc: 'Kalkale, gunne, med ve vasıl harflerini renklendir (çevrimdışı çalışır).',
      feedbackSection: 'Ezber Hata Bildirimleri',
      hapticLabel: 'Titreşimle Uyar',
      hapticDesc: 'Hata veya atlama tespit edildiğinde hafif titreşim ver.',
      soundAlertLabel: 'Sesli Uyarı Sesi',
      soundAlertDesc: 'Hatalı okumada kısa uyarı sesi çal.',
      autoVoiceLabel: 'Otomatik Sesli Düzeltme',
      autoVoiceDesc: 'Hata çıktığında Sesli Yanıt otomatik başlasın.',
      engineSection: 'Dinleme Motoru',
      engineAuto: 'Otomatik (Çevrimiçi Gemini / Çevrimdışı Cihaz)',
      engineAutoDesc: 'İnternet varken en yüksek doğruluk; yokken cihaz üzerinde canlı dinleme.',
      engineOffline: 'Sadece Cihazda (Canlı / Çevrimdışı)',
      engineOfflineDesc: 'İnternet kullanmadan kelimeleri okurken anlık ekrana yazar.',
      offlineSection: 'Çevrimdışı Kullanım (Metin & Ses)',
      offlineStats: 'Kayıtlı sayfa',
      audioFilesCount: 'Çevrimdışı ses (ayet)',
      downloading: 'İndiriliyor…',
      offlineReadyHint: 'Kaydedilen sayfaları ve sesleri internet olmadan da dinleyebilir ve ezber kontrolü yapabilirsiniz.',
      iosInstallTitle: 'iPhone / iPad’e Yükle',
      iosInstallSteps: 'Safari’de Paylaş düğmesine dokunun, ardından “Ana Ekrana Ekle” seçeneğini seçin.',
      audioSection: 'Kâri, Hız ve Tekrar Döngüsü',
      reciterLabel: 'Kâri (Hoca)',
      speedLabel: 'Okuma Hızı',
      repeatLabel: 'Ayet Tekrarı',
    },
    courseView: {
      title: 'Öğrenme Kursu',
      subtitle: 'Medine Mushafı üzerinde ayet ayet dinle, taklit et, doğrulanınca sonraki ayete geç.',
      tabTaklit: 'Taklit Kursu',
      tabExam: 'Hafız Sınavı',
      tabPlan: 'Osmanlı Usulü',
      startSession: 'Kursu Başlat',
      stopSession: 'Kursu Durdur',
      phaseIdle: 'Başlamak için Kursu Başlat düğmesine basın.',
      phaseTeaching: 'Hoca okuyor — dikkatlice dinleyin…',
      phaseReady: 'Sıra sizde — aynı ayeti taklit ederek okuyun.',
      phaseListening: 'Sizi dinliyorum… Bitirince Durdur’a basın.',
      phaseChecking: 'Okumanız bu ayetle karşılaştırılıyor…',
      phasePassed: 'Harika! Doğru okudunuz, sonraki ayete geçiliyor.',
      phaseRetry: 'Bu ayette eksik veya hata var — tekrar dinleyip okuyun.',
      phaseCompleted: 'Bu sayfadaki tüm ayetler başarıyla tamamlandı!',
      replayAyah: 'Ayeti Tekrar Dinle',
      imitateNow: 'Taklit Et (Mikrofon)',
      skipAyah: 'Sonraki Ayet',
      prevAyah: 'Önceki Ayet',
      passThresholdLabel: 'Geçiş Doğruluğu',
      autoAdvanceLabel: 'Otomatik İlerle',
      autoAdvanceDesc: 'Dinletince mikrofonu aç, doğruysa sonraki ayete geç, hatalıysa tekrar öğret.',
      hideWordsLabel: 'Taklit sırasında kelimeleri gizle',
      repeatBeforeLabel: 'Ön dinletme tekrarı',
      progressCount: 'Tamamlanan ayet',
      passedMessage: 'Maşallah! Ayet pekiştirildi.',
      retryMessage: 'Tekrar deneyelim; işaretli kelimelere dikkat edin.',
      reteachingMessage: 'Ayet yeniden öğretiliyor…',
      completedTitle: 'Sayfa Tamamlandı!',
      completedSubtitle: 'Tüm ayetleri taklit ederek başarıyla okudunuz.',
      testFullPage: 'Ezberden Tüm Sayfayı Oku',
      nextPageCourse: 'Sonraki Sayfanın Kursuna Geç',
      restartCourse: 'Baştan Başla',
      examTitle: 'Hafız Sınavı',
      examSubtitle: 'Rastgele seçilen bir ayetin başını görün, devamını ezberden okuyun.',
      scopePage: 'Bu Sayfa',
      scopePracticed: 'Çalışılan Sayfalar',
      scopeJuz30: 'Kayıtlı Sayfalar',
      newQuestion: 'Yeni Soru',
      playCue: 'Başlangıcı Dinle',
      revealAnswer: 'Cevabı Göster',
      checkAnswer: 'Okuyuşumu Kontrol Et',
      examScore: 'Sınav Puanı',
      examHint: 'Kalan kelimeleri ezberden okuyun veya yazarak kontrol edin.',
      examNoPages: 'Bu kapsamda henüz çalışılmış sayfa yok. Mevcut sayfa seçildi.',
      planTitle: 'Hafızlık Planı (Ham + Has)',
      planSubtitle: 'Klasik Osmanlı usulü veya sıralı sayfa düzeniyle günlük ezberinizi yönetin.',
      systemOttoman: 'Osmanlı Usulü (Klasik)',
      systemOttomanDesc: 'Her cüzün son sayfasından başa doğru dönüşlü ilerleme.',
      systemLinear: 'Sıralı Sistem',
      systemLinearDesc: 'Cüzün ilk sayfasından sonuna doğru sıralı ilerleme.',
      lessonHam: 'Ders Ham (Yeni Sayfa)',
      lessonHas: 'Ders Has (Aynı Cüz Tekrarı)',
      distantReview: 'Uzak Tekrar Önerileri',
      completeLesson: 'Bugünkü Dersi Tamamla',
      completedToday: 'Bugünkü ders işaretlendi',
      completedTotal: 'Tamamlanan plan sayfası',
      openInTaklit: 'Taklit Kursunda Aç',
      juzSelector: 'Aktif Cüz',
    },
    todayView: {
      greeting: 'Hayırlı çalışmalar',
      streakLabel: 'Günlük seri',
      streakUnit: 'gün',
      startStreak: 'Bugün okuyarak serini başlat',
      dailyGoalTitle: 'Günün Ezber Seti',
      dailyGoalSubtitle: 'Bugün tamamlanan kontrol',
      resumeCardTitle: 'Okuyuşumu Dinle',
      weakSpotsCardTitle: 'Zayıf Yerleri Güçlendir',
      weakSpotsCount: 'açık hata kaydı',
      quickActionsTitle: 'Hızlı Erişim',
      openMedina: 'Medine Mushafını Aç',
      offlineHubTitle: 'Çevrimdışı Durum',
    },
    mistakesView: {
      title: 'Hatalar & Zayıf Yerler',
      subtitle: 'Geçmişte yanlış veya eksik okuduğunuz kelimelere dönüp yeniden çalışın.',
      filterOpen: 'Açık Hatalar',
      filterAll: 'Tümü',
      filterResolved: 'Düzeltilenler',
      emptyOpen: 'Harika! Açık hata kaydınız bulunmuyor.',
      resolvedLabel: 'Düzeltildi',
    },
    juzView: {
      title: '30 Cüz ve 114 Sure',
      subtitle: 'İstediğiniz cüz veya sureyi seçip Medine Mushafı sayfasına geçin.',
      tabJuz: '30 Cüz',
      tabSurahs: '114 Sure',
    },
    surahView: {
      title: 'Sure Fihristi',
      subtitle: 'Tüm 114 sure — ayet sayısı ve Medine Mushafı sayfa numarasıyla.',
      noMatches: 'Aramanızla eşleşen sure bulunamadı.',
    },
    progressView: {
      title: 'Ezber Takibi',
      subtitle: 'Tüm ilerlemeniz, yer imleriniz ve ayarlarınız bu cihazda çevrimdışı saklanır.',
      practicedPages: 'Çalışılan Sayfa',
      masteredPages: 'Pekiştirilen (≥%90)',
      averageAccuracy: 'Ortalama Doğruluk',
      dailyGoalLabel: 'Günlük hedef (kontrol)',
      bookmarksTitle: 'İşaretli Sayfalar',
      noBookmarks: 'Henüz işaretlenmiş bir sayfa yok.',
      recentHistory: 'Son Tilavet Kayıtları',
      noHistory: 'Henüz bir ezber kontrolü yapmadınız.',
      dateCol: 'Tarih',
      pageCol: 'Sayfa',
      accuracyCol: 'Doğruluk',
      mistakesCol: 'Hata',
      actionCol: 'İşlem',
      continueReading: 'Kaldığın Yerden Devam Et',
      heatmapTitle: 'Son 28 Gün Çalışma Serisi',
      heatmapSubtitle: 'Her kare bir günü temsil eder; koyu yeşil daha fazla çalışma demektir.',
      hifzPlanPages: 'Plan Sayfası',
    },
    errors: {
      micDenied: 'Mikrofon izni verilmedi. Tarayıcı ayarlarından izin verin.',
      micUnsupported: 'Tarayıcı ses kaydını desteklemiyor. Yazarak test bölümünü kullanabilirsiniz.',
      offlineSpeechUnsupported: 'Bu tarayıcı çevrimdışı canlı konuşma tanımayı desteklemiyor. Chrome/Edge kullanın veya internet bağlantısıyla Gemini moduna geçin.',
      pageLoadFailed: 'Sayfa yüklenemedi. İnternet bağlantınızı kontrol edin.',
      pageOfflineMissing: 'Çevrimdışısınız ve bu sayfa henüz cihazınıza kaydedilmedi. Çevrimiçiyken Ayarlar’dan indirebilirsiniz.',
      transcribeFailed: 'Okuma çözümlenemedi. Lütfen tekrar deneyin.',
      ttsFailed: 'Sesli düzeltme oluşturulamadı.',
      noSpeechDetected: 'Sesini iyi anlayamadım. Yaklaşarak tane tane oku.',
      audioPlayFailed: 'Ses dosyası oynatılamadı.',
      audioOfflineMissing: 'Çevrimdışısınız ve bu ayetin sesi henüz indirilmedi. Cihaz sesiyle okunuyor.',
    },
    footerNote: 'Medine Mushafı (1405) · Çevrimdışı PWA · Uygurca, Arapça, Türkçe, İngilizce',
  },

  ug: {
    brand: 'قۇرئانىم',
    dir: 'rtl',
    langName: 'ئۇيغۇرچە',
    nav: {
      today: 'بۈگۈن',
      mushaf: 'مۇسھەف',
      course: 'كۇرس',
      mistakes: 'خاتالىقلار',
      index: '30 پارە',
      progress: 'ئىلگىرىلەش',
    },
    actions: {
      memorize: 'ياددىن',
      read: 'ئوقۇش',
      startRecording: 'قىرائىتىمنى ئاڭلا',
      stopRecording: 'توختىتىش',
      analyzing: 'قىرائەت تەھلىل قىلىنىۋاتىدۇ…',
      voiceCorrection: 'ئاۋازلىق جاۋاب',
      stopVoice: 'ئاۋازنى توختىتىش',
      generatingVoice: 'ئاۋازلىق تۈزىتىش تەييارلىنىۋاتىدۇ…',
      hearWord: 'سۆزنى ئاڭلاش',
      playAyah: 'ئاڭلاش',
      pauseAyah: 'توختىتىش',
      prevPage: 'ئالدىنقى',
      nextPage: 'كېيىنكى',
      go: 'ئۆتۈش',
      reset: 'ئەسلىگە قايتۇرۇش',
      checkText: 'تېكىستنى تەكشۈرۈش',
      bookmark: 'بەلگە قويۇش',
      bookmarked: 'بەلگە قويۇلدى',
      revealAll: 'ھەممىنى كۆرسىتىش',
      hideAll: 'ھەممىنى يوشۇرۇش',
      showTranslation: 'تەرجىمىنى كۆرسىتىش',
      hideTranslation: 'تەرجىمىنى يوشۇرۇش',
      openPage: 'بەتنى ئېچىش',
      practiceThisVerse: 'بۇ ئايەتنى يادلاش',
      fullPageScope: 'پۈتۈن بەت',
      retry: 'قايتا سىناش',
      getTip: 'ئۇستاز نەسىھىتى',
      clearResults: 'تازىلاش',
      hintNextWord: 'ئىشارەت',
      layoutMenu: 'مۇسھەف تىزىمى',
      settings: 'تەڭشەكلەر',
      close: 'تاقاش',
      installApp: 'ئەپنى قاچىلاش',
      markResolved: 'تۈزەتتىم',
      clearResolved: 'تۈزىتىلگەنلەرنى تازىلاش',
      downloadPage: 'بۇ بەتنى ساقلاش (تېكىست+ئاۋاز)',
      downloadJuz: 'بۇ پارىنى ساقلاش',
      downloadJuz30: '30-پارىنى چۈشۈرۈش (582–604)',
      downloadAllText: 'پۈتۈن قۇرئان مەتىنىنى چۈشۈرۈش (604 بەت)',
      cancelDownload: 'چۈشۈرۈشنى توختىتىش',
      clearOfflineCache: 'كەشنى تازىلاش',
      startCourse: 'تەقلىد كۇرسى',
    },
    views: {
      medina: 'مەدىنە مۇسھەفى (1405)',
      medinaDesc: 'ئەنئەنىۋى بەت قۇرۇلمىسى، زىننەتلەنگەن سۈرە بېشى ۋە تەجۋىد رەڭلىرى',
      adaptive: 'ماسلىشىشچان تېكىست',
      adaptiveDesc: 'چوڭ-كىچىك قىلغىلى بولىدىغان قۇرئان مەتىنى',
      ayah: 'ئايەت ۋە تەرجىمە',
      ayahDesc: 'تەرجىمە پەقەت سىز تەلەپ قىلغاندىلا كۆرۈنىدۇ',
      word: 'سۆز بويىچە',
      wordDesc: 'ھەر بىر سۆز ئايرىم كارتىدا — ئاڭلاش ۋە يوشۇرۇش ئاسان',
    },
    hideModes: {
      label: 'يوشۇرۇش ئۇسۇلى',
      none: 'ئوچۇق',
      blur: 'تۇتۇق',
      blocks: 'بۆلەك',
      lines: 'قۇرلار',
      firstLetter: 'تۇنجى ھەرپ',
      linesActiveToast: 'ئايەتلەرنى يوشۇرۇش: ئاكتىپ',
    },
    labels: {
      juz: 'پارە',
      page: 'بەت',
      pages: 'بەت',
      surah: 'سۈرە',
      ayah: 'ئايەت',
      ayahs: 'ئايەت',
      words: 'سۆز',
      accuracy: 'توغرىلىق',
      correct: 'توغرا',
      wrong: 'خاتا',
      skipped: 'چۈشۈپ قالغان',
      extra: 'ئارتۇق',
      legendUncertain: 'ئېنىق ئەمەس',
      legendUnclear: 'ئاۋاز چۈشىنىلمىدى',
      recitedTextTitle: 'ئوقۇغانلىرىڭىز',
      recitedPlaceholder: 'مىكروفوننى بېسىپ ئوقۇڭ؛ سۆزلىرىڭىز مۇشۇ يەرگە يېزىلىدۇ.',
      mistakesTitle: 'رەڭلىك خاتالىق خاتىرىسى',
      noMistakes: 'ماشائاللاھ! بۇ قىرائەتتە خاتالىق بايقالمىدى.',
      expected: 'توغرىسى',
      youSaid: 'ئوقۇغىنىڭىز',
      manualInputTitle: 'يېزىپ سىناش',
      manualInputHint: 'مىكروفون بولمىسا ئوقۇغان ئەرەبچە تېكىستنى كىرگۈزۈپ سىناڭ.',
      manualTextareaPlaceholder: 'مەسىلەن: تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ ...',
      referenceAudio: 'ئۈلگە قىرائەت (ئەل-ئەفاسى)',
      tapWordHint: 'سۆزنى ئاڭلاش ياكى تەپسىلاتىنى كۆرۈش ئۈچۈن بېسىڭ.',
      tapHiddenHint: 'يوشۇرۇن سۆزنى ئېچىش ئۈچۈن بېسىڭ ياكى ئىشارەتنى ئىشلىتىڭ.',
      recordingHint: 'ئاڭلاۋاتىمەن… تۈگىگەندە توختىتىشنى بېسىڭ.',
      unclearSpeechHint: 'ئاۋازىڭىز ياخشى ئاڭلانمىدى. يېقىنراق تۇرۇپ ئېنىق ئوقۇڭ.',
      bismillah: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
      meccan: 'مەككىي',
      medinan: 'مەدىنىي',
      searchSurah: 'سۈرە ئىسمى ياكى نومۇرىنى ئىزدەش…',
      allSurahs: 'ھەممىسى',
      selectedVerseScope: 'تاللانغان ئايەت',
      coachTipTitle: 'ئۇستاز ئەسكەرتمىسى',
      voiceSpeaking: 'ئاۋازلىق تۈزىتىش قويۇلۇۋاتىدۇ…',
      listeningMic: 'خاتىرىلىنىۋاتىدۇ',
      emptyTranscript: 'ئاۋازىڭىز ياخشى ئاڭلانمىدى. يېقىنراق تۇرۇپ ئېنىق ئوقۇڭ.',
      onlineEnhanced: 'توردا · كۈچەيتىلگەن',
      offlineLocal: 'تورسىز · ئۈسكۈنە ھالىتى',
      cachedSource: 'تورسىز تەييار',
      mutashabihatTitle: 'ئۆخشاش ئايەت ئەسكەرتمىسى',
      tajweedLegendTitle: 'تەجۋىد رەڭلىرى',
      qalqalah: 'قەلقەلە',
      ghunnah: 'غۇننە / ئىخفا',
      madd: 'مەد',
      silent: 'ۋەسىل / سۇكۇن',
    },
    settingsSheet: {
      title: 'تەڭشەكلەر ۋە تورسىز بوغچىلار',
      layoutSection: 'مۇسھەف تىزىمى ۋە خەت نۇسخىسى',
      tajweedLabel: 'تەجۋىد رەڭلىرى',
      tajweedDesc: 'قەلقەلە، غۇننە ۋە مەد ھەرپلىرىنى رەڭلەيدۇ (تورسىز ئىشلەيدۇ).',
      feedbackSection: 'خاتالىق ئاگاھلاندۇرۇشلىرى',
      hapticLabel: 'تىترەش بىلەن ئاگاھلاندۇرۇش',
      hapticDesc: 'خاتالىق بايقالغاندا يېنىك تىترەيدۇ.',
      soundAlertLabel: 'ئاۋازلىق ئاگاھلاندۇرۇش',
      soundAlertDesc: 'خاتا ئوقۇغاندا قىسقا ئاۋاز بىلەن ئەسكەرتىدۇ.',
      autoVoiceLabel: 'ئاپتوماتىك ئاۋازلىق تۈزىتىش',
      autoVoiceDesc: 'خاتالىق چىققاندا ئاۋازلىق جاۋاب ئاپتوماتىك باشلىنىدۇ.',
      engineSection: 'ئاڭلاش ماتورى',
      engineAuto: 'ئاپتوماتىك (توردا Gemini / تورسىز ئۈسكۈنە)',
      engineAutoDesc: 'تور باردا ئەڭ يۇقىرى ئېنىقلىق، تورسىزدا ئۈسكۈنىدە جانلىق ئاڭلاش.',
      engineOffline: 'پەقەت ئۈسكۈنىدە (جانلىق / تورسىز)',
      engineOfflineDesc: 'تور ئىشلەتمەي سۆزلەرنى ئېكرانغا بىۋاسىتە يازىدۇ.',
      offlineSection: 'تورسىز ئىشلىتىش (مەتىن ۋە ئاۋاز)',
      offlineStats: 'ساقلانغان بەت',
      audioFilesCount: 'تورسىز ئاۋاز (ئايەت)',
      downloading: 'چۈشۈرۈلۈۋاتىدۇ…',
      offlineReadyHint: 'ساقلانغان بەت ۋە ئاۋازلارنى تور بولمىسىمۇ ئاڭلاش ۋە يادلاشقا ئىشلىتىشكە بولىدۇ.',
      iosInstallTitle: 'iPhone / iPad غا قاچىلاش',
      iosInstallSteps: 'Safari دا ھەمبەھىرلەش كۇنۇپكىسىنى بېسىپ «باش ئېكرانغا قوشۇش» نى تاللاڭ.',
      audioSection: 'قارى، سۈرئەت ۋە تەكرارلاش',
      reciterLabel: 'قارى (ئۇستاز)',
      speedLabel: 'ئوقۇش سۈرئىتى',
      repeatLabel: 'ئايەت تەكرارى',
    },
    courseView: {
      title: 'ئۆگىنىش كۇرسى',
      subtitle: 'مەدىنە مۇسھەفىدا ئايەت بويىچە ئاڭلاپ تەقلىد قىلىڭ؛ توغرا ئوقۇسىڭىز كېيىنكىسىگە ئۆتىدۇ.',
      tabTaklit: 'تەقلىد كۇرسى',
      tabExam: 'ھاپىز ئىمتىھانى',
      tabPlan: 'ئوسمانلى ئۇسۇلى',
      startSession: 'كۇرسنى باشلاش',
      stopSession: 'كۇرسنى توختىتىش',
      phaseIdle: 'باشلاش ئۈچۈن «كۇرسنى باشلاش» نى بېسىڭ.',
      phaseTeaching: 'ئۇستاز ئوقۇۋاتىدۇ — دىققەت بىلەن ئاڭلاڭ…',
      phaseReady: 'نۆۋەت سىزدە — ئوخشاش ئايەتنى تەقلىد قىلىپ ئوقۇڭ.',
      phaseListening: 'سىزنى ئاڭلاۋاتىمەن… تۈگىگەندە توختىتىشنى بېسىڭ.',
      phaseChecking: 'قىرائىتىڭىز مۇشۇ ئايەت بىلەن سېلىشتۇرۇلۇۋاتىدۇ…',
      phasePassed: 'ئاپىرىن! توغرا ئوقۇدىڭىز، كېيىنكى ئايەتكە ئۆتىمىز.',
      phaseRetry: 'خاتالىق بايقالدى — بۇ ئايەتنى قايتا ئاڭلاپ ئوقۇڭ.',
      phaseCompleted: 'بۇ بەتتىكى بارلىق ئايەتلەر تاماملاندى!',
      replayAyah: 'ئايەتنى قايتا ئاڭلاش',
      imitateNow: 'تەقلىد قىلىش (مىكروفون)',
      skipAyah: 'كېيىنكى ئايەت',
      prevAyah: 'ئالدىنقى ئايەت',
      passThresholdLabel: 'ئۆتۈش توغرىلىقى',
      autoAdvanceLabel: 'ئاپتوماتىك ئىلگىرىلەش',
      autoAdvanceDesc: 'ئاڭلىتىپ بولۇپ مىكروفوننى ئاچىدۇ، توغرا بولسا كېيىنكىسىگە ئۆتىدۇ.',
      hideWordsLabel: 'تەقلىد قىلغاندا سۆزلەرنى يوشۇرۇش',
      repeatBeforeLabel: 'ئالدىن ئاڭلىتىش تەكرارى',
      progressCount: 'تاماملانغان ئايەت',
      passedMessage: 'ماشائاللاھ! ئايەت پۇختىلاندى.',
      retryMessage: 'قايتا سىنايلى؛ بەلگىلەنگەن سۆزلەرگە دىققەت قىلىڭ.',
      reteachingMessage: 'ئايەت قايتا ئۆگىتىلىۋاتىدۇ…',
      completedTitle: 'بەت تاماملاندى!',
      completedSubtitle: 'بارلىق ئايەتلەرنى تەقلىد قىلىپ ئوقۇپ تۈگەتتىڭىز.',
      testFullPage: 'پۈتۈن بەتنى ياددىن ئوقۇش',
      nextPageCourse: 'كېيىنكى بەت كۇرسى',
      restartCourse: 'باشتىن باشلاش',
      examTitle: 'ھاپىز ئىمتىھانى',
      examSubtitle: 'تاسادىپىي ئايەتنىڭ بېشىنى كۆرۈپ، داۋامىنى ياددىن ئوقۇڭ.',
      scopePage: 'مۇشۇ بەت',
      scopePracticed: 'مەشىق قىلغان بەتلەر',
      scopeJuz30: 'ساقلانغان بەتلەر',
      newQuestion: 'يېڭى سوئال',
      playCue: 'بېشىنى ئاڭلاش',
      revealAnswer: 'جاۋابنى كۆرسىتىش',
      checkAnswer: 'تەكشۈرۈش',
      examScore: 'نەتىجە',
      examHint: 'قالغان سۆزلەرنى ياددىن ئوقۇڭ ياكى يېزىپ تەكشۈرۈڭ.',
      examNoPages: 'بۇ دائىرىدە بەت تېپىلمىدى. ھازىرقى بەت تاللاندى.',
      planTitle: 'ياادلاش پىلانى (خام + خاس)',
      planSubtitle: 'ئەنئەنىۋى ئوسمانلى ئۇسۇلى ياكى تەرتىپلىك ئۇسۇلدا پىلان قۇرۇڭ.',
      systemOttoman: 'ئوسمانلى ئۇسۇلى (كلاسسىك)',
      systemOttomanDesc: 'ھەر بىر پارىنىڭ ئاخىرقى بېتىدىن باشقا قاراپ ئايلانما يادلاش.',
      systemLinear: 'تەرتىپلىك سىستېما',
      systemLinearDesc: 'پارىنىڭ بىرىنچى بېتىدىن ئاخىرىغىچە تەرتىپلىك ئىلگىرىلەش.',
      lessonHam: 'خام دەرس (يېڭى بەت)',
      lessonHas: 'خاس دەرس (ئايلانما تەكرار)',
      distantReview: 'يىراق تەكرار تەۋسىيەلىرى',
      completeLesson: 'بۈگۈنكى دەرسنى تاماملاش',
      completedToday: 'بۈگۈنكى دەرس بەلگىلەندى',
      completedTotal: 'تاماملانغان پىلان بېتى',
      openInTaklit: 'تەقلىد كۇرسىدا ئېچىش',
      juzSelector: 'ئاكتىپ پارە',
    },
    todayView: {
      greeting: 'خەيرلىك مەشىق',
      streakLabel: 'كۈنلۈك داۋاملىق',
      streakUnit: 'كۈن',
      startStreak: 'بۈگۈن ئوقۇپ ئادىتىڭىزنى باشلاڭ',
      dailyGoalTitle: 'بۈگۈنكى يادلاش نىشانى',
      dailyGoalSubtitle: 'بۈگۈن تاماملانغان مەشىق',
      resumeCardTitle: 'قىرائىتىمنى ئاڭلا',
      weakSpotsCardTitle: 'ئاجىز جايلارنى پۇختىلاش',
      weakSpotsCount: 'ئوچۇق خاتالىق',
      quickActionsTitle: 'تېز زىيارەت',
      openMedina: 'مەدىنە مۇسھەفىنى ئېچىش',
      offlineHubTitle: 'تورسىز ھالەت',
    },
    mistakesView: {
      title: 'خاتالىقلار ۋە ئاجىز جايلار',
      subtitle: 'بۇرۇن خاتا ياكى چۈشۈپ قالغان سۆزلەرگە قايتىپ مەشىق قىلىڭ.',
      filterOpen: 'ئوچۇق خاتالىقلار',
      filterAll: 'ھەممىسى',
      filterResolved: 'تۈزىتىلگەنلەر',
      emptyOpen: 'ماشائاللاھ! ئوچۇق خاتالىق يوق.',
      resolvedLabel: 'تۈزىتىلدى',
    },
    juzView: {
      title: '30 پارە ۋە 114 سۈرە',
      subtitle: 'پارىنى ياكى سۈرىنى تاللاپ مەدىنە مۇسھەفىغا ئۆتۈڭ.',
      tabJuz: '30 پارە',
      tabSurahs: '114 سۈرە',
    },
    surahView: {
      title: 'سۈرىلەر مۇندەرىجىسى',
      subtitle: 'بارلىق 114 سۈرە — ئايەت سانى ۋە بەت نومۇرى بىلەن.',
      noMatches: 'ماس كېلىدىغان سۈرە تېپىلمىدى.',
    },
    progressView: {
      title: 'يادلاش خاتىرىسى',
      subtitle: 'بارلىق نەتىجىلىرىڭىز ۋە تەڭشەكلىرىڭىز مۇشۇ ئۈسكۈنىدە ساقلىنىدۇ.',
      practicedPages: 'مەشىق قىلغان بەت',
      masteredPages: 'پۇختىلانغان (≥%90)',
      averageAccuracy: 'ئوتتۇرىچە توغرىلىق',
      dailyGoalLabel: 'كۈنلۈك نىشان',
      bookmarksTitle: 'بەلگە قويۇلغان بەتلەر',
      noBookmarks: 'تېخى بەلگە قويۇلغان بەت يوق.',
      recentHistory: 'يېقىنقى قىرائەت خاتىرىلىرى',
      noHistory: 'تېخى مەشىق خاتىرىسى يوق.',
      dateCol: 'چېسلا',
      pageCol: 'بەت',
      accuracyCol: 'توغرىلىق',
      mistakesCol: 'خاتالىق',
      actionCol: 'مەشغۇلات',
      continueReading: 'داۋاملاشتۇرۇش',
      heatmapTitle: 'يېقىنقى 28 كۈنلۈك داۋاملىق',
      heatmapSubtitle: 'ھەر بىر كاتەك بىر كۈننى بىلدۈرىدۇ.',
      hifzPlanPages: 'پىلان بېتى',
    },
    errors: {
      micDenied: 'مىكروفون رۇخسىتى بېرىلمىدى.',
      micUnsupported: 'بۇ توركۆرگۈچ ئاۋاز ئېلىشنى قوللىمايدۇ.',
      offlineSpeechUnsupported: 'بۇ توركۆرگۈچ تورسىز جانلىق ئاۋاز تونۇشنى قوللىمايدۇ.',
      pageLoadFailed: 'بەت يۈكلەنمىدى.',
      pageOfflineMissing: 'سىز تورسىز ھالەتتە، بۇ بەت تېخى چۈشۈرۈلمىگەن.',
      transcribeFailed: 'قىرائەت تەھلىل قىلىنمىدى.',
      ttsFailed: 'ئاۋازلىق تۈزىتىش تەييارلانمىدى.',
      noSpeechDetected: 'ئاۋازىڭىز ياخشى ئاڭلانمىدى. يېقىنراق تۇرۇپ ئېنىق ئوقۇڭ.',
      audioPlayFailed: 'ئاۋاز قويۇلمىدى.',
      audioOfflineMissing: 'بۇ ئايەتنىڭ ئاۋازى تېخى چۈشۈرۈلمىگەن. ئۈسكۈنە ئاۋازى بىلەن ئوقۇلۇۋاتىدۇ.',
    },
    footerNote: 'مەدىنە مۇسھەفى (1405) · تورسىز PWA · ئۇيغۇرچە، ئەرەبچە، تۈركچە، ئىنگلىزچە',
  },

  ar: {
    brand: 'قرآني',
    dir: 'rtl',
    langName: 'العربية',
    nav: {
      today: 'اليوم',
      mushaf: 'المصحف',
      course: 'الدورة',
      mistakes: 'الأخطاء',
      index: '30 جزءاً',
      progress: 'التقدم',
    },
    actions: {
      memorize: 'غيباً',
      read: 'قراءة',
      startRecording: 'استمع لتلاوتي',
      stopRecording: 'إيقاف',
      analyzing: 'جارٍ تحليل التلاوة…',
      voiceCorrection: 'الرد الصوتي',
      stopVoice: 'إيقاف الصوت',
      generatingVoice: 'جارٍ إعداد التصحيح الصوتي…',
      hearWord: 'استمع للكلمة',
      playAyah: 'استماع',
      pauseAyah: 'إيقاف مؤقت',
      prevPage: 'السابقة',
      nextPage: 'التالية',
      go: 'انتقال',
      reset: 'إعادة ضبط',
      checkText: 'تحقق من النص',
      bookmark: 'حفظ علامة',
      bookmarked: 'محفوظة',
      revealAll: 'إظهار الكل',
      hideAll: 'إخفاء الكل',
      showTranslation: 'إظهار الترجمة',
      hideTranslation: 'إخفاء الترجمة',
      openPage: 'افتح الصفحة',
      practiceThisVerse: 'سمّع هذه الآية',
      fullPageScope: 'الصفحة كاملة',
      retry: 'أعد المحاولة',
      getTip: 'ملاحظة المعلم',
      clearResults: 'مسح',
      hintNextWord: 'تلميح',
      layoutMenu: 'تنسيق المصحف',
      settings: 'الإعدادات',
      close: 'إغلاق',
      installApp: 'تثبيت التطبيق',
      markResolved: 'تم الإتقان',
      clearResolved: 'مسح المتقن',
      downloadPage: 'حفظ الصفحة (نص + صوت)',
      downloadJuz: 'حفظ الجزء الحالي',
      downloadJuz30: 'تحميل جزء عم (582–604)',
      downloadAllText: 'تحميل نص القرآن كاملاً (604 صفحة)',
      cancelDownload: 'إلغاء التحميل',
      clearOfflineCache: 'مسح الذاكرة المؤقتة',
      startCourse: 'دورة التلقين',
    },
    views: {
      medina: 'مصحف المدينة (1405)',
      medinaDesc: 'تخطيط المصحف الكلاسيكي مع إطار السورة وألوان التجويد الاختيارية',
      adaptive: 'نص متكيف',
      adaptiveDesc: 'نص قرآني مرن قابل لتغيير الحجم',
      ayah: 'آية بآية مع الترجمة',
      ayahDesc: 'تظهر الترجمة فقط عند طلبك لها',
      word: 'كلمة بكلمة',
      wordDesc: 'كل كلمة في بطاقة مستقلة للاستماع والإخفاء',
    },
    hideModes: {
      label: 'طريقة الإخفاء',
      none: 'ظاهر',
      blur: 'مموّه',
      blocks: 'مربعات',
      lines: 'أسطر',
      firstLetter: 'أول حرف',
      linesActiveToast: 'إخفاء الآيات: مفعل',
    },
    labels: {
      juz: 'جزء',
      page: 'صفحة',
      pages: 'صفحة',
      surah: 'سورة',
      ayah: 'آية',
      ayahs: 'آيات',
      words: 'كلمة',
      accuracy: 'الدقة',
      correct: 'صحيح',
      wrong: 'خطأ',
      skipped: 'محذوف',
      extra: 'زائد',
      legendUncertain: 'غير متأكد',
      legendUnclear: 'لم أفهم الصوت',
      recitedTextTitle: 'ما قرأته',
      recitedPlaceholder: 'اضغط الميكروفون واقرأ لتظهر كلماتك هنا مباشرة.',
      mistakesTitle: 'توثيق الأخطاء بالألوان',
      noMistakes: 'ما شاء الله! لا توجد أخطاء في هذه التلاوة.',
      expected: 'الصواب',
      youSaid: 'تلاوتك',
      manualInputTitle: 'اختبار بالنص',
      manualInputHint: 'اكتب أو الصق النص العربي للتحقق بدون ميكروفون.',
      manualTextareaPlaceholder: 'مثال: تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ ...',
      referenceAudio: 'تلاوة مرجعية (العفاسي)',
      tapWordHint: 'اضغط على الكلمة لسماع نطقها الصحيح أو تفاصيل الخطأ.',
      tapHiddenHint: 'اضغط على الكلمة المخفية لإظهارها أو استخدم زر التلميح.',
      recordingHint: 'جارٍ الاستماع… اضغط إيقاف عند الانتهاء.',
      unclearSpeechHint: 'لم أتمكن من سماع صوتك بوضوح. اقترب واقرأ بتأنٍ.',
      bismillah: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
      meccan: 'مكية',
      medinan: 'مدنية',
      searchSurah: 'ابحث باسم السورة أو رقمها…',
      allSurahs: 'الكل',
      selectedVerseScope: 'الآية المحددة',
      coachTipTitle: 'ملاحظة المعلم',
      voiceSpeaking: 'جارٍ تشغيل التصحيح الصوتي…',
      listeningMic: 'جارٍ التسجيل',
      emptyTranscript: 'لم أتمكن من سماع صوتك بوضوح. اقترب واقرأ بتأنٍ.',
      onlineEnhanced: 'متصل · وضع متقدم',
      offlineLocal: 'دون إنترنت · وضع الجهاز',
      cachedSource: 'متاح دون إنترنت',
      mutashabihatTitle: 'تنبيه متشابهات',
      tajweedLegendTitle: 'ألوان التجويد',
      qalqalah: 'قلقلة',
      ghunnah: 'غنة / إخفاء',
      madd: 'مد',
      silent: 'همزة وصل / صامت',
    },
    settingsSheet: {
      title: 'الإعدادات والعمل دون إنترنت',
      layoutSection: 'تنسيق المصحف والخط',
      tajweedLabel: 'ألوان التجويد',
      tajweedDesc: 'تلوين أحكام القلقلة والغنة والمد والوصل (يعمل دون إنترنت).',
      feedbackSection: 'تنبيهات الأخطاء',
      hapticLabel: 'تنبيه بالاهتزاز',
      hapticDesc: 'اهتزاز خفيف عند اكتشاف خطأ أو حذف.',
      soundAlertLabel: 'تنبيه صوتي',
      soundAlertDesc: 'نغمة هادئة عند وجود خطأ في التلاوة.',
      autoVoiceLabel: 'تصحيح صوتي تلقائي',
      autoVoiceDesc: 'تشغيل الرد الصوتي تلقائياً عند وجود أخطاء.',
      engineSection: 'محرك الاستماع',
      engineAuto: 'تلقائي (Gemini متصل / الجهاز دون إنترنت)',
      engineAutoDesc: 'أعلى دقة عند الاتصال، واستماع مباشر على الجهاز عند الانقطاع.',
      engineOffline: 'على الجهاز فقط (مباشر / دون إنترنت)',
      engineOfflineDesc: 'يكتب الكلمات مباشرة أثناء التلاوة بدون إنترنت.',
      offlineSection: 'التخزين دون إنترنت (نص وصوت)',
      offlineStats: 'الصفحات المحفوظة',
      audioFilesCount: 'مقاطع صوت محفوظة',
      downloading: 'جارٍ التحميل…',
      offlineReadyHint: 'يمكنك قراءة واستماع وتسميع الصفحات المحفوظة حتى بدون اتصال بالإنترنت.',
      iosInstallTitle: 'التثبيت على iPhone / iPad',
      iosInstallSteps: 'اضغط زر المشاركة في Safari ثم اختر "إضافة إلى الشاشة الرئيسية".',
      audioSection: 'القارئ والسرعة والتكرار',
      reciterLabel: 'القارئ (المعلم)',
      speedLabel: 'سرعة التلاوة',
      repeatLabel: 'تكرار الآية',
    },
    courseView: {
      title: 'دورة التلقين والتكرار',
      subtitle: 'على مصحف المدينة: استمع لآية واحدة ثم قلدها، وإذا أتقنتها تنتقل للتالية تلقائياً.',
      tabTaklit: 'دورة التلقين',
      tabExam: 'اختبار الحفظ',
      tabPlan: 'الطريقة العثمانية',
      startSession: 'ابدأ الدورة',
      stopSession: 'إيقاف الدورة',
      phaseIdle: 'اضغط «ابدأ الدورة» لبدء التلقين آية بآية.',
      phaseTeaching: 'المعلم يقرأ الآن — استمع بانتباه…',
      phaseReady: 'دورك الآن — قلد نفس الآية بصوتك.',
      phaseListening: 'جارٍ الاستماع إليك… اضغط إيقاف عند الانتهاء.',
      phaseChecking: 'جارٍ التحقق من تلاوتك للآية…',
      phasePassed: 'أحسنت! قراءة صحيحة، جارٍ الانتقال للآية التالية.',
      phaseRetry: 'يوجد خطأ أو نقص — أعد الاستماع للآية وتكرارها.',
      phaseCompleted: 'تم إتقان جميع آيات هذه الصفحة بنجاح!',
      replayAyah: 'أعد الآية',
      imitateNow: 'قلّد الآن (ميكروفون)',
      skipAyah: 'الآية التالية',
      prevAyah: 'الآية السابقة',
      passThresholdLabel: 'نسبة الإتقان للانتقال',
      autoAdvanceLabel: 'تقدم تلقائي',
      autoAdvanceDesc: 'يفتح الميكروفون بعد المعلم، وينتقل عند الإتقان أو يعيد التعليم عند الخطأ.',
      hideWordsLabel: 'إخفاء الكلمات أثناء التقليد',
      repeatBeforeLabel: 'تكرار المعلم قبل التقليد',
      progressCount: 'الآيات المتقنة',
      passedMessage: 'ما شاء الله! تم إتقان الآية.',
      retryMessage: 'لنحاول مرة أخرى مع الانتباه للكلمات الملونة.',
      reteachingMessage: 'جارٍ إعادة تلقين الآية…',
      completedTitle: 'تم إتقان الصفحة!',
      completedSubtitle: 'أتممت تقليد جميع آيات هذه الصفحة بنجاح.',
      testFullPage: 'تسميع الصفحة كاملة غيباً',
      nextPageCourse: 'دورة الصفحة التالية',
      restartCourse: 'إعادة من البداية',
      examTitle: 'اختبار الحفظ العشوائي',
      examSubtitle: 'تظهر بداية آية عشوائية وعليك إكمالها من ذاكرتك.',
      scopePage: 'هذه الصفحة',
      scopePracticed: 'الصفحات المتدرب عليها',
      scopeJuz30: 'الصفحات المحفوظة',
      newQuestion: 'سؤال جديد',
      playCue: 'استمع للبداية',
      revealAnswer: 'إظهار الإجابة',
      checkAnswer: 'تحقق من تلاوتي',
      examScore: 'النتيجة',
      examHint: 'أكمل الآية صوتياً أو اكتبها للتحقق.',
      examNoPages: 'لا توجد صفحات في هذا النطاق، تم اختيار الصفحة الحالية.',
      planTitle: 'خطة الحفظ (جديد + ماضٍ)',
      planSubtitle: 'اتبع الطريقة العثمانية الكلاسيكية أو الترتيب المتسلسل.',
      systemOttoman: 'الطريقة العثمانية',
      systemOttomanDesc: 'البدء من آخر صفحة في كل جزء صعوداً مع مراجعة دورية.',
      systemLinear: 'الترتيب المتسلسل',
      systemLinearDesc: 'التقدم من أول صفحة في الجزء إلى آخره.',
      lessonHam: 'الدرس الجديد (خام)',
      lessonHas: 'المراجعة القريبة (خاص)',
      distantReview: 'اقتراحات المراجعة البعيدة',
      completeLesson: 'إتمام درس اليوم',
      completedToday: 'تم تسجيل درس اليوم',
      completedTotal: 'صفحات الخطة المكتملة',
      openInTaklit: 'افتح في دورة التلقين',
      juzSelector: 'الجزء النشط',
    },
    todayView: {
      greeting: 'بارك الله في وقتك',
      streakLabel: 'سلسلة الأيام',
      streakUnit: 'يوم',
      startStreak: 'ابدأ سلسلتك بالتلاوة اليوم',
      dailyGoalTitle: 'هدف اليوم للحفظ',
      dailyGoalSubtitle: 'جلسات اليوم المكتملة',
      resumeCardTitle: 'استمع لتلاوتي',
      weakSpotsCardTitle: 'تقوية مواضع الضعف',
      weakSpotsCount: 'أخطاء مفتوحة',
      quickActionsTitle: 'وصول سريع',
      openMedina: 'افتح مصحف المدينة',
      offlineHubTitle: 'حالة عدم الاتصال',
    },
    mistakesView: {
      title: 'الأخطاء ومواضع الضعف',
      subtitle: 'راجع الكلمات التي أخطأت فيها سابقاً وأعد تثبيتها.',
      filterOpen: 'مفتوحة',
      filterAll: 'الكل',
      filterResolved: 'متقنة',
      emptyOpen: 'ما شاء الله! لا توجد أخطاء مفتوحة.',
      resolvedLabel: 'تم الإتقان',
    },
    juzView: {
      title: '30 جزءاً و114 سورة',
      subtitle: 'اختر الجزء أو السورة للانتقال إلى صفحة مصحف المدينة.',
      tabJuz: '30 جزءاً',
      tabSurahs: '114 سورة',
    },
    surahView: {
      title: 'فهرس السور',
      subtitle: 'جميع السور الـ 114 مع عدد الآيات ورقم الصفحة.',
      noMatches: 'لم يتم العثور على سورة مطابقة.',
    },
    progressView: {
      title: 'سجل الحفظ',
      subtitle: 'تُحفظ بياناتك وإعداداتك محلياً دون اتصال.',
      practicedPages: 'صفحات متدرب عليها',
      masteredPages: 'متقنة (≥90%)',
      averageAccuracy: 'متوسط الدقة',
      dailyGoalLabel: 'الهدف اليومي',
      bookmarksTitle: 'العلامات المرجعية',
      noBookmarks: 'لا توجد صفحات محفوظة بعد.',
      recentHistory: 'أحدث الجلسات',
      noHistory: 'لا توجد جلسات بعد.',
      dateCol: 'التاريخ',
      pageCol: 'الصفحة',
      accuracyCol: 'الدقة',
      mistakesCol: 'الأخطاء',
      actionCol: 'إجراء',
      continueReading: 'متابعة من آخر صفحة',
      heatmapTitle: 'سجل آخر 28 يوماً',
      heatmapSubtitle: 'كل مربع يمثل يوماً من التدريب.',
      hifzPlanPages: 'صفحات الخطة',
    },
    errors: {
      micDenied: 'تم رفض إذن الميكروفون.',
      micUnsupported: 'المتصفح لا يدعم التسجيل الصوتي.',
      offlineSpeechUnsupported: 'المتصفح لا يدعم التعرف المباشر دون إنترنت.',
      pageLoadFailed: 'تعذر تحميل الصفحة.',
      pageOfflineMissing: 'أنت غير متصل وهذه الصفحة غير محفوظة محلياً بعد.',
      transcribeFailed: 'تعذر تحليل التلاوة.',
      ttsFailed: 'تعذر إنشاء التصحيح الصوتي.',
      noSpeechDetected: 'لم أتمكن من سماع صوتك بوضوح. اقترب واقرأ بتأنٍ.',
      audioPlayFailed: 'تعذر تشغيل الصوت.',
      audioOfflineMissing: 'صوت هذه الآية غير محفوظ دون إنترنت. يتم النطق بصوت الجهاز.',
    },
    footerNote: 'مصحف المدينة (1405) · تطبيق ويب دون إنترنت · الأويغورية، العربية، التركية، الإنجليزية',
  },

  en: {
    brand: "Kur'an'ım",
    dir: 'ltr',
    langName: 'English',
    nav: {
      today: 'Today',
      mushaf: 'Mushaf',
      course: 'Course',
      mistakes: 'Mistakes',
      index: '30 Juz',
      progress: 'Progress',
    },
    actions: {
      memorize: 'Hidden',
      read: 'Read',
      startRecording: 'Listen to Me',
      stopRecording: 'Stop',
      analyzing: 'Transcribing recitation…',
      voiceCorrection: 'Voice Correction',
      stopVoice: 'Stop Audio',
      generatingVoice: 'Preparing spoken correction…',
      hearWord: 'Hear Word',
      playAyah: 'Listen',
      pauseAyah: 'Pause',
      prevPage: 'Previous',
      nextPage: 'Next',
      go: 'Go',
      reset: 'Reset',
      checkText: 'Check Text',
      bookmark: 'Bookmark',
      bookmarked: 'Saved',
      revealAll: 'Reveal All',
      hideAll: 'Hide All',
      showTranslation: 'Show Translation',
      hideTranslation: 'Hide Translation',
      openPage: 'Open Page',
      practiceThisVerse: 'Practice Verse',
      fullPageScope: 'Full Page',
      retry: 'Try Again',
      getTip: 'Teacher Note',
      clearResults: 'Clear',
      hintNextWord: 'Hint',
      layoutMenu: 'Mushaf Layout',
      settings: 'Settings',
      close: 'Close',
      installApp: 'Install App',
      markResolved: 'Resolved',
      clearResolved: 'Clear Resolved',
      downloadPage: 'Save This Page (Text + Audio)',
      downloadJuz: 'Save Current Juz',
      downloadJuz30: 'Download Juz 30 (Pages 582–604)',
      downloadAllText: 'Download Full Quran Text (604 Pages)',
      cancelDownload: 'Cancel Download',
      clearOfflineCache: 'Clear Cache',
      startCourse: 'Repeat Course',
    },
    views: {
      medina: 'Medina Mushaf (1405)',
      medinaDesc: 'Classic framed page with calligraphic Surah banner & optional Tajweed colors',
      adaptive: 'Adaptive Quran Text',
      adaptiveDesc: 'Scalable flowing script sized for any screen',
      ayah: 'Verse by Verse & Translation',
      ayahDesc: 'Translation stays hidden until you choose to reveal it',
      word: 'Word by Word',
      wordDesc: 'Individual word tiles for tapping, hiding, and speaking',
    },
    hideModes: {
      label: 'Hide mode',
      none: 'Visible',
      blur: 'Blurred',
      blocks: 'Blocks',
      lines: 'Ruled Lines',
      firstLetter: 'First Letter',
      linesActiveToast: 'Hide verses: Active',
    },
    labels: {
      juz: 'Juz',
      page: 'Page',
      pages: 'pages',
      surah: 'Surah',
      ayah: 'Ayah',
      ayahs: 'ayahs',
      words: 'words',
      accuracy: 'Accuracy',
      correct: 'Correct',
      wrong: 'Mistake',
      skipped: 'Skipped',
      extra: 'Extra',
      legendUncertain: 'Uncertain',
      legendUnclear: 'Unclear audio',
      recitedTextTitle: 'What You Recited',
      recitedPlaceholder: 'Tap Listen to Me and recite; your recognized words appear here.',
      mistakesTitle: 'Color-Coded Review',
      noMistakes: 'MashaAllah! No mistakes were found in this recitation.',
      expected: 'Expected',
      youSaid: 'You said',
      manualInputTitle: 'Test with Text',
      manualInputHint: 'Paste or type Arabic verses to check without a microphone.',
      manualTextareaPlaceholder: 'Example: تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ ...',
      referenceAudio: 'Recitation (Alafasy)',
      tapWordHint: 'Tap any word to hear pronunciation or inspect details.',
      tapHiddenHint: 'Tap any hidden word to reveal it, or press Hint.',
      recordingHint: 'Listening… tap Stop when you finish reciting.',
      unclearSpeechHint: 'I could not hear clearly. Move closer and recite word by word.',
      bismillah: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
      meccan: 'Meccan',
      medinan: 'Medinan',
      searchSurah: 'Search surah name or number…',
      allSurahs: 'All',
      selectedVerseScope: 'Focused verse',
      coachTipTitle: 'Teacher Note',
      voiceSpeaking: 'Playing spoken correction…',
      listeningMic: 'Recording',
      emptyTranscript: 'I could not hear clearly. Move closer and recite word by word.',
      onlineEnhanced: 'Online · Enhanced',
      offlineLocal: 'Offline · On-Device',
      cachedSource: 'Saved offline',
      mutashabihatTitle: 'Similar Verse Note',
      tajweedLegendTitle: 'Tajweed colors',
      qalqalah: 'Qalqalah',
      ghunnah: 'Ghunnah / Ikhfa',
      madd: 'Madd',
      silent: 'Wasl / Silent',
    },
    settingsSheet: {
      title: 'Settings & Offline Packs',
      layoutSection: 'Mushaf Layout & Script',
      tajweedLabel: 'Tajweed Colors',
      tajweedDesc: 'Color Qalqalah, Ghunnah, Madd, and Wasl letters offline.',
      feedbackSection: 'Mistake Feedback Alerts',
      hapticLabel: 'Vibration Alert',
      hapticDesc: 'Short haptic pulse when a mistake or skip is found.',
      soundAlertLabel: 'Audio Chime',
      soundAlertDesc: 'Gentle tone when a mistake is detected.',
      autoVoiceLabel: 'Auto Voice Correction',
      autoVoiceDesc: 'Automatically play spoken correction when mistakes occur.',
      engineSection: 'Listening Engine',
      engineAuto: 'Auto (Gemini Online / Device Offline)',
      engineAutoDesc: 'Highest accuracy online, seamless live device recognition offline.',
      engineOffline: 'On-Device Only (Live / Offline)',
      engineOfflineDesc: 'Writes recognized words directly to screen without internet.',
      offlineSection: 'Offline Storage (Text & Audio)',
      offlineStats: 'Cached pages',
      audioFilesCount: 'Cached audio verses',
      downloading: 'Downloading…',
      offlineReadyHint: 'Cached pages and recitations stay playable and checkable without internet.',
      iosInstallTitle: 'Install on iPhone / iPad',
      iosInstallSteps: 'Tap the Share button in Safari, then choose “Add to Home Screen”.',
      audioSection: 'Reciter, Speed & Repeat Loop',
      reciterLabel: 'Reciter (Teacher)',
      speedLabel: 'Playback Speed',
      repeatLabel: 'Ayah Repeat',
    },
    courseView: {
      title: 'Learning Course',
      subtitle: 'On Medina Mushaf: listen to one ayah, imitate it, and advance once mastered.',
      tabTaklit: 'Imitation Course',
      tabExam: 'Hafiz Exam',
      tabPlan: 'Ottoman Plan',
      startSession: 'Start Course',
      stopSession: 'Stop Course',
      phaseIdle: 'Press Start Course to begin ayah-by-ayah imitation.',
      phaseTeaching: 'Teacher is reciting — listen closely…',
      phaseReady: 'Your turn — imitate this exact ayah.',
      phaseListening: 'Listening to you… tap Stop when done.',
      phaseChecking: 'Comparing your recitation with this ayah…',
      phasePassed: 'Great! Correct recitation — moving to the next ayah.',
      phaseRetry: 'Mistake or omission found — listen again and retry this ayah.',
      phaseCompleted: 'All ayahs on this page are mastered!',
      replayAyah: 'Replay Ayah',
      imitateNow: 'Imitate (Mic)',
      skipAyah: 'Next Ayah',
      prevAyah: 'Previous Ayah',
      passThresholdLabel: 'Pass Accuracy',
      autoAdvanceLabel: 'Auto Advance',
      autoAdvanceDesc: 'Auto-record after teacher, advance on pass, re-teach on mistake.',
      hideWordsLabel: 'Hide words while imitating',
      repeatBeforeLabel: 'Teacher repeats before turn',
      progressCount: 'Mastered ayahs',
      passedMessage: 'MashaAllah! Ayah mastered.',
      retryMessage: 'Let’s retry; check the highlighted words.',
      reteachingMessage: 'Re-teaching the ayah…',
      completedTitle: 'Page Mastered!',
      completedSubtitle: 'You completed every ayah on this Medina Mushaf page.',
      testFullPage: 'Recite Full Page Hidden',
      nextPageCourse: 'Next Page Course',
      restartCourse: 'Restart Page',
      examTitle: 'Hafiz Exam',
      examSubtitle: 'See the start of a random ayah and recite the continuation from memory.',
      scopePage: 'This Page',
      scopePracticed: 'Practiced Pages',
      scopeJuz30: 'Cached Pages',
      newQuestion: 'New Question',
      playCue: 'Hear Opening',
      revealAnswer: 'Reveal Answer',
      checkAnswer: 'Check Recitation',
      examScore: 'Exam Score',
      examHint: 'Recite the remaining words or type them to verify.',
      examNoPages: 'No pages in this scope yet; using the current page.',
      planTitle: 'Hifz Plan (New + Revision)',
      planSubtitle: 'Follow the classic Ottoman rotational method or linear order.',
      systemOttoman: 'Ottoman Classic',
      systemOttomanDesc: 'Rotate through each Juz from its final page backwards.',
      systemLinear: 'Linear Order',
      systemLinearDesc: 'Advance from page 1 to 20 of each Juz.',
      lessonHam: 'New Lesson (Ham)',
      lessonHas: 'Near Revision (Has)',
      distantReview: 'Distant Review Suggestions',
      completeLesson: 'Complete Today’s Lesson',
      completedToday: 'Logged for today',
      completedTotal: 'Completed plan pages',
      openInTaklit: 'Open in Course',
      juzSelector: 'Active Juz',
    },
    todayView: {
      greeting: 'Blessed practice',
      streakLabel: 'Daily streak',
      streakUnit: 'days',
      startStreak: 'Recite today to start your streak',
      dailyGoalTitle: 'Daily Hifz Set',
      dailyGoalSubtitle: 'Checks completed today',
      resumeCardTitle: 'Listen to Me',
      weakSpotsCardTitle: 'Strengthen Weak Spots',
      weakSpotsCount: 'open mistakes',
      quickActionsTitle: 'Quick Access',
      openMedina: 'Open Medina Mushaf',
      offlineHubTitle: 'Offline Status',
    },
    mistakesView: {
      title: 'Mistakes & Weak Spots',
      subtitle: 'Revisit past misread or skipped words and reinforce them.',
      filterOpen: 'Open',
      filterAll: 'All',
      filterResolved: 'Resolved',
      emptyOpen: 'Well done! You have no open mistakes.',
      resolvedLabel: 'Resolved',
    },
    juzView: {
      title: '30 Juz & 114 Surahs',
      subtitle: 'Choose any Juz or Surah to open its Medina Mushaf page.',
      tabJuz: '30 Juz',
      tabSurahs: '114 Surahs',
    },
    surahView: {
      title: 'Surah Index',
      subtitle: 'All 114 surahs with ayah counts and Medina Mushaf page numbers.',
      noMatches: 'No surah matches your search.',
    },
    progressView: {
      title: 'Memorization Progress',
      subtitle: 'All progress, bookmarks, and settings stay stored locally offline.',
      practicedPages: 'Pages Practiced',
      masteredPages: 'Mastered (≥90%)',
      averageAccuracy: 'Average Accuracy',
      dailyGoalLabel: 'Daily goal (checks)',
      bookmarksTitle: 'Bookmarked Pages',
      noBookmarks: 'No bookmarked pages yet.',
      recentHistory: 'Recent Recitations',
      noHistory: 'No recitation checks yet.',
      dateCol: 'Date',
      pageCol: 'Page',
      accuracyCol: 'Accuracy',
      mistakesCol: 'Mistakes',
      actionCol: 'Action',
      continueReading: 'Continue Last Page',
      heatmapTitle: '28-Day Practice Heatmap',
      heatmapSubtitle: 'Each square tracks daily sessions on this device.',
      hifzPlanPages: 'Plan Pages',
    },
    errors: {
      micDenied: 'Microphone permission was denied.',
      micUnsupported: 'Audio recording is not supported in this browser.',
      offlineSpeechUnsupported: 'This browser does not support offline live speech recognition.',
      pageLoadFailed: 'Could not load the Quran page.',
      pageOfflineMissing: 'You are offline and this page is not saved locally yet.',
      transcribeFailed: 'Could not transcribe the recitation.',
      ttsFailed: 'Could not synthesize spoken correction.',
      noSpeechDetected: 'I could not hear clearly. Move closer and recite word by word.',
      audioPlayFailed: 'Could not play the audio clip.',
      audioOfflineMissing: 'This verse audio is not cached offline yet. Using device voice.',
    },
    footerNote: 'Medina Mushaf (1405) · Offline PWA · Uyghur, Arabic, Turkish, English',
  },
};

export const LANGUAGE_OPTIONS: { code: Language; label: string; short: string }[] = [
  { code: 'ug', label: 'ئۇيغۇرچە', short: 'UG' },
  { code: 'ar', label: 'العربية', short: 'AR' },
  { code: 'tr', label: 'Türkçe', short: 'TR' },
  { code: 'en', label: 'English', short: 'EN' },
];
