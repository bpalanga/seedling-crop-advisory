export type LanguageCode = 'en' | 'sw' | 'kqn' | 'lue';

export interface CropLabels {
  maize: string;
  cassava: string;
  tomato: string;
}

export interface Translations {
  appName: string;
  appSubtitle: string;
  offlineMode: string;
  onlineMode: string;
  selectLanguage: string;
  stepChooseCrop: string;
  stepScanLeaf: string;
  stepDiagnosis: string;
  stepKnowledgeBase: string;
  cropLabels: CropLabels;
  crops: {
    maize: { name: string; desc: string };
    cassava: { name: string; desc: string };
    tomato: { name: string; desc: string };
  };
  takePhoto: string;
  chooseGallery: string;
  retakePhoto: string;
  scanning: string;
  switchCamera: string;
  viewfinderTip: string;
  confidence: string;
  topPredictions: string;
  healthyStatus: string;
  warningStatus: string;
  diseaseStatus: string;
  guardrailTitle: string;
  guardrailMessage: string;
  actionStepsTitle: string;
  organicAdviceTitle: string;
  chemicalAdviceTitle: string;
  nutrientAdviceTitle: string;
  preventionTitle: string;
  audioNarration: string;
  audioPlaying: string;
  audioStop: string;
  audioVoiceUnavailable: string;
  audioPackPending: string;
  audioPackDownload: string;
  audioPackDownloaded: string;
  cropMismatchTitle: string;
  cropMismatchText: string; // Template with {selected_crop} and {detected_crop}
  keepSelectedCrop: string;
  switchToDetectedCrop: string;
  draftNotice: string;
  regionalReviewNotice: string;
  localExtensionOfficerNote: string;
  toolsLink: string;
}

export const translationsData: Record<LanguageCode, Translations> = {
  en: {
    appName: "Seedling",
    appSubtitle: "Offline Crop Disease Scanner & Advisor",
    offlineMode: "Offline Mode Active",
    onlineMode: "Online",
    selectLanguage: "Language",
    stepChooseCrop: "1. Choose Crop",
    stepScanLeaf: "2. Scan Leaf",
    stepDiagnosis: "3. Diagnosis",
    stepKnowledgeBase: "Knowledge Base",
    cropLabels: {
      maize: "Maize",
      cassava: "Cassava",
      tomato: "Tomato"
    },
    crops: {
      maize: { name: "Maize", desc: "Zea mays · Staple Grain" },
      cassava: { name: "Cassava", desc: "Manihot esculenta · Root Tuber" },
      tomato: { name: "Tomato", desc: "Solanum lycopersicum · Garden Crop" }
    },
    takePhoto: "Take Photo",
    chooseGallery: "Upload from Gallery",
    retakePhoto: "Retake Photo",
    scanning: "Analyzing Leaf...",
    switchCamera: "Flip Camera",
    viewfinderTip: "Hold camera 15-20cm away in shade. Frame a single leaf.",
    confidence: "Calibrated Confidence",
    topPredictions: "Model Predictions",
    healthyStatus: "Healthy Plant",
    warningStatus: "Attention Needed",
    diseaseStatus: "Disease Detected",
    guardrailTitle: "Uncertain Diagnosis (<70%)",
    guardrailMessage: "The confidence is too low to recommend treatments safely. Please retake the photo in even shade or consult your local agricultural extension officer.",
    actionStepsTitle: "Recommended Action Steps",
    organicAdviceTitle: "Low-Cost Organic Remedies",
    chemicalAdviceTitle: "Safe Chemical Treatments",
    nutrientAdviceTitle: "Soil & Foliage Nutrients Needed",
    preventionTitle: "Next Season Prevention",
    audioNarration: "Read Aloud",
    audioPlaying: "Playing Audio...",
    audioStop: "Stop Audio",
    audioVoiceUnavailable: "Voice audio not available on this device — please follow the numbered steps below",
    audioPackPending: "Audio clip currently being recorded by local extension team",
    audioPackDownload: "Download Offline Audio Pack",
    audioPackDownloaded: "Audio Pack Installed",
    cropMismatchTitle: "Crop Confirmation",
    cropMismatchText: "Did you mean {detected_crop}? You selected {selected_crop}, but this leaf looks like {detected_crop}.",
    keepSelectedCrop: "Keep {selected_crop}",
    switchToDetectedCrop: "Switch to {detected_crop}",
    draftNotice: "",
    regionalReviewNotice: "",
    localExtensionOfficerNote: "Always consult your local extension officer before applying synthetic treatments.",
    toolsLink: "Extension & ML Tools"
  },
  sw: {
    appName: "Seedling",
    appSubtitle: "Uchunguzi wa Magonjwa ya Mazao Bila Mtandao",
    offlineMode: "Hali ya Nje ya Mtandao",
    onlineMode: "Umeunganishwa Mtandaoni",
    selectLanguage: "Lugha",
    stepChooseCrop: "1. Chagua Zao",
    stepScanLeaf: "2. Piga Picha",
    stepDiagnosis: "3. Matokeo",
    stepKnowledgeBase: "Maktaba ya Magonjwa",
    cropLabels: {
      maize: "Mahindi",
      cassava: "Muhogo",
      tomato: "Nyanya"
    },
    crops: {
      maize: { name: "Mahindi", desc: "Zea mays · Nafaka Kuu" },
      cassava: { name: "Muhogo", desc: "Manihot esculenta · Mzizi" },
      tomato: { name: "Nyanya", desc: "Solanum lycopersicum · Mboga" }
    },
    takePhoto: "Piga Picha",
    chooseGallery: "Chagua Picha Kwenye Simu",
    retakePhoto: "Piga Tena Picha",
    scanning: "Inachunguza Jani...",
    switchCamera: "Geuza Kamera",
    viewfinderTip: "Shika simu sentimita 15-20 kwenye kivuli. Weka jani moja katikati.",
    confidence: "Kiwango cha Uhakika",
    topPredictions: "Matokeo Makuu",
    healthyStatus: "Mmea Wenye Afya",
    warningStatus: "Unahitaji Uangalizi",
    diseaseStatus: "Ugonjwa Umetambuliwa",
    guardrailTitle: "Uhakika Haujakamilika (<70%)",
    guardrailMessage: "Kiwango cha uhakika ni cha chini mno kutoa ushauri salama. Tafadhali piga picha tena kwenye kivuli au mtafute afisa ugani wako wa kilimo.",
    actionStepsTitle: "Hatua Zinazopendekezwa",
    organicAdviceTitle: "Njia za Asili na Gharama Nafuu",
    chemicalAdviceTitle: "Matibabu Salama ya Dawa",
    nutrientAdviceTitle: "Virutubisho Vinavyohitajika",
    preventionTitle: "Kinga ya Msimu Ujao",
    audioNarration: "Sikiliza Maelekezo",
    audioPlaying: "Inasoma...",
    audioStop: "Simamisha",
    audioVoiceUnavailable: "Sauti haipatikani kwenye simu hii — tafadhali fuata hatua zilizoorodheshwa hapa chini",
    audioPackPending: "Sauti inarekodiwa na maafisa ugani wa eneo lako",
    audioPackDownload: "Pakua Sauti za Nje ya Mtandao",
    audioPackDownloaded: "Sauti Zimewekwa",
    cropMismatchTitle: "Uthibitisho wa Zao",
    cropMismatchText: "Je, ulikusudia {detected_crop}? Ulichagua {selected_crop}, lakini jani hili linafanana na {detected_crop}.",
    keepSelectedCrop: "Baki na {selected_crop}",
    switchToDetectedCrop: "Badilisha kuwa {detected_crop}",
    draftNotice: "",
    regionalReviewNotice: "Tafsiri ya Kikanda — Uhakiki wa Kienyeji Unapendekezwa",
    localExtensionOfficerNote: "Wasiliana na afisa ugani wako wa kilimo kabla ya kutumia dawa za kemikali.",
    toolsLink: "Zana za Maafisa Ugani"
  },
  kqn: {
    appName: "Seedling",
    appSubtitle: "Kupima Bikolwa bya Bimenso Kwabula Intaneti (Draft)",
    offlineMode: "Kwabula Intaneti",
    onlineMode: "Kuji Intaneti",
    selectLanguage: "Mulaka",
    stepChooseCrop: "1. Salai Kimbuto",
    stepScanLeaf: "2. Kopai Chithunzi (Draft)",
    stepDiagnosis: "3. Kufuma kwa Byambo",
    stepKnowledgeBase: "Buku ya Bikolwa",
    cropLabels: {
      maize: "Mataba",
      cassava: "Tumpo",
      tomato: "Matimati"
    },
    crops: {
      maize: { name: "Mataba", desc: "Zea mays · Mataba (Draft)" },
      cassava: { name: "Tumpo", desc: "Manihot esculenta · Tumpo (Draft)" },
      tomato: { name: "Matimati", desc: "Solanum lycopersicum · Matimati (Draft)" }
    },
    takePhoto: "Kopai Chithunzi (Draft)",
    chooseGallery: "Senda mu Foni",
    retakePhoto: "Kopai Jikwabo",
    scanning: "Kupima Libula...",
    switchCamera: "Pilibula Kamera",
    viewfinderTip: "Kwashai foni pepi na libula mu chimvule. Bikai libula jimo pakachi.",
    confidence: "Kukosa kwa Byambo",
    topPredictions: "Byambo byafuma",
    healthyStatus: "Kimenso Kyakosa",
    warningStatus: "Kikebewa Kutala",
    diseaseStatus: "Kikolwa Kyatanwa",
    guardrailTitle: "Byambo Kechi Byakosa Ne (<70%)",
    guardrailMessage: "Byambo kechi byamweka bulongo ne. Kopai jikwabo mu chimvule nangwa mwipuzhe balamuna ba bujimi (local extension officers).",
    actionStepsTitle: "Bishinka bya Kulondela",
    organicAdviceTitle: "Mashinda a Bunonshi Kwabula Masusu",
    chemicalAdviceTitle: "Michi Yawama ya Kupomba",
    nutrientAdviceTitle: "Mufuno wa Mavu Wafwainwa",
    preventionTitle: "Kukinga Msimu Wiyako",
    audioNarration: "Telekai ku Mawi",
    audioPlaying: "Mawi abena kwamba...",
    audioStop: "Lekai Mawi",
    audioVoiceUnavailable: "Mawi a lulimi kechi adi pa foni ino ne — londayi bishinka bidi munshi (Draft)",
    audioPackPending: "Mawi abena kutelekejwa na balamuna ba bujimi mu Kaonde",
    audioPackDownload: "Kopololayi Mawi a Kaonde (1.8 MB)",
    audioPackDownloaded: "Mawi a Kaonde Aji Muno",
    cropMismatchTitle: "Kushinjika Kimbuto (Draft)",
    cropMismatchText: "Nanchi mwashinjikilenga {detected_crop}? Mwasajile {selected_crop}, pano ibula lidi pamo na {detected_crop}.",
    keepSelectedCrop: "Salai {selected_crop}",
    switchToDetectedCrop: "Pilibwilai ku {detected_crop}",
    draftNotice: "Draft Translation, Community Field Review Required",
    regionalReviewNotice: "",
    localExtensionOfficerNote: "Ipuzhai balamuna ba bujimi (local extension officers) kanda mukapompela michi.",
    toolsLink: "Bikwato bya Bujimi"
  },
  lue: {
    appName: "Seedling",
    appSubtitle: "Kupima Misongo ya Vimbuto Kwakuhona Intaneti (Draft)",
    offlineMode: "Kuhona Intaneti",
    onlineMode: "Kuli Intaneti",
    selectLanguage: "Lilimi",
    stepChooseCrop: "1. Sakula Chimboto",
    stepScanLeaf: "2. Kopa Chithunzi (Draft)",
    stepDiagnosis: "3. Vyuma Vyafumamo",
    stepKnowledgeBase: "Buku ya Misongo",
    cropLabels: {
      maize: "Mawundwe",
      cassava: "Tundu",
      tomato: "Matimati"
    },
    crops: {
      maize: { name: "Mawundwe", desc: "Zea mays · Mawundwe (Draft)" },
      cassava: { name: "Tundu", desc: "Manihot esculenta · Tundu (Draft)" },
      tomato: { name: "Matimati", desc: "Solanum lycopersicum · Matimati (Draft)" }
    },
    takePhoto: "Kopa Chithunzi (Draft)",
    chooseGallery: "Senda ha Foni",
    retakePhoto: "Kopa Cheka",
    scanning: "Kupima Liyembe...",
    switchCamera: "Pilibula Kamera",
    viewfinderTip: "Hakenu foni pepi naliyembe mu muvule. Hakenu liyembe limwe pakati.",
    confidence: "Ulemu wa Vyuma",
    topPredictions: "Vyuma Vyafumamo",
    healthyStatus: "Chimboto Chamangana",
    warningStatus: "Chili Nakusaka Chitunguko",
    diseaseStatus: "Musongo Vanawuwana",
    guardrailTitle: "Kavyalimwenejekele Mwazako (<70%)",
    guardrailMessage: "Kachamangana kuhana wanga ko. Kopenunga cheka mu muvule chipwe hulisenu vakulweza vyakuna (local extension officers).",
    actionStepsTitle: "Vyuma Vyakulinga",
    organicAdviceTitle: "Zingila Zakuhanda Kwakuhona Zimbongo",
    chemicalAdviceTitle: "Wanga Wamwaza Wakupombela",
    nutrientAdviceTitle: "Ulemu wa Mavu Uze Unakusakeka",
    preventionTitle: "Kukanyisa Mumwaka Wakuheha",
    audioNarration: "Ivwililenu ku Mazu",
    audioPlaying: "Mazu ali nakuhanjika...",
    audioStop: "Zimisa Mazu",
    audioVoiceUnavailable: "Mazu a lulimi kaesi ha foni yino ko — kavenunga vyuma vili mwishi (Draft)",
    audioPackPending: "Mazu achili nakwambululwa kuli vakulweza vyakuna mu Luvale",
    audioPackDownload: "Lundululenu Mazu a Luvale (1.9 MB)",
    audioPackDownloaded: "Mazu a Luvale Aliho",
    cropMismatchTitle: "Kushinjika Chimboto (Draft)",
    cropMismatchText: "Kutala mwalongesele {detected_crop}? Mwasakwile {selected_crop}, oloze liyembe lino linafumu ngwe {detected_crop}.",
    keepSelectedCrop: "Salenu {selected_crop}",
    switchToDetectedCrop: "Pilibulenu ku {detected_crop}",
    draftNotice: "Draft Translation, Community Field Review Required",
    regionalReviewNotice: "",
    localExtensionOfficerNote: "Hulisenu vakulweza vyakuna (local extension officers) kanda mukapombela wanga.",
    toolsLink: "Vyuma vya Vaka-Kupima"
  }
};
