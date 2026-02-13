import { useState, useEffect } from 'react';
import { 
  User, Mail, Phone, Lock, Globe, Bell, Shield, CreditCard, 
  Camera, Edit3, Save, X, Check, Eye, EyeOff, Smartphone, 
  Settings, Moon, Sun, Languages, Volume2, VolumeX, Trash2,
  Download, Upload, RefreshCw, AlertTriangle, CheckCircle2,
  UserCircle, MapPin, Calendar, Clock, Star, Heart, Home
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Separator } from './ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { useLanguage } from './LanguageContext';
import { useTheme } from './ThemeProvider';
import { FawriLogo } from './FawriLogo';
import { toast } from 'sonner@2.0.3';

interface AdvancedSettingsPageProps {
  onBack: () => void;
  onLogout: () => void;
  userType: 'customer' | 'driver' | 'merchant';
}

interface UserSettings {
  // Personal Information
  name: string;
  email: string;
  phone: string;
  avatar: string;
  bio: string;
  dateOfBirth: string;
  address: string;
  city: string;
  
  // Security
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  twoFactorEnabled: boolean;
  
  // Preferences
  language: string;
  theme: string;
  notifications: {
    push: boolean;
    email: boolean;
    sms: boolean;
    marketing: boolean;
    rides: boolean;
    payments: boolean;
    updates: boolean;
  };
  
  // Privacy
  profileVisibility: 'public' | 'friends' | 'private';
  locationSharing: boolean;
  dataCollection: boolean;
  
  // App Settings
  autoLogout: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  offlineMode: boolean;
}

export function AdvancedSettingsPage({ onBack, onLogout, userType }: AdvancedSettingsPageProps) {
  const { language, toggleLanguage, dir } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState<Record<string, boolean>>({});
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [loading, setLoading] = useState(false);
  const [changes, setChanges] = useState<Record<string, boolean>>({});

  const [settings, setSettings] = useState<UserSettings>({
    // Personal Information
    name: language === 'ar' ? 'محمد أحمد' : language === 'he' ? 'מוחמד אחמד' : 'Mohammed Ahmed',
    email: 'mohammed.ahmed@fawri.app',
    phone: '+970 59 123 4567',
    avatar: '',
    bio: language === 'ar' ? 'مستخدم نشط في منصة فوري للنقل الذكي' : language === 'he' ? 'משתמש פעיל בפלטפורמת פאורי' : 'Active FAWRI user since 2024',
    dateOfBirth: '1995-08-15',
    address: language === 'ar' ? 'شارع الإرسال، رام الله' : language === 'he' ? 'רחוב השידור, רמאללה' : 'Broadcasting Street, Ramallah',
    city: language === 'ar' ? 'رام الله' : language === 'he' ? 'רמאללה' : 'Ramallah',
    
    // Security
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactorEnabled: true,
    
    // Preferences
    language: language,
    theme: theme,
    notifications: {
      push: true,
      email: true,
      sms: false,
      marketing: false,
      rides: true,
      payments: true,
      updates: true
    },
    
    // Privacy
    profileVisibility: 'friends',
    locationSharing: true,
    dataCollection: false,
    
    // App Settings
    autoLogout: false,
    soundEnabled: true,
    vibrationEnabled: true,
    offlineMode: false
  });

  const handleInputChange = (field: string, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }));
    setChanges(prev => ({ ...prev, [field]: true }));
  };

  const handleNestedInputChange = (section: string, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof UserSettings] as any,
        [field]: value
      }
    }));
    setChanges(prev => ({ ...prev, [`${section}.${field}`]: true }));
  };

  const startEditing = (field: string) => {
    setIsEditing(prev => ({ ...prev, [field]: true }));
  };

  const stopEditing = (field: string) => {
    setIsEditing(prev => ({ ...prev, [field]: false }));
  };

  const saveField = async (field: string) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      stopEditing(field);
      setChanges(prev => ({ ...prev, [field]: false }));
      
      toast.success(
        language === 'ar' ? 'تم حفظ التغييرات بنجاح' :
        language === 'he' ? 'השינויים נשמרו בהצלחה' :
        'Changes saved successfully'
      );
    } catch (error) {
      toast.error(
        language === 'ar' ? 'فشل في حفظ التغييرات' :
        language === 'he' ? 'שמירת השינויים נכשלה' :
        'Failed to save changes'
      );
    } finally {
      setLoading(false);
    }
  };

  const saveAllChanges = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setChanges({});
      setIsEditing({});
      
      toast.success(
        language === 'ar' ? 'تم حفظ جميع التغييرات بنجاح' :
        language === 'he' ? 'כל השינויים נשמרו בהצלחה' :
        'All changes saved successfully'
      );
    } catch (error) {
      toast.error(
        language === 'ar' ? 'فشل في حفظ التغييرات' :
        language === 'he' ? 'שמירת השינויים נכשלה' :
        'Failed to save changes'
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteAccount = async () => {
    const confirmed = window.confirm(
      language === 'ar' ? 'هل أنت متأكد من حذف الحساب؟ هذا الإجراء لا يمكن التراجع عنه!' :
      language === 'he' ? 'האם אתה בטוח שברצונך למחוק את החשבון? פעולה זו אינה ניתנת לביטול!' :
      'Are you sure you want to delete your account? This action cannot be undone!'
    );
    
    if (confirmed) {
      setLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        toast.success(
          language === 'ar' ? 'تم حذف الحساب بنجاح' :
          language === 'he' ? 'החשבון נמחק בהצלחה' :
          'Account deleted successfully'
        );
        
        setTimeout(() => onLogout(), 2000);
      } catch (error) {
        toast.error(
          language === 'ar' ? 'فشل في حذف الحساب' :
          language === 'he' ? 'מחיקת החשבון נכשלה' :
          'Failed to delete account'
        );
      } finally {
        setLoading(false);
      }
    }
  };

  const hasChanges = Object.values(changes).some(Boolean);

  const tabs = [
    {
      id: 'profile',
      label: language === 'ar' ? 'الملف الشخصي' : language === 'he' ? 'פרופיל' : 'Profile',
      icon: User
    },
    {
      id: 'security',
      label: language === 'ar' ? 'الأمان' : language === 'he' ? 'אבטחה' : 'Security',
      icon: Shield
    },
    {
      id: 'notifications',
      label: language === 'ar' ? 'الإشعارات' : language === 'he' ? 'התרעות' : 'Notifications',
      icon: Bell
    },
    {
      id: 'privacy',
      label: language === 'ar' ? 'الخصوصية' : language === 'he' ? 'פרטיות' : 'Privacy',
      icon: Eye
    },
    {
      id: 'app',
      label: language === 'ar' ? 'التطبيق' : language === 'he' ? 'אפליקציה' : 'App',
      icon: Settings
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/10 to-black">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-orange-500/20 via-red-500/15 to-yellow-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-blue-500/15 via-purple-500/20 to-indigo-500/10 rounded-full blur-3xl animate-float animation-delay-2000"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 glass-dark border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={onBack}
                className="glass-dark border-gray-600 hover:border-orange-500"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                {language === 'ar' ? 'رجوع' : language === 'he' ? 'חזור' : 'Back'}
              </Button>
              
              <div className="flex items-center space-x-3">
                <FawriLogo size="md" />
                <div>
                  <h1 className="text-xl font-bold text-white">
                    {language === 'ar' ? 'الإعدادات المتقدمة' : language === 'he' ? 'הגדרות מתקדמות' : 'Advanced Settings'}
                  </h1>
                  <p className="text-sm text-gray-400">
                    {language === 'ar' ? 'إدارة حسابك وتفضيلاتك' : language === 'he' ? 'נהל את החשבון והעדפות שלך' : 'Manage your account and preferences'}
                  </p>
                </div>
              </div>
            </div>

            {hasChanges && (
              <div className="flex items-center space-x-2">
                <Badge variant="destructive" className="animate-pulse">
                  {Object.values(changes).filter(Boolean).length} {language === 'ar' ? 'تغييرات' : language === 'he' ? 'שינויים' : 'changes'}
                </Badge>
                <Button
                  onClick={saveAllChanges}
                  disabled={loading}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  {language === 'ar' ? 'حفظ الكل' : language === 'he' ? 'שמור הכל' : 'Save All'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`relative z-10 max-w-7xl mx-auto px-4 py-8 ${dir === 'rtl' ? 'direction-rtl' : ''}`}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          
          {/* Tabs Navigation */}
          <div className="flex justify-center">
            <TabsList className="glass-dark border border-gray-600 p-1 grid grid-cols-5 lg:w-auto w-full">
              {tabs.map((tab) => (
                <TabsTrigger 
                  key={tab.id}
                  value={tab.id}
                  className="flex items-center space-x-2 px-4 py-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500"
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="hidden lg:block">{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card className="glass-dark border-gray-600">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <User className="w-5 h-5 mr-2 text-orange-400" />
                  {language === 'ar' ? 'المعلومات الشخصية' : language === 'he' ? 'מידע אישי' : 'Personal Information'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {/* Avatar Section */}
                <div className="flex items-center space-x-6">
                  <div className="relative">
                    <Avatar className="w-24 h-24">
                      <AvatarImage src={settings.avatar || ''} />
                      <AvatarFallback className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-2xl">
                        {settings.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <Button
                      size="sm"
                      className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0 bg-orange-500 hover:bg-orange-600"
                    >
                      <Camera className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="flex-1 space-y-2">
                    <h3 className="text-white font-semibold">{settings.name}</h3>
                    <p className="text-gray-400 text-sm">{settings.email}</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge className="bg-gradient-to-r from-orange-500 to-red-500">
                        {userType === 'customer' ? (language === 'ar' ? 'زبون' : language === 'he' ? 'לקוח' : 'Customer') :
                         userType === 'driver' ? (language === 'ar' ? 'سائق' : language === 'he' ? 'נהג' : 'Driver') :
                         (language === 'ar' ? 'تاجر' : language === 'he' ? 'סוחר' : 'Merchant')}
                      </Badge>
                      <Badge variant="outline" className="border-green-500 text-green-400">
                        {language === 'ar' ? 'نشط' : language === 'he' ? 'פעיל' : 'Active'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <Separator className="border-gray-600" />

                {/* Personal Information Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Name Field */}
                  <div className="space-y-2">
                    <Label className="text-white flex items-center justify-between">
                      {language === 'ar' ? 'الاسم الكامل' : language === 'he' ? 'שם מלא' : 'Full Name'}
                      {!isEditing.name && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => startEditing('name')}
                          className="h-auto p-1 text-orange-400 hover:text-orange-300"
                        >
                          <Edit3 className="w-3 h-3" />
                        </Button>
                      )}
                    </Label>
                    {isEditing.name ? (
                      <div className="flex space-x-2">
                        <Input
                          value={settings.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          className="glass-dark border-gray-600 text-white"
                        />
                        <Button
                          size="sm"
                          onClick={() => saveField('name')}
                          disabled={loading}
                          className="bg-green-500 hover:bg-green-600"
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => stopEditing('name')}
                          className="border-gray-600"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between p-3 glass rounded-lg">
                        <span className="text-white">{settings.name}</span>
                        {changes.name && (
                          <Badge variant="destructive" className="text-xs">
                            {language === 'ar' ? 'معدل' : language === 'he' ? 'שונה' : 'Modified'}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Email Field */}
                  <div className="space-y-2">
                    <Label className="text-white flex items-center justify-between">
                      {language === 'ar' ? 'البريد الإلكتروني' : language === 'he' ? 'אימייל' : 'Email Address'}
                      {!isEditing.email && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => startEditing('email')}
                          className="h-auto p-1 text-orange-400 hover:text-orange-300"
                        >
                          <Edit3 className="w-3 h-3" />
                        </Button>
                      )}
                    </Label>
                    {isEditing.email ? (
                      <div className="flex space-x-2">
                        <Input
                          type="email"
                          value={settings.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          className="glass-dark border-gray-600 text-white"
                        />
                        <Button
                          size="sm"
                          onClick={() => saveField('email')}
                          disabled={loading}
                          className="bg-green-500 hover:bg-green-600"
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => stopEditing('email')}
                          className="border-gray-600"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between p-3 glass rounded-lg">
                        <span className="text-white">{settings.email}</span>
                        {changes.email && (
                          <Badge variant="destructive" className="text-xs">
                            {language === 'ar' ? 'معدل' : language === 'he' ? 'שונה' : 'Modified'}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Phone Field */}
                  <div className="space-y-2">
                    <Label className="text-white flex items-center justify-between">
                      {language === 'ar' ? 'رقم الهاتف' : language === 'he' ? 'מספר טלפון' : 'Phone Number'}
                      {!isEditing.phone && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => startEditing('phone')}
                          className="h-auto p-1 text-orange-400 hover:text-orange-300"
                        >
                          <Edit3 className="w-3 h-3" />
                        </Button>
                      )}
                    </Label>
                    {isEditing.phone ? (
                      <div className="flex space-x-2">
                        <Input
                          type="tel"
                          value={settings.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="glass-dark border-gray-600 text-white"
                        />
                        <Button
                          size="sm"
                          onClick={() => saveField('phone')}
                          disabled={loading}
                          className="bg-green-500 hover:bg-green-600"
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => stopEditing('phone')}
                          className="border-gray-600"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between p-3 glass rounded-lg">
                        <span className="text-white">{settings.phone}</span>
                        {changes.phone && (
                          <Badge variant="destructive" className="text-xs">
                            {language === 'ar' ? 'معدل' : language === 'he' ? 'שונה' : 'Modified'}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Date of Birth */}
                  <div className="space-y-2">
                    <Label className="text-white">
                      {language === 'ar' ? 'تاريخ الميلاد' : language === 'he' ? 'תאריך לידה' : 'Date of Birth'}
                    </Label>
                    <Input
                      type="date"
                      value={settings.dateOfBirth}
                      onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                      className="glass-dark border-gray-600 text-white"
                    />
                  </div>

                  {/* City */}
                  <div className="space-y-2">
                    <Label className="text-white">
                      {language === 'ar' ? 'المدينة' : language === 'he' ? 'עיר' : 'City'}
                    </Label>
                    <Select value={settings.city} onValueChange={(value) => handleInputChange('city', value)}>
                      <SelectTrigger className="glass-dark border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-600">
                        <SelectItem value="ramallah">{language === 'ar' ? 'رام الله' : language === 'he' ? 'רמאללה' : 'Ramallah'}</SelectItem>
                        <SelectItem value="jerusalem">{language === 'ar' ? 'القدس' : language === 'he' ? 'ירושלים' : 'Jerusalem'}</SelectItem>
                        <SelectItem value="bethlehem">{language === 'ar' ? 'بيت لحم' : language === 'he' ? 'בית לחם' : 'Bethlehem'}</SelectItem>
                        <SelectItem value="nablus">{language === 'ar' ? 'نابلس' : language === 'he' ? 'שכם' : 'Nablus'}</SelectItem>
                        <SelectItem value="hebron">{language === 'ar' ? 'الخليل' : language === 'he' ? 'חברון' : 'Hebron'}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Address */}
                  <div className="space-y-2 md:col-span-2">
                    <Label className="text-white">
                      {language === 'ar' ? 'العنوان' : language === 'he' ? 'כתובת' : 'Address'}
                    </Label>
                    <Textarea
                      value={settings.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      className="glass-dark border-gray-600 text-white"
                      rows={2}
                    />
                  </div>

                  {/* Bio */}
                  <div className="space-y-2 md:col-span-2">
                    <Label className="text-white">
                      {language === 'ar' ? 'نبذة شخصية' : language === 'he' ? 'אודות' : 'Bio'}
                    </Label>
                    <Textarea
                      value={settings.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      className="glass-dark border-gray-600 text-white"
                      rows={3}
                      placeholder={language === 'ar' ? 'اكتب نبذة عنك...' : language === 'he' ? 'כתוב על עצמך...' : 'Tell us about yourself...'}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card className="glass-dark border-gray-600">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-orange-400" />
                  {language === 'ar' ? 'الأمان وكلمة المرور' : language === 'he' ? 'אבטחה וסיסמה' : 'Security & Password'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {/* Change Password */}
                <div className="space-y-4">
                  <h3 className="text-white font-semibold">
                    {language === 'ar' ? 'تغيير كلمة المرور' : language === 'he' ? 'שינוי סיסמה' : 'Change Password'}
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-white">
                        {language === 'ar' ? 'كلمة المرور الحالية' : language === 'he' ? 'סיסמה נוכחית' : 'Current Password'}
                      </Label>
                      <div className="relative">
                        <Input
                          type={showPassword.current ? 'text' : 'password'}
                          value={settings.currentPassword}
                          onChange={(e) => handleInputChange('currentPassword', e.target.value)}
                          className="glass-dark border-gray-600 text-white pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-2 top-1/2 transform -translate-y-1/2"
                          onClick={() => setShowPassword(prev => ({ ...prev, current: !prev.current }))}
                        >
                          {showPassword.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-white">
                        {language === 'ar' ? 'كلمة المرور الجديدة' : language === 'he' ? 'סיסמה חדשה' : 'New Password'}
                      </Label>
                      <div className="relative">
                        <Input
                          type={showPassword.new ? 'text' : 'password'}
                          value={settings.newPassword}
                          onChange={(e) => handleInputChange('newPassword', e.target.value)}
                          className="glass-dark border-gray-600 text-white pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-2 top-1/2 transform -translate-y-1/2"
                          onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
                        >
                          {showPassword.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-white">
                        {language === 'ar' ? 'تأكيد كلمة المرور' : language === 'he' ? 'אישור סיסמה' : 'Confirm Password'}
                      </Label>
                      <div className="relative">
                        <Input
                          type={showPassword.confirm ? 'text' : 'password'}
                          value={settings.confirmPassword}
                          onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                          className="glass-dark border-gray-600 text-white pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-2 top-1/2 transform -translate-y-1/2"
                          onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
                        >
                          {showPassword.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={() => saveField('password')}
                    disabled={loading || !settings.currentPassword || !settings.newPassword || settings.newPassword !== settings.confirmPassword}
                    className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                  >
                    {loading ? (
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Lock className="w-4 h-4 mr-2" />
                    )}
                    {language === 'ar' ? 'تحديث كلمة المرور' : language === 'he' ? 'עדכן סיסמה' : 'Update Password'}
                  </Button>
                </div>

                <Separator className="border-gray-600" />

                {/* Two-Factor Authentication */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-white font-semibold">
                        {language === 'ar' ? 'المصادقة الثنائية' : language === 'he' ? 'אימות דו-שלבי' : 'Two-Factor Authentication'}
                      </h3>
                      <p className="text-gray-400 text-sm">
                        {language === 'ar' ? 'طبقة حماية إضافية لحسابك' : language === 'he' ? 'שכבת הגנה נוספת לחשבון שלך' : 'Extra security layer for your account'}
                      </p>
                    </div>
                    <Switch
                      checked={settings.twoFactorEnabled}
                      onCheckedChange={(checked) => handleInputChange('twoFactorEnabled', checked)}
                    />
                  </div>

                  {settings.twoFactorEnabled && (
                    <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                        <span className="text-green-400 font-medium">
                          {language === 'ar' ? 'المصادقة الثنائية مفعلة' : language === 'he' ? 'אימות דו-שלבי פעיל' : 'Two-Factor Authentication Enabled'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <Card className="glass-dark border-gray-600">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Bell className="w-5 h-5 mr-2 text-orange-400" />
                  {language === 'ar' ? 'إعدادات الإشعارات' : language === 'he' ? 'הגדרות התרעות' : 'Notification Settings'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {Object.entries(settings.notifications).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-4 glass rounded-lg">
                    <div>
                      <h4 className="text-white font-medium">
                        {key === 'push' ? (language === 'ar' ? 'إشعارات فورية' : language === 'he' ? 'התרעות דחיפה' : 'Push Notifications') :
                         key === 'email' ? (language === 'ar' ? 'إشعارات البريد' : language === 'he' ? 'התרעות במייל' : 'Email Notifications') :
                         key === 'sms' ? (language === 'ar' ? 'رسائل نصية' : language === 'he' ? 'הודעות SMS' : 'SMS Notifications') :
                         key === 'marketing' ? (language === 'ar' ? 'العروض التسويقية' : language === 'he' ? 'שיווק' : 'Marketing') :
                         key === 'rides' ? (language === 'ar' ? 'إشعارات الرحلات' : language === 'he' ? 'התרעות נסיעות' : 'Ride Notifications') :
                         key === 'payments' ? (language === 'ar' ? 'إشعارات الدفع' : language === 'he' ? 'התרעות תשלום' : 'Payment Notifications') :
                         (language === 'ar' ? 'التحديثات' : language === 'he' ? 'עדכונים' : 'Updates')}
                      </h4>
                      <p className="text-gray-400 text-sm">
                        {key === 'push' ? (language === 'ar' ? 'إشعارات فورية على الجهاز' : language === 'he' ? 'התרעות מיידיות במכשיר' : 'Instant notifications on your device') :
                         key === 'email' ? (language === 'ar' ? 'إشعارات عبر البريد الإلكتروني' : language === 'he' ? 'התרעות באימייל' : 'Notifications via email') :
                         key === 'sms' ? (language === 'ar' ? 'رسائل نصية قصيرة' : language === 'he' ? 'הודעות טקסט' : 'Text message notifications') :
                         key === 'marketing' ? (language === 'ar' ? 'عروض خاصة وإعلانات' : language === 'he' ? 'הצעות מיוחדות ופרסומות' : 'Special offers and promotions') :
                         key === 'rides' ? (language === 'ar' ? 'تحديثات حالة الرحلة' : language === 'he' ? 'עדכוני סטטוס נסיעה' : 'Trip status updates') :
                         key === 'payments' ? (language === 'ar' ? 'تأكيدات المدفوعات' : language === 'he' ? 'אישורי תשלום' : 'Payment confirmations') :
                         (language === 'ar' ? 'تحديثات التطبيق والميزات' : language === 'he' ? 'עדכוני אפליקציה ותכונות' : 'App and feature updates')}
                      </p>
                    </div>
                    <Switch
                      checked={value}
                      onCheckedChange={(checked) => handleNestedInputChange('notifications', key, checked)}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Privacy Tab */}
          <TabsContent value="privacy" className="space-y-6">
            <Card className="glass-dark border-gray-600">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Eye className="w-5 h-5 mr-2 text-orange-400" />
                  {language === 'ar' ? 'إعدادات الخصوصية' : language === 'he' ? 'הגדרות פרטיות' : 'Privacy Settings'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {/* Profile Visibility */}
                <div className="space-y-3">
                  <Label className="text-white">
                    {language === 'ar' ? 'مستوى رؤية الملف الشخصي' : language === 'he' ? 'רמת נראות פרופיל' : 'Profile Visibility Level'}
                  </Label>
                  <Select value={settings.profileVisibility} onValueChange={(value: any) => handleInputChange('profileVisibility', value)}>
                    <SelectTrigger className="glass-dark border-gray-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass-dark border-gray-600">
                      <SelectItem value="public">
                        {language === 'ar' ? 'عام - يمكن للجميع رؤيتي' : language === 'he' ? 'ציבורי - כולם יכולים לראות אותי' : 'Public - Everyone can see me'}
                      </SelectItem>
                      <SelectItem value="friends">
                        {language === 'ar' ? 'الأصدقاء فقط' : language === 'he' ? 'חברים בלבד' : 'Friends Only'}
                      </SelectItem>
                      <SelectItem value="private">
                        {language === 'ar' ? 'خاص - لا أحد يمكنه رؤيتي' : language === 'he' ? 'פרטי - אף אחד לא יכול לראות אותי' : 'Private - No one can see me'}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Location Sharing */}
                <div className="flex items-center justify-between p-4 glass rounded-lg">
                  <div>
                    <h4 className="text-white font-medium">
                      {language === 'ar' ? 'مشاركة الموقع' : language === 'he' ? 'שיתוף מיקום' : 'Location Sharing'}
                    </h4>
                    <p className="text-gray-400 text-sm">
                      {language === 'ar' ? 'السماح بمشاركة موقعك لتحسين الخدمة' : language === 'he' ? 'אפשר שיתוף מיקום לשיפור השירות' : 'Allow location sharing to improve service'}
                    </p>
                  </div>
                  <Switch
                    checked={settings.locationSharing}
                    onCheckedChange={(checked) => handleInputChange('locationSharing', checked)}
                  />
                </div>

                {/* Data Collection */}
                <div className="flex items-center justify-between p-4 glass rounded-lg">
                  <div>
                    <h4 className="text-white font-medium">
                      {language === 'ar' ? 'جمع البيانات للتحليل' : language === 'he' ? 'איסוף נתונים לניתוח' : 'Data Collection for Analytics'}
                    </h4>
                    <p className="text-gray-400 text-sm">
                      {language === 'ar' ? 'السماح بجمع بيانات مجهولة لتحسين التطبيق' : language === 'he' ? 'אפשר איסוף נתונים אנונימיים לשיפור האפליקציה' : 'Allow anonymous data collection to improve the app'}
                    </p>
                  </div>
                  <Switch
                    checked={settings.dataCollection}
                    onCheckedChange={(checked) => handleInputChange('dataCollection', checked)}
                  />
                </div>

                {/* Data Export/Delete */}
                <div className="space-y-4">
                  <h3 className="text-white font-semibold">
                    {language === 'ar' ? 'إدارة البيانات' : language === 'he' ? 'ניהול נתונים' : 'Data Management'}
                  </h3>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button
                      variant="outline"
                      className="border-blue-500 text-blue-400 hover:bg-blue-500/20"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      {language === 'ar' ? 'تصدير بياناتي' : language === 'he' ? 'ייצא את הנתונים שלי' : 'Export My Data'}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={deleteAccount}
                      className="border-red-500 text-red-400 hover:bg-red-500/20"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      {language === 'ar' ? 'حذف الحساب' : language === 'he' ? 'מחק חשבון' : 'Delete Account'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* App Settings Tab */}
          <TabsContent value="app" className="space-y-6">
            <Card className="glass-dark border-gray-600">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Settings className="w-5 h-5 mr-2 text-orange-400" />
                  {language === 'ar' ? 'إعدادات التطبيق' : language === 'he' ? 'הגדרות אפליקציה' : 'App Settings'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {/* Language & Theme */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label className="text-white">
                      {language === 'ar' ? 'اللغة' : language === 'he' ? 'שפה' : 'Language'}
                    </Label>
                    <Select value={settings.language} onValueChange={(value) => handleInputChange('language', value)}>
                      <SelectTrigger className="glass-dark border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-600">
                        <SelectItem value="ar">العربية</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="he">עברית</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-white">
                      {language === 'ar' ? 'المظهر' : language === 'he' ? 'עיצוב' : 'Theme'}
                    </Label>
                    <Select value={settings.theme} onValueChange={(value) => handleInputChange('theme', value)}>
                      <SelectTrigger className="glass-dark border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-600">
                        <SelectItem value="dark">
                          {language === 'ar' ? 'داكن' : language === 'he' ? 'כהה' : 'Dark'}
                        </SelectItem>
                        <SelectItem value="light">
                          {language === 'ar' ? 'فاتح' : language === 'he' ? 'בהיר' : 'Light'}
                        </SelectItem>
                        <SelectItem value="system">
                          {language === 'ar' ? 'تلقائي' : language === 'he' ? 'אוטומטי' : 'System'}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* App Behavior Settings */}
                <div className="space-y-4">
                  {[
                    {
                      key: 'autoLogout',
                      title: language === 'ar' ? 'تسجيل خروج تلقائي' : language === 'he' ? 'יציאה אוטומטית' : 'Auto Logout',
                      description: language === 'ar' ? 'تسجيل خروج تلقائي بعد عدم النشاط' : language === 'he' ? 'יציאה אוטומטית לאחר חוסר פעילות' : 'Automatic logout after inactivity'
                    },
                    {
                      key: 'soundEnabled',
                      title: language === 'ar' ? 'تفعيل الأصوات' : language === 'he' ? 'הפעל צלילים' : 'Enable Sounds',
                      description: language === 'ar' ? 'تشغيل أصوات التطبيق والإشعارات' : language === 'he' ? 'השמע צלילי אפליקציה והתרעות' : 'Play app sounds and notifications'
                    },
                    {
                      key: 'vibrationEnabled',
                      title: language === 'ar' ? 'تفعيل الاهتزاز' : language === 'he' ? 'הפעל רטט' : 'Enable Vibration',
                      description: language === 'ar' ? 'اهتزاز الجهاز للإشعارات' : language === 'he' ? 'רטט המכשיר להתרעות' : 'Vibrate device for notifications'
                    },
                    {
                      key: 'offlineMode',
                      title: language === 'ar' ? 'الوضع غير المتصل' : language === 'he' ? 'מצב לא מקוון' : 'Offline Mode',
                      description: language === 'ar' ? 'السماح بالاستخدام بدون اتصال إنترنت' : language === 'he' ? 'אפשר שימוש ללא חיבור לאינטרנט' : 'Allow usage without internet connection'
                    }
                  ].map((setting) => (
                    <div key={setting.key} className="flex items-center justify-between p-4 glass rounded-lg">
                      <div>
                        <h4 className="text-white font-medium">{setting.title}</h4>
                        <p className="text-gray-400 text-sm">{setting.description}</p>
                      </div>
                      <Switch
                        checked={settings[setting.key as keyof UserSettings] as boolean}
                        onCheckedChange={(checked) => handleInputChange(setting.key, checked)}
                      />
                    </div>
                  ))}
                </div>

                {/* App Info */}
                <div className="p-4 glass rounded-lg space-y-3">
                  <h3 className="text-white font-semibold">
                    {language === 'ar' ? 'معلومات التطبيق' : language === 'he' ? 'מידע אפליקציה' : 'App Information'}
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-400">
                        {language === 'ar' ? 'الإصدار:' : language === 'he' ? 'גרסה:' : 'Version:'}
                      </span>
                      <span className="text-white ml-2">v2.1.0</span>
                    </div>
                    <div>
                      <span className="text-gray-400">
                        {language === 'ar' ? 'آخر تحديث:' : language === 'he' ? 'עדכון אחרון:' : 'Last Update:'}
                      </span>
                      <span className="text-white ml-2">2025-01-15</span>
                    </div>
                    <div>
                      <span className="text-gray-400">
                        {language === 'ar' ? 'المطور:' : language === 'he' ? 'מפתח:' : 'Developer:'}
                      </span>
                      <span className="text-orange-400 ml-2 font-semibold">©KAWAMLEH</span>
                    </div>
                    <div>
                      <span className="text-gray-400">
                        {language === 'ar' ? 'الترخيص:' : language === 'he' ? 'רישיון:' : 'License:'}
                      </span>
                      <span className="text-white ml-2">Enterprise</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-gray-900/50 border-t border-gray-700 py-6 mt-12 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex justify-center mb-4">
            <FawriLogo size="lg" />
          </div>
          <p className="text-gray-400 text-sm mb-2">
            © 2025 فوري FAWRI | {language === 'ar' ? 'تطوير' : language === 'he' ? 'פותח על ידי' : 'Developed by'} 
            <span className="text-orange-400 font-bold"> ©KAWAMLEH</span>
          </p>
          <p className="text-gray-500 text-xs flex items-center justify-center">
            <Shield className="w-4 h-4 mr-1" />
            {language === 'ar' ? 'محمي بتشفير 256-بت' : language === 'he' ? 'מוגן בהצפנה 256-ביט' : 'Protected with 256-bit encryption'}
          </p>
        </div>
      </footer>
    </div>
  );
}