import { useState, useEffect } from 'react';
import { ArrowLeft, Search, Filter, ShoppingCart, Star, Heart, Zap, Package, Smartphone, Shirt, Coffee, Home, Dumbbell, Book, Palette, Car as CarIcon, MessageSquare, Phone, Sparkles, TrendingUp, Award, Clock, Users, ShoppingBag, MapPin, Camera, Eye, ThumbsUp } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useLanguage } from './LanguageContext';
import { ImageWithFallback } from './figma/ImageWithFallback';
import logoImage from 'figma:asset/831b7a28646f1c6cb445f4e6ca461cd334996377.png';

interface MarketplaceDashboardProps {
  onNavigateBack: () => void;
  onNavigateToStore: (storeId: string) => void;
}

export function MarketplaceDashboard({ onNavigateBack, onNavigateToStore }: MarketplaceDashboardProps) {
  const { language, t, dir } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [viewType, setViewType] = useState<'grid' | 'list'>('grid');

  const categories = [
    { id: 'all', name: 'الكل', nameEn: 'All', nameHe: 'הכל', icon: Package, color: 'from-orange-500 to-red-500', count: '1000+' },
    { id: 'electronics', name: 'إلكترونيات', nameEn: 'Electronics', nameHe: 'אלקטרוניקה', icon: Smartphone, color: 'from-blue-500 to-indigo-500', count: '150+' },
    { id: 'fashion', name: 'أزياء', nameEn: 'Fashion', nameHe: 'אופנה', icon: Shirt, color: 'from-pink-500 to-purple-500', count: '200+' },
    { id: 'food', name: 'طعام ومشروبات', nameEn: 'Food & Drinks', nameHe: 'מזון ומשקאות', icon: Coffee, color: 'from-orange-500 to-yellow-500', count: '80+' },
    { id: 'home', name: 'منزل وحديقة', nameEn: 'Home & Garden', nameHe: 'בית וגן', icon: Home, color: 'from-green-500 to-emerald-500', count: '120+' },
    { id: 'sports', name: 'رياضة', nameEn: 'Sports', nameHe: 'ספורט', icon: Dumbbell, color: 'from-red-500 to-pink-500', count: '90+' },
    { id: 'books', name: 'كتب', nameEn: 'Books', nameHe: 'ספרים', icon: Book, color: 'from-indigo-500 to-purple-500', count: '300+' },
    { id: 'beauty', name: 'صحة وجمال', nameEn: 'Health & Beauty', nameHe: 'בריאות ויופי', icon: Palette, color: 'from-rose-500 to-pink-500', count: '110+' },
    { id: 'automotive', name: 'سيارات', nameEn: 'Automotive', nameHe: 'רכב', icon: CarIcon, color: 'from-gray-500 to-slate-500', count: '70+' },
  ];

  const featuredStores = [
    {
      id: 'store-1',
      name: 'متجر التكنولوجيا الذكية',
      nameEn: 'Smart Tech Store',
      category: 'electronics',
      rating: 4.8,
      reviews: 1250,
      delivery: 'فوري',
      image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop',
      badge: 'مميز',
      description: 'أحدث التقنيات والأجهزة الذكية',
      productsCount: 156,
      isOnline: true
    },
    {
      id: 'store-2',
      name: 'أزياء العصر',
      nameEn: 'Modern Fashion',
      category: 'fashion',
      rating: 4.6,
      reviews: 890,
      delivery: '24 ساعة',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop',
      badge: 'جديد',
      description: 'أحدث صيحات الموضة والأزياء',
      productsCount: 234,
      isOnline: false
    },
    {
      id: 'store-3',
      name: 'مأكولات فوري',
      nameEn: 'FAWRI Foods',
      category: 'food',
      rating: 4.9,
      reviews: 2100,
      delivery: '30 دقيقة',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop',
      badge: 'الأسرع',
      description: 'أشهى المأكولات والوجبات السريعة',
      productsCount: 89,
      isOnline: true
    },
    {
      id: 'store-4',
      name: 'ديكور المنزل',
      nameEn: 'Home Decor',
      category: 'home',
      rating: 4.7,
      reviews: 567,
      delivery: '48 ساعة',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop',
      badge: 'عرض خاص',
      description: 'كل ما تحتاجه لتزيين منزلك',
      productsCount: 312,
      isOnline: true
    },
    {
      id: 'store-5',
      name: 'رياضة وصحة',
      nameEn: 'Sports & Health',
      category: 'sports',
      rating: 4.5,
      reviews: 723,
      delivery: 'فوري',
      image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop',
      badge: 'رياضي',
      description: 'معدات رياضية وصحة عامة',
      productsCount: 178,
      isOnline: true
    },
    {
      id: 'store-6',
      name: 'مكتبة المعرفة',
      nameEn: 'Knowledge Library',
      category: 'books',
      rating: 4.4,
      reviews: 445,
      delivery: '24 ساعة',
      image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop',
      badge: 'ثقافي',
      description: 'كتب ومراجع في جميع المجالات',
      productsCount: 567,
      isOnline: false
    }
  ];

  const bestSellers = [
    {
      id: 1,
      name: 'iPhone 15 Pro Max',
      nameEn: 'iPhone 15 Pro Max',
      price: 5200,
      originalPrice: 5500,
      rating: 4.9,
      reviews: 458,
      image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=300&h=300&fit=crop',
      discount: 5,
      fastDelivery: true,
      storeId: 'store-1',
      storeName: 'متجر التكنولوجيا الذكية'
    },
    {
      id: 2,
      name: 'قميص قطني فاخر',
      nameEn: 'Premium Cotton Shirt',
      price: 120,
      originalPrice: 150,
      rating: 4.6,
      reviews: 234,
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop',
      discount: 20,
      fastDelivery: true,
      storeId: 'store-2',
      storeName: 'أزياء العصر'
    },
    {
      id: 3,
      name: 'قهوة عربية فاخرة',
      nameEn: 'Premium Arabic Coffee',
      price: 85,
      originalPrice: 100,
      rating: 4.8,
      reviews: 678,
      image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300&h=300&fit=crop',
      discount: 15,
      fastDelivery: true,
      storeId: 'store-3',
      storeName: 'مأكولات فوري'
    },
    {
      id: 4,
      name: 'ساعة ذكية متطورة',
      nameEn: 'Advanced Smart Watch',
      price: 350,
      originalPrice: 420,
      rating: 4.7,
      reviews: 345,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop',
      discount: 17,
      fastDelivery: true,
      storeId: 'store-1',
      storeName: 'متجر التكنولوجيا الذكية'
    },
    {
      id: 5,
      name: 'كرسي مكتب مريح',
      nameEn: 'Comfortable Office Chair',
      price: 280,
      originalPrice: 320,
      rating: 4.5,
      reviews: 156,
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300&h=300&fit=crop',
      discount: 12,
      fastDelivery: false,
      storeId: 'store-4',
      storeName: 'ديكور المنزل'
    },
    {
      id: 6,
      name: 'حذاء رياضي عصري',
      nameEn: 'Modern Sports Shoes',
      price: 195,
      originalPrice: 250,
      rating: 4.6,
      reviews: 289,
      image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=300&h=300&fit=crop',
      discount: 22,
      fastDelivery: true,
      storeId: 'store-5',
      storeName: 'رياضة وصحة'
    }
  ];

  // Loading simulation
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleStoreClick = (storeId: string) => {
    onNavigateToStore(storeId);
  };

  const getCategoryName = (category: any) => {
    if (language === 'ar') return category.name;
    if (language === 'en') return category.nameEn;
    return category.nameHe;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900" dir={dir}>
      {/* Enhanced Header */}
      <div className="glass-dark shadow-2xl border-b border-orange-500/20 sticky top-0 z-40 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4 space-x-reverse">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onNavigateBack}
                className="text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300"
              >
                <ArrowLeft className={`w-4 h-4 ${language === 'ar' ? 'ml-2' : 'mr-2'}`} />
                {t('back')}
              </Button>
              
              {/* Enhanced Large Logo */}
              <div className="relative">
                <div className="absolute -inset-3 bg-gradient-to-r from-orange-500/40 via-purple-500/40 to-orange-500/40 rounded-full blur-xl animate-pulse"></div>
                <div className="absolute -inset-1 bg-gradient-to-r from-orange-500/60 to-purple-500/60 rounded-full blur-lg"></div>
                <div className="relative w-12 h-12 bg-gradient-to-br from-orange-500 to-purple-600 rounded-full flex items-center justify-center shadow-2xl">
                  <img src={logoImage} alt="فوري | FAWRI" className="h-8 w-8 object-contain" />
                </div>
              </div>
              
              <div>
                <h1 className="text-2xl bg-gradient-to-r from-orange-400 via-purple-400 to-orange-400 bg-clip-text text-transparent font-bold">
                  🏪 فوري مول
                </h1>
                <p className="text-gray-400 text-sm flex items-center">
                  <Sparkles className="w-3 h-3 mr-1 text-orange-400" />
                  السوق الرقمي الأكبر
                  <Sparkles className="w-3 h-3 ml-1 text-orange-400" />
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 space-x-reverse">
              <Button variant="outline" size="sm" className="relative glass-dark border-orange-500/30 text-gray-300 hover:bg-orange-500/20">
                <Eye className="w-4 h-4" />
                <Badge className="absolute -top-2 -right-2 w-5 h-5 rounded-full p-0 flex items-center justify-center text-xs bg-orange-500">
                  12
                </Badge>
              </Button>
              
              <Button variant="outline" size="sm" className="relative glass-dark border-orange-500/30 text-gray-300 hover:bg-orange-500/20">
                <ShoppingCart className="w-4 h-4" />
                <Badge className="absolute -top-2 -right-2 w-5 h-5 rounded-full p-0 flex items-center justify-center text-xs bg-gradient-to-r from-orange-500 to-red-500">
                  3
                </Badge>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-orange-500/30 via-purple-500/30 to-orange-500/30 rounded-full blur-2xl animate-pulse"></div>
            <div className="relative w-24 h-24 bg-gradient-to-br from-orange-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <ShoppingBag className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <h2 className="text-5xl text-white mb-4 font-bold">
            <span className="bg-gradient-to-r from-orange-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              🛍️ السوق الرقمي
            </span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-6">
            اكتشف آلاف المنتجات من مئات المتاجر المعتمدة • توصيل فوري لجميع أنحاء فلسطين
          </p>
          
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <Badge className="bg-gradient-to-r from-green-500/80 to-emerald-600/80 text-white backdrop-blur-sm px-4 py-2 text-sm">
              <TrendingUp className="w-4 h-4 mr-2" />
              1000+ متجر نشط
            </Badge>
            <Badge className="bg-gradient-to-r from-orange-500/80 to-purple-600/80 text-white backdrop-blur-sm px-4 py-2 text-sm">
              <Award className="w-4 h-4 mr-2" />
              100K+ منتج متاح
            </Badge>
            <Badge className="bg-gradient-to-r from-blue-500/80 to-indigo-600/80 text-white backdrop-blur-sm px-4 py-2 text-sm">
              <Clock className="w-4 h-4 mr-2" />
              توصيل خلال 15 دقيقة
            </Badge>
          </div>
        </div>

        {/* Enhanced Search and Filters */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className={`absolute ${language === 'ar' ? 'right-4' : 'left-4'} top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5`} />
              <Input
                placeholder="ابحث عن منتجات، متاجر، أو فئات..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`${language === 'ar' ? 'pr-12' : 'pl-12'} h-14 text-base glass-dark border-orange-500/30 text-white placeholder-gray-400 backdrop-blur-2xl`}
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSearchQuery('')}
                  className={`absolute ${language === 'ar' ? 'left-2' : 'right-2'} top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white`}
                >
                  ×
                </Button>
              )}
            </div>
            
            <Button variant="outline" className="h-14 px-6 glass-dark border-orange-500/30 text-gray-300 hover:bg-orange-500/20">
              <Filter className="w-5 h-5 mr-2" />
              فلاتر متقدمة
            </Button>
            
            <Button variant="outline" className="h-14 px-6 glass-dark border-orange-500/30 text-gray-300 hover:bg-orange-500/20">
              <MapPin className="w-5 h-5 mr-2" />
              رام الله
            </Button>
          </div>

          {/* Enhanced Categories */}
          <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
            {categories.map((category) => {
              const IconComponent = category.icon;
              const isActive = activeCategory === category.id;
              return (
                <Button
                  key={category.id}
                  variant={isActive ? "default" : "outline"}
                  size="lg"
                  onClick={() => setActiveCategory(category.id)}
                  className={`flex-shrink-0 h-16 px-6 transition-all duration-300 ${
                    isActive 
                      ? `bg-gradient-to-r ${category.color} border-0 text-white shadow-2xl scale-105` 
                      : 'glass-dark border-orange-500/30 text-gray-300 hover:bg-orange-500/20 hover:scale-105'
                  }`}
                >
                  <div className="flex flex-col items-center">
                    <IconComponent className="w-6 h-6 mb-1" />
                    <div className="text-xs font-medium">{getCategoryName(category)}</div>
                    <div className="text-xs opacity-75">{category.count}</div>
                  </div>
                </Button>
              );
            })}
          </div>
        </div>

        <Tabs defaultValue="stores" className="w-full">
          <div className="flex justify-between items-center mb-8">
            <TabsList className="glass-dark border-orange-500/30 backdrop-blur-2xl">
              <TabsTrigger value="stores" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-purple-600 data-[state=active]:text-white">
                <Package className="w-4 h-4 mr-2" />
                المتاجر المميزة
              </TabsTrigger>
              <TabsTrigger value="products" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-purple-600 data-[state=active]:text-white">
                <TrendingUp className="w-4 h-4 mr-2" />
                الأكثر مبيعاً
              </TabsTrigger>
              <TabsTrigger value="trending" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-purple-600 data-[state=active]:text-white">
                <Sparkles className="w-4 h-4 mr-2" />
                الأحدث
              </TabsTrigger>
            </TabsList>
            
            <div className="flex space-x-2 space-x-reverse">
              <Button
                variant={viewType === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewType('grid')}
                className="glass-dark border-orange-500/30"
              >
                📱
              </Button>
              <Button
                variant={viewType === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewType('list')}
                className="glass-dark border-orange-500/30"
              >
                📋
              </Button>
            </div>
          </div>

          {/* Featured Stores */}
          <TabsContent value="stores">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="glass-dark border-orange-500/20 overflow-hidden">
                    <div className="h-48 loading-shimmer"></div>
                    <CardContent className="p-4 space-y-3">
                      <div className="h-4 loading-shimmer rounded"></div>
                      <div className="h-3 loading-shimmer rounded w-2/3"></div>
                      <div className="h-8 loading-shimmer rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className={`grid gap-6 ${viewType === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                {featuredStores.map((store, index) => (
                  <Card 
                    key={store.id} 
                    className="group hover:shadow-2xl transition-all duration-500 cursor-pointer border-0 glass-dark backdrop-blur-2xl border border-orange-500/20 hover:border-orange-500/50 overflow-hidden animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.1}s` }}
                    onClick={() => handleStoreClick(store.id)}
                  >
                    <div className="relative h-56 overflow-hidden">
                      <ImageWithFallback
                        src={store.image}
                        alt={store.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      
                      {/* Enhanced Overlays */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                      
                      <Badge className="absolute top-4 right-4 bg-gradient-to-r from-orange-500 to-purple-600 border-0 text-white font-medium">
                        {store.badge}
                      </Badge>
                      
                      <div className="absolute top-4 left-4">
                        <Badge 
                          className={`${store.isOnline ? 'bg-gradient-to-r from-green-500 to-emerald-600' : 'bg-gradient-to-r from-gray-500 to-gray-600'} text-white border-0 backdrop-blur-sm`}
                        >
                          <div className={`w-2 h-2 rounded-full mr-2 animate-pulse ${store.isOnline ? 'bg-green-300' : 'bg-gray-300'}`}></div>
                          {store.isOnline ? 'متصل الآن' : 'غير متصل'}
                        </Badge>
                      </div>
                      
                      {store.category === 'food' && (
                        <div className="absolute bottom-4 left-4">
                          <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 backdrop-blur-sm">
                            <Zap className="w-3 h-3 mr-1 animate-pulse" />
                            {store.delivery}
                          </Badge>
                        </div>
                      )}
                      
                      {/* Quick Actions */}
                      <div className="absolute bottom-4 right-4 flex space-x-2 space-x-reverse opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <Button size="sm" className="w-8 h-8 p-0 bg-white/20 backdrop-blur-sm border-0 hover:bg-white/30">
                          <Heart className="w-4 h-4 text-white" />
                        </Button>
                        <Button size="sm" className="w-8 h-8 p-0 bg-white/20 backdrop-blur-sm border-0 hover:bg-white/30">
                          <Camera className="w-4 h-4 text-white" />
                        </Button>
                      </div>
                    </div>
                    
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="text-xl text-white group-hover:text-orange-400 transition-colors duration-300 font-semibold mb-1">
                            {language === 'ar' ? store.name : store.nameEn}
                          </h3>
                          <p className="text-gray-400 text-sm line-clamp-2">{store.description}</p>
                        </div>
                        
                        {store.isOnline && (
                          <div className="flex space-x-1 space-x-reverse ml-3">
                            <Button size="sm" variant="outline" className="w-8 h-8 p-0 glass-dark border-orange-500/30 text-gray-300 hover:bg-orange-500/20">
                              <MessageSquare className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="outline" className="w-8 h-8 p-0 glass-dark border-orange-500/30 text-gray-300 hover:bg-orange-500/20">
                              <Phone className="w-3 h-3" />
                            </Button>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="mr-1 text-white text-sm font-medium">{store.rating}</span>
                          <span className="text-gray-400 text-xs">({store.reviews} تقييم)</span>
                        </div>
                        
                        <div className="flex items-center space-x-3 space-x-reverse">
                          <Badge variant="outline" className="text-xs border-orange-500/30 text-orange-400">
                            <Package className="w-3 h-3 mr-1" />
                            {store.productsCount} منتج
                          </Badge>
                          <Badge variant="outline" className="text-xs border-green-500/30 text-green-400">
                            <Users className="w-3 h-3 mr-1" />
                            متابع 2.5K
                          </Badge>
                        </div>
                      </div>
                      
                      <Button className="w-full bg-gradient-to-r from-orange-500 to-purple-600 hover:from-orange-600 hover:to-purple-700 border-0 text-white font-medium transition-all duration-300 hover:scale-105">
                        <ShoppingBag className="w-4 h-4 mr-2" />
                        زيارة المتجر
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Best Sellers */}
          <TabsContent value="products">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Card key={i} className="glass-dark border-orange-500/20 overflow-hidden">
                    <div className="h-48 loading-shimmer"></div>
                    <CardContent className="p-4 space-y-3">
                      <div className="h-4 loading-shimmer rounded"></div>
                      <div className="h-3 loading-shimmer rounded w-2/3"></div>
                      <div className="h-8 loading-shimmer rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {bestSellers.map((product, index) => (
                  <Card 
                    key={product.id} 
                    className="group hover:shadow-2xl transition-all duration-500 cursor-pointer border-0 glass-dark backdrop-blur-2xl border border-orange-500/20 hover:border-orange-500/50 overflow-hidden animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="relative">
                      <div className="h-56 overflow-hidden">
                        <ImageWithFallback
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-3 right-3 w-8 h-8 p-0 bg-white/20 backdrop-blur-sm border-0 hover:bg-white/30 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      >
                        <Heart className="w-4 h-4" />
                      </Button>
                      
                      {product.discount > 0 && (
                        <Badge className="absolute top-3 left-3 bg-gradient-to-r from-red-500 to-pink-500 text-white border-0 font-bold">
                          -{product.discount}%
                        </Badge>
                      )}
                      
                      {product.fastDelivery && (
                        <Badge className="absolute bottom-3 left-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0">
                          <Zap className="w-3 h-3 mr-1 animate-pulse" />
                          توصيل فوري
                        </Badge>
                      )}
                      
                      <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <Button size="sm" className="w-8 h-8 p-0 bg-white/20 backdrop-blur-sm border-0 hover:bg-white/30 text-white">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <CardContent className="p-5">
                      <h3 className="text-lg text-white mb-2 line-clamp-2 group-hover:text-orange-400 transition-colors duration-300 font-medium">
                        {language === 'ar' ? product.name : product.nameEn}
                      </h3>
                      
                      <p className="text-xs text-gray-400 mb-3 hover:text-gray-300 transition-colors cursor-pointer">
                        {product.storeName}
                      </p>
                      
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="mr-1 text-white text-sm font-medium">{product.rating}</span>
                          <span className="text-xs text-gray-400">({product.reviews})</span>
                        </div>
                        <div className="flex items-center">
                          <ThumbsUp className="w-3 h-3 text-green-400 mr-1" />
                          <span className="text-xs text-green-400">98% راضي</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <span className="text-xl text-orange-400 font-bold">₪{product.price}</span>
                          {product.originalPrice > product.price && (
                            <span className="text-sm text-gray-500 line-through">₪{product.originalPrice}</span>
                          )}
                        </div>
                        {product.discount > 0 && (
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
                            وفر ₪{product.originalPrice - product.price}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-xs glass-dark border-orange-500/30 text-gray-300 hover:bg-orange-500/20 hover:text-white transition-all duration-300"
                        >
                          <ShoppingCart className="w-3 h-3 mr-1" />
                          أضف للسلة
                        </Button>
                        <Button 
                          size="sm" 
                          className="text-xs bg-gradient-to-r from-orange-500 to-purple-600 hover:from-orange-600 hover:to-purple-700 border-0 transition-all duration-300 hover:scale-105" 
                          onClick={() => handleStoreClick(product.storeId)}
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          عرض
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* New Trending Tab */}
          <TabsContent value="trending">
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gradient-to-r from-orange-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl text-white mb-4 font-bold">قريباً... الأحدث والأكثر رواجاً!</h3>
              <p className="text-gray-400 max-w-md mx-auto">
                نعمل على إضافة قسم خاص بأحدث المنتجات والصيحات الرائجة
              </p>
            </div>
          </TabsContent>
        </Tabs>

        {/* Enhanced Mega Mall Stats */}
        <div className="mt-16 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 via-purple-500/20 to-orange-500/20 rounded-3xl blur-2xl animate-pulse"></div>
          <div className="relative glass-dark backdrop-blur-2xl rounded-3xl p-8 border border-orange-500/30">
            <div className="text-center mb-8">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-orange-500/30 via-purple-500/30 to-orange-500/30 rounded-full blur-xl animate-pulse"></div>
                <div className="relative w-16 h-16 bg-gradient-to-br from-orange-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="w-8 h-8 text-white" />
                </div>
              </div>
              <h2 className="text-3xl text-white mb-3 font-bold">
                <span className="bg-gradient-to-r from-orange-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
                  🏪 فوري مول - الأكبر في المنطقة
                </span>
              </h2>
              <p className="text-gray-300 text-lg">منصة التجارة الإلكترونية الرائدة في فلسطين وإسرائيل</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <Card className="text-center p-6 border-0 glass backdrop-blur-2xl border border-orange-500/20 hover:border-orange-500/40 transition-all duration-300 hover:scale-105">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl text-orange-400 font-bold mb-2">1000+</div>
                <div className="text-sm text-gray-300">متجر مسجل</div>
              </Card>
              
              <Card className="text-center p-6 border-0 glass backdrop-blur-2xl border border-orange-500/20 hover:border-orange-500/40 transition-all duration-300 hover:scale-105">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <ShoppingBag className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl text-orange-400 font-bold mb-2">100K+</div>
                <div className="text-sm text-gray-300">منتج متاح</div>
              </Card>
              
              <Card className="text-center p-6 border-0 glass backdrop-blur-2xl border border-orange-500/20 hover:border-orange-500/40 transition-all duration-300 hover:scale-105">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl text-orange-400 font-bold mb-2">24/7</div>
                <div className="text-sm text-gray-300">خدمة العملاء</div>
              </Card>
              
              <Card className="text-center p-6 border-0 glass backdrop-blur-2xl border border-orange-500/20 hover:border-orange-500/40 transition-all duration-300 hover:scale-105">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl text-orange-400 font-bold mb-2">15 دقيقة</div>
                <div className="text-sm text-gray-300">متوسط التوصيل</div>
              </Card>
            </div>
            
            <div className="mt-8 text-center">
              <Button className="bg-gradient-to-r from-orange-500 to-purple-600 hover:from-orange-600 hover:to-purple-700 border-0 text-white px-8 py-3 text-lg font-semibold transition-all duration-300 hover:scale-105">
                <Sparkles className="w-5 h-5 mr-2" />
                اكتشف المزيد
              </Button>
            </div>
          </div>
        </div>
        {/* Footer */}
        <div className="mt-16 glass-dark backdrop-blur-2xl rounded-2xl p-6 border border-orange-500/20">
          <div className="text-center">
            <p className="text-gray-400 text-sm">
              جميع الحقوق محفوظة © 2024 فوري FAWRI | تطوير 
              <span className="text-orange-400 font-medium"> ©KAWAMLEH</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}