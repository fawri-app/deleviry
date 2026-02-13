import { useState } from 'react';
import { MessageCircle, Phone, Mail, Star, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Textarea } from '../ui/textarea';

interface CustomerMessage {
  id: string;
  customerName: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  type: 'inquiry' | 'complaint' | 'compliment' | 'order_related';
}

interface MessageCenterProps {
  messages: CustomerMessage[];
  onMarkAsRead: (messageId: string) => void;
  onReply: (messageId: string, reply: string) => void;
}

export function MessageCenter({ messages, onMarkAsRead, onReply }: MessageCenterProps) {
  const [replyText, setReplyText] = useState<{ [key: string]: string }>({});
  const [showReply, setShowReply] = useState<{ [key: string]: boolean }>({});

  const getMessageTypeIcon = (type: CustomerMessage['type']) => {
    switch (type) {
      case 'inquiry':
        return '❓';
      case 'complaint':
        return '😞';
      case 'compliment':
        return '⭐';
      case 'order_related':
        return '📦';
      default:
        return '💬';
    }
  };

  const getMessageTypeBadge = (type: CustomerMessage['type']) => {
    switch (type) {
      case 'inquiry':
        return <Badge variant="outline" className="border-blue-500 text-blue-400">استفسار</Badge>;
      case 'complaint':
        return <Badge variant="destructive">شكوى</Badge>;
      case 'compliment':
        return <Badge className="bg-green-500 text-white">إطراء</Badge>;
      case 'order_related':
        return <Badge variant="secondary">متعلق بطلب</Badge>;
      default:
        return <Badge variant="outline">رسالة</Badge>;
    }
  };

  const handleReply = (messageId: string) => {
    const reply = replyText[messageId]?.trim();
    if (reply) {
      onReply(messageId, reply);
      setReplyText(prev => ({ ...prev, [messageId]: '' }));
      setShowReply(prev => ({ ...prev, [messageId]: false }));
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-0 glass-dark shadow-2xl">
        <CardHeader>
          <CardTitle className="text-white text-xl">
            💬 رسائل العملاء ({messages.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 max-h-96 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400">لا توجد رسائل جديدة</p>
            </div>
          ) : (
            messages.map((message) => (
              <Card
                key={message.id}
                className={`border-0 glass transition-all duration-300 ${
                  message.isRead ? '' : 'border border-orange-500/30 shadow-lg'
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start space-x-4 space-x-reverse">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-blue-500 text-white">
                        {message.customerName.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3 space-x-reverse">
                          <span className="text-2xl">{getMessageTypeIcon(message.type)}</span>
                          <h4 className="text-white font-medium">{message.customerName}</h4>
                          {getMessageTypeBadge(message.type)}
                        </div>
                        <div className="flex items-center space-x-2 space-x-reverse text-xs text-gray-400">
                          <Clock className="w-3 h-3" />
                          <span>{message.timestamp.toLocaleTimeString('ar-EG', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}</span>
                        </div>
                      </div>

                      <p className={`mb-3 ${message.isRead ? 'text-gray-400' : 'text-gray-300'}`}>
                        {message.message}
                      </p>

                      <div className="flex items-center space-x-3 space-x-reverse">
                        {!message.isRead && (
                          <Button
                            size="sm"
                            onClick={() => onMarkAsRead(message.id)}
                            className="bg-gradient-to-r from-blue-600 to-indigo-700 border-0"
                          >
                            تم القراءة
                          </Button>
                        )}
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setShowReply(prev => ({ ...prev, [message.id]: !prev[message.id] }))}
                          className="glass-dark border-gray-600 text-gray-300"
                        >
                          <MessageCircle className="w-4 h-4 mr-1" />
                          رد
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          className="glass-dark border-gray-600 text-gray-300"
                        >
                          <Phone className="w-4 h-4 mr-1" />
                          اتصال
                        </Button>
                      </div>

                      {showReply[message.id] && (
                        <div className="mt-4 space-y-3">
                          <Textarea
                            placeholder="اكتب ردك هنا..."
                            value={replyText[message.id] || ''}
                            onChange={(e) => setReplyText(prev => ({ ...prev, [message.id]: e.target.value }))}
                            className="glass-dark border-gray-600 text-white min-h-[80px]"
                          />
                          <div className="flex space-x-2 space-x-reverse">
                            <Button
                              size="sm"
                              onClick={() => handleReply(message.id)}
                              disabled={!replyText[message.id]?.trim()}
                              className="bg-gradient-to-r from-green-600 to-emerald-700 border-0"
                            >
                              إرسال الرد
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setShowReply(prev => ({ ...prev, [message.id]: false }))}
                              className="glass-dark border-gray-600 text-gray-300"
                            >
                              إلغاء
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}