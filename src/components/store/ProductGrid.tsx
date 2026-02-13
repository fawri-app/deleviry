import { useState } from 'react';
import { Heart, ShoppingCart, Plus, Minus, Star } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { useLanguage } from '../LanguageContext';

interface ProductGridProps {
  products: any[];
  onAddToCart: (product: any) => void;
  onBuyNow: (product: any) => void;
}

export function ProductGrid({ products, onAddToCart, onBuyNow }: ProductGridProps) {
  const { t } = useLanguage();
  const [quantities, setQuantities] = useState<{[key: number]: number}>({});

  const updateQuantity = (productId: number, delta: number) => {
    setQuantities(prev => ({
      ...prev,
      [productId]: Math.max(1, (prev[productId] || 1) + delta)
    }));
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm overflow-hidden">
          <div className="relative">
            <div className="h-48 overflow-hidden">
              <ImageWithFallback
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-3 right-3 w-8 h-8 p-0 bg-white/80 hover:bg-white"
            >
              <Heart className="w-4 h-4" />
            </Button>
            {product.discount > 0 && (
              <Badge className="absolute top-3 left-3 bg-red-500 text-white border-0">
                -{product.discount}%
              </Badge>
            )}
            {!product.inStock && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Badge className="bg-red-500 text-white">
                  {t('out_of_stock')}
                </Badge>
              </div>
            )}
          </div>
          <CardContent className="p-4">
            <h3 className="text-sm mb-2 line-clamp-2 group-hover:text-purple-600 transition-colors">
              {product.name}
            </h3>
            <p className="text-xs text-gray-600 mb-2">{product.category}</p>
            <div className="flex items-center mb-2">
              <Star className="w-3 h-3 text-yellow-500 fill-current" />
              <span className="mr-1 text-xs">{product.rating}</span>
              <span className="text-xs text-gray-500">({product.reviews})</span>
            </div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2 space-x-reverse">
                <span className="text-lg text-purple-600">₪{product.price}</span>
                {product.originalPrice > product.price && (
                  <span className="text-sm text-gray-500 line-through">₪{product.originalPrice}</span>
                )}
              </div>
              {product.inStock && (
                <span className="text-xs text-green-600">{product.stock} متوفر</span>
              )}
            </div>
            
            {product.inStock && (
              <>
                <div className="flex items-center justify-center space-x-2 space-x-reverse mb-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateQuantity(product.id, -1)}
                    className="w-8 h-8 p-0"
                  >
                    <Minus className="w-3 h-3" />
                  </Button>
                  <span className="text-sm w-8 text-center">{quantities[product.id] || 1}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateQuantity(product.id, 1)}
                    className="w-8 h-8 p-0"
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-xs"
                    onClick={() => onAddToCart({...product, quantity: quantities[product.id] || 1})}
                  >
                    <ShoppingCart className="w-3 h-3 mr-1" />
                    {t('add_to_cart')}
                  </Button>
                  <Button 
                    size="sm" 
                    className="text-xs bg-gradient-to-r from-purple-500 to-pink-500"
                    onClick={() => onBuyNow({...product, quantity: quantities[product.id] || 1})}
                  >
                    {t('buy_now')}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}