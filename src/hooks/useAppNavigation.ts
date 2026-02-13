import { useState, useCallback, useMemo } from 'react';
import { AppState, UserType, ChatData, AppNavigationHandlers } from '../types/app';

export function useAppNavigation() {
  const [currentView, setCurrentView] = useState<AppState>('auth-selection');
  const [userType, setUserType] = useState<UserType>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [chatData, setChatData] = useState<ChatData | null>(null);

  const handlers: AppNavigationHandlers = useMemo(() => ({
    handleUserTypeSelection: (type: 'customer' | 'driver' | 'merchant' | 'developer') => {
      setUserType(type);
      if (type === 'customer') {
        setCurrentView('customer-auth');
      } else if (type === 'driver') {
        setCurrentView('driver-auth');
      } else if (type === 'merchant') {
        setCurrentView('merchant-auth');
      } else if (type === 'developer') {
        setCurrentView('developer-dashboard');
        setIsAuthenticated(true); // Developers bypass auth for demo
      }
    },

    handleAuthSuccess: () => {
      setIsAuthenticated(true);
      if (userType === 'customer') {
        setCurrentView('customer-dashboard');
      } else if (userType === 'driver') {
        setCurrentView('driver-dashboard');
      } else if (userType === 'merchant') {
        setCurrentView('merchant-dashboard');
      } else if (userType === 'developer') {
        setCurrentView('developer-dashboard');
      }
    },

    handleBackToSelection: () => {
      setCurrentView('auth-selection');
      setUserType(null);
      setIsAuthenticated(false);
    },

    handleNavigateToMarketplace: () => {
      setCurrentView('marketplace');
    },

    handleNavigateToStore: (storeId: string) => {
      setSelectedStoreId(storeId);
      setCurrentView('store-page');
    },

    handleStartChat: (storeId: string, storeName: string) => {
      setChatData({ storeId, storeName });
      setCurrentView('chat');
    },

    handleNavigateBack: () => {
      if (userType === 'customer') {
        setCurrentView('customer-dashboard');
      } else if (userType === 'driver') {
        setCurrentView('driver-dashboard');
      } else if (userType === 'merchant') {
        setCurrentView('merchant-dashboard');
      } else if (userType === 'developer') {
        setCurrentView('developer-dashboard');
      }
    },

    handleBackToMarketplace: () => {
      setCurrentView('marketplace');
    },

    handleLogout: () => {
      setCurrentView('auth-selection');
      setUserType(null);
      setIsAuthenticated(false);
      setSelectedStoreId(null);
      setChatData(null);
    },

    handleNavigateToAirportService: () => {
      setCurrentView('airport-service');
    },

    handleNavigateToSmartTransport: () => {
      setCurrentView('smart-transport');
    },

    handleNavigateToDeliveryService: () => {
      setCurrentView('delivery-service');
    },

    handleNavigateToBorderCrossing: () => {
      setCurrentView('border-crossing');
    },

    handleNavigateToSpecialMerchant: () => {
      setCurrentView('special-merchant');
    },

    handleNavigateToSettings: () => {
      setCurrentView('settings');
    },

    handleNavigateToHelp: () => {
      setCurrentView('help');
    },
    
    setUserType: (type: UserType) => {
      setUserType(type);
    }
  }), [userType]);

  return useMemo(() => ({
    currentView,
    userType,
    isAuthenticated,
    selectedStoreId,
    chatData,
    ...handlers
  }), [currentView, userType, isAuthenticated, selectedStoreId, chatData, handlers]);
}