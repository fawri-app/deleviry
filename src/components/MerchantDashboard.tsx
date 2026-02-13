import { useState, useEffect } from 'react';
import { Store, BarChart3, MessageCircle, Settings, HelpCircle, LogOut, Menu, X, Sun, Moon, Globe } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { useLanguage } from './LanguageContext';
import { useTheme } from './ThemeProvider';
import { FawriLogo } from './FawriLogo';
import { ChatSystem } from './chat/ChatSystem';
import { authHelpers } from '../utils/supabase/client';
import { MerchantStats } from './merchant/MerchantStats';
import { ProductManager } from './merchant/ProductManager';
import { MessageCenter } from './merchant/MessageCenter';

interface MerchantDashboardProps {
  onLogout: () => void;
  onNavigateToSettings: () => void;
  onNavigateToHelp: () => void;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image: string;
  status: 'active' | 'inactive' | 'out_of_stock';
  rating: number;
  sold: number;
  createdAt: Date;
}

interface Order {
  id: string;
  customerName: string;
  products: { productId: string; quantity: number; productName: string; price: number }[];
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  orderDate: Date;
  deliveryAddress: string;
  customerPhone: string;
}

interface CustomerMessage {
  id: string;
  customerName: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  type: 'inquiry' | 'complaint' | 'compliment' | 'order_related';
}

export function MerchantDashboard({ onLogout, onNavigateToSettings, onNavigateToHelp }: MerchantDashboardProps) {
  const { language, t, toggleLanguage, dir } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<CustomerMessage[]>([]);

  // Mock data initialization
  useEffect(() => {
    const mockProducts: Product[] = [
      {
        id: '1',
        name: 'قهوة عربية فاخرة',
        description: 'قهوة عربية أصيلة من أجود أنواع البن',
        price: 45,
        stock: 50,
        category: 'مشروبات',
        image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300',
        status: 'active',
        rating: 4.8,
        sold: 120,
        createdAt: new Date('2024-01-15')
      },
      {
        id: '2',
        name: 'زيت زيتون بلدي',
        description: 'زيت زيتون بكر ممتاز من أشجار فلسطينية',
        price: 75,
        stock: 0,
        category: 'زيوت',
        image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=300',
        status: 'out_of_stock',
        rating: 4.9,
        sold: 89,
        createdAt: new Date('2024-01-10')
      }
    ];

    const mockOrders: Order[] = [
      {
        id: 'ORD-001',
        customerName: 'أحمد محمد',
        products: [{ productId: '1', quantity: 2, productName: 'قهوة عربية فاخرة', price: 45 }],
        total: 90,
        status: 'pending',
        orderDate: new Date(),
        deliveryAddress: 'رام الله - وسط المدينة',
        customerPhone: '+970-59-123-4567'
      }
    ];

    const mockMessages: CustomerMessage[] = [
      {
        id: 'MSG-001',
        customerName: 'سامر خالد',
        message: 'هل يتوفر لديكم قهوة خالية من الكافيين؟',
        timestamp: new Date(),
        isRead: false,
        type: 'inquiry'
      }
    ];

    setProducts(mockProducts);
    setOrders(mockOrders);
    setMessages(mockMessages);
  }, []);

  const analytics = {
    totalRevenue: 15678,
    totalOrders: 245,
    totalProducts: products.length,
    totalCustomers: 89,
    monthlyGrowth: 12.5
  };

  const handleAddProduct = (productData: Omit<Product, 'id' | 'rating' | 'sold' | 'createdAt' | 'status'>) => {
    const newProduct: Product = {
      ...productData,
      id: `${Date.now()}`,
      status: 'active',
      rating: 0,
      sold: 0,
      createdAt: new Date()
    };
    setProducts(prev => [...prev, newProduct]);
  };

  const handleUpdateProduct = (productId: string, updates: Partial<Product>) => {
    setProducts(prev => 
      prev.map(product => 
        product.id === productId ? { ...product, ...updates } : product
      )
    );
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts(prev => prev.filter(product => product.id !== productId));
  };

  const handleMarkMessageAsRead = (messageId: string) => {
    setMessages(prev =>
      prev.map(msg =>
        msg.id === messageId ? { ...msg, isRead: true } : msg
      )
    );
  };

  const handleReplyToMessage = (messageId: string, reply: string) => {
    console.log('Reply to message:', messageId, reply);
    // Here you would typically send the reply to your backend
  };

  const unreadMessages = messages.filter(msg => !msg.isRead).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header */}
      <div className="glass-dark shadow-2xl border-b border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4 space-x-reverse">
              <div className="relative">
                <FawriLogo size="xl" />
              </div>
              <div>
                <h1 className="text-xl bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent font-bold">
                  {t('dashboard')} - {language === 'ar' ? 'تاجر' : language === 'he' ? 'סוחר' : 'Merchant'}
                </h1>
                <p className="text-gray-400 text-sm">
                  {language === 'ar' ? 'لوحة تحكم المتجر' : 
                   language === 'he' ? 'לוח בקרת החנות' : 
                   'Store Control Panel'}
                </p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4 space-x-reverse">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="text-gray-300 hover:text-white"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleLanguage}
                className="text-gray-300 hover:text-white"
              >
                <Globe className="w-4 h-4 mr-2" />
                {language === 'ar' ? 'English / עברית' : language === 'en' ? 'العربية / עברית' : 'العربية / English'}
              </Button>
              
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab('messages')}
                  className="text-gray-300 hover:text-white relative"
                >
                  <MessageCircle className="w-4 h-4" />
                  {unreadMessages > 0 && (
                    <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs min-w-[1.25rem] h-5 flex items-center justify-center rounded-full p-0">
                      {unreadMessages}
                    </Badge>
                  )}
                </Button>
              </div>

              <Button variant="ghost" size="sm" onClick={onNavigateToSettings} className="text-gray-300 hover:text-white">
                <Settings className="w-4 h-4 mr-2" />
                {t('settings')}
              </Button>
              
              <Button variant="ghost" size="sm" onClick={onNavigateToHelp} className="text-gray-300 hover:text-white">
                <HelpCircle className="w-4 h-4 mr-2" />
                {t('help')}
              </Button>
              
              <Button variant="destructive" size="sm" onClick={onLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                {t('logout')}
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden text-gray-300 hover:text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-gray-700 py-4">
              <div className="space-y-3">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-gray-300 hover:text-white"
                  onClick={toggleTheme}
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 mr-3" /> : <Moon className="w-4 h-4 mr-3" />}
                  {t(theme === 'dark' ? 'light_mode' : 'dark_mode')}
                </Button>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start text-gray-300 hover:text-white"
                  onClick={toggleLanguage}
                >
                  <Globe className="w-4 h-4 mr-3" />
                  {language === 'ar' ? 'English / עברית' : language === 'en' ? 'العربية / עברית' : 'العربية / English'}
                </Button>
                
                {[
                  { 
                    icon: MessageCircle, 
                    label: language === 'ar' ? 'الرسائل' : language === 'he' ? 'הודעות' : 'Messages', 
                    action: () => {setActiveTab('messages'); setMobileMenuOpen(false);} 
                  },
                  { icon: Settings, label: t('settings'), action: () => {onNavigateToSettings(); setMobileMenuOpen(false);} },
                  { icon: HelpCircle, label: t('help'), action: () => {onNavigateToHelp(); setMobileMenuOpen(false);} },
                  { icon: LogOut, label: t('logout'), action: onLogout },
                ].map((item, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    className="w-full justify-start text-gray-300 hover:text-white"
                    onClick={item.action}
                  >
                    <item.icon className="w-4 h-4 mr-3" />
                    {item.label}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className={`grid w-full grid-cols-2 md:grid-cols-4 glass-dark border-gray-700 ${dir === 'rtl' ? 'direction-rtl' : ''}`}>
            <TabsTrigger value="overview" className="text-white">
              <BarChart3 className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'نظرة عامة' : language === 'he' ? 'סקירה כללית' : 'Overview'}
            </TabsTrigger>
            <TabsTrigger value="products" className="text-white">
              <Store className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'المنتجات' : language === 'he' ? 'מוצרים' : 'Products'}
            </TabsTrigger>
            <TabsTrigger value="orders" className="text-white">
              📦 {language === 'ar' ? 'الطلبات' : language === 'he' ? 'הזמנות' : 'Orders'}
            </TabsTrigger>
            <TabsTrigger value="messages" className="text-white relative">
              <MessageCircle className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'الرسائل' : language === 'he' ? 'הודעות' : 'Messages'}
              {unreadMessages > 0 && (
                <Badge className="absolute -top-1 -right-1 bg-red-500 text-white text-xs min-w-[1rem] h-4 flex items-center justify-center rounded-full p-0">
                  {unreadMessages}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <MerchantStats analytics={analytics} />
            
            {/* Recent Orders */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardContent className="p-6">
                <h3 className="text-white text-lg font-semibold mb-4">
                  📋 {language === 'ar' ? 'الطلبات الحديثة' : language === 'he' ? 'הזמנות אחרונות' : 'Recent Orders'}
                </h3>
                <div className="space-y-4">
                  {orders.slice(0, 3).map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 glass rounded-lg">
                      <div className="flex items-center space-x-4 space-x-reverse">
                        <Avatar className="w-10 h-10">
                          <AvatarFallback className="bg-blue-500 text-white">
                            {order.customerName.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-white font-medium">{order.customerName}</p>
                          <p className="text-gray-400 text-sm">طلب #{order.id}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-orange-400 font-bold">{order.total} ₪</p>
                        <Badge variant={order.status === 'pending' ? 'destructive' : 'default'}>
                          {order.status === 'pending' ? 'في الانتظار' : 'تم التسليم'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="products">
            <ProductManager
              products={products}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
            />
          </TabsContent>

          <TabsContent value="orders">
            <Card className="border-0 glass-dark shadow-2xl">
              <CardContent className="p-6">
                <h3 className="text-white text-xl mb-4">📦 إدارة الطلبات</h3>
                <p className="text-gray-400">سيتم تطوير هذا القسم قريباً...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messages">
            <MessageCenter
              messages={messages}
              onMarkAsRead={handleMarkMessageAsRead}
              onReply={handleReplyToMessage}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <div className="bg-gray-900/50 border-t border-gray-700 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">
            {language === 'ar' ? 'جميع الحقوق محفوظة' : 
             language === 'he' ? 'כל הזכויות שמורות' : 
             'All Rights Reserved'} © 2024 فوري FAWRI | {t('developed_by')}
            <span className="text-orange-400 font-medium"> ©KAWAMLEH</span>
          </p>
        </div>
      </div>
      
      {/* Chat System */}
      {(() => {
        try {
          const session = authHelpers.getSession();
          if (session && session.user) {
            // Get user ID from session
            const userId = session.user.id || session.user.user_id;
            // Get user name from multiple sources
            const userName = 
              session.profile?.full_name || 
              session.profile?.name || 
              session.user.user_metadata?.full_name || 
              session.user.user_metadata?.name || 
              session.user.email?.split('@')[0] || 
              'Merchant';
            
            if (userId) {
              return (
                <ChatSystem
                  currentUserId={userId}
                  currentUserName={userName}
                  currentUserType="merchant"
                />
              );
            }
          }
        } catch (error) {
          console.error('Error loading chat system:', error);
        }
        return null;
      })()}
    </div>
  );
}