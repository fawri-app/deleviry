import { useState } from 'react';
import { ArrowLeft, HelpCircle, Phone, MessageCircle, Mail, Search, ChevronDown, ChevronUp, Video, FileText, Users } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Badge } from './ui/badge';
import { useLanguage } from './LanguageContext';
import logoImage from 'figma:asset/831b7a28646f1c6cb445f4e6ca461cd334996377.png';

interface HelpPageProps {
  onNavigateBack: () => void;
}

export function HelpPage({ onNavigateBack }: HelpPageProps) {
  const { language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');

  const faqCategories = [
    {
      id: 'general',
      title: 'أسئلة عامة',
      icon: '❓',
      questions: [
        {
          question: 'ما هو تطبيق فوري FAWRI؟',
          answer: 'فوري هو تطبيق شامل للنقل الذكي والتوصيل يوفر خدمات النقل العام، خدمات المطار، توصيل الطرود، والتسوق الإلكتروني في جميع أنحاء فلسطين.'
        },
        {
          question: 'كيف يمكنني إنشاء حساب جديد؟',
          answer: 'يمكنك إنشاء حساب جديد عبر اختيار نوع المستخدم (عميل، سائق، أو تاجر) ثم ملء المعلومات المطلوبة والتحقق من رقم الهاتف.'
        },
        {
          question: 'هل التطبيق مجاني؟',
          answer: 'التطبيق مجاني للتحميل والاستخدام. يتم دفع رسوم فقط مقابل الخدمات المطلوبة مثل النقل أو التوصيل.'
        }
      ]
    },
    {
      id: 'booking',
      title: 'الحجز والطلبات',
      icon: '📋',
      questions: [
        {
          question: 'كيف يمكنني حجز رحلة؟',
          answer: 'اختر نوع الخدمة المطلوبة، حدد نقطة الانطلاق والوجهة، اختر الوقت المناسب، ثم أكمل عملية الدفع لتأكيد الحجز.'
        },
        {
          question: 'هل يمكنني إلغاء الحجز؟',
          answer: 'نعم، يمكنك إلغاء الحجز قبل 30 دقيقة من الوقت المحدد بدون رسوم إضافية.'
        },
        {
          question: 'كيف أتتبع طلبي؟',
          answer: 'يمكنك تتبع طلبك في الوقت الفعلي من خلال قسم "طلباتي" في التطبيق.'
        }
      ]
    },
    {
      id: 'payment',
      title: 'الدفع والفواتير',
      icon: '💳',
      questions: [
        {
          question: 'ما هي طرق الدفع المتاحة؟',
          answer: 'نقبل الدفع بالبطاقات الائتمانية، Apple Pay، جوال باي، بال كارد، التحويل البنكي، والدفع نقداً عند التسليم.'
        },
        {
          question: 'هل معلومات الدفع آمنة؟',
          answer: 'نعم، جميع معلومات الدفع محمية بتشفير SSL 256-bit ولا نحتفظ بتفاصيل البطاقات الائتمانية.'
        },
        {
          question: 'متى يتم خصم المبلغ؟',
          answer: 'يتم خصم المبلغ فور تأكيد الحجز أو عند إتمام الخدمة حسب نوع الخدمة المطلوبة.'
        }
      ]
    },
    {
      id: 'technical',
      title: 'المشاكل التقنية',
      icon: '🔧',
      questions: [
        {
          question: 'التطبيق لا يعمل بشكل صحيح',
          answer: 'جرب إعادة تشغيل التطبيق أو إعادة تشغيل الهاتف. إذا استمرت المشكلة، تواصل معنا عبر خدمة العملاء.'
        },
        {
          question: 'لا يمكنني تحديد موقعي',
          answer: 'تأكد من تفعيل خدمة الموقع في إعدادات الهاتف ومنح التطبيق الإذن للوصول للموقع.'
        },
        {
          question: 'مشاكل في عملية الدفع',
          answer: 'تأكد من صحة بيانات البطاقة أو جرب طريقة دفع أخرى. في حالة استمرار المشكلة، تواصل مع خدمة العملاء.'
        }
      ]
    }
  ];

  const contactMethods = [
    {
      icon: Phone,
      title: 'اتصال مباشر',
      description: 'متاح 24/7',
      contact: '+970-59-FAWRI-00',
      action: 'اتصل الآن',
      bgColor: 'from-green-600 to-emerald-700'
    },
    {
      icon: MessageCircle,
      title: 'دردشة مباشرة',
      description: 'رد فوري',
      contact: 'دعم فوري',
      action: 'ابدأ المحادثة',
      bgColor: 'from-blue-600 to-indigo-700'
    },
    {
      icon: Mail,
      title: 'البريد الإلكتروني',
      description: 'رد خلال 24 ساعة',
      contact: 'support@fawri.ps',
      action: 'أرسل إيميل',
      bgColor: 'from-purple-600 to-purple-800'
    }
  ];

  const filteredQuestions = faqCategories.map(category => ({
    ...category,
    questions: category.questions.filter(q => 
      searchQuery === '' || 
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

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
                <img src={logoImage} alt="فوري | FAWRI" className="relative h-10 w-10 object-contain" />
              </div>
              <div>
                <h1 className="text-xl bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent font-bold">
                  المساعدة والدعم
                </h1>
                <p className="text-gray-400 text-sm">نحن هنا لمساعدتك</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-full flex items-center justify-center mx-auto mb-6">
            <HelpCircle className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl text-white mb-4 font-bold">
            🆘 كيف يمكننا مساعدتك؟
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            ابحث في الأسئلة الشائعة أو تواصل معنا مباشرة للحصول على المساعدة
          </p>
        </div>

        {/* Search Bar */}
        <Card className="border-0 glass-dark shadow-2xl mb-8">
          <CardContent className="p-6">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="ابحث عن إجابة لسؤالك..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 glass-dark border-gray-600 text-white text-lg"
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* FAQ Section */}
          <div className="lg:col-span-2">
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-2xl">📚 الأسئلة الشائعة</CardTitle>
                <CardDescription className="text-gray-400">
                  إجابات للأسئلة الأكثر شيوعاً
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredQuestions.length > 0 ? (
                  <Accordion type="single" collapsible className="space-y-4">
                    {filteredQuestions.map((category) => (
                      <div key={category.id}>
                        <h3 className="text-lg text-white mb-4 flex items-center">
                          <span className="text-2xl mr-3">{category.icon}</span>
                          {category.title}
                        </h3>
                        {category.questions.map((faq, index) => (
                          <AccordionItem 
                            key={`${category.id}-${index}`} 
                            value={`${category.id}-${index}`}
                            className="glass rounded-lg mb-2 border-gray-700"
                          >
                            <AccordionTrigger className="text-white hover:text-orange-400 px-4 py-3">
                              {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-gray-300 px-4 pb-4 leading-relaxed">
                              {faq.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </div>
                    ))}
                  </Accordion>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-xl text-white mb-2">لم نجد نتائج</h3>
                    <p className="text-gray-400">جرب كلمات بحث مختلفة أو تواصل معنا مباشرة</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Contact Methods */}
          <div className="space-y-6">
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-xl">📞 تواصل معنا</CardTitle>
                <CardDescription className="text-gray-400">
                  اختر الطريقة المناسبة للتواصل
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {contactMethods.map((method, index) => (
                  <Card key={index} className="border-0 glass cursor-pointer hover:scale-105 transition-transform duration-300">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-4 space-x-reverse mb-3">
                        <div className={`w-12 h-12 bg-gradient-to-r ${method.bgColor} rounded-xl flex items-center justify-center`}>
                          <method.icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-white font-semibold">{method.title}</h4>
                          <p className="text-gray-400 text-sm">{method.description}</p>
                        </div>
                      </div>
                      <div className="text-gray-300 text-sm mb-3">{method.contact}</div>
                      <Button className={`w-full bg-gradient-to-r ${method.bgColor} border-0`}>
                        {method.action}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>

            {/* Quick Links */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-xl">🔗 روابط مفيدة</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { icon: Video, text: 'شروحات فيديو', badge: 'جديد' },
                  { icon: FileText, text: 'دليل المستخدم', badge: null },
                  { icon: Users, text: 'مجتمع فوري', badge: null },
                  { icon: MessageCircle, text: 'منتدى الدعم', badge: null }
                ].map((link, index) => (
                  <div key={index} className="flex items-center justify-between p-3 glass rounded-lg hover:bg-gray-800/50 cursor-pointer transition-colors">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <link.icon className="w-5 h-5 text-orange-500" />
                      <span className="text-white">{link.text}</span>
                    </div>
                    {link.badge && (
                      <Badge className="bg-orange-500 text-white">
                        {link.badge}
                      </Badge>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Emergency Contact */}
            <Card className="border-0 glass-dark shadow-2xl border-red-500/30">
              <CardHeader>
                <CardTitle className="text-red-400 text-xl">🚨 طوارئ</CardTitle>
                <CardDescription className="text-gray-400">
                  للحالات الطارئة فقط
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full bg-gradient-to-r from-red-600 to-red-800 border-0 text-white">
                  <Phone className="w-4 h-4 mr-2" />
                  اتصال طوارئ
                </Button>
                <p className="text-gray-500 text-xs mt-2 text-center">
                  متاح 24/7 للحالات الطارئة
                </p>
              </CardContent>
            </Card>
          </div>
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