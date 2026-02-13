import { Clock, Truck, Shield, Phone, MessageSquare } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { useLanguage } from '../LanguageContext';

interface StoreSidebarProps {
  store: any;
  onCall: () => void;
  onChat: () => void;
}

export function StoreSidebar({ store, onCall, onChat }: StoreSidebarProps) {
  const { t } = useLanguage();

  return (
    <Card className="border-0 bg-white/80 backdrop-blur-sm shadow-xl">
      <CardHeader>
        <CardTitle className="text-lg">معلومات المتجر</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-gray-600">{store.description}</p>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center text-sm">
            <Clock className="w-4 h-4 mr-2 text-blue-600" />
            <span>وقت الاستجابة: {store.responseTime}</span>
          </div>
          <div className="flex items-center text-sm">
            <Truck className="w-4 h-4 mr-2 text-green-600" />
            <span>التوصيل: {store.deliveryTime}</span>
          </div>
          <div className="flex items-center text-sm">
            <Shield className="w-4 h-4 mr-2 text-purple-600" />
            <span>الحد الأدنى: {store.minOrder} ₪</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {store.categories?.map((category: string, index: number) => (
            <Badge key={index} variant="outline" className="text-xs">
              {category}
            </Badge>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2">
          <Button 
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
            onClick={onCall}
          >
            <Phone className="w-4 h-4 mr-2" />
            {t('call_now')}
          </Button>
          <Button 
            variant="outline"
            onClick={onChat}
          >
            <MessageSquare className="w-4 h-4 mr-2" />
            {t('chat_with_seller')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}