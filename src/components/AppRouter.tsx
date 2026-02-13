import { AuthSelection } from './AuthSelection';
import { CustomerAuth } from './CustomerAuth';
import { DriverAuth } from './DriverAuth';
import { MerchantAuth } from './MerchantAuth';
import { CustomerDashboard } from './CustomerDashboard';
import { DriverDashboard } from './DriverDashboard';
import { MerchantDashboard } from './MerchantDashboard';
import { MarketplaceDashboard } from './MarketplaceDashboard';
import { StorePage } from './StorePage';
import { ChatInterface } from './ChatInterface';
import { AirportService } from './services/AirportService';
import { SmartTransport } from './services/SmartTransport';
import { DeliveryService } from './services/DeliveryService';
import { BorderCrossing } from './services/BorderCrossing';
import { SpecialMerchantAccess } from './SpecialMerchantAccess';
import { SettingsPage } from './SettingsPage';
import { HelpPage } from './HelpPage';
import { DeveloperDashboard } from './DeveloperDashboard';
import { DemoAccountsGuide } from './DemoAccountsGuide';
import { AppState, UserType, ChatData, AppNavigationHandlers } from '../types/app';

interface AppRouterProps {
  currentView: AppState;
  userType: UserType;
  selectedStoreId: string | null;
  chatData: ChatData | null;
  handlers: AppNavigationHandlers;
}

export function AppRouter({ 
  currentView, 
  userType, 
  selectedStoreId, 
  chatData, 
  handlers 
}: AppRouterProps) {
  switch (currentView) {
    case 'auth-selection':
      return <AuthSelection onSelectUserType={handlers.handleUserTypeSelection} />;
    
    case 'demo-accounts':
      return <DemoAccountsGuide />;
    
    case 'customer-auth':
      return (
        <CustomerAuth 
          onAuthSuccess={handlers.handleAuthSuccess} 
          onBackToSelection={handlers.handleBackToSelection}
        />
      );
    
    case 'driver-auth':
      return (
        <DriverAuth 
          onAuthSuccess={handlers.handleAuthSuccess} 
          onBackToSelection={handlers.handleBackToSelection}
        />
      );
    
    case 'merchant-auth':
      return (
        <MerchantAuth 
          onAuthSuccess={handlers.handleAuthSuccess} 
          onBackToSelection={handlers.handleBackToSelection}
        />
      );
    
    case 'customer-dashboard':
      return (
        <CustomerDashboard 
          onNavigateToMarketplace={handlers.handleNavigateToMarketplace}
          onNavigateToAirportService={handlers.handleNavigateToAirportService}
          onNavigateToSmartTransport={handlers.handleNavigateToSmartTransport}
          onNavigateToDeliveryService={handlers.handleNavigateToDeliveryService}
          onNavigateToBorderCrossing={handlers.handleNavigateToBorderCrossing}
          onNavigateToSpecialMerchant={handlers.handleNavigateToSpecialMerchant}
          onNavigateToSettings={handlers.handleNavigateToSettings}
          onNavigateToHelp={handlers.handleNavigateToHelp}
          onLogout={handlers.handleLogout}
        />
      );
    
    case 'driver-dashboard':
      return (
        <DriverDashboard 
          onLogout={handlers.handleLogout}
          onNavigateToSettings={handlers.handleNavigateToSettings}
          onNavigateToHelp={handlers.handleNavigateToHelp}
        />
      );
    
    case 'merchant-dashboard':
      return (
        <MerchantDashboard 
          onLogout={handlers.handleLogout}
          onNavigateToSettings={handlers.handleNavigateToSettings}
          onNavigateToHelp={handlers.handleNavigateToHelp}
        />
      );
    
    case 'marketplace':
      return (
        <MarketplaceDashboard
          onNavigateToStore={handlers.handleNavigateToStore}
          onNavigateBack={handlers.handleNavigateBack}
          onStartChat={handlers.handleStartChat}
        />
      );
    
    case 'store-page':
      if (!selectedStoreId) return null;
      return (
        <StorePage
          storeId={selectedStoreId}
          onNavigateBack={handlers.handleBackToMarketplace}
          onStartChat={handlers.handleStartChat}
        />
      );
    
    case 'chat':
      if (!chatData) return null;
      return (
        <ChatInterface
          storeId={chatData.storeId}
          storeName={chatData.storeName}
          onNavigateBack={handlers.handleBackToMarketplace}
        />
      );
    
    case 'airport-service':
      return <AirportService onNavigateBack={handlers.handleNavigateBack} />;
    
    case 'smart-transport':
      return <SmartTransport onNavigateBack={handlers.handleNavigateBack} />;
    
    case 'delivery-service':
      return <DeliveryService onNavigateBack={handlers.handleNavigateBack} />;
    
    case 'border-crossing':
      return <BorderCrossing onNavigateBack={handlers.handleNavigateBack} />;
    
    case 'special-merchant':
      return <SpecialMerchantAccess onNavigateBack={handlers.handleNavigateBack} />;
    
    case 'settings':
      return (
        <SettingsPage 
          onNavigateBack={handlers.handleNavigateBack}
          onLogout={handlers.handleLogout}
          userType={userType}
        />
      );
    
    case 'help':
      return <HelpPage onNavigateBack={handlers.handleNavigateBack} />;
    
    case 'developer-dashboard':
      return <DeveloperDashboard onLogout={handlers.handleLogout} />;
    
    default:
      return <AuthSelection onSelectUserType={handlers.handleUserTypeSelection} />;
  }
}