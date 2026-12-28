export type SupportedLocale = "en" | "hi" | "kn" | "mr";

export interface Dictionary {
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  planYourTrip: string;
  exploreDestinations: string;
  createNewTrip: string;
  nav: {
    dashboard: string;
    myTrips: string;
    explore: string;
    hotels: string;
    restaurants: string;
    groupExpenses: string;
    assistant: string;
    profile: string;
    settings: string;
  };
  labels: {
    estimated: string;
    live: string;
    demo: string;
    perPerson: string;
    total: string;
  };
}

export const LOCALE_OPTIONS: { code: SupportedLocale; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "mr", label: "Marathi", native: "मराठी" },
];

export const DICTIONARIES: Record<SupportedLocale, Dictionary> = {
  en: {
    tagline: "Plan Smarter. Travel Together. Spend Better.",
    heroTitle: "Your Entire Trip. Planned Before You Go.",
    heroSubtitle:
      "Discover destinations, calculate travel costs, find affordable stays, and manage group expenses in one intelligent platform.",
    planYourTrip: "Plan Your Trip",
    exploreDestinations: "Explore Destinations",
    createNewTrip: "Create New Trip",
    nav: {
      dashboard: "Dashboard",
      myTrips: "My Trips",
      explore: "Explore",
      hotels: "Hotels",
      restaurants: "Restaurants",
      groupExpenses: "Group Expenses",
      assistant: "TripMate AI",
      profile: "Profile",
      settings: "Settings",
    },
    labels: {
      estimated: "Estimated",
      live: "Live Data",
      demo: "Demo Listing",
      perPerson: "per person",
      total: "Total",
    },
  },
  hi: {
    tagline: "स्मार्ट प्लान करें। साथ घूमिए। बेहतर खर्च करें।",
    heroTitle: "आपकी पूरी यात्रा। निकलने से पहले तैयार।",
    heroSubtitle:
      "गंतव्य खोजें, यात्रा खर्च जोड़ें, किफायती होटल ढूंढें और ग्रुप के खर्च एक ही स्मार्ट प्लेटफॉर्म पर मैनेज करें।",
    planYourTrip: "यात्रा प्लान करें",
    exploreDestinations: "गंतव्य देखें",
    createNewTrip: "नई ट्रिप बनाएं",
    nav: {
      dashboard: "डैशबोर्ड",
      myTrips: "मेरी ट्रिप्स",
      explore: "एक्सप्लोर",
      hotels: "होटल",
      restaurants: "रेस्टोरेंट",
      groupExpenses: "ग्रुप खर्च",
      assistant: "ट्रिपमेट AI",
      profile: "प्रोफ़ाइल",
      settings: "सेटिंग्स",
    },
    labels: {
      estimated: "अनुमानित",
      live: "लाइव डेटा",
      demo: "डेमो सूची",
      perPerson: "प्रति व्यक्ति",
      total: "कुल",
    },
  },
  kn: {
    tagline: "ಜಾಣ್ಮೆಯಿಂದ ಯೋಜಿಸಿ. ಒಟ್ಟಿಗೆ ಪ್ರಯಾಣಿಸಿ. ಚೆನ್ನಾಗಿ ಖರ್ಚು ಮಾಡಿ.",
    heroTitle: "ನಿಮ್ಮ ಸಂಪೂರ್ಣ ಪ್ರವಾಸ. ಹೊರಡುವ ಮೊದಲೇ ಯೋಜಿತ.",
    heroSubtitle:
      "ಸ್ಥಳಗಳನ್ನು ಹುಡುಕಿ, ಪ್ರಯಾಣ ವೆಚ್ಚ ಲೆಕ್ಕಹಾಕಿ, ಬಜೆಟ್ ಹೋಟೆಲ್‌ಗಳನ್ನು ಪಡೆಯಿರಿ ಮತ್ತು ಗುಂಪಿನ ಖರ್ಚುಗಳನ್ನು ನಿರ್ವಹಿಸಿ.",
    planYourTrip: "ಪ್ರವಾಸ ಯೋಜಿಸಿ",
    exploreDestinations: "ಸ್ಥಳಗಳನ್ನು ಅನ್ವೇಷಿಸಿ",
    createNewTrip: "ಹೊಸ ಪ್ರವಾಸ",
    nav: {
      dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      myTrips: "ನನ್ನ ಪ್ರವಾಸಗಳು",
      explore: "ಅನ್ವೇಷಿಸಿ",
      hotels: "ಹೋಟೆಲ್‌ಗಳು",
      restaurants: "ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು",
      groupExpenses: "ಗುಂಪು ಖರ್ಚು",
      assistant: "ಟ್ರಿಪ್‌ಮೇಟ್ AI",
      profile: "ಪ್ರೊಫೈಲ್",
      settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    },
    labels: {
      estimated: "ಅಂದಾಜು",
      live: "ಲೈವ್ ಡೇಟಾ",
      demo: "ಡೆಮೊ ಪಟ್ಟಿ",
      perPerson: "ಪ್ರತಿ ವ್ಯಕ್ತಿಗೆ",
      total: "ಒಟ್ಟು",
    },
  },
  mr: {
    tagline: "स्मार्ट नियोजन करा. एकत्र प्रवास करा. योग्य खर्च करा.",
    heroTitle: "तुमची संपूर्ण ट्रिप. निघण्यापूर्वीच तयार.",
    heroSubtitle:
      "ठिकाणे शोधा, प्रवासाचा खर्च मोजा, परवडणारी हॉटेल्स शोधा आणि ग्रुपचा खर्च एकाच प्लॅटफॉर्मवर व्यवस्थापित करा.",
    planYourTrip: "ट्रिप प्लान करा",
    exploreDestinations: "ठिकाणे पहा",
    createNewTrip: "नवीन ट्रिप",
    nav: {
      dashboard: "डॅशबोर्ड",
      myTrips: "माझ्या ट्रिप्स",
      explore: "एक्सप्लोर",
      hotels: "हॉटेल्स",
      restaurants: "रेस्टॉरंट्स",
      groupExpenses: "ग्रुप खर्च",
      assistant: "ट्रिपमेट AI",
      profile: "प्रोफाइल",
      settings: "सेटिंग्ज",
    },
    labels: {
      estimated: "अंदाजित",
      live: "लाइव्ह डेटा",
      demo: "डेमो यादी",
      perPerson: "प्रति व्यक्ती",
      total: "एकूण",
    },
  },
};

export function getDictionary(locale: SupportedLocale = "en"): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}
