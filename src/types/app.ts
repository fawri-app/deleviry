export type AppState = 
  | 'auth-selection' 
  | 'demo-accounts'
  | 'customer-auth' 
  | 'driver-auth' 
  | 'merchant-auth' 
  | 'customer-dashboard' 
  | 'driver-dashboard' 
  | 'merchant-dashboard' 
  | 'marketplace' 
  | 'store-page' 
  | 'chat'
  | 'airport-service'
  | 'smart-transport'
  | 'delivery-service'
  | 'border-crossing'
  | 'special-merchant'
  | 'settings'
  | 'help'
  | 'developer-dashboard';

export type UserType = 'customer' | 'driver' | 'merchant' | 'developer' | null;

export interface ChatData {
  storeId: string;
  storeName: string;
}

export interface AppNavigationHandlers {
  handleUserTypeSelection: (type: 'customer' | 'driver' | 'merchant' | 'developer') => void;
  handleAuthSuccess: () => void;
  handleBackToSelection: () => void;
  handleNavigateToMarketplace: () => void;
  handleNavigateToStore: (storeId: string) => void;
  handleStartChat: (storeId: string, storeName: string) => void;
  handleNavigateBack: () => void;
  handleBackToMarketplace: () => void;
  handleLogout: () => void;
  handleNavigateToAirportService: () => void;
  handleNavigateToSmartTransport: () => void;
  handleNavigateToDeliveryService: () => void;
  handleNavigateToBorderCrossing: () => void;
  handleNavigateToSpecialMerchant: () => void;
  handleNavigateToSettings: () => void;
  handleNavigateToHelp: () => void;
}