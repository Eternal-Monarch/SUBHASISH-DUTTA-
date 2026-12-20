import type { AppLanguage } from '../types/card';

export interface TranslationStrings {
  appName: string;
  heroTitle: string;
  heroSubtitle: string;
  navScan: string;
  navHistory: string;
  captureCamera: string;
  uploadGallery: string;
  dropzoneTitle: string;
  dropzoneHint: string;
  dropzoneActive: string;
  rescanCard: string;
  newScan: string;
  scanningTitle: string;
  scanningSubtitle: string;
  cardPreviewTitle: string;
  detectedLanguageLabel: string;
  contactFormTitle: string;
  contactFormSubtitle: string;
  firstName: string;
  firstNamePlaceholder: string;
  lastName: string;
  lastNamePlaceholder: string;
  company: string;
  companyPlaceholder: string;
  jobTitle: string;
  jobTitlePlaceholder: string;
  phones: string;
  phonePlaceholder: string;
  addPhone: string;
  emails: string;
  emailPlaceholder: string;
  addEmail: string;
  website: string;
  websitePlaceholder: string;
  address: string;
  addressPlaceholder: string;
  notes: string;
  notesPlaceholder: string;
  saveToContacts: string;
  saveToHistory: string;
  updateHistory: string;
  quickActionsTitle: string;
  actionCall: string;
  actionWhatsApp: string;
  actionEmail: string;
  actionCopyAll: string;
  historyTitle: string;
  historySubtitle: string;
  historySearchPlaceholder: string;
  historyEmptyTitle: string;
  historyEmptySubtitle: string;
  historyNoMatchesTitle: string;
  historyNoMatchesSubtitle: string;
  historyClearAll: string;
  historyExportVcf: string;
  historyOpenEdit: string;
  historyDelete: string;
  historySavedCount: (count: number) => string;
  unnamedContact: string;
  readyEmptyTitle: string;
  readyEmptySubtitle: string;
  toastScanSuccess: string;
  toastScanError: string;
  toastInvalidFile: string;
  toastVcfDownloaded: string;
  toastCopied: string;
  toastSavedToHistory: string;
  toastUpdatedInHistory: string;
  toastDeletedFromHistory: string;
  toastEmptyContact: string;
  removeFieldAria: string;
  supportedScriptsNote: string;
  choosePhoneHint: string;
  installApp: string;
  installIosTitle: string;
  installIosStep1: string;
  installIosStep2: string;
  close: string;
  offlineNotice: string;
}

export const TRANSLATIONS: Record<AppLanguage, TranslationStrings> = {
  en: {
    appName: 'Universal Card Scanner',
    heroTitle: 'Scan any visiting card, in any script.',
    heroSubtitle:
      'Capture or drop a business card in Bangla, English, Arabic, Hindi, CJK, or European scripts. Digits normalize automatically for one-tap saving.',
    navScan: 'Scan Card',
    navHistory: 'History',
    captureCamera: 'Take Photo',
    uploadGallery: 'Upload Image',
    dropzoneTitle: 'Drop a visiting card image here',
    dropzoneHint: 'Supports JPG, PNG, WebP & mobile camera photos',
    dropzoneActive: 'Release to scan this card',
    rescanCard: 'Re-scan',
    newScan: 'New Scan',
    scanningTitle: 'Reading card details...',
    scanningSubtitle: 'Detecting scripts, normalizing phone digits, and structuring fields',
    cardPreviewTitle: 'Card Studio',
    detectedLanguageLabel: 'Detected',
    contactFormTitle: 'Extracted Contact',
    contactFormSubtitle: 'Review or refine any field before saving to your device contacts.',
    firstName: 'First Name',
    firstNamePlaceholder: 'e.g. Tanvir',
    lastName: 'Last Name',
    lastNamePlaceholder: 'e.g. Rahman',
    company: 'Company / Organization',
    companyPlaceholder: 'e.g. Aurora Studio Ltd.',
    jobTitle: 'Job Title / Designation',
    jobTitlePlaceholder: 'e.g. Senior Product Designer',
    phones: 'Phone Numbers',
    phonePlaceholder: '+880 1711-000000',
    addPhone: 'Add Phone',
    emails: 'Email Addresses',
    emailPlaceholder: 'name@company.com',
    addEmail: 'Add Email',
    website: 'Website',
    websitePlaceholder: 'https://company.com',
    address: 'Address',
    addressPlaceholder: 'Street, city, postal code, country',
    notes: 'Notes & Alternate Script',
    notesPlaceholder: 'Alternate language name, social handles, or extra card notes',
    saveToContacts: 'Save to Contacts',
    saveToHistory: 'Save to History',
    updateHistory: 'Update Saved Card',
    quickActionsTitle: 'Quick Actions',
    actionCall: 'Call',
    actionWhatsApp: 'WhatsApp',
    actionEmail: 'Email',
    actionCopyAll: 'Copy All',
    historyTitle: 'Scan History',
    historySubtitle: 'Saved locally on this device for instant search and one-tap vCard export.',
    historySearchPlaceholder: 'Search name, company, phone, or script...',
    historyEmptyTitle: 'No scanned cards yet',
    historyEmptySubtitle: 'Cards you scan appear here automatically so you can search, edit, or re-export anytime.',
    historyNoMatchesTitle: 'No matching cards found',
    historyNoMatchesSubtitle: 'Try searching by a different name, company, or phone number.',
    historyClearAll: 'Clear All',
    historyExportVcf: 'Save Contact',
    historyOpenEdit: 'Open in Editor',
    historyDelete: 'Delete',
    historySavedCount: (count: number) => (count === 1 ? '1 card saved' : `${count} cards saved`),
    unnamedContact: 'Untitled Contact',
    readyEmptyTitle: 'Ready for your first card',
    readyEmptySubtitle: 'Take a photo or drop an image on the left to extract contact fields, or start typing manually below.',
    toastScanSuccess: 'Card scanned and digits normalized',
    toastScanError: 'Could not read card. Please try a clearer photo.',
    toastInvalidFile: 'Please select a valid image file (JPG, PNG, or WebP).',
    toastVcfDownloaded: 'Opening your Contacts app...',
    toastCopied: 'Contact details copied to clipboard',
    toastSavedToHistory: 'Saved to local scan history',
    toastUpdatedInHistory: 'Updated card in scan history',
    toastDeletedFromHistory: 'Removed card from history',
    toastEmptyContact: 'Add at least a name, company, or phone number first.',
    removeFieldAria: 'Remove field',
    supportedScriptsNote: 'Bangla · English · Arabic · Hindi · Chinese · Japanese · Cyrillic · European',
    choosePhoneHint: 'Primary number used for quick Call & WhatsApp',
    installApp: 'Install App',
    installIosTitle: 'Install on iPhone or iPad',
    installIosStep1: 'Tap the Share button in the Safari toolbar.',
    installIosStep2: 'Scroll down and tap "Add to Home Screen".',
    close: 'Close',
    offlineNotice: 'Offline mode · Saved history is still available',
  },
  bn: {
    appName: 'ভিজিটিং কার্ড স্ক্যানার',
    heroTitle: 'যেকোনো ভাষার ভিজিটিং কার্ড স্ক্যান করুন।',
    heroSubtitle:
      'বাংলা, ইংরেজি, আরবি, হিন্দি বা যেকোনো ভাষার কার্ডের ছবি তুলুন বা আপলোড করুন। ফোনের সংখ্যা স্বয়ংক্রিয়ভাবে ইংরেজি ডিজিটে রূপান্তর হয়ে এক ট্যাপেই কনট্যাক্টসে সেভ হবে।',
    navScan: 'কার্ড স্ক্যান',
    navHistory: 'ইতিহাস',
    captureCamera: 'ছবি তুলুন',
    uploadGallery: 'গ্যালারি থেকে নিন',
    dropzoneTitle: 'ভিজিটিং কার্ডের ছবি এখানে দিন',
    dropzoneHint: 'JPG, PNG, WebP এবং মোবাইল ক্যামেরার ছবি সমর্থিত',
    dropzoneActive: 'স্ক্যান করতে ছবিটি এখানে ছাড়ুন',
    rescanCard: 'পুনরায় স্ক্যান',
    newScan: 'নতুন স্ক্যান',
    scanningTitle: 'কার্ডের তথ্য পড়া হচ্ছে...',
    scanningSubtitle: 'ভাষা শনাক্তকরণ, ফোন নম্বর ঠিক করা এবং তথ্য সাজানো হচ্ছে',
    cardPreviewTitle: 'কার্ড স্টুডিও',
    detectedLanguageLabel: 'শনাক্তকৃত ভাষা',
    contactFormTitle: 'প্রাপ্ত কনট্যাক্ট তথ্য',
    contactFormSubtitle: 'ফোনে সেভ করার আগে যেকোনো তথ্য দেখে বা সংশোধন করে নিতে পারেন।',
    firstName: 'প্রথম নাম',
    firstNamePlaceholder: 'যেমন: তানভীর',
    lastName: 'শেষ নাম',
    lastNamePlaceholder: 'যেমন: রহমান',
    company: 'প্রতিষ্ঠান / কোম্পানি',
    companyPlaceholder: 'যেমন: অরোরা স্টুডিও লিমিটেড',
    jobTitle: 'পদবী',
    jobTitlePlaceholder: 'যেমন: সিনিয়র প্রোডাক্ট ডিজাইনার',
    phones: 'ফোন নম্বর',
    phonePlaceholder: '+880 1711-000000',
    addPhone: 'নম্বর যোগ করুন',
    emails: 'ইমেইল ঠিকানা',
    emailPlaceholder: 'name@company.com',
    addEmail: 'ইমেইল যোগ করুন',
    website: 'ওয়েবসাইট',
    websitePlaceholder: 'https://company.com',
    address: 'ঠিকানা',
    addressPlaceholder: 'রোড, এলাকা, শহর, পোস্টাল কোড',
    notes: 'নোট ও বিকল্প ভাষার তথ্য',
    notesPlaceholder: 'অন্য ভাষার নাম, সোশ্যাল লিংক বা অতিরিক্ত তথ্য',
    saveToContacts: 'ফোনের কনট্যাক্টসে সেভ করুন',
    saveToHistory: 'ইতিহাসে সংরক্ষণ',
    updateHistory: 'পরিবর্তন সেভ করুন',
    quickActionsTitle: 'দ্রুত অ্যাকশন',
    actionCall: 'কল করুন',
    actionWhatsApp: 'হোয়াটসঅ্যাপ',
    actionEmail: 'ইমেইল',
    actionCopyAll: 'সব কপি',
    historyTitle: 'স্ক্যানের ইতিহাস',
    historySubtitle: 'আপনার ডিভাইসে সংরক্ষিত কার্ডগুলো খুঁজুন এবং এক ট্যাপে আবার .vcf হিসেবে সেভ করুন।',
    historySearchPlaceholder: 'নাম, কোম্পানি, ফোন বা ভাষা দিয়ে খুঁজুন...',
    historyEmptyTitle: 'এখনো কোনো কার্ড স্ক্যান করা হয়নি',
    historyEmptySubtitle: 'স্ক্যান করা প্রতিটি কার্ড এখানে স্বয়ংক্রিয়ভাবে জমা থাকবে যাতে পরে খুঁজতে বা সেভ করতে পারেন।',
    historyNoMatchesTitle: 'কোনো মিল পাওয়া যায়নি',
    historyNoMatchesSubtitle: 'অন্য কোনো নাম, কোম্পানি বা ফোন নম্বর দিয়ে আবার খুঁজুন।',
    historyClearAll: 'সব মুছুন',
    historyExportVcf: 'কনট্যাক্ট সেভ',
    historyOpenEdit: 'সম্পাদনা করুন',
    historyDelete: 'মুছুন',
    historySavedCount: (count: number) => `${toBengaliDigits(count)}টি কার্ড সংরক্ষিত`,
    unnamedContact: 'নামহীন কনট্যাক্ট',
    readyEmptyTitle: 'আপনার প্রথম কার্ড স্ক্যানের জন্য প্রস্তুত',
    readyEmptySubtitle: 'কার্ডের ছবি তুলুন বা আপলোড করুন, অথবা নিচের ঘরে নিজে তথ্য লিখে সেভ করুন।',
    toastScanSuccess: 'কার্ড স্ক্যান এবং নম্বর ফরম্যাট সম্পন্ন হয়েছে',
    toastScanError: 'কার্ড পড়া যায়নি। অনুগ্রহ করে পরিষ্কার ছবি দিয়ে চেষ্টা করুন।',
    toastInvalidFile: 'সঠিক ছবির ফাইল (JPG, PNG বা WebP) নির্বাচন করুন।',
    toastVcfDownloaded: 'ফোনের কনট্যাক্টস অ্যাপ খোলা হচ্ছে...',
    toastCopied: 'সব কনট্যাক্ট তথ্য ক্লিপবোর্ডে কপি হয়েছে',
    toastSavedToHistory: 'স্ক্যান ইতিহাসে সংরক্ষণ করা হয়েছে',
    toastUpdatedInHistory: 'সংরক্ষিত কার্ডের তথ্য আপডেট হয়েছে',
    toastDeletedFromHistory: 'ইতিহাস থেকে কার্ড মুছে ফেলা হয়েছে',
    toastEmptyContact: 'কমপক্ষে নাম, কোম্পানি বা ফোন নম্বর লিখুন।',
    removeFieldAria: 'ঘরটি মুছুন',
    supportedScriptsNote: 'বাংলা · ইংরেজি · আরবি · হিন্দি · চীনা · জাপানি · সিরিলিক · ইউরোপীয়',
    choosePhoneHint: 'প্রথম ফোন নম্বরটি কল ও হোয়াটসঅ্যাপে ব্যবহৃত হবে',
    installApp: 'ইনস্টল',
    installIosTitle: 'iPhone / iPad-এ ইনস্টল করুন',
    installIosStep1: 'Safari টুলবারের Share বাটনে ট্যাপ করুন।',
    installIosStep2: 'নিচে স্ক্রল করে "Add to Home Screen"-এ ট্যাপ করুন।',
    close: 'বন্ধ করুন',
    offlineNotice: 'অফলাইন মোড · সংরক্ষিত ইতিহাস এখনো ব্যবহারযোগ্য',
  },
};

export function toBengaliDigits(num: number): string {
  const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}
