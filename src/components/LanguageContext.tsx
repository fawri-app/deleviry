import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'ar' | 'en' | 'he';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
  dir: 'rtl' | 'ltr';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Comprehensive Translation Dictionary
const translations = {
  ar: {
    // Navigation & Auth
    welcome: 'مرحباً بك',
    welcome_to: 'أهلاً بك في فوري',
    dashboard: 'لوحة التحكم',
    settings: 'الإعدادات',
    help: 'المساعدة',
    logout: 'تسجيل خروج',
    back: 'العودة',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    forgot_password: 'نسيت كلمة المرور؟',
    
    // User Types
    customer: 'زبون',
    driver: 'سائق',
    merchant: 'تاجر',
    special_merchant: 'تاجر خاص',
    
    // Services
    airport_service: 'خدمة المطار',
    smart_transport: 'النقل الذكي',
    delivery_service: 'التوصيل السريع',
    border_crossing: 'خدمة الجسور والحدود',
    bridge_service: 'خدمة الجسور',
    marketplace: 'السوق الرقمي',
    special_marketplace: 'السوق الخاص',
    
    // Common Actions
    search: 'بحث',
    book_now: 'احجز الآن',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    save: 'حفظ',
    edit: 'تعديل',
    delete: 'حذف',
    add: 'إضافة',
    view: 'عرض',
    update: 'تحديث',
    submit: 'إرسال',
    loading: 'جاري التحميل...',
    
    // Driver Dashboard
    new_ride_request: 'طلب رحلة جديد',
    accept_ride: 'قبول الرحلة',
    reject_ride: 'رفض الرحلة',
    start_trip: 'بدء الرحلة',
    complete_trip: 'إنهاء الرحلة',
    earnings_today: 'أرباح اليوم',
    total_trips: 'إجمالي الرحلات',
    rating: 'التقييم',
    online: 'متصل',
    offline: 'غير متصل',
    busy: 'مشغول',
    available: 'متاح',
    
    // Merchant Dashboard
    add_product: 'إضافة منتج',
    manage_orders: 'إدارة الطلبات',
    analytics: 'تحليل البيانات',
    customer_messages: 'رسائل العملاء',
    inventory: 'المخزون',
    total_revenue: 'إجمالي المبيعات',
    total_orders: 'إجمالي الطلبات',
    total_products: 'المنتجات',
    total_customers: 'العملاء',
    
    // Location & Navigation
    current_location: 'الموقع الحالي',
    destination: 'الوجهة',
    pickup_location: 'موقع الاستلام',
    interactive_map: 'الخريطة التفاعلية',
    get_directions: 'عرض المسار',
    find_trips: 'البحث عن رحلات',
    
    // Notifications
    notifications: 'الإشعارات',
    new_message: 'رسالة جديدة',
    trip_completed: 'تم إنهاء الرحلة',
    payment_received: 'تم استلام الدفع',
    order_confirmed: 'تم تأكيد الطلب',
    
    // Booking & Orders
    booking_details: 'تفاصيل الحجز',
    order_details: 'تفاصيل الطلب',
    payment_method: 'طريقة الدفع',
    total_amount: 'المبلغ الإجمالي',
    booking_confirmed: 'تم تأكيد الحجز',
    order_status: 'حالة الطلب',
    
    // Status Labels
    pending: 'في الانتظار',
    confirmed: 'مؤكد',
    in_progress: 'جاري التنفيذ',
    completed: 'مكتمل',
    cancelled: 'ملغي',
    delivered: 'تم التسليم',
    
    // Product & Store
    product_name: 'اسم المنتج',
    product_description: 'وصف المنتج',
    price: 'السعر',
    stock: 'الكمية المتوفرة',
    category: 'الفئة',
    add_to_cart: 'إضافة للسلة',
    buy_now: 'اشتري الآن',
    out_of_stock: 'نفد المخزون',
    
    // Special Merchant Features
    custom_order: 'طلب مخصص',
    special_request: 'طلب خاص',
    contact_merchant: 'تواصل مع التاجر',
    request_quote: 'طلب عرض سعر',
    exclusive_products: 'منتجات حصرية',
    by_request_only: 'حسب الطلب فقط',
    
    // Forms & Inputs
    required_field: 'حقل مطلوب',
    optional: 'اختياري',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    phone: 'رقم الهاتف',
    address: 'العنوان',
    city: 'المدينة',
    postal_code: 'الرمز البريدي',
    
    // Error Messages
    error: 'خطأ',
    error_occurred: 'حدث خطأ',
    permission_denied: 'تم رفض الإذن',
    location_unavailable: 'الموقع غير متاح',
    timeout_error: 'انتهت المهلة الزمنية',
    network_error: 'خطأ في الشبكة',
    invalid_input: 'إدخال غير صحيح',
    
    // Chat System
    messages: 'الرسائل',
    chat_description: 'إرسال واستقبال الرسائل مع مستخدمين آخرين',
    select_conversation: 'اختر محادثة للبدء',
    start_chatting: 'ابدأ المحادثة الآن',
    no_conversations: 'لا توجد محادثات بعد',
    no_messages: 'لا توجد رسائل',
    no_messages_start: 'ابدأ المحادثة بإرسال رسالة',
    no_results: 'لا توجد نتائج',
    type_message: 'اكتب رسالة...',
    search_users: 'ابحث عن مستخدمين',
    new_chat: 'محادثة جديدة',
    online_status: 'متصل',
    offline_status: 'غير متصل',
    
    // Success Messages
    success: 'نجح',
    operation_successful: 'تمت العملية بنجاح',
    data_saved: 'تم حفظ البيانات',
    message_sent: 'تم إرسال الرسالة',
    
    // Payment
    payment: 'الدفع',
    pay_now: 'ادفع الآن',
    payment_methods: 'طرق الدفع',
    credit_card: 'بطاقة ائتمانية',
    apple_pay: 'Apple Pay',
    jawwal_pay: 'جوال باي',
    pal_card: 'بطاقة بال',
    cash_payment: 'دفع نقدي',
    
    // Time & Date
    today: 'اليوم',
    yesterday: 'أمس',
    tomorrow: 'غداً',
    this_week: 'هذا الأسبوع',
    this_month: 'هذا الشهر',
    date: 'التاريخ',
    time: 'الوقت',
    
    // Footer & Legal
    copyright: 'جميع الحقوق محفوظة',
    developed_by: 'تطوير',
    privacy_policy: 'سياسة الخصوصية',
    terms_of_service: 'شروط الخدمة',
    
    // Location Permission
    location_permission_title: 'إذن الوصول للموقع',
    location_permission_message: 'يحتاج التطبيق للوصول لموقعك لتقديم خدمة أفضل',
    allow_location: 'السماح بالوصول للموقع',
    location_denied_message: 'تم رفض إذن الوصول للموقع. يرجى تفعيله من إعدادات المتصفح.',
    open_browser_settings: 'فتح إعدادات المتصفح',
    
    // Special Merchant Access
    access_code: 'رمز الوصول',
    enter_access_code: 'أدخل رمز الوصول',
    invalid_access_code: 'رمز وصول غير صحيح',
    special_merchant_access: 'وصول التاجر الخاص',
    exclusive_access: 'وصول حصري',

    // Additional UI text
    welcome_to_fawri: 'مرحباً بكم في فوري FAWRI',
    smart_transport_platform: 'منصة النقل الذكي للمستقبل',
    choose_account_type: 'اختر نوع حسابك',
    join_largest_platform: 'انضم إلى أكبر منصة نقل ذكي في المنطقة مع أكثر من 100,000 مستخدم نشط',
    protected_completely: 'محمي بالكامل',
    verified_licensed: 'موثق ومرخص',
    start_now: 'ابدأ الآن',
    join_partner: 'انضم كشريك',
    launch_store: 'أطلق متجرك',
    why_fawri: 'لماذا فوري FAWRI؟',
    smart_maps: 'خرائط ذكية',
    ai_navigation: 'تقنية AI للملاحة',
    super_speed: 'سرعة خارقة',
    instant_delivery_guaranteed: 'توصيل فوري مضمون',
    advanced_security: 'أمان متقدم',
    military_level_protection: 'حماية عسكرية المستوى',
    competitive_prices: 'أسعار تنافسية',
    best_market_value: 'أفضل قيمة في السوق',
    protected_256bit: 'محمي بتشفير عسكري 256-bit',
    active_users: 'مستخدم نشط',
    driver_partners: 'شريك سائق',
    merchant_partners: 'شريك تجاري',
    customers_title: 'العملاء',
    customers_desc: 'استمتع بتجربة نقل فائقة مع خدمات ذكية ومتطورة',
    drivers_title: 'الشركاء السائقون',
    drivers_desc: 'انضم لشبكة السائقين المحترفين واحصل على دخل استثنائي',
    merchants_title: 'الشركاء التجاريون',
    merchants_desc: 'أطلق متجرك الرقمي واوصل منتجاتك لملايين العملاء',
    most_popular: 'الأكثر شعبية',
    guaranteed_returns: 'عوائد مضمونة',
    fast_growth: 'نمو سريع',
    smart_booking: 'حجز ذكي',
    absolute_security: 'أمان مطلق',
    flexible_payment: 'دفع مرن',
    premium_experience: 'تجربة مميزة',
    high_income: 'دخل مرتفع',
    advanced_technology: 'تقنية متقدمة',
    smart_navigation: 'ملاحة ذكية',
    full_flexibility: 'مرونة كاملة',
    digital_store: 'متجر رقمي',
    advanced_analytics: 'تحليلات متقدمة',
    smart_communication: 'تواصل ذكي',
    guaranteed_growth: 'نمو مضمون',
    start_journey_now: 'ابدأ رحلتك الآن',
    future_transport: 'النقل الذكي للمستقبل',
    ai_connecting_cities: 'نحن نربط المدن والقرى بخدمات نقل متطورة وآمنة مع تقنيات الذكاء الاصطناعي',
    advanced_features: 'تقنيات متقدمة',
    ai_in_transport: 'الذكاء الاصطناعي في خدمة النقل',
    smart_guidance_analysis: 'من التوجيه الذكي إلى التوصيل المتوقع والتحليل المتقدم للمسارات',
    investment_opportunities: 'فرص استثمارية',
    join_digital_revolution: 'انضم لثورة النقل الرقمي',
    be_part_advanced_platform: 'كن جزءاً من منصة النقل الأكثر تطوراً واحصل على عوائد مضمونة',
    data_protection: 'حماية البيانات',
    military_encryption: 'تشفير عسكري المستوى',
    smart_verification: 'التحقق الذكي',
    multi_factor_auth: 'مصادقة متعددة العوامل',
    security_certificates: 'شهادات أمان',
    internationally_certified: 'معتمد دولياً',
    absolute_privacy: 'خصوصية مطلقة',
    data_100_protected: 'بياناتك محمية 100%',
    artificial_intelligence: 'ذكاء اصطناعي',
    data_analysis: 'تحليل البيانات',
    precise_guidance: 'توجيه دقيق',
    calculated_timing: 'توقيت محسوب',
    high_returns: 'عوائد عالية',
    continuous_growth: 'نمو مستمر',
    premium_partnership: 'شراكة مميزة',
    global_expansion: 'توسع عالمي',

    // Auth-specific translations
    back_to_selection: 'العودة للاختيار',
    customer_account: 'حساب العميل',
    customer_description: 'استمتع بتجربة نقل فائقة',
    welcome_back: 'مرحباً بعودتك',
    create_account: 'إنشاء حساب جديد',
    full_name: 'الاسم الكامل',
    phone_number: 'رقم الهاتف',
    birth_date: 'تاريخ الميلاد',
    confirm_password: 'تأكيد كلمة المرور',
    choose_city: 'اختر المدينة',
    
    // OAuth translations
    or_continue_with: 'أو تابع باستخدام',
    sign_in_with_google: 'تسجيل الدخول بواسطة Google',
    sign_in_with_facebook: 'تسجيل الدخول بواسطة Facebook',
    continue_with_google: 'المتابعة بواسطة Google',
    continue_with_facebook: 'المتابعة بواسطة Facebook',
    quick_login: 'تسجيل دخول سريع',
    social_login: 'تسجيل دخول اجتماعي',
    one_click_login: 'تسجيل دخول بنقرة واحدة',

    // City names
    ramallah: 'رام الله',
    jerusalem: 'القدس',
    bethlehem: 'بيت لحم',
    nablus: 'نابلس',
    hebron: 'الخليل',
    gaza: 'غزة',
    haifa: 'حيفا',
    nazareth: 'الناصرة',
    tel_aviv: 'تل أبيب',
    
    // Additional missing translations
    special_access: 'وصول خاص',
    profile: 'الملف الشخصي',
    account_settings: 'إعدادات الحساب',
    my_bookings: 'حجوزاتي',
    transaction_history: 'سجل المعاملات',
    notification_settings: 'إعدادات الإشعارات',
    
    // Driver Auth specific
    driver_account: 'حساب السائق',
    driver_description: 'انضم لشبكة السائقين المحترفين',
    driver_welcome: 'مرحباً أيها السائق المحترف',
    vehicle_info: 'معلومات المركبة',
    license_info: 'معلومات الرخصة',
    driver_license: 'رخصة القيادة',
    vehicle_type: 'نوع المركبة',
    vehicle_model: 'موديل المركبة',
    vehicle_year: 'سنة الصنع',
    vehicle_plate: 'رقم اللوحة',
    experience_years: 'سنوات الخبرة',
    
    // Merchant Auth specific
    merchant_account: 'حساب التاجر',
    merchant_description: 'أطلق متجرك الرقمي واوصل منتجاتك',
    merchant_welcome: 'مرحباً بك أيها التاجر',
    store_name: 'اسم المتجر',
    store_type: 'نوع المتجر',
    business_license: 'رخصة العمل',
    store_description: 'وصف المتجر',
    store_address: 'عنوان المتجر',
    tax_number: 'الرقم الضريبي',
    
    // Additional translations for new features
    personal_information: 'المعلومات الشخصية',
    vehicle_information: 'معلومات المركبة',
    business_information: 'المعلومات التجارية',
    store_category: 'فئة المتجر',
    national_id: 'الهوية الشخصية',
    emergency_contact: 'جهة الاتصال الطوارئ',
    license_plate: 'رقم اللوحة',
    driving_license: 'رخصة القيادة',
    bank_account: 'الحساب البنكي',
    start_selling_now: 'ابدأ البيع الآن',
    support: 'الدعم',
    instant_payment: 'دفع فوري',
    full_insurance: 'تأمين شامل',
    
    // Vehicle types
    car: 'سيارة',
    van: 'فان',
    truck: 'شاحنة',
    motorcycle: 'دراجة نارية',
    bicycle: 'دراجة هوائية',
    
    // Store categories
    electronics: 'إلكترونيات',
    fashion: 'أزياء',
    food_drinks: 'أطعمة ومشروبات',
    home_garden: 'منزل وحديقة',
    sports: 'رياضة',
    books: 'كتب',
    health_beauty: 'صحة وجمال',
    automotive: 'سيارات',

    // Theme & UI Controls
    dark_mode: 'الوضع الداكن',
    light_mode: 'الوضع الفاتح',
    theme_toggle: 'تبديل الوضع',
    appearance: 'المظهر',

    // Loyalty & Points System
    loyalty_points: 'نقاط الولاء',
    points: 'نقاط',
    earned_points: 'النقاط المكتسبة',
    redeem_points: 'استبدال النقاط',
    shopping_cart: 'سلة المشتريات',
    cart_items: 'عناصر السلة',
    my_rewards: 'مكافآتي',
    points_balance: 'رصيد النقاط',
    earn_points: 'اكسب نقاط',
    spend_points: 'اصرف نقاط',
    points_history: 'تاريخ النقاط',
    
    // Customer specific additions
    customer_desc: 'احجز رحلات، اطلب طعام، تسوق واكسب نقاط',
    book_rides: 'احجز رحلات',
    order_food: 'اطلب طعام',
    shop_online: 'تسوق أونلاين',
    
    // Driver specific additions  
    driver_desc: 'انضم للشبكة واحصل على دخل إضافي',
    earn_money: 'اكسب المال',
    flexible_hours: 'ساعات مرنة',
    weekly_payments: 'دفعات أسبوعية',
    driver_management: 'إدارة السائق',
    trip_history: 'تاريخ الرحلات',
    
    // Merchant specific additions
    merchant_desc: 'بع منتجاتك وإدر متجرك الرقمي',
    sell_products: 'بع منتجات',
    track_sales: 'تتبع المبيعات',
    
    // Welcome slides
    welcome_fawri: 'مرحباً بكم في فوري',
    complete_solution: 'الحل الشامل للنقل والتوصيل',
    app_description: 'منصة شاملة تجمع النقل الذكي والتوصيل السريع والتسوق الإلكتروني في مكان واحد',
    instant_transport: 'نقل فوري',
    safe_delivery: 'توصيل آمن',
    ecommerce_platform: 'منصة تجارة إلكترونية',
    cross_border: 'خدمات عبر الحدود',
    smart_technology: 'تقنية ذكية',
    advanced_ai_system: 'نظام ذكاء اصطناعي متقدم',
    ai_description: 'نستخدم أحدث تقنيات الذكاء الاصطناعي لتوفير أفضل تجربة نقل وتوصيل',
    smart_routing: 'توجيه ذكي',
    price_prediction: 'توقع الأسعار',
    safety_monitoring: 'مراقبة الأمان',
    real_time_tracking: 'تتبع فوري',
    comprehensive_coverage: 'تغطية شاملة',
    all_palestine_israel: 'كامل فلسطين وإسرائيل',
    coverage_description: 'نغطي جميع المدن والقرى في فلسطين وإسرائيل مع خدمات متخصصة',
    ramallah_jerusalem: 'رام الله - القدس',
    border_crossing_service: 'خدمة عبور الحدود',
    airport_service_desc: 'خدمة المطار',
    delivery_everywhere: 'توصيل في كل مكان',
    next_level: 'المستوى التالي',
    
    // Chat System
    messages: 'الرسائل',
    chat_description: 'إرسال واستقبال الرسائل مع المستخدمين الآخرين',
    search_users: 'البحث عن مستخدمين',
    no_conversations: 'لا توجد محادثات',
    no_results: 'لا توجد نتائج',
    no_messages: 'لا توجد رسائل',
    no_messages_start: 'ابدأ محادثة جديدة',
    select_conversation: 'اختر محادثة',
    start_chatting: 'ابدأ المحادثة',
    type_message: 'اكتب رسالة...',
    send_message: 'إرسال الرسالة',
    merchant_online: 'متصل',
    merchant_offline: 'غير متصل',
    call_now: 'اتصل الآن',
    video_call: 'مكالمة فيديو',
    send_location: 'إرسال الموقع',
    online_chat: 'دردشة مباشرة',
    chat_with: 'الدردشة مع',
    new_chat: 'محادثة جديدة',
    recent_chats: 'المحادثات الأخيرة'
  },
  
  en: {
    // Navigation & Auth
    welcome: 'Welcome',
    welcome_to: 'Welcome to FAWRI',
    dashboard: 'Dashboard',
    settings: 'Settings',
    help: 'Help',
    logout: 'Logout',
    back: 'Back',
    login: 'Login',
    register: 'Register',
    forgot_password: 'Forgot Password?',
    
    // User Types
    customer: 'Customer',
    driver: 'Driver',
    merchant: 'Merchant',
    special_merchant: 'Special Merchant',
    
    // Services
    airport_service: 'Airport Service',
    smart_transport: 'Smart Transport',
    delivery_service: 'Express Delivery',
    border_crossing: 'Border Crossing Service',
    bridge_service: 'Border Crossing',
    marketplace: 'Digital Marketplace',
    special_marketplace: 'Special Marketplace',
    
    // Common Actions
    search: 'Search',
    book_now: 'Book Now',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    add: 'Add',
    view: 'View',
    update: 'Update',
    submit: 'Submit',
    loading: 'Loading...',
    
    // Driver Dashboard
    new_ride_request: 'New Ride Request',
    accept_ride: 'Accept Ride',
    reject_ride: 'Reject Ride',
    start_trip: 'Start Trip',
    complete_trip: 'Complete Trip',
    earnings_today: 'Today\'s Earnings',
    total_trips: 'Total Trips',
    rating: 'Rating',
    online: 'Online',
    offline: 'Offline',
    busy: 'Busy',
    available: 'Available',
    
    // Merchant Dashboard
    add_product: 'Add Product',
    manage_orders: 'Manage Orders',
    analytics: 'Analytics',
    customer_messages: 'Customer Messages',
    inventory: 'Inventory',
    total_revenue: 'Total Revenue',
    total_orders: 'Total Orders',
    total_products: 'Products',
    total_customers: 'Customers',
    
    // Location & Navigation
    current_location: 'Current Location',
    destination: 'Destination',
    pickup_location: 'Pickup Location',
    interactive_map: 'Interactive Map',
    get_directions: 'Get Directions',
    find_trips: 'Find Trips',
    
    // Notifications
    notifications: 'Notifications',
    new_message: 'New Message',
    trip_completed: 'Trip Completed',
    payment_received: 'Payment Received',
    order_confirmed: 'Order Confirmed',
    
    // Booking & Orders
    booking_details: 'Booking Details',
    order_details: 'Order Details',
    payment_method: 'Payment Method',
    total_amount: 'Total Amount',
    booking_confirmed: 'Booking Confirmed',
    order_status: 'Order Status',
    
    // Status Labels
    pending: 'Pending',
    confirmed: 'Confirmed',
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
    delivered: 'Delivered',
    
    // Product & Store
    product_name: 'Product Name',
    product_description: 'Product Description',
    price: 'Price',
    stock: 'Stock',
    category: 'Category',
    add_to_cart: 'Add to Cart',
    buy_now: 'Buy Now',
    out_of_stock: 'Out of Stock',
    
    // Special Merchant Features
    custom_order: 'Custom Order',
    special_request: 'Special Request',
    contact_merchant: 'Contact Merchant',
    request_quote: 'Request Quote',
    exclusive_products: 'Exclusive Products',
    by_request_only: 'By Request Only',
    
    // Forms & Inputs
    required_field: 'Required Field',
    optional: 'Optional',
    email: 'Email',
    password: 'Password',
    phone: 'Phone',
    address: 'Address',
    city: 'City',
    postal_code: 'Postal Code',
    
    // Error Messages
    error: 'Error',
    error_occurred: 'An error occurred',
    permission_denied: 'Permission Denied',
    location_unavailable: 'Location Unavailable',
    timeout_error: 'Timeout Error',
    network_error: 'Network Error',
    invalid_input: 'Invalid Input',
    
    // Chat System
    messages: 'Messages',
    chat_description: 'Send and receive messages with other users',
    select_conversation: 'Select a conversation',
    start_chatting: 'Start chatting now',
    no_conversations: 'No conversations yet',
    no_messages: 'No messages',
    no_messages_start: 'Start the conversation by sending a message',
    no_results: 'No results',
    type_message: 'Type a message...',
    search_users: 'Search users',
    new_chat: 'New chat',
    online_status: 'Online',
    offline_status: 'Offline',
    
    // Success Messages
    success: 'Success',
    operation_successful: 'Operation Successful',
    data_saved: 'Data Saved',
    message_sent: 'Message Sent',
    
    // Payment
    payment: 'Payment',
    pay_now: 'Pay Now',
    payment_methods: 'Payment Methods',
    credit_card: 'Credit Card',
    apple_pay: 'Apple Pay',
    jawwal_pay: 'Jawwal Pay',
    pal_card: 'Pal Card',
    cash_payment: 'Cash Payment',
    
    // Time & Date
    today: 'Today',
    yesterday: 'Yesterday',
    tomorrow: 'Tomorrow',
    this_week: 'This Week',
    this_month: 'This Month',
    date: 'Date',
    time: 'Time',
    
    // Footer & Legal
    copyright: 'All Rights Reserved',
    developed_by: 'Developed by',
    privacy_policy: 'Privacy Policy',
    terms_of_service: 'Terms of Service',
    
    // Location Permission
    location_permission_title: 'Location Access Permission',
    location_permission_message: 'The app needs access to your location to provide better service',
    allow_location: 'Allow Location Access',
    location_denied_message: 'Location access was denied. Please enable it in browser settings.',
    open_browser_settings: 'Open Browser Settings',
    
    // Special Merchant Access
    access_code: 'Access Code',
    enter_access_code: 'Enter Access Code',
    invalid_access_code: 'Invalid Access Code',
    special_merchant_access: 'Special Merchant Access',
    exclusive_access: 'Exclusive Access',

    // Additional UI text
    welcome_to_fawri: 'Welcome to FAWRI',
    smart_transport_platform: 'Smart Transport Platform for the Future',
    choose_account_type: 'Choose Your Account Type',
    join_largest_platform: 'Join the largest smart transport platform in the region with over 100,000 active users',
    protected_completely: 'Completely Protected',
    verified_licensed: 'Verified & Licensed',
    start_now: 'Start Now',
    join_partner: 'Join as Partner',
    launch_store: 'Launch Your Store',
    why_fawri: 'Why FAWRI?',
    smart_maps: 'Smart Maps',
    ai_navigation: 'AI Navigation Technology',
    super_speed: 'Super Speed',
    instant_delivery_guaranteed: 'Instant Delivery Guaranteed',
    advanced_security: 'Advanced Security',
    military_level_protection: 'Military-Level Protection',
    competitive_prices: 'Competitive Prices',
    best_market_value: 'Best Market Value',
    protected_256bit: 'Protected with 256-bit Military Encryption',
    active_users: 'Active Users',
    driver_partners: 'Driver Partners',
    merchant_partners: 'Merchant Partners',
    customers_title: 'Customers',
    customers_desc: 'Enjoy an exceptional transport experience with smart and advanced services',
    drivers_title: 'Driver Partners',
    drivers_desc: 'Join the network of professional drivers and earn exceptional income',
    merchants_title: 'Merchant Partners',
    merchants_desc: 'Launch your digital store and reach your products to millions of customers',
    most_popular: 'Most Popular',
    guaranteed_returns: 'Guaranteed Returns',
    fast_growth: 'Fast Growth',
    smart_booking: 'Smart Booking',
    absolute_security: 'Absolute Security',
    flexible_payment: 'Flexible Payment',
    premium_experience: 'Premium Experience',
    high_income: 'High Income',
    advanced_technology: 'Advanced Technology',
    smart_navigation: 'Smart Navigation',
    full_flexibility: 'Full Flexibility',
    digital_store: 'Digital Store',
    advanced_analytics: 'Advanced Analytics',
    smart_communication: 'Smart Communication',
    guaranteed_growth: 'Guaranteed Growth',
    start_journey_now: 'Start Your Journey Now',
    future_transport: 'Smart Transport for the Future',
    ai_connecting_cities: 'We connect cities and villages with advanced and secure transport services using artificial intelligence technologies',
    advanced_features: 'Advanced Features',
    ai_in_transport: 'Artificial Intelligence in Transport Service',
    smart_guidance_analysis: 'From smart guidance to predictive delivery and advanced route analysis',
    investment_opportunities: 'Investment Opportunities',
    join_digital_revolution: 'Join the Digital Transport Revolution',
    be_part_advanced_platform: 'Be part of the most advanced transport platform and get guaranteed returns',
    data_protection: 'Data Protection',
    military_encryption: 'Military-Level Encryption',
    smart_verification: 'Smart Verification',
    multi_factor_auth: 'Multi-Factor Authentication',
    security_certificates: 'Security Certificates',
    internationally_certified: 'Internationally Certified',
    absolute_privacy: 'Absolute Privacy',
    data_100_protected: 'Your Data is 100% Protected',
    artificial_intelligence: 'Artificial Intelligence',
    data_analysis: 'Data Analysis',
    precise_guidance: 'Precise Guidance',
    calculated_timing: 'Calculated Timing',
    high_returns: 'High Returns',
    continuous_growth: 'Continuous Growth',
    premium_partnership: 'Premium Partnership',
    global_expansion: 'Global Expansion',

    // Auth-specific translations
    back_to_selection: 'Back to Selection',
    customer_account: 'Customer Account',
    customer_description: 'Enjoy an exceptional transport experience',
    welcome_back: 'Welcome Back',
    create_account: 'Create New Account',
    full_name: 'Full Name',
    phone_number: 'Phone Number',
    birth_date: 'Birth Date',
    confirm_password: 'Confirm Password',
    choose_city: 'Choose City',
    
    // OAuth translations
    or_continue_with: 'Or continue with',
    sign_in_with_google: 'Sign in with Google',
    sign_in_with_facebook: 'Sign in with Facebook',
    continue_with_google: 'Continue with Google',
    continue_with_facebook: 'Continue with Facebook',
    quick_login: 'Quick Login',
    social_login: 'Social Login',
    one_click_login: 'One-Click Login',

    // City names
    ramallah: 'Ramallah',
    jerusalem: 'Jerusalem',
    bethlehem: 'Bethlehem',
    nablus: 'Nablus',
    hebron: 'Hebron',
    gaza: 'Gaza',
    haifa: 'Haifa',
    nazareth: 'Nazareth',
    tel_aviv: 'Tel Aviv',
    
    // Additional missing translations
    special_access: 'Special Access',
    profile: 'Profile',
    account_settings: 'Account Settings',
    my_bookings: 'My Bookings',
    transaction_history: 'Transaction History',
    notification_settings: 'Notification Settings',
    
    // Driver Auth specific
    driver_account: 'Driver Account',
    driver_description: 'Join the network of professional drivers',
    driver_welcome: 'Welcome Professional Driver',
    vehicle_info: 'Vehicle Information',
    license_info: 'License Information',
    driver_license: 'Driver License',
    vehicle_type: 'Vehicle Type',
    vehicle_model: 'Vehicle Model',
    vehicle_year: 'Manufacturing Year',
    vehicle_plate: 'License Plate',
    experience_years: 'Years of Experience',
    
    // Merchant Auth specific
    merchant_account: 'Merchant Account',
    merchant_description: 'Launch your digital store and reach your products',
    merchant_welcome: 'Welcome Dear Merchant',
    store_name: 'Store Name',
    store_type: 'Store Type',
    business_license: 'Business License',
    store_description: 'Store Description',
    store_address: 'Store Address',
    tax_number: 'Tax Number',
    
    // Additional translations for new features
    personal_information: 'Personal Information',
    vehicle_information: 'Vehicle Information',
    business_information: 'Business Information',
    store_category: 'Store Category',
    national_id: 'National ID',
    emergency_contact: 'Emergency Contact',
    license_plate: 'License Plate',
    driving_license: 'Driving License',
    bank_account: 'Bank Account',
    start_selling_now: 'Start Selling Now',
    support: 'Support',
    instant_payment: 'Instant Payment',
    full_insurance: 'Full Insurance',
    
    // Vehicle types
    car: 'Car',
    van: 'Van',
    truck: 'Truck',
    motorcycle: 'Motorcycle',
    bicycle: 'Bicycle',
    
    // Store categories
    electronics: 'Electronics',
    fashion: 'Fashion',
    food_drinks: 'Food & Drinks',
    home_garden: 'Home & Garden',
    sports: 'Sports',
    books: 'Books',
    health_beauty: 'Health & Beauty',
    automotive: 'Automotive',

    // Theme & UI Controls
    dark_mode: 'Dark Mode',
    light_mode: 'Light Mode',
    theme_toggle: 'Toggle Theme',
    appearance: 'Appearance',

    // Loyalty & Points System
    loyalty_points: 'Loyalty Points',
    points: 'Points',
    earned_points: 'Earned Points',
    redeem_points: 'Redeem Points',
    shopping_cart: 'Shopping Cart',
    cart_items: 'Cart Items',
    my_rewards: 'My Rewards',
    points_balance: 'Points Balance',
    earn_points: 'Earn Points',
    spend_points: 'Spend Points',
    points_history: 'Points History',
    
    // Customer specific additions
    customer_desc: 'Book rides, order food, shop and earn points',
    book_rides: 'Book Rides',
    order_food: 'Order Food',
    shop_online: 'Shop Online',
    
    // Driver specific additions  
    driver_desc: 'Join the network and earn extra income',
    earn_money: 'Earn Money',
    flexible_hours: 'Flexible Hours',
    weekly_payments: 'Weekly Payments',
    driver_management: 'Driver Management',
    trip_history: 'Trip History',
    
    // Merchant specific additions
    merchant_desc: 'Sell your products and manage your digital store',
    sell_products: 'Sell Products',
    track_sales: 'Track Sales',
    
    // Welcome slides
    welcome_fawri: 'Welcome to FAWRI',
    complete_solution: 'Complete Transport & Delivery Solution',
    app_description: 'Comprehensive platform combining smart transport, fast delivery and e-commerce in one place',
    instant_transport: 'Instant Transport',
    safe_delivery: 'Safe Delivery',
    ecommerce_platform: 'E-commerce Platform',
    cross_border: 'Cross-border Services',
    smart_technology: 'Smart Technology',
    advanced_ai_system: 'Advanced AI System',
    ai_description: 'We use the latest AI technologies to provide the best transport and delivery experience',
    smart_routing: 'Smart Routing',
    price_prediction: 'Price Prediction',
    safety_monitoring: 'Safety Monitoring',
    real_time_tracking: 'Real-time Tracking',
    comprehensive_coverage: 'Comprehensive Coverage',
    all_palestine_israel: 'All Palestine & Israel',
    coverage_description: 'We cover all cities and villages in Palestine and Israel with specialized services',
    ramallah_jerusalem: 'Ramallah - Jerusalem',
    border_crossing_service: 'Border Crossing Service',
    airport_service_desc: 'Airport Service',
    delivery_everywhere: 'Delivery Everywhere',
    next_level: 'Next Level',
    
    // Chat System
    messages: 'Messages',
    chat_description: 'Send and receive messages with other users',
    search_users: 'Search Users',
    no_conversations: 'No Conversations',
    no_results: 'No Results',
    no_messages: 'No Messages',
    no_messages_start: 'Start a new conversation',
    select_conversation: 'Select a conversation',
    start_chatting: 'Start chatting',
    type_message: 'Type a message...',
    send_message: 'Send Message',
    merchant_online: 'Online',
    merchant_offline: 'Offline',
    call_now: 'Call Now',
    video_call: 'Video Call',
    send_location: 'Send Location',
    online_chat: 'Online Chat',
    chat_with: 'Chat with',
    new_chat: 'New Chat',
    recent_chats: 'Recent Chats'
  },
  
  he: {
    // Navigation & Auth
    welcome: 'ברוכים הבאים',
    welcome_to: 'ברוכים הבאים ל-FAWRI',
    dashboard: 'לוח בקרה',
    settings: 'הגדרות',
    help: 'עזרה',
    logout: 'יציאה',
    back: 'חזרה',
    login: 'התחברות',
    register: 'הרשמה',
    forgot_password: 'שכחת סיסמה?',
    
    // User Types
    customer: 'לקוח',
    driver: 'נהג',
    merchant: 'סוחר',
    special_merchant: 'סוחר מיוחד',
    
    // Services
    airport_service: 'שירות נמל תעופה',
    smart_transport: 'תחבורה חכמה',
    delivery_service: 'משלוח מהיר',
    border_crossing: 'שירות חציית גבולות',
    bridge_service: 'חציית גבולות',
    marketplace: 'שוק דיגיטלי',
    special_marketplace: 'שוק מיוחד',
    
    // Common Actions
    search: 'חיפוש',
    book_now: 'הזמן עכשיו',
    cancel: 'ביטול',
    confirm: 'אישור',
    save: 'שמירה',
    edit: 'עריכה',
    delete: 'מחיקה',
    add: 'הוספה',
    view: 'צפייה',
    update: 'עדכון',
    submit: 'שליחה',
    loading: 'טוען...',
    
    // Driver Dashboard
    new_ride_request: 'בקשת נסיעה חדשה',
    accept_ride: 'קבלת נסיעה',
    reject_ride: 'דחיית נסיעה',
    start_trip: 'התחלת נסיעה',
    complete_trip: 'סיום נסיעה',
    earnings_today: 'רווחי היום',
    total_trips: 'סך הנסיעות',
    rating: 'דירוג',
    online: 'מחובר',
    offline: 'לא מחובר',
    busy: 'עסוק',
    available: 'זמין',
    
    // Merchant Dashboard
    add_product: 'הוספת מוצר',
    manage_orders: 'ניהול הזמנות',
    analytics: 'ניתוח נתונים',
    customer_messages: 'הודעות לקוחות',
    inventory: 'מלאי',
    total_revenue: 'סך הכנסות',
    total_orders: 'סך הזמנות',
    total_products: 'מוצרים',
    total_customers: 'לקוחות',
    
    // Location & Navigation
    current_location: 'מיקום נוכחי',
    destination: 'יעד',
    pickup_location: 'מיקום איסוף',
    interactive_map: 'מפה אינטראקטיבית',
    get_directions: 'קבלת הכוונות',
    find_trips: 'חיפוש נסיעות',
    
    // Notifications
    notifications: 'התראות',
    new_message: 'הודעה חדשה',
    trip_completed: 'נסיעה הושלמה',
    payment_received: 'תשלום התקבל',
    order_confirmed: 'הזמנה אושרה',
    
    // Booking & Orders
    booking_details: 'פרטי הזמנה',
    order_details: 'פרטי הזמנה',
    payment_method: 'אמצעי תשלום',
    total_amount: 'סכום כולל',
    booking_confirmed: 'הזמנה אושרה',
    order_status: 'סטטוס הזמנה',
    
    // Status Labels
    pending: 'בהמתנה',
    confirmed: 'מאושר',
    in_progress: 'בתהליך',
    completed: 'הושלם',
    cancelled: 'בוטל',
    delivered: 'נמסר',
    
    // Product & Store
    product_name: 'שם המוצר',
    product_description: 'תיאור המוצר',
    price: 'מחיר',
    stock: 'מלאי',
    category: 'קטגוריה',
    add_to_cart: 'הוסף לסל',
    buy_now: 'קנה עכשיו',
    out_of_stock: 'אזל מהמלאי',
    
    // Special Merchant Features
    custom_order: 'הזמנה מותאמת',
    special_request: 'בקשה מיוחדת',
    contact_merchant: 'צור קשר עם הסוחר',
    request_quote: 'בקש הצעת מחיר',
    exclusive_products: 'מוצרים בלעדיים',
    by_request_only: 'לפי בקשה בלבד',
    
    // Forms & Inputs
    required_field: 'שדה חובה',
    optional: 'אופציונלי',
    email: 'אימייל',
    password: 'סיסמה',
    phone: 'טלפון',
    address: 'כתובת',
    city: 'עיר',
    postal_code: 'מיקוד',
    
    // Error Messages
    error: 'שגיאה',
    error_occurred: 'אירעה שגיאה',
    permission_denied: 'הרשאה נדחתה',
    location_unavailable: 'מיקום לא זמין',
    timeout_error: 'שגיאת זמן קצוב',
    network_error: 'שגיאת רשת',
    invalid_input: 'קלט לא תקין',
    
    // Chat System
    messages: 'הודעות',
    chat_description: 'שלח וקבל הודעות עם משתמשים אחרים',
    select_conversation: 'בחר שיחה',
    start_chatting: 'התחל לשוחח',
    no_conversations: 'אין שיחות עדיין',
    no_messages: 'אין הודעות',
    no_messages_start: 'התחל שיחה על ידי שליחת הודעה',
    no_results: 'אין תוצאות',
    type_message: 'הקלד הודעה...',
    search_users: 'חפש משתמשים',
    new_chat: 'צ\'אט חדש',
    online_status: 'מחובר',
    offline_status: 'לא מחובר',
    
    // Success Messages
    success: 'הצלחה',
    operation_successful: 'הפעולה הצליחה',
    data_saved: 'נתונים נשמרו',
    message_sent: 'הודעה נשלחה',
    
    // Payment
    payment: 'תשלום',
    pay_now: 'שלם עכשיו',
    payment_methods: 'אמצעי תשלום',
    credit_card: 'כרטיס אשראי',
    apple_pay: 'Apple Pay',
    jawwal_pay: 'Jawwal Pay',
    pal_card: 'כרטיס פאל',
    cash_payment: 'תשלום במזומן',
    
    // Time & Date
    today: 'היום',
    yesterday: 'אתמול',
    tomorrow: 'מחר',
    this_week: 'השבוע',
    this_month: 'החודש',
    date: 'תאריך',
    time: 'שעה',
    
    // Footer & Legal
    copyright: 'כל הזכויות שמורות',
    developed_by: 'פותח על ידי',
    privacy_policy: 'מדיניות פרטיות',
    terms_of_service: 'תנאי שירות',
    
    // Location Permission
    location_permission_title: 'הרשאת גישה למיקום',
    location_permission_message: 'האפליקציה זקוקה לגישה למיקום שלך כדי לספק שירות טוב יותר',
    allow_location: 'אפשר גישה למיקום',
    location_denied_message: 'גישה למיקום נדחתה. אנא הפעל זאת בהגדרות הדפדפן.',
    open_browser_settings: 'פתח הגדרות דפדפן',
    
    // Special Merchant Access
    access_code: 'קוד גישה',
    enter_access_code: 'הזן קוד גישה',
    invalid_access_code: 'קוד גישה לא תקין',
    special_merchant_access: 'גישת סוחר מיוחד',
    exclusive_access: 'גישה בלעדית',

    // Additional UI text
    welcome_to_fawri: 'ברוכים הבאים ל-FAWRI',
    smart_transport_platform: 'פלטפורמת תחבורה חכמה לעתיד',
    choose_account_type: 'בחר את סוג החשבון שלך',
    join_largest_platform: 'הצטרף לפלטפורמת התחבורה החכמה הגדולה ביותר באזור עם יותר מ-100,000 משתמשים פעילים',
    protected_completely: 'מוגן לחלוטין',
    verified_licensed: 'מאומת ומורשה',
    start_now: 'התחל עכשיו',
    join_partner: 'הצטרף כשותף',
    launch_store: 'הפעל את החנות שלך',
    why_fawri: 'למה FAWRI?',
    smart_maps: 'מפות חכמות',
    ai_navigation: 'טכנולוגיית ניווט AI',
    super_speed: 'מהירות על',
    instant_delivery_guaranteed: 'משלוח מיידי מובטח',
    advanced_security: 'אבטחה מתקדמת',
    military_level_protection: 'הגנה ברמה צבאית',
    competitive_prices: 'מחירים תחרותיים',
    best_market_value: 'הערך הטוב ביותר בשוק',
    protected_256bit: 'מוגן בהצפנה צבאית 256-bit',
    active_users: 'משתמשים פעילים',
    driver_partners: 'שותפי נהגים',
    merchant_partners: 'שותפי סוחרים',
    customers_title: 'לקוחות',
    customers_desc: 'תיהנה מחוויית תחבורה יוצאת דופן עם שירותים חכמים ומתקדמים',
    drivers_title: 'שותפי נהגים',
    drivers_desc: 'הצטרף לרשת הנהגים המקצועיים וקבל הכנסה יוצאת דופן',
    merchants_title: 'שותפי סוחרים',
    merchants_desc: 'הפעל את החנות הדיגיטלית שלך והגע עם המוצרים שלך למיליוני לקוחות',
    most_popular: 'הפופולרי ביותר',
    guaranteed_returns: 'תשואות מובטחות',
    fast_growth: 'צמיחה מהירה',
    smart_booking: 'הזמנה חכמה',
    absolute_security: 'אבטחה מוחלטת',
    flexible_payment: 'תשלום גמיש',
    premium_experience: 'חוויה מובחרת',
    high_income: 'הכנסה גבוהה',
    advanced_technology: 'טכנולוגיה מתקדמת',
    smart_navigation: 'ניווט חכם',
    full_flexibility: 'גמישות מלאה',
    digital_store: 'חנות דיגיטלית',
    advanced_analytics: 'ניתוח מתקדם',
    smart_communication: 'תקשורת חכמה',
    guaranteed_growth: 'צמיחה מובטחת',
    start_journey_now: 'התחל את המסע שלך עכשיו',
    future_transport: 'תחבורה חכמה לעתיד',
    ai_connecting_cities: 'אנחנו מחברים ערים וכפרים עם שירותי תחבורה מתקדמים ובטוחים באמצעות טכנולוגיות בינה מלאכותית',
    advanced_features: 'תכונות מתקדמות',
    ai_in_transport: 'בינה מלאכותית בשירות התחבורה',
    smart_guidance_analysis: 'מהכוונה חכמה למשלוח צפוי וניתוח מתקדם של מסלולים',
    investment_opportunities: 'הזדמנויות השקעה',
    join_digital_revolution: 'הצטרף למהפכת התחבורה הדיגיטלית',
    be_part_advanced_platform: 'היה חלק מפלטפורמת התחבורה המתקדמת ביותר וקבל תשואות מובטחות',
    data_protection: 'הגנת מידע',
    military_encryption: 'הצפנה ברמה צבאית',
    smart_verification: 'אימות חכם',
    multi_factor_auth: 'אימות רב-גורמי',
    security_certificates: 'תעודות אבטחה',
    internationally_certified: 'מוסמך בינלאומית',
    absolute_privacy: 'פרטיות מוחלטת',
    data_100_protected: 'המידע שלך מוגן ב-100%',
    artificial_intelligence: 'בינה מלאכותית',
    data_analysis: 'ניתוח נתונים',
    precise_guidance: 'הכוונה מדויקת',
    calculated_timing: 'תזמון מחושב',
    high_returns: 'תשואות גבוהות',
    continuous_growth: 'צמיחה מתמשכת',
    premium_partnership: 'שותפות מובחרת',
    global_expansion: 'התרחבות עולמית',

    // Auth-specific translations
    back_to_selection: 'חזרה לבחירה',
    customer_account: 'חשבון לקוח',
    customer_description: 'תיהנה מחוויית תחבורה יוצאת דופן',
    welcome_back: 'ברוך שובך',
    create_account: 'צור חשבון חדש',
    full_name: 'שם מלא',
    phone_number: 'מספר טלפון',
    birth_date: 'תאריך לידה',
    confirm_password: 'אמת סיסמה',
    choose_city: 'בחר עיר',
    
    // OAuth translations
    or_continue_with: 'או המשך עם',
    sign_in_with_google: 'התחבר עם Google',
    sign_in_with_facebook: 'התחבר עם Facebook',
    continue_with_google: 'המשך עם Google',
    continue_with_facebook: 'המשך עם Facebook',
    quick_login: 'התחברות מהירה',
    social_login: 'התחברות חברתית',
    one_click_login: 'התחברות בקליק אחד',

    // City names
    ramallah: 'רמאללה',
    jerusalem: 'ירושלים',
    bethlehem: 'בית לחם',
    nablus: 'שכם',
    hebron: 'חברון',
    gaza: 'עזה',
    haifa: 'חיפה',
    nazareth: 'נצרת',
    tel_aviv: 'תל אביב',
    
    // Additional missing translations
    special_access: 'גישה מיוחדת',
    profile: 'פרופיל',
    account_settings: 'הגדרות חשבון',
    my_bookings: 'ההזמנות שלי',
    transaction_history: 'היסטוריית עסקאות',
    notification_settings: 'הגדרות התראות',
    
    // Driver Auth specific
    driver_account: 'חשבון נהג',
    driver_description: 'הצטרף לרשת הנהגים המקצועיים',
    driver_welcome: 'ברוך הבא נהג מקצועי',
    vehicle_info: 'מידע על כלי רכב',
    license_info: 'מידע רישיון',
    driver_license: 'רישיון נהיגה',
    vehicle_type: 'סוג כלי רכב',
    vehicle_model: 'דגם כלי רכב',
    vehicle_year: 'שנת ייצור',
    vehicle_plate: 'מספר לוחית',
    experience_years: 'שנות ניסיון',
    
    // Merchant Auth specific
    merchant_account: 'חשבון סוחר',
    merchant_description: 'הפעל את החנות הדיגיטלית שלך והגע למוצרים שלך',
    merchant_welcome: 'ברוך הבא סוחר יקר',
    store_name: 'שם החנות',
    store_type: 'סוג החנות',
    business_license: 'רישיון עסק',
    store_description: 'תיאור החנות',
    store_address: 'כתובת החנות',
    tax_number: 'מספר מס',
    
    // Additional translations for new features
    personal_information: 'מידע אישי',
    vehicle_information: 'מידע על כלי רכב',
    business_information: 'מידע עסקי',
    store_category: 'קטגוריית חנות',
    national_id: 'תעודת זהות',
    emergency_contact: 'איש קשר חירום',
    license_plate: 'לוחית רישוי',
    driving_license: 'רישיון נהיגה',
    bank_account: 'חשבון בנק',
    start_selling_now: 'התחל למכור עכשיו',
    support: 'תמיכה',
    instant_payment: 'תשלום מיידי',
    full_insurance: 'ביטוח מלא',
    
    // Vehicle types
    car: 'מכונית',
    van: 'טנדר',
    truck: 'משאית',
    motorcycle: 'אופנוע',
    bicycle: 'אופניים',
    
    // Store categories
    electronics: 'אלקטרוניקה',
    fashion: 'אופנה',
    food_drinks: 'אוכל ומשקאות',
    home_garden: 'בית וגינה',
    sports: 'ספורט',
    books: 'ספרים',
    health_beauty: 'בריאות ויופי',
    automotive: 'רכב',
    
    // Chat System
    messages: 'הודעות',
    chat_description: 'שלח וקבל הודעות עם משתמשים אחרים',
    search_users: 'חיפוש משתמשים',
    no_conversations: 'אין שיחות',
    no_results: 'אין תוצאות',
    no_messages: 'אין הודעות',
    no_messages_start: 'התחל שיחה חדשה',
    select_conversation: 'בחר שיחה',
    start_chatting: 'התחל לשוחח',
    type_message: 'הקלד הודעה...',
    send_message: 'שלח הודעה',
    merchant_online: 'מחובר',
    merchant_offline: 'לא מחובר',
    call_now: 'התקשר עכשיו',
    video_call: 'שיחת וידאו',
    send_location: 'שלח מיקום',
    online_chat: 'צ\'אט מקוון',
    chat_with: 'שוחח עם',
    new_chat: 'צ\'אט חדש',
    recent_chats: 'שיחות אחרונות'
  }
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('ar');

  // Load saved language from localStorage
  useEffect(() => {
    try {
      const savedLanguage = localStorage.getItem('fawri-language') as Language;
      if (savedLanguage && ['ar', 'en', 'he'].includes(savedLanguage)) {
        setLanguage(savedLanguage);
      }
    } catch (error) {
      console.warn('Error loading language from localStorage:', error);
    }
  }, []);

  // Save language to localStorage and update document direction
  useEffect(() => {
    try {
      localStorage.setItem('fawri-language', language);
      const dir = language === 'ar' || language === 'he' ? 'rtl' : 'ltr';
      document.documentElement.dir = dir;
      document.documentElement.lang = language;
      
      // Update body class for language-specific styling
      document.body.className = document.body.className.replace(/lang-(ar|en|he)/g, '');
      document.body.classList.add(`lang-${language}`);
    } catch (error) {
      console.warn('Error saving language settings:', error);
    }
  }, [language]);

  const toggleLanguage = () => {
    const languages: Language[] = ['ar', 'en', 'he'];
    const currentIndex = languages.indexOf(language);
    const nextIndex = (currentIndex + 1) % languages.length;
    setLanguage(languages[nextIndex]);
  };

  const t = (key: string): string => {
    try {
      return translations[language][key as keyof typeof translations.ar] || key;
    } catch (error) {
      console.warn('Translation error for key:', key, error);
      return key;
    }
  };

  const dir = language === 'ar' || language === 'he' ? 'rtl' : 'ltr';

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage,
      toggleLanguage,
      t,
      dir
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

// Language selector component
export function LanguageSelector() {
  const { language, setLanguage } = useLanguage();

  const languages = [
    { code: 'ar', name: 'العربية', flag: '🇵🇸' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'he', name: 'עברית', flag: '🇮🇱' }
  ];

  return (
    <div className="flex items-center space-x-2 space-x-reverse">
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => setLanguage(lang.code as Language)}
          className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            language === lang.code
              ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white'
              : 'glass-dark text-gray-300 hover:text-white hover:bg-gray-800'
          }`}
        >
          <span className="mr-2">{lang.flag}</span>
          {lang.name}
        </button>
      ))}
    </div>
  );
}