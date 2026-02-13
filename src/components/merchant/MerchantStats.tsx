import { DollarSign, ShoppingCart, Package, Users, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '../ui/card';

interface MerchantStatsProps {
  analytics: {
    totalRevenue: number;
    totalOrders: number;
    totalProducts: number;
    totalCustomers: number;
    monthlyGrowth: number;
  };
}

export function MerchantStats({ analytics }: MerchantStatsProps) {
  const stats = [
    {
      title: 'إجمالي المبيعات',
      value: `${analytics.totalRevenue} ₪`,
      icon: DollarSign,
      gradient: 'from-green-500 to-emerald-600',
      growth: `+${analytics.monthlyGrowth}%`
    },
    {
      title: 'إجمالي الطلبات',
      value: analytics.totalOrders.toString(),
      icon: ShoppingCart,
      gradient: 'from-blue-500 to-indigo-600',
      subtitle: 'هذا الشهر'
    },
    {
      title: 'المنتجات',
      value: analytics.totalProducts.toString(),
      icon: Package,
      gradient: 'from-purple-500 to-purple-600',
      subtitle: 'منتج نشط'
    },
    {
      title: 'العملاء',
      value: analytics.totalCustomers.toString(),
      icon: Users,
      gradient: 'from-orange-500 to-red-600',
      subtitle: 'عميل مسجل'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index} className="border-0 glass-dark shadow-2xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{stat.title}</p>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <div className="flex items-center mt-2">
                  {stat.growth && (
                    <>
                      <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                      <span className="text-green-500 text-sm">{stat.growth}</span>
                    </>
                  )}
                  {stat.subtitle && (
                    <p className="text-gray-500 text-sm">{stat.subtitle}</p>
                  )}
                </div>
              </div>
              <div className={`w-12 h-12 bg-gradient-to-r ${stat.gradient} rounded-xl flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}