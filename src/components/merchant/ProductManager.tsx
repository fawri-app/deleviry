import { useState } from 'react';
import { Search, Filter, Eye, Edit, Trash2, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { AddProductDialog } from './AddProductDialog';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image: string;
  status: 'active' | 'inactive' | 'out_of_stock';
  rating: number;
  sold: number;
  createdAt: Date;
}

interface ProductManagerProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id' | 'rating' | 'sold' | 'createdAt' | 'status'>) => void;
  onUpdateProduct: (productId: string, updates: Partial<Product>) => void;
  onDeleteProduct: (productId: string) => void;
}

export function ProductManager({ products, onAddProduct, onUpdateProduct, onDeleteProduct }: ProductManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
    (filterStatus === 'all' || product.status === filterStatus)
  );

  const getStatusBadge = (status: Product['status']) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-500 text-white">نشط</Badge>;
      case 'inactive':
        return <Badge variant="secondary">غير نشط</Badge>;
      case 'out_of_stock':
        return <Badge variant="destructive">نفد المخزون</Badge>;
      default:
        return <Badge variant="outline">غير محدد</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div className="flex items-center space-x-4 space-x-reverse">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="بحث في المنتجات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 glass-dark border-gray-600 text-white"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40 glass-dark border-gray-600 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="glass-dark border-gray-700">
              <SelectItem value="all" className="text-white">جميع المنتجات</SelectItem>
              <SelectItem value="active" className="text-white">نشط</SelectItem>
              <SelectItem value="inactive" className="text-white">غير نشط</SelectItem>
              <SelectItem value="out_of_stock" className="text-white">نفد المخزون</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <AddProductDialog onAddProduct={onAddProduct} />
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="border-0 glass-dark shadow-2xl">
            <CardContent className="p-0">
              <div className="relative">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-48 object-cover rounded-t-lg"
                />
                <div className="absolute top-2 right-2">
                  {getStatusBadge(product.status)}
                </div>
                <div className="absolute top-2 left-2 bg-black/70 text-white px-2 py-1 rounded text-sm">
                  {product.price} ₪
                </div>
              </div>

              <div className="p-4">
                <h3 className="text-white font-semibold mb-2">{product.name}</h3>
                <p className="text-gray-400 text-sm mb-3 line-clamp-2">{product.description}</p>

                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-1 space-x-reverse">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-sm text-gray-300">{product.rating}</span>
                  </div>
                  <div className="text-sm text-gray-400">
                    مباع: {product.sold}
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm">
                    <span className="text-gray-400">المخزون: </span>
                    <span className={`font-medium ${product.stock > 10 ? 'text-green-400' : product.stock > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {product.stock}
                    </span>
                  </div>
                  <div className="text-sm text-gray-400">
                    {product.category}
                  </div>
                </div>

                <div className="flex space-x-2 space-x-reverse">
                  <Button size="sm" variant="outline" className="flex-1 glass-dark border-gray-600 text-gray-300">
                    <Eye className="w-4 h-4 mr-1" />
                    عرض
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1 glass-dark border-gray-600 text-gray-300">
                    <Edit className="w-4 h-4 mr-1" />
                    تعديل
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => onDeleteProduct(product.id)}
                    className="glass-dark border-red-600 text-red-400 hover:bg-red-900/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl text-white mb-2">لا توجد منتجات</h3>
          <p className="text-gray-400">
            {searchQuery ? 'لم يتم العثور على منتجات تطابق البحث' : 'ابدأ بإضافة منتجك الأول'}
          </p>
        </div>
      )}
    </div>
  );
}