import { useState } from 'react';
import { ArrowLeft, Share, ShoppingCart, Search, Star, Phone, MessageCircle, MapPin, Clock, Shield, Award } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { useLanguage } from './LanguageContext';
import { StoreHeader } from './store/StoreHeader';
import { StoreSidebar } from './store/StoreSidebar';
import { ProductGrid } from './store/ProductGrid';
import { stores, getStoreById } from './data/storeData';
import logoImage from 'figma:asset/831b7a28646f1c6cb445f4e6ca461cd334996377.png';

interface StorePageProps {
  storeId: string;
  onNavigateBack: () => void;
  onStartChat: (storeId: string, storeName: string) => void;
}

// Mock reviews data (since we removed it from storeData)
const mockReviews = [
  {
    id: '1',
    customer: 'أحمد محمد',
    rating: 5,
    comment: 'خدمة ممتازة ومنتجات عالية الجودة، أنصح بالتعامل مع هذا المتجر',
    date: '2024-12-20',
    verified: true
  },
  {
    id: '2',
    customer: 'فاطمة أحمد',
    rating: 4,
    comment: 'منتجات جيدة والتوصيل سريع، لكن يمكن تحسين خدمة العملاء',
    date: '2024-12-18',
    verified: true
  },
  {
    id: '3',
    customer: 'محمد علي',
    rating: 5,
    comment: 'أفضل متجر تعاملت معه، جودة عالية وأسعار منافسة',
    date: '2024-12-15',
    verified: false
  },
  {
    id: '4',
    customer: 'سارة خالد',
    rating: 4,
    comment: 'تجربة رائعة وتنوع كبير في المنتجات',
    date: '2024-12-12',
    verified: true
  }
];

export function StorePage({ storeId, onNavigateBack, onStartChat }: StorePageProps) {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItems, setCartItems] = useState(3);

  const store = getStoreById(storeId);

  if (!store) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
        <Card className="border-0 glass-dark shadow-2xl max-w-md w-full mx-4">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-white mb-4">😕 متجر غير موجود</CardTitle>
            <CardDescription className="text-gray-400">
              عذراً، لم نتمكن من العثور على المتجر المطلوب
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={onNavigateBack}
              className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 border-0"
            >
              العودة للسوق
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleAddToCart = (product: any) => {
    console.log('Added to cart:', product);
    setCartItems(prev => prev + 1);
  };

  const handleBuyNow = (product: any) => {
    console.log('Buy now:', product);
  };

  const handleCall = () => {
    window.open(`tel:${store.phone}`, '_self');
  };

  const handleChat = () => {
    onStartChat(store.id, store.name);
  };

  const filteredProducts = store.products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Enhanced Header */}
      <div className="glass-dark shadow-2xl border-b border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4 space-x-reverse">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onNavigateBack}
                className="text-gray-300 hover:text-white hover:bg-gray-800 transition-all duration-300"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                العودة للسوق
              </Button>
              <div className="flex items-center space-x-3 space-x-reverse">
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-full blur-sm opacity-30"></div>
                  <img src={logoImage} alt="فوري | FAWRI" className="relative h-8 w-8 object-contain" />
                </div>
                <span className="text-sm text-gray-400">فوري FAWRI</span>
              </div>
            </div>
            <div className="flex items-center space-x-3 space-x-reverse">
              <Button 
                variant="outline" 
                size="sm"
                className="glass-dark border-gray-600 hover:border-orange-500 text-gray-300 hover:text-white"
              >
                <Share className="w-4 h-4" />
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="relative glass-dark border-gray-600 hover:border-orange-500 text-gray-300 hover:text-white"
              >
                <ShoppingCart className="w-4 h-4" />
                {cartItems > 0 && (
                  <Badge className="absolute -top-2 -right-2 w-5 h-5 rounded-full p-0 flex items-center justify-center text-xs bg-gradient-to-r from-orange-500 to-red-500 border-0">
                    {cartItems}
                  </Badge>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Store Banner */}
      <div className="relative">
        <div className="h-48 sm:h-64 lg:h-80 bg-gradient-to-r from-orange-600 via-red-600 to-red-700 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
          <img 
            src={store.image} 
            alt={store.name}
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between">
                <div className="mb-4 sm:mb-0">
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl text-white mb-2">
                    {store.name}
                  </h1>
                  <div className="flex flex-wrap items-center space-x-4 space-x-reverse">
                    <Badge className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0 px-3 py-1">
                      {store.category}
                    </Badge>
                    <div className="flex items-center text-white">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="mr-1 font-semibold">{store.rating}</span>
                      <span className="text-sm text-gray-300 mr-1">({Math.floor(Math.random() * 500) + 100} تقييم)</span>
                    </div>
                    <Badge className={`px-3 py-1 ${store.isOpen ? 'bg-green-500' : 'bg-red-500'} text-white border-0`}>
                      {store.isOpen ? 'مفتوح الآن' : 'مغلق'}
                    </Badge>
                  </div>
                </div>
                <div className="flex space-x-3 space-x-reverse">
                  <Button 
                    onClick={handleCall}
                    className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-0 shadow-xl"
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    اتصال
                  </Button>
                  <Button 
                    onClick={handleChat}
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 border-0 shadow-xl"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    محادثة
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid gap-8 lg:grid-cols-4">
          {/* Enhanced Store Info Sidebar */}
          <div className="lg:col-span-1">
            <Card className="border-0 glass-dark shadow-2xl mb-6">
              <CardHeader>
                <CardTitle className="text-white text-lg">📍 معلومات المتجر</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3 space-x-reverse">
                  <MapPin className="w-4 h-4 text-orange-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-white font-medium">العنوان</p>
                    <p className="text-gray-400 text-sm">{store.location}</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 space-x-reverse">
                  <Clock className="w-4 h-4 text-blue-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-white font-medium">وقت التوصيل</p>
                    <p className="text-gray-400 text-sm">{store.deliveryTime}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 space-x-reverse">
                  <Shield className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-white font-medium">رسوم التوصيل</p>
                    <p className="text-gray-400 text-sm">{store.deliveryFee} ₪</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 space-x-reverse">
                  <Award className="w-4 h-4 text-purple-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-white font-medium">الحد الأدنى للطلب</p>
                    <p className="text-gray-400 text-sm">{store.minOrder} ₪</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-700">
                  <p className="text-white font-medium mb-2">نبذة عن المتجر</p>
                  <p className="text-gray-400 text-sm leading-relaxed">{store.description}</p>
                </div>

                <div className="pt-4">
                  <p className="text-white font-medium mb-2">تأسس في عام</p>
                  <p className="text-gray-400 text-sm">{store.establishedYear}</p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-lg">🚀 إجراءات سريعة</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={handleCall}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-0"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  اتصال مباشر
                </Button>
                <Button 
                  onClick={handleChat}
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 border-0"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  بدء محادثة
                </Button>
                <Button 
                  variant="outline"
                  className="w-full glass-dark border-gray-600 hover:border-orange-500 text-gray-300 hover:text-white"
                >
                  <Share className="w-4 h-4 mr-2" />
                  مشاركة المتجر
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Products Section */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="products" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-8 glass-dark border-gray-700">
                <TabsTrigger 
                  value="products" 
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white text-gray-300"
                >
                  المنتجات ({store.products.length})
                </TabsTrigger>
                <TabsTrigger 
                  value="reviews"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white text-gray-300"
                >
                  التقييمات ({mockReviews.length})
                </TabsTrigger>
                <TabsTrigger 
                  value="info"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white text-gray-300"
                >
                  معلومات إضافية
                </TabsTrigger>
              </TabsList>

              <TabsContent value="products">
                <div className="mb-8">
                  <div className="relative">
                    <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      placeholder="البحث في المنتجات..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-12 h-14 glass-dark border-gray-600 focus:border-orange-500 text-white placeholder-gray-400 text-lg"
                    />
                  </div>
                </div>

                {filteredProducts.length > 0 ? (
                  <ProductGrid 
                    products={filteredProducts}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                  />
                ) : (
                  <Card className="border-0 glass-dark shadow-2xl">
                    <CardContent className="text-center py-12">
                      <div className="text-6xl mb-4">🔍</div>
                      <h3 className="text-xl text-white mb-2">لا توجد منتجات</h3>
                      <p className="text-gray-400">لم نجد منتجات تطابق بحثك. جرب كلمات مختلفة.</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="reviews">
                <div className="space-y-6">
                  {mockReviews.map((review) => (
                    <Card key={review.id} className="border-0 glass-dark shadow-xl">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3 space-x-reverse">
                            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white font-semibold">
                              {review.customer.charAt(0)}
                            </div>
                            <div>
                              <span className="font-semibold text-white">{review.customer}</span>
                              {review.verified && (
                                <Badge className="mr-2 bg-green-500 text-white border-0 text-xs">
                                  ✓ مُتحقق
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`w-4 h-4 ${i < review.rating ? 'text-yellow-500 fill-current' : 'text-gray-600'}`} 
                              />
                            ))}
                            <span className="mr-2 text-white font-medium">{review.rating}/5</span>
                          </div>
                        </div>
                        <p className="text-gray-300 mb-4 leading-relaxed">{review.comment}</p>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">{review.date}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="info">
                <Card className="border-0 glass-dark shadow-2xl">
                  <CardHeader>
                    <CardTitle className="text-2xl text-white">📋 معلومات إضافية عن المتجر</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-4">
                        <div className="glass rounded-xl p-4">
                          <h4 className="font-bold text-white mb-3 flex items-center">
                            <Shield className="w-5 h-5 mr-2 text-green-500" />
                            سياسة الإرجاع
                          </h4>
                          <p className="text-gray-300 leading-relaxed">
                            يمكن إرجاع المنتجات خلال 14 يوم من تاريخ الشراء مع ضمان استرداد كامل للمبلغ
                          </p>
                        </div>

                        <div className="glass rounded-xl p-4">
                          <h4 className="font-bold text-white mb-3 flex items-center">
                            <Award className="w-5 h-5 mr-2 text-blue-500" />
                            طرق الدفع
                          </h4>
                          <ul className="text-gray-300 space-y-1">
                            <li>• نقدي عند التسليم</li>
                            <li>• بطاقة ائتمان (Visa, MasterCard)</li>
                            <li>• تحويل بنكي</li>
                            <li>• محافظ رقمية</li>
                          </ul>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="glass rounded-xl p-4">
                          <h4 className="font-bold text-white mb-3 flex items-center">
                            <Clock className="w-5 h-5 mr-2 text-purple-500" />
                            أوقات العمل
                          </h4>
                          <div className="text-gray-300 space-y-1">
                            <p>السبت - الخميس: 9:00 ص - 9:00 م</p>
                            <p>الجمعة: 2:00 م - 9:00 م</p>
                            <p className="text-green-400 font-medium">✓ خدمة التوصيل 24/7</p>
                          </div>
                        </div>

                        <div className="glass rounded-xl p-4">
                          <h4 className="font-bold text-white mb-3 flex items-center">
                            <MapPin className="w-5 h-5 mr-2 text-orange-500" />
                            مناطق التوصيل
                          </h4>
                          <p className="text-gray-300 leading-relaxed">
                            جميع مناطق المدينة وضواحيها مع خدمة توصيل مجانية للطلبات أكثر من {store.minOrder * 2} ₪
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="glass rounded-xl p-6">
                      <h4 className="font-bold text-white mb-4 text-xl">🏆 إنجازات المتجر</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className="text-3xl text-orange-500 mb-2">⭐</div>
                          <div className="text-white font-bold">{store.rating}/5</div>
                          <div className="text-gray-400 text-sm">تقييم عام</div>
                        </div>
                        <div className="text-center">
                          <div className="text-3xl text-green-500 mb-2">🛍️</div>
                          <div className="text-white font-bold">{Math.floor(Math.random() * 5000) + 1000}+</div>
                          <div className="text-gray-400 text-sm">طلب مكتمل</div>
                        </div>
                        <div className="text-center">
                          <div className="text-3xl text-blue-500 mb-2">👥</div>
                          <div className="text-white font-bold">{Math.floor(Math.random() * 1000) + 500}+</div>
                          <div className="text-gray-400 text-sm">عميل راضي</div>
                        </div>
                        <div className="text-center">
                          <div className="text-3xl text-purple-500 mb-2">📅</div>
                          <div className="text-white font-bold">{new Date().getFullYear() - store.establishedYear}</div>
                          <div className="text-gray-400 text-sm">سنة خبرة</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}