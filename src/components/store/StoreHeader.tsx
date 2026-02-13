import { Star, MapPin, Phone, MessageSquare } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { useLanguage } from '../LanguageContext';

interface StoreHeaderProps {
  store: any;
  onCall: () => void;
  onChat: () => void;
}

export function StoreHeader({ store, onCall, onChat }: StoreHeaderProps) {
  const { t } = useLanguage();

  return (
    <div className="relative h-64 overflow-hidden">
      <ImageWithFallback
        src={store.image}
        alt={store.name}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
      <div className="absolute bottom-6 left-6 right-6 text-white">
        <div className="flex items-center space-x-4 space-x-reverse">
          <Avatar className="w-16 h-16 border-4 border-white">
            <AvatarImage src={store.logo} alt={store.name} />
            <AvatarFallback>ST</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="text-2xl mb-1">{store.name}</h1>
            <div className="flex items-center space-x-4 space-x-reverse text-sm">
              <div className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 fill-current" />
                <span className="mr-1">{store.rating}</span>
                <span>({store.reviews} تقييم)</span>
              </div>
              <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {store.location}
              </div>
              <Badge className="bg-green-500 text-white">
                {store.isOnline ? t('online') : t('offline')}
              </Badge>
            </div>
          </div>
          <div className="flex space-x-2 space-x-reverse">
            <Button size="sm" onClick={onCall} className="bg-blue-600 hover:bg-blue-700">
              <Phone className="w-4 h-4" />
            </Button>
            <Button size="sm" onClick={onChat} variant="outline" className="border-white text-white hover:bg-white hover:text-black">
              <MessageSquare className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}