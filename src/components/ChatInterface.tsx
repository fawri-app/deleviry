import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Send, Phone, Video, MapPin, Paperclip, Smile, MoreVertical } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { useLanguage } from './LanguageContext';
import logoImage from 'figma:asset/c1ce051d1a2737d8ce7d1fb1c9b25cd4d6eaf901.png';

interface ChatInterfaceProps {
  storeId: string;
  storeName: string;
  onNavigateBack: () => void;
}

interface Message {
  id: number;
  sender: 'user' | 'merchant';
  content: string;
  timestamp: string;
  type: 'text' | 'image' | 'location';
}

export function ChatInterface({ storeId, storeName, onNavigateBack }: ChatInterfaceProps) {
  const { t } = useLanguage();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: 'merchant',
      content: 'أهلاً وسهلاً! كيف يمكنني مساعدتك اليوم؟',
      timestamp: '10:30',
      type: 'text'
    },
    {
      id: 2,
      sender: 'user',
      content: 'مرحباً، أريد الاستفسار عن iPhone 15 Pro Max',
      timestamp: '10:32',
      type: 'text'
    },
    {
      id: 3,
      sender: 'merchant',
      content: 'بالطبع! الهاتف متوفر حالياً بسعر 5200 شيكل مع خصم 5%. هل تريد معرفة المزيد من التفاصيل؟',
      timestamp: '10:33',
      type: 'text'
    }
  ]);
  const [isOnline, setIsOnline] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (message.trim()) {
      const newMessage: Message = {
        id: messages.length + 1,
        sender: 'user',
        content: message,
        timestamp: new Date().toLocaleTimeString('ar-PS', { hour: '2-digit', minute: '2-digit' }),
        type: 'text'
      };
      setMessages([...messages, newMessage]);
      setMessage('');

      // Simulate merchant response
      setTimeout(() => {
        const merchantResponse: Message = {
          id: messages.length + 2,
          sender: 'merchant',
          content: 'شكراً لك على رسالتك. سأجيبك في أقرب وقت ممكن.',
          timestamp: new Date().toLocaleTimeString('ar-PS', { hour: '2-digit', minute: '2-digit' }),
          type: 'text'
        };
        setMessages(prev => [...prev, merchantResponse]);
      }, 1000);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCall = () => {
    window.open('tel:+970-59-123-4567', '_self');
  };

  const handleVideoCall = () => {
    console.log('Starting video call...');
  };

  return (
    <div className="h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4 space-x-reverse">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onNavigateBack}
                className="text-gray-600 hover:text-gray-800"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                رجوع
              </Button>
              <img src={logoImage} alt="فوري | FAWRI" className="h-8" />
            </div>
            <div className="flex items-center space-x-3 space-x-reverse">
              <Avatar className="w-10 h-10">
                <AvatarImage src="https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=100&h=100&fit=crop" />
                <AvatarFallback>ST</AvatarFallback>
              </Avatar>
              <div className="hidden sm:block">
                <h2 className="text-sm">{storeName}</h2>
                <div className="flex items-center text-xs">
                  <div className={`w-2 h-2 rounded-full mr-1 ${isOnline ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                  {isOnline ? t('merchant_online') : t('merchant_offline')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  msg.sender === 'user' 
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white' 
                    : 'bg-white border border-gray-200 text-gray-800'
                }`}>
                  <p className="text-sm">{msg.content}</p>
                  <p className={`text-xs mt-1 ${msg.sender === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                    {msg.timestamp}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex justify-center space-x-4 space-x-reverse">
            <Button variant="outline" size="sm" onClick={handleCall}>
              <Phone className="w-4 h-4 mr-2" />
              {t('call_now')}
            </Button>
            <Button variant="outline" size="sm" onClick={handleVideoCall}>
              <Video className="w-4 h-4 mr-2" />
              {t('video_call')}
            </Button>
            <Button variant="outline" size="sm">
              <MapPin className="w-4 h-4 mr-2" />
              {t('send_location')}
            </Button>
          </div>
        </div>
      </div>

      {/* Message Input */}
      <div className="bg-white border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-2 space-x-reverse">
            <Button variant="outline" size="sm" className="p-2">
              <Paperclip className="w-4 h-4" />
            </Button>
            <div className="flex-1 relative">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={t('type_message')}
                className="pl-10 h-10"
              />
              <Button 
                variant="ghost" 
                size="sm" 
                className="absolute left-2 top-1/2 transform -translate-y-1/2 p-1"
              >
                <Smile className="w-4 h-4" />
              </Button>
            </div>
            <Button 
              onClick={handleSendMessage}
              disabled={!message.trim()}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 p-2"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}