export interface Store {
  id: string;
  name: string;
  category: string;
  rating: number;
  deliveryTime: string;
  deliveryFee: number;
  minOrder: number;
  image: string;
  description: string;
  location: string;
  phone: string;
  isOpen: boolean;
  featured: boolean;
  products: Product[];
  ownerName: string;
  establishedYear: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  description: string;
  category: string;
  inStock: boolean;
  rating: number;
  reviews: number;
}

export const stores: Store[] = [
  {
    id: '1',
    name: 'فوري تك - التكنولوجيا المتقدمة',
    category: 'إلكترونيات',
    rating: 4.8,
    deliveryTime: '30-45 دقيقة',
    deliveryFee: 15,
    minOrder: 100,
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500',
    description: 'متجر متخصص في أحدث الأجهزة الإلكترونية والتقنية المتقدمة',
    location: 'رام الله - شارع الرئيسي',
    phone: '+970-59-123-4567',
    isOpen: true,
    featured: true,
    ownerName: 'إدارة فوري تك',
    establishedYear: 2020,
    products: [
      {
        id: '1',
        name: 'سماعات لاسلكية متقدمة',
        price: 299,
        originalPrice: 399,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300',
        description: 'سماعات لاسلكية بتقنية إلغاء الضوضاء وجودة صوت استثنائية',
        category: 'صوتيات',
        inStock: true,
        rating: 4.9,
        reviews: 156
      },
      {
        id: '2',
        name: 'شاحن سريع لاسلكي',
        price: 89,
        originalPrice: 129,
        image: 'https://images.unsplash.com/photo-1609592886073-8b6c8c88b3eb?w=300',
        description: 'شاحن لاسلكي سريع متوافق مع جميع الأجهزة الذكية',
        category: 'شواحن',
        inStock: true,
        rating: 4.7,
        reviews: 89
      },
      {
        id: '3',
        name: 'كاميرا ويب عالية الدقة',
        price: 199,
        image: 'https://images.unsplash.com/photo-1587826080692-5a5bc278bc27?w=300',
        description: 'كاميرا ويب 4K للاجتماعات والبث المباشر',
        category: 'كاميرات',
        inStock: true,
        rating: 4.6,
        reviews: 67
      }
    ]
  },
  {
    id: '2',
    name: 'أزياء العصر الحديث',
    category: 'أزياء',
    rating: 4.6,
    deliveryTime: '60-90 دقيقة',
    deliveryFee: 20,
    minOrder: 150,
    image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=500',
    description: 'أحدث صيحات الموضة والأزياء العصرية للجميع',
    location: 'بيت لحم - شارع النجمة',
    phone: '+970-59-234-5678',
    isOpen: true,
    featured: true,
    ownerName: 'بوتيك العصر',
    establishedYear: 2018,
    products: [
      {
        id: '4',
        name: 'قميص رسمي عصري',
        price: 129,
        originalPrice: 179,
        image: 'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=300',
        description: 'قميص رسمي أنيق مناسب للعمل والمناسبات',
        category: 'ملابس رجالية',
        inStock: true,
        rating: 4.8,
        reviews: 234
      },
      {
        id: '5',
        name: 'فستان أنيق للسهرات',
        price: 349,
        originalPrice: 449,
        image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=300',
        description: 'فستان أنيق للمناسبات الخاصة والسهرات',
        category: 'ملابس نسائية',
        inStock: true,
        rating: 4.9,
        reviews: 178
      },
      {
        id: '6',
        name: 'حذاء رياضي متطور',
        price: 259,
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300',
        description: 'حذاء رياضي مريح مناسب للجري والأنشطة اليومية',
        category: 'أحذية',
        inStock: true,
        rating: 4.7,
        reviews: 145
      }
    ]
  },
  {
    id: '3',
    name: 'مأكولات فوري الشهية',
    category: 'طعام',
    rating: 4.9,
    deliveryTime: '20-35 دقيقة',
    deliveryFee: 10,
    minOrder: 50,
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=500',
    description: 'أشهى المأكولات الفلسطينية والعربية الأصيلة',
    location: 'نابلس - البلدة القديمة',
    phone: '+970-59-345-6789',
    isOpen: true,
    featured: true,
    ownerName: 'مطعم فوري',
    establishedYear: 2015,
    products: [
      {
        id: '7',
        name: 'مسخن فلسطيني أصيل',
        price: 45,
        originalPrice: 55,
        image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300',
        description: 'مسخن فلسطيني تقليدي بالدجاج والسماق',
        category: 'أطباق رئيسية',
        inStock: true,
        rating: 4.9,
        reviews: 412
      },
      {
        id: '8',
        name: 'كنافة نابلسية شهية',
        price: 35,
        image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300',
        description: 'كنافة نابلسية أصلية بالجبنة والقطر',
        category: 'حلويات',
        inStock: true,
        rating: 4.8,
        reviews: 356
      },
      {
        id: '9',
        name: 'فلافل طازج ولذيذ',
        price: 18,
        image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300',
        description: 'فلافل طازج يقدم مع الخضار والطحينة',
        category: 'وجبات سريعة',
        inStock: true,
        rating: 4.7,
        reviews: 289
      }
    ]
  },
  {
    id: '4',
    name: 'صيدلية الشفاء المتقدمة',
    category: 'صحة',
    rating: 4.8,
    deliveryTime: '15-25 دقيقة',
    deliveryFee: 8,
    minOrder: 30,
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=500',
    description: 'صيدلية شاملة مع خدمة الاستشارة الطبية المجانية',
    location: 'الخليل - شارع الشلالة',
    phone: '+970-59-456-7890',
    isOpen: true,
    featured: false,
    ownerName: 'صيدلية الشفاء',
    establishedYear: 2010,
    products: [
      {
        id: '10',
        name: 'فيتامينات متعددة طبيعية',
        price: 89,
        image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300',
        description: 'مكمل غذائي طبيعي يحتوي على فيتامينات ومعادن أساسية',
        category: 'مكملات غذائية',
        inStock: true,
        rating: 4.6,
        reviews: 123
      },
      {
        id: '11',
        name: 'كريم واقي من الشمس',
        price: 65,
        image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300',
        description: 'كريم واقي من الشمس SPF 50 مناسب لجميع أنواع البشرة',
        category: 'عناية شخصية',
        inStock: true,
        rating: 4.7,
        reviews: 94
      }
    ]
  },
  {
    id: '5',
    name: 'متجر الكتب والثقافة',
    category: 'كتب',
    rating: 4.7,
    deliveryTime: '45-60 دقيقة',
    deliveryFee: 12,
    minOrder: 80,
    image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500',
    description: 'مكتبة شاملة تضم أفضل الكتب العربية والعالمية',
    location: 'رام الله - المنارة',
    phone: '+970-59-567-8901',
    isOpen: true,
    featured: false,
    ownerName: 'مكتبة المعرفة',
    establishedYear: 2012,
    products: [
      {
        id: '12',
        name: 'كتاب التنمية الذاتية',
        price: 45,
        image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300',
        description: 'كتاب شامل في التطوير الشخصي والنجاح',
        category: 'تنمية ذاتية',
        inStock: true,
        rating: 4.8,
        reviews: 167
      },
      {
        id: '13',
        name: 'رواية أدبية معاصرة',
        price: 35,
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300',
        description: 'رواية أدبية معاصرة من أفضل الكتاب العرب',
        category: 'أدب',
        inStock: true,
        rating: 4.6,
        reviews: 89
      }
    ]
  },
  {
    id: '6',
    name: 'متجر الرياضة واللياقة',
    category: 'رياضة',
    rating: 4.5,
    deliveryTime: '40-55 دقيقة',
    deliveryFee: 18,
    minOrder: 120,
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500',
    description: 'جميع احتياجاتك الرياضية ومعدات اللياقة البدنية',
    location: 'بيت لحم - شارع بولس السادس',
    phone: '+970-59-678-9012',
    isOpen: true,
    featured: false,
    ownerName: 'متجر اللياقة',
    establishedYear: 2019,
    products: [
      {
        id: '14',
        name: 'أوزان رياضية قابلة للتعديل',
        price: 189,
        originalPrice: 229,
        image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=300',
        description: 'مجموعة أوزان قابلة للتعديل مناسبة للتمارين المنزلية',
        category: 'معدات رياضية',
        inStock: true,
        rating: 4.7,
        reviews: 76
      },
      {
        id: '15',
        name: 'حقيبة رياضية عملية',
        price: 79,
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300',
        description: 'حقيبة رياضية واسعة ومريحة للصالة الرياضية',
        category: 'إكسسوارات',
        inStock: true,
        rating: 4.4,
        reviews: 52
      }
    ]
  }
];

export const categories = [
  { id: '1', name: 'الكل', icon: '🛍️' },
  { id: '2', name: 'إلكترونيات', icon: '📱' },
  { id: '3', name: 'أزياء', icon: '👗' },
  { id: '4', name: 'طعام', icon: '🍽️' },
  { id: '5', name: 'صحة', icon: '💊' },
  { id: '6', name: 'كتب', icon: '📚' },
  { id: '7', name: 'رياضة', icon: '⚽' },
  { id: '8', name: 'منزل', icon: '🏠' },
  { id: '9', name: 'جمال', icon: '💄' },
  { id: '10', name: 'أطفال', icon: '🧸' }
];

export const featuredStores = stores.filter(store => store.featured);

export const getStoreById = (id: string): Store | undefined => {
  return stores.find(store => store.id === id);
};

export const getStoresByCategory = (category: string): Store[] => {
  if (category === 'الكل') return stores;
  return stores.filter(store => store.category === category);
};

export const searchStores = (query: string): Store[] => {
  const lowercaseQuery = query.toLowerCase();
  return stores.filter(store => 
    store.name.toLowerCase().includes(lowercaseQuery) ||
    store.category.toLowerCase().includes(lowercaseQuery) ||
    store.description.toLowerCase().includes(lowercaseQuery)
  );
};