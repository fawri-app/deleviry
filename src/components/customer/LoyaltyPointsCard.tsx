import { useLanguage } from '../LanguageContext';
import { Award, Gift, Star, TrendingUp, ShoppingCart, Clock } from 'lucide-react';

interface LoyaltyPointsCardProps {
  points: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  onRedeemPoints?: () => void;
  onViewHistory?: () => void;
}

export function LoyaltyPointsCard({ 
  points, 
  tier, 
  onRedeemPoints, 
  onViewHistory 
}: LoyaltyPointsCardProps) {
  const { t, language } = useLanguage();

  const getTierInfo = (tier: string) => {
    switch (tier) {
      case 'bronze':
        return {
          name: 'برونزي',
          color: 'from-amber-700 to-amber-600',
          icon: Star,
          nextLevel: 1000,
          benefits: ['5% خصم', 'شحن مجاني']
        };
      case 'silver':
        return {
          name: 'فضي',
          color: 'from-gray-400 to-gray-500',
          icon: Award,
          nextLevel: 2500,
          benefits: ['10% خصم', 'شحن مجاني', 'دعم أولوية']
        };
      case 'gold':
        return {
          name: 'ذهبي',
          color: 'from-yellow-500 to-yellow-600',
          icon: Gift,
          nextLevel: 5000,
          benefits: ['15% خصم', 'شحن مجاني', 'دعم VIP', 'هدايا شهرية']
        };
      case 'platinum':
        return {
          name: 'بلاتيني',
          color: 'from-purple-500 to-purple-600',
          icon: TrendingUp,
          nextLevel: 10000,
          benefits: ['20% خصم', 'شحن مجاني', 'دعم 24/7', 'هدايا أسبوعية', 'خصومات حصرية']
        };
      default:
        return {
          name: 'برونزي',
          color: 'from-amber-700 to-amber-600',
          icon: Star,
          nextLevel: 1000,
          benefits: ['5% خصم', 'شحن مجاني']
        };
    }
  };

  const tierInfo = getTierInfo(tier);
  const TierIcon = tierInfo.icon;
  const progressToNext = Math.min((points / tierInfo.nextLevel) * 100, 100);

  return (
    <div className={`relative group ${language === 'ar' || language === 'he' ? 'direction-rtl' : ''}`}>
      {/* Background Gradient */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-red-500 rounded-3xl blur opacity-60 group-hover:opacity-80 transition-opacity"></div>
      
      <div className="relative bg-black/80 backdrop-blur-xl rounded-3xl p-6 border border-white/10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`bg-gradient-to-r ${tierInfo.color} p-3 rounded-2xl`}>
              <TierIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">{t('loyalty_points')}</h3>
              <p className="text-gray-400 text-sm">{tierInfo.name}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">{points.toLocaleString()}</div>
            <div className="text-sm text-gray-400">{t('points')}</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-400">{t('next_level')}</span>
            <span className="text-sm text-gray-400">{tierInfo.nextLevel.toLocaleString()}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-full bg-gradient-to-r ${tierInfo.color} transition-all duration-500 ease-out`}
              style={{ width: `${progressToNext}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {tierInfo.nextLevel - points > 0 
              ? `${(tierInfo.nextLevel - points).toLocaleString()} نقطة للمستوى التالي`
              : 'تم الوصول للحد الأقصى'
            }
          </p>
        </div>

        {/* Benefits */}
        <div className="mb-6">
          <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
            <Gift className="w-4 h-4 text-primary" />
            المزايا الحالية
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {tierInfo.benefits.map((benefit, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-gray-300">
                <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                {benefit}
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onRedeemPoints}
            className="bg-gradient-to-r from-primary to-red-500 hover:from-red-500 hover:to-red-600 text-white px-4 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
          >
            <ShoppingCart className="w-4 h-4" />
            {t('redeem_points')}
          </button>
          
          <button
            onClick={onViewHistory}
            className="bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-primary/50 px-4 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2"
          >
            <Clock className="w-4 h-4" />
            السجل
          </button>
        </div>

        {/* Quick Stats */}
        <div className="mt-6 pt-6 border-t border-white/10">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-lg font-bold text-white">12</div>
              <div className="text-xs text-gray-400">رحلات هذا الشهر</div>
            </div>
            <div>
              <div className="text-lg font-bold text-white">₪245</div>
              <div className="text-xs text-gray-400">مدخرات الخصومات</div>
            </div>
            <div>
              <div className="text-lg font-bold text-white">4.9</div>
              <div className="text-xs text-gray-400">تقييمك</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}