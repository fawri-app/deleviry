import { Bus, Plane, Package, ArrowRightLeft, Store } from 'lucide-react';

export const createServices = (language: 'ar' | 'en' | 'he', t: (key: string) => string) => [
  {
    id: 'public-transport',
    title: language === 'ar' ? 'النقل العام الذكي' : language === 'he' ? 'תחבורה ציבורית חכמה' : 'Smart Public Transport',
    description: language === 'ar' ? 'رحلات مريحة وآمنة مع جدولة ذكية' : language === 'he' ? 'נסיעות נוחות ובטוחות עם תזמון חכם' : 'Comfortable and safe trips with smart scheduling',
    icon: Bus,
    gradient: 'from-blue-600 via-blue-700 to-indigo-800',
    badge: language === 'ar' ? 'متاح 24/7' : language === 'he' ? 'זמין 24/7' : 'Available 24/7'
  },
  {
    id: 'airport',
    title: language === 'ar' ? 'خدمات المطار' : language === 'he' ? 'שירותי נמל תעופה' : 'Airport Services',
    description: language === 'ar' ? 'نقل فاخر من وإلى المطار' : language === 'he' ? 'הסעות יוקרה מהנמל ואליו' : 'Luxury transport to and from airport',
    icon: Plane,
    gradient: 'from-purple-600 via-purple-700 to-indigo-800',
    badge: language === 'ar' ? 'حجز مسبق' : language === 'he' ? 'הזמנה מראש' : 'Advance Booking'
  },
  {
    id: 'delivery',
    title: language === 'ar' ? 'التوصيل السريع' : language === 'he' ? 'משלוח מהיר' : 'Express Delivery',
    description: language === 'ar' ? 'توصيل فوري لجميع احتياجاتك' : language === 'he' ? 'משלוח מיידי לכל הצרכים שלך' : 'Instant delivery for all your needs',
    icon: Package,
    gradient: 'from-emerald-600 via-emerald-700 to-teal-800',
    badge: language === 'ar' ? 'توصيل فوري' : language === 'he' ? 'משלוח מיידי' : 'Instant Delivery'
  },
  {
    id: 'border-crossing',
    title: language === 'ar' ? 'خدمة الجسور والحدود' : language === 'he' ? 'שירות חציית גבולות' : 'Border Crossing Service',
    description: language === 'ar' ? 'عبور آمن ومريح للحدود والجسور' : language === 'he' ? 'חצייה בטוחה ונוחה של גבולות וגשרים' : 'Safe and comfortable border and bridge crossing',
    icon: ArrowRightLeft,
    gradient: 'from-indigo-600 via-purple-700 to-purple-800',
    badge: language === 'ar' ? 'مرافقة مهنية' : language === 'he' ? 'ליווי מקצועי' : 'Professional Escort'
  },
  {
    id: 'marketplace',
    title: language === 'ar' ? 'السوق الرقمي' : language === 'he' ? 'שוק דיגיטלי' : 'Digital Marketplace',
    description: language === 'ar' ? 'تسوق من آلاف المتاجر المحلية' : language === 'he' ? 'קנייה מאלפי חנויות מקומיות' : 'Shop from thousands of local stores',
    icon: Store,
    gradient: 'from-orange-600 via-red-600 to-red-700',
    badge: language === 'ar' ? 'دفع آمن' : language === 'he' ? 'תשלום בטוח' : 'Secure Payment'
  }
];

export const locations = [
  { value: 'ramallah', label: 'رام الله', coords: { lat: 31.9073, lng: 35.2044 } },
  { value: 'jerusalem', label: 'القدس', coords: { lat: 31.7683, lng: 35.2137 } },
  { value: 'bethlehem', label: 'بيت لحم', coords: { lat: 31.7054, lng: 35.2024 } },
  { value: 'nablus', label: 'نابلس', coords: { lat: 32.2211, lng: 35.2544 } },
  { value: 'hebron', label: 'الخليل', coords: { lat: 31.5326, lng: 35.0998 } },
  { value: 'gaza', label: 'غزة', coords: { lat: 31.3547, lng: 34.3088 } },
  { value: 'haifa', label: 'حيفا', coords: { lat: 32.7940, lng: 34.9896 } },
  { value: 'nazareth', label: 'الناصرة', coords: { lat: 32.7022, lng: 35.2975 } },
  { value: 'tel_aviv', label: 'تل أبيب', coords: { lat: 32.0853, lng: 34.7818 } },
  { value: 'beersheba', label: 'بئر السبع', coords: { lat: 31.2518, lng: 34.7915 } },
];

export const createRecentTrips = (language: 'ar' | 'en' | 'he') => [
  { 
    id: 1, 
    from: language === 'ar' ? 'رام الله' : language === 'he' ? 'רמאללה' : 'Ramallah', 
    to: language === 'ar' ? 'القدس' : language === 'he' ? 'ירושלים' : 'Jerusalem', 
    date: '2024-12-20', 
    status: language === 'ar' ? 'مكتمل' : language === 'he' ? 'הושלם' : 'Completed', 
    rating: 5, 
    mapRoute: true, 
    cost: '45 ₪' 
  },
  { 
    id: 2, 
    from: language === 'ar' ? 'القدس' : language === 'he' ? 'ירושלים' : 'Jerusalem', 
    to: language === 'ar' ? 'بيت لحم' : language === 'he' ? 'בית לחם' : 'Bethlehem', 
    date: '2024-12-18', 
    status: language === 'ar' ? 'مكتمل' : language === 'he' ? 'הושלם' : 'Completed', 
    rating: 4, 
    mapRoute: true, 
    cost: '35 ₪' 
  },
  { 
    id: 3, 
    from: language === 'ar' ? 'نابلس' : language === 'he' ? 'שכם' : 'Nablus', 
    to: language === 'ar' ? 'رام الله' : language === 'he' ? 'רמאללה' : 'Ramallah', 
    date: '2024-12-15', 
    status: language === 'ar' ? 'ملغي' : language === 'he' ? 'בוטל' : 'Cancelled', 
    rating: null, 
    mapRoute: false, 
    cost: '0 ₪' 
  }
];

export const createNearbyServices = (language: 'ar' | 'en' | 'he') => [
  { 
    name: language === 'ar' ? 'فوري تك - التكنولوجيا المتقدمة' : language === 'he' ? 'פוארי טק - טכנולוגיה מתקדמת' : 'FAWRI Tech - Advanced Technology',
    distance: '0.5 ' + (language === 'ar' ? 'كم' : language === 'he' ? 'ק"מ' : 'km'), 
    type: language === 'ar' ? 'متجر إلكترونيات' : language === 'he' ? 'חנות אלקטרוניקה' : 'Electronics Store', 
    rating: 4.8, 
    isOpen: true 
  },
  { 
    name: language === 'ar' ? 'مأكولات فوري الشهية' : language === 'he' ? 'מאכלי פוארי הטעימים' : 'FAWRI Delicious Foods',
    distance: '0.8 ' + (language === 'ar' ? 'كم' : language === 'he' ? 'ק"מ' : 'km'), 
    type: language === 'ar' ? 'مطعم' : language === 'he' ? 'מסעדה' : 'Restaurant', 
    rating: 4.9, 
    isOpen: true 
  },
  { 
    name: language === 'ar' ? 'صيدلية الشفاء المتقدمة' : language === 'he' ? 'בית מרקחת הריפוי המתקדם' : 'Advanced Healing Pharmacy',
    distance: '1.2 ' + (language === 'ar' ? 'كم' : language === 'he' ? 'ק"מ' : 'km'), 
    type: language === 'ar' ? 'صيدلية' : language === 'he' ? 'בית מרקחת' : 'Pharmacy', 
    rating: 4.8, 
    isOpen: true 
  },
  { 
    name: language === 'ar' ? 'محطة الوقود الذكية' : language === 'he' ? 'תחנת דלק חכמה' : 'Smart Gas Station',
    distance: '1.5 ' + (language === 'ar' ? 'كم' : language === 'he' ? 'ק"מ' : 'km'), 
    type: language === 'ar' ? 'محطة وقود' : language === 'he' ? 'תחנת דלק' : 'Gas Station', 
    rating: 4.5, 
    isOpen: true 
  }
];