import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Search, Send, Phone, Video, MoreVertical, ArrowLeft, Image as ImageIcon, Smile, Paperclip, Users } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { Card, CardContent } from '../ui/card';
import { useLanguage } from '../LanguageContext';
import { ScrollArea } from '../ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { apiHelpers } from '../../utils/supabase/client';
import { toast } from 'sonner@2.0.3';
import { projectId } from '../../utils/supabase/info';

interface ChatSystemProps {
  currentUserId: string;
  currentUserName: string;
  currentUserType: 'customer' | 'driver' | 'merchant';
}

interface Conversation {
  id: string;
  participants: Array<{
    userId: string;
    name: string;
    userType: string;
    avatar: string | null;
  }>;
  lastMessage: string | null;
  lastMessageTime: string;
  unreadCount: Record<string, number>;
  createdAt: string;
  updatedAt: string;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  type: 'text' | 'image';
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  readBy: string[];
}

interface User {
  userId: string;
  name: string;
  email: string;
  userType: string;
  avatar: string | null;
}

export function ChatSystem({ currentUserId, currentUserName, currentUserType }: ChatSystemProps) {
  const { t, language, dir } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [showNewChat, setShowNewChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [totalUnread, setTotalUnread] = useState(0);
  const [polling, setPolling] = useState<NodeJS.Timeout | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Welcome notification for first-time users
  useEffect(() => {
    const hasSeenChatWelcome = localStorage.getItem('fawri-chat-welcome');
    if (!hasSeenChatWelcome) {
      setTimeout(() => {
        toast.success(
          language === 'ar' 
            ? '💬 مرحباً! يمكنك الآن استخدام الدردشة الفورية للتواصل مع السائقين والتجار'
            : language === 'he'
            ? '💬 שלום! כעת תוכל להשתמש בצ\'אט המיידי כדי לתקשר עם נהגים וסוחרים'
            : '💬 Welcome! You can now use instant chat to communicate with drivers and merchants',
          { duration: 6000 }
        );
        localStorage.setItem('fawri-chat-welcome', 'true');
      }, 3000);
    }
  }, [language]);

  // Load conversations
  const loadConversations = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a7c3985e/chat/conversations`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('fawri-session') ? JSON.parse(localStorage.getItem('fawri-session')!).access_token : ''}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setConversations(data.conversations || []);
        
        // Calculate total unread
        const unread = (data.conversations || []).reduce((sum: number, conv: Conversation) => 
          sum + (conv.unreadCount[currentUserId] || 0), 0
        );
        setTotalUnread(unread);
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
  };

  // Load messages for active conversation
  const loadMessages = async (conversationId: string) => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a7c3985e/chat/messages/${conversationId}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('fawri-session') ? JSON.parse(localStorage.getItem('fawri-session')!).access_token : ''}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
        
        // Mark as read
        await markAsRead(conversationId);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoading(false);
    }
  };

  // Mark conversation as read
  const markAsRead = async (conversationId: string) => {
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a7c3985e/chat/mark-read`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('fawri-session') ? JSON.parse(localStorage.getItem('fawri-session')!).access_token : ''}`
          },
          body: JSON.stringify({ conversationId })
        }
      );
      
      // Refresh conversations to update unread counts
      loadConversations();
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!messageInput.trim() || !activeConversation) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a7c3985e/chat/send`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('fawri-session') ? JSON.parse(localStorage.getItem('fawri-session')!).access_token : ''}`
          },
          body: JSON.stringify({
            conversationId: activeConversation.id,
            content: messageInput,
            type: 'text'
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, data.message]);
        setMessageInput('');
        
        // Update conversation in list
        setConversations(prev => 
          prev.map(conv => conv.id === activeConversation.id ? data.conversation : conv)
        );
      } else {
        toast.error(t('error_occurred'));
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error(t('error_occurred'));
    }
  };

  // Search users
  const searchUsers = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a7c3985e/chat/search-users?q=${encodeURIComponent(query)}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('fawri-session') ? JSON.parse(localStorage.getItem('fawri-session')!).access_token : ''}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.users || []);
      }
    } catch (error) {
      console.error('Error searching users:', error);
    }
  };

  // Start new conversation
  const startConversation = async (user: User) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a7c3985e/chat/conversation`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('fawri-session') ? JSON.parse(localStorage.getItem('fawri-session')!).access_token : ''}`
          },
          body: JSON.stringify({ participantId: user.userId })
        }
      );

      if (response.ok) {
        const data = await response.json();
        setActiveConversation(data.conversation);
        setShowNewChat(false);
        loadMessages(data.conversation.id);
        loadConversations();
      }
    } catch (error) {
      console.error('Error starting conversation:', error);
      toast.error(t('error_occurred'));
    }
  };

  // Load conversations on mount and when dialog opens
  useEffect(() => {
    if (isOpen) {
      loadConversations();
      
      // Poll for new messages every 5 seconds
      const interval = setInterval(() => {
        loadConversations();
        if (activeConversation) {
          loadMessages(activeConversation.id);
        }
      }, 5000);
      
      setPolling(interval);
      
      return () => {
        if (interval) clearInterval(interval);
      };
    } else {
      if (polling) {
        clearInterval(polling);
        setPolling(null);
      }
    }
  }, [isOpen, activeConversation?.id]);

  // Show welcome message on first load
  useEffect(() => {
    const hasSeenChatWelcome = localStorage.getItem('fawri_chat_welcome_seen');
    if (!hasSeenChatWelcome) {
      setTimeout(() => {
        toast.success(
          language === 'ar' ? '💬 نظام الدردشة الفورية متاح الآن! انقر على الأيقونة في الأسفل للبدء' :
          language === 'he' ? '💬 מערכת הצ\'אט המיידי זמינה כעת! לחץ על האייקון למטה כדי להתחיל' :
          '💬 Live Chat system is now available! Click the icon below to start',
          { duration: 6000 }
        );
        localStorage.setItem('fawri_chat_welcome_seen', 'true');
      }, 3000);
    }
    
    // Load conversations periodically even when closed to update unread count
    const pollInterval = setInterval(() => {
      loadConversations();
    }, 10000); // Every 10 seconds
    
    return () => clearInterval(pollInterval);
  }, [language]);

  // Get other participant in conversation
  const getOtherParticipant = (conversation: Conversation) => {
    return conversation.participants.find(p => p.userId !== currentUserId);
  };

  // Get user type color
  const getUserTypeColor = (userType: string) => {
    switch (userType) {
      case 'driver': return 'bg-blue-500';
      case 'merchant': return 'bg-purple-500';
      case 'customer': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  // Get user type label
  const getUserTypeLabel = (userType: string) => {
    switch (userType) {
      case 'driver': return t('driver');
      case 'merchant': return t('merchant');
      case 'customer': return t('customer');
      default: return userType;
    }
  };

  // Format timestamp
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) {
      const minutes = Math.floor(diff / (1000 * 60));
      return `${minutes} ${language === 'ar' ? 'د' : 'min'}`;
    } else if (hours < 24) {
      return date.toLocaleTimeString(language === 'ar' ? 'ar-PS' : 'en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } else {
      return date.toLocaleDateString(language === 'ar' ? 'ar-PS' : 'en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
  };

  return (
    <>
      {/* Floating Chat Button - FAWRI Enhanced Design - Moved Higher to Avoid Conflicts */}
      <div 
        className={`fixed bottom-24 z-50 group ${dir === 'rtl' ? 'left-4 sm:left-6 md:left-8' : 'right-4 sm:right-6 md:right-8'}`} 
        dir={dir}
      >
        {/* Outer Glow Effect - FAWRI Orange/Red Theme */}
        <div className="absolute -inset-3 bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 rounded-full blur-2xl opacity-50 group-hover:opacity-75 animate-pulse transition-opacity duration-500"></div>
        
        {/* Main Button Container */}
        <div className="relative flex items-center gap-2 sm:gap-3">
          {/* Text Label - Desktop Only, Always Visible */}
          <div 
            className={`hidden lg:flex items-center bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 text-white px-5 py-3 rounded-full shadow-2xl hover:shadow-orange-500/60 transition-all duration-300 group-hover:scale-105 border-2 border-orange-400/30 cursor-pointer ${dir === 'rtl' ? 'ml-2' : 'mr-2'}`}
            onClick={() => setIsOpen(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsOpen(true); }}
          >
            <MessageCircle className={`h-5 w-5 animate-pulse ${dir === 'rtl' ? 'ml-2' : 'mr-2'}`} />
            <span className="font-bold text-base whitespace-nowrap">
              {language === 'ar' ? 'دردشة فوري' : 
               language === 'he' ? 'צ\'אט פאורי' : 
               'FAWRI Chat'}
            </span>
            {totalUnread > 0 && (
              <Badge className={`h-6 min-w-6 px-2 rounded-full flex items-center justify-center bg-white text-orange-600 font-black shadow-lg animate-bounce ${dir === 'rtl' ? 'mr-3' : 'ml-3'}`}>
                {totalUnread > 99 ? '99+' : totalUnread}
              </Badge>
            )}
          </div>

          {/* Mobile/Tablet Tooltip - Shows on hover */}
          <div className={`lg:hidden absolute ${dir === 'rtl' ? 'left-20' : 'right-20'} bottom-0 bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap pointer-events-none z-10`}>
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4" />
              <span className="font-bold text-sm">
                {language === 'ar' ? 'دردشة فوري' : 
                 language === 'he' ? 'צ\'אט פאורי' : 
                 'FAWRI Chat'}
              </span>
              {totalUnread > 0 && (
                <span className="bg-white text-orange-600 px-2 py-0.5 rounded-full text-xs font-bold">
                  {totalUnread}
                </span>
              )}
            </div>
          </div>

          {/* Icon Button - Always Visible - Fully Responsive */}
          <Button
            onClick={() => setIsOpen(true)}
            className="h-14 w-14 sm:h-16 sm:w-16 rounded-full shadow-2xl bg-gradient-to-br from-orange-500 via-red-500 to-orange-600 hover:from-orange-600 hover:via-red-600 hover:to-orange-700 relative transform hover:scale-110 active:scale-95 transition-all duration-300 border-3 sm:border-4 border-white hover:border-orange-200 hover:rotate-12"
            size="icon"
            aria-label={language === 'ar' ? 'فتح الدردشة' : language === 'he' ? 'פתח צ\'אט' : 'Open Chat'}
          >
            {/* Icon with animation */}
            <MessageCircle className="h-7 w-7 sm:h-8 sm:w-8 text-white drop-shadow-2xl group-hover:scale-110 transition-transform duration-300" />
            
            {/* Unread Badge - FAWRI Style */}
            {totalUnread > 0 && (
              <Badge className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 h-7 w-7 sm:h-8 sm:w-8 rounded-full p-0 flex items-center justify-center bg-white text-orange-600 font-black shadow-xl animate-bounce border-2 sm:border-3 border-orange-500 text-xs sm:text-sm">
                {totalUnread > 9 ? '9+' : totalUnread}
              </Badge>
            )}
            
            {/* Ripple Effect */}
            <span className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-300 to-red-400 opacity-0 group-hover:opacity-40 group-hover:scale-150 transition-all duration-500"></span>
          </Button>
        </div>
        
        {/* Pulsing Ring Effect - FAWRI Orange */}
        <div className="absolute inset-0 rounded-full border-3 sm:border-4 border-orange-400 animate-ping opacity-30"></div>
        
        {/* Additional Glow Ring */}
        <div className="absolute -inset-1 rounded-full border-2 border-orange-300/60 opacity-50 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>

      {/* Chat Dialog - FAWRI Style */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl h-[600px] p-0 bg-gradient-to-br from-gray-50 to-orange-50/20" dir={dir} aria-describedby="chat-description">
          <DialogHeader className="sr-only">
            <DialogTitle>{t('messages')}</DialogTitle>
            <DialogDescription id="chat-description">
              {t('chat_description') || 'Send and receive messages with other users'}
            </DialogDescription>
          </DialogHeader>
          
          {/* Visual Header with FAWRI Branding */}
          <div className="bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 px-6 py-4 flex items-center justify-between border-b-4 border-orange-600">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <MessageCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  {language === 'ar' ? '💬 دردشة فوري' : 
                   language === 'he' ? '💬 צ\'אט פאורי' : 
                   '💬 FAWRI Chat'}
                </h2>
                <p className="text-xs text-orange-100">
                  {language === 'ar' ? 'تواصل مباشر وآمن' : 
                   language === 'he' ? 'תקשורת ישירה ומאובטחת' : 
                   'Direct & Secure Messaging'}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 rounded-full"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <div className="flex h-full">
            {/* Sidebar - Conversations List */}
            {!activeConversation && (
              <div className="w-full md:w-80 border-r border-gray-200 flex flex-col bg-white">
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg">{t('messages')}</h2>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowNewChat(!showNewChat)}
                    >
                      <Users className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {showNewChat ? (
                    <div className="space-y-2">
                      <Input
                        placeholder={t('search_users')}
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          searchUsers(e.target.value);
                        }}
                        className="w-full"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setShowNewChat(false);
                          setSearchQuery('');
                          setSearchResults([]);
                        }}
                        className="w-full"
                      >
                        {t('cancel')}
                      </Button>
                    </div>
                  ) : (
                    <Input
                      placeholder={t('search')}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full"
                      prefix={<Search className="h-4 w-4 text-gray-400" />}
                    />
                  )}
                </div>

                <ScrollArea className="flex-1">
                  {showNewChat ? (
                    // Search Results
                    <div className="p-2">
                      {searchResults.length === 0 && searchQuery && (
                        <div className="text-center py-8 text-gray-500">
                          {t('no_results')}
                        </div>
                      )}
                      {searchResults.map((user) => (
                        <button
                          key={user.userId}
                          onClick={() => startConversation(user)}
                          className="w-full p-3 hover:bg-gray-50 rounded-lg flex items-center space-x-3 space-x-reverse text-right transition-colors"
                        >
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={user.avatar || undefined} />
                            <AvatarFallback className={getUserTypeColor(user.userType)}>
                              {user.name.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="truncate">{user.name}</p>
                              <Badge variant="outline" className="text-xs">
                                {getUserTypeLabel(user.userType)}
                              </Badge>
                            </div>
                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    // Conversations List
                    <div className="p-2">
                      {conversations.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          {t('no_conversations')}
                        </div>
                      )}
                      {conversations
                        .filter(conv => {
                          if (!searchQuery) return true;
                          const other = getOtherParticipant(conv);
                          return other?.name.toLowerCase().includes(searchQuery.toLowerCase());
                        })
                        .map((conversation) => {
                          const other = getOtherParticipant(conversation);
                          const unread = conversation.unreadCount[currentUserId] || 0;
                          
                          return (
                            <button
                              key={conversation.id}
                              onClick={() => {
                                setActiveConversation(conversation);
                                loadMessages(conversation.id);
                              }}
                              className="w-full p-3 hover:bg-gray-50 rounded-lg flex items-center space-x-3 space-x-reverse text-right transition-colors"
                            >
                              <div className="relative">
                                <Avatar className="h-12 w-12">
                                  <AvatarImage src={other?.avatar || undefined} />
                                  <AvatarFallback className={getUserTypeColor(other?.userType || '')}>
                                    {other?.name.charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                {unread > 0 && (
                                  <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                                    {unread > 9 ? '9+' : unread}
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                  <p className="truncate font-medium">{other?.name}</p>
                                  <span className="text-xs text-gray-500">
                                    {formatTime(conversation.lastMessageTime)}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-500 truncate">
                                  {conversation.lastMessage || t('no_messages')}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                    </div>
                  )}
                </ScrollArea>
              </div>
            )}

            {/* Main Chat Area */}
            {activeConversation && (
              <div className="flex-1 flex flex-col bg-gradient-to-br from-blue-50 to-purple-50">
                {/* Chat Header */}
                <div className="bg-white border-b border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setActiveConversation(null);
                          setMessages([]);
                        }}
                        className="md:hidden"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </Button>
                      
                      {(() => {
                        const other = getOtherParticipant(activeConversation);
                        return (
                          <>
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={other?.avatar || undefined} />
                              <AvatarFallback className={getUserTypeColor(other?.userType || '')}>
                                {other?.name.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{other?.name}</p>
                              <Badge variant="outline" className="text-xs">
                                {getUserTypeLabel(other?.userType || '')}
                              </Badge>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                    
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Button variant="ghost" size="sm">
                        <Phone className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Video className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  {loading ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center text-gray-500">{t('loading')}</div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          {t('no_messages_start')}
                        </div>
                      )}
                      {messages.map((message) => {
                        const isOwn = message.senderId === currentUserId;
                        return (
                          <div
                            key={message.id}
                            className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg shadow-md ${
                                isOwn
                                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white'
                                  : 'bg-white border border-gray-200 text-gray-800'
                              }`}
                            >
                              <p className="text-sm break-words">{message.content}</p>
                              <p
                                className={`text-xs mt-1 ${
                                  isOwn ? 'text-orange-100' : 'text-gray-500'
                                }`}
                              >
                                {formatTime(message.timestamp)}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </ScrollArea>

                {/* Message Input */}
                <div className="bg-white border-t border-gray-200 p-4">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Button variant="outline" size="sm" className="p-2">
                      <Paperclip className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" className="p-2">
                      <ImageIcon className="h-4 w-4" />
                    </Button>
                    <div className="flex-1 relative">
                      <Input
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage();
                          }
                        }}
                        placeholder={t('type_message')}
                        className="pr-10"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute left-2 top-1/2 transform -translate-y-1/2 p-1"
                      >
                        <Smile className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button
                      onClick={sendMessage}
                      disabled={!messageInput.trim()}
                      className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 p-2 shadow-lg hover:shadow-orange-500/50 transition-all"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Empty State (Desktop) */}
            {!activeConversation && (
              <div className="hidden md:flex flex-1 items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
                <div className="text-center text-gray-500">
                  <MessageCircle className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg">{t('select_conversation')}</p>
                  <p className="text-sm mt-2">{t('start_chatting')}</p>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
