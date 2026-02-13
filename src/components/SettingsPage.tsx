import { useState } from 'react';
import { ArrowLeft, Settings, User, Bell, Globe, Shield, Moon, Sun, Smartphone, Palette, Volume2, Settings2, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { useLanguage } from './LanguageContext';
import { FawriLogo } from './FawriLogo';
import { AdvancedSettingsPage } from './AdvancedSettingsPage';

interface SettingsPageProps {
  onNavigateBack: () => void;
  onLogout: () => void;
  userType: 'customer' | 'driver' | 'merchant';
}

export function SettingsPage({ onNavigateBack, onLogout, userType }: SettingsPageProps) {
  const { language, toggleLanguage } = useLanguage();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [locationSharing, setLocationSharing] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);

  if (showAdvanced) {
    return (
      <AdvancedSettingsPage
        onBack={() => setShowAdvanced(false)}
        onLogout={onLogout}
        userType={userType}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header */}
      <div className="glass-dark shadow-2xl border-b border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4 space-x-reverse">
              <Button 
                variant="ghost" 
                onClick={onNavigateBack}
                className="text-gray-300 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                العودة
              </Button>
              <div className="relative">
                <div className="absolute -inset-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-full blur-md opacity-30"></div>
                <FawriLogo size="md" />
              </div>
              <div>
                <h1 className="text-xl bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent font-bold">
                  الإعدادات
                </h1>
                <p className="text-gray-400 text-sm">إدارة تفضيلات التطبيق</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-r from-purple-600 to-indigo-700 rounded-full flex items-center justify-center mx-auto mb-6">
            <Settings className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl text-white mb-4 font-bold">
            ⚙️ إعدادات التطبيق
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            خصص تجربتك في فوري حسب احتياجاتك وتفضيلاتك الشخصية
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Account Settings */}
          <Card className="border-0 glass-dark shadow-2xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <User className="w-5 h-5 mr-3 text-blue-500" />
                👤 إعدادات الحساب
              </CardTitle>
              <CardDescription className="text-gray-400">
                إدارة معلومات حسابك الشخصي
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">الاسم الكامل</Label>
                  <p className="text-sm text-gray-400">محمد أحمد</p>
                </div>
                <Button variant="outline" size="sm" className="glass-dark border-gray-600 text-gray-300">
                  تعديل
                </Button>
              </div>
              <Separator className="bg-gray-700" />
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">رقم الهاتف</Label>
                  <p className="text-sm text-gray-400">+970-59-123-4567</p>
                </div>
                <Button variant="outline" size="sm" className="glass-dark border-gray-600 text-gray-300">
                  تعديل
                </Button>
              </div>
              <Separator className="bg-gray-700" />
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">البريد الإلكتروني</Label>
                  <p className="text-sm text-gray-400">mohamed@example.com</p>
                </div>
                <Button variant="outline" size="sm" className="glass-dark border-gray-600 text-gray-300">
                  تعديل
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* App Preferences */}
          <Card className="border-0 glass-dark shadow-2xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Palette className="w-5 h-5 mr-3 text-purple-500" />
                🎨 تفضيلات التطبيق
              </CardTitle>
              <CardDescription className="text-gray-400">
                خصص شكل ومظهر التطبيق
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">الوضع الداكن</Label>
                  <p className="text-sm text-gray-400">تفعيل الوضع الليلي</p>
                </div>
                <Switch
                  checked={darkMode}
                  onCheckedChange={setDarkMode}
                />
              </div>
              <Separator className="bg-gray-700" />
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">اللغة</Label>
                  <p className="text-sm text-gray-400">لغة واجهة التطبيق</p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={toggleLanguage}
                  className="glass-dark border-gray-600 text-gray-300"
                >
                  <Globe className="w-4 h-4 mr-2" />
                  {language === 'ar' ? 'English' : 'العربية'}
                </Button>
              </div>
              <Separator className="bg-gray-700" />
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">الأصوات</Label>
                  <p className="text-sm text-gray-400">تشغيل أصوات التطبيق</p>
                </div>
                <Switch
                  checked={soundEnabled}
                  onCheckedChange={setSoundEnabled}
                />
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card className="border-0 glass-dark shadow-2xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Bell className="w-5 h-5 mr-3 text-green-500" />
                🔔 الإشعارات
              </CardTitle>
              <CardDescription className="text-gray-400">
                إدارة إشعارات التطبيق
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">إشعارات الطلبات</Label>
                  <p className="text-sm text-gray-400">تنبيهات حالة الطلبات</p>
                </div>
                <Switch
                  checked={notifications}
                  onCheckedChange={setNotifications}
                />
              </div>
              <Separator className="bg-gray-700" />
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">إشعارات العروض</Label>
                  <p className="text-sm text-gray-400">تنبيهات العروض الخاصة</p>
                </div>
                <Switch
                  checked={true}
                  onCheckedChange={() => {}}
                />
              </div>
              <Separator className="bg-gray-700" />
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">تنبيهات SMS</Label>
                  <p className="text-sm text-gray-400">رسائل نصية للتحديثات المهمة</p>
                </div>
                <Switch
                  checked={false}
                  onCheckedChange={() => {}}
                />
              </div>
            </CardContent>
          </Card>

          {/* Privacy & Security */}
          <Card className="border-0 glass-dark shadow-2xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Shield className="w-5 h-5 mr-3 text-red-500" />
                🔒 الخصوصية والأمان
              </CardTitle>
              <CardDescription className="text-gray-400">
                إعدادات الحماية والخصوصية
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">مشاركة الموقع</Label>
                  <p className="text-sm text-gray-400">للحصول على خدمة أفضل</p>
                </div>
                <Switch
                  checked={locationSharing}
                  onCheckedChange={setLocationSharing}
                />
              </div>
              <Separator className="bg-gray-700" />
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">المصادقة بالبصمة</Label>
                  <p className="text-sm text-gray-400">حماية إضافية للحساب</p>
                </div>
                <Button variant="outline" size="sm" className="glass-dark border-gray-600 text-gray-300">
                  إعداد
                </Button>
              </div>
              <Separator className="bg-gray-700" />
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">كلمة المرور</Label>
                  <p className="text-sm text-gray-400">تغيير كلمة المرور</p>
                </div>
                <Button variant="outline" size="sm" className="glass-dark border-gray-600 text-gray-300">
                  تغيير
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Advanced Settings Access */}
        <div className="mt-8">
          <Card className="border-0 glass-dark shadow-2xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Settings2 className="w-5 h-5 mr-3 text-purple-500" />
                ⚙️ الإعدادات المتقدمة
              </CardTitle>
              <CardDescription className="text-gray-400">
                الوصول لخيارات متقدمة لإدارة حسابك وتفضيلاتك
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => setShowAdvanced(true)}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-700 border-0 flex items-center justify-center"
              >
                <Settings2 className="w-5 h-5 mr-2" />
                فتح الإعدادات المتقدمة
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 space-y-4">
          <Card className="border-0 glass-dark shadow-2xl">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 border-0">
                  💾 حفظ الإعدادات
                </Button>
                <Button variant="outline" className="w-full glass-dark border-gray-600 text-gray-300">
                  🔄 استعادة الافتراضي
                </Button>
                <Button variant="outline" className="w-full glass-dark border-red-600 text-red-400 hover:bg-red-900/20">
                  🗑️ حذف الحساب
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-900/50 border-t border-gray-700 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">
            جميع الحقوق محفوظة © 2024 فوري FAWRI | تطوير 
            <span className="text-orange-400 font-medium"> ©KAWAMLEH</span>
          </p>
        </div>
      </div>
    </div>
  );
}