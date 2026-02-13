import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';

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

interface AddProductDialogProps {
  onAddProduct: (product: Omit<Product, 'id' | 'rating' | 'sold' | 'createdAt' | 'status'>) => void;
}

export function AddProductDialog({ onAddProduct }: AddProductDialogProps) {
  const [open, setOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    image: ''
  });

  const categories = [
    'مشروبات',
    'طعام',
    'حلويات',
    'زيوت',
    'توابل',
    'منتجات الألبان',
    'الخضار والفواكه',
    'منظفات',
    'أخرى'
  ];

  const handleSubmit = () => {
    if (!newProduct.name || !newProduct.price || !newProduct.stock) {
      alert('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    onAddProduct({
      name: newProduct.name,
      description: newProduct.description,
      price: parseFloat(newProduct.price),
      stock: parseInt(newProduct.stock),
      category: newProduct.category || 'أخرى',
      image: newProduct.image || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=300'
    });

    setNewProduct({ name: '', description: '', price: '', stock: '', category: '', image: '' });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-green-600 to-emerald-700 border-0">
          <Plus className="w-4 h-4 mr-2" />
          إضافة منتج
        </Button>
      </DialogTrigger>
      <DialogContent className="glass-dark border-gray-700 text-white max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>إضافة منتج جديد</DialogTitle>
          <DialogDescription className="text-gray-400">
            أضف منتج جديد إلى متجرك
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-white">اسم المنتج *</Label>
            <Input
              value={newProduct.name}
              onChange={(e) => setNewProduct(prev => ({ ...prev, name: e.target.value }))}
              placeholder="مثال: قهوة عربية فاخرة"
              className="glass-dark border-gray-600 text-white"
            />
          </div>
          
          <div>
            <Label className="text-white">وصف المنتج</Label>
            <Textarea
              value={newProduct.description}
              onChange={(e) => setNewProduct(prev => ({ ...prev, description: e.target.value }))}
              placeholder="وصف تفصيلي للمنتج..."
              className="glass-dark border-gray-600 text-white min-h-[80px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-white">السعر (₪) *</Label>
              <Input
                type="number"
                value={newProduct.price}
                onChange={(e) => setNewProduct(prev => ({ ...prev, price: e.target.value }))}
                placeholder="45.00"
                className="glass-dark border-gray-600 text-white"
              />
            </div>
            <div>
              <Label className="text-white">الكمية *</Label>
              <Input
                type="number"
                value={newProduct.stock}
                onChange={(e) => setNewProduct(prev => ({ ...prev, stock: e.target.value }))}
                placeholder="50"
                className="glass-dark border-gray-600 text-white"
              />
            </div>
          </div>

          <div>
            <Label className="text-white">الفئة</Label>
            <Select value={newProduct.category} onValueChange={(value) => setNewProduct(prev => ({ ...prev, category: value }))}>
              <SelectTrigger className="glass-dark border-gray-600 text-white">
                <SelectValue placeholder="اختر الفئة" />
              </SelectTrigger>
              <SelectContent className="glass-dark border-gray-700">
                {categories.map((category) => (
                  <SelectItem key={category} value={category} className="text-white hover:bg-gray-800">
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-white">رابط الصورة</Label>
            <Input
              value={newProduct.image}
              onChange={(e) => setNewProduct(prev => ({ ...prev, image: e.target.value }))}
              placeholder="https://example.com/image.jpg"
              className="glass-dark border-gray-600 text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="glass-dark border-gray-600 text-gray-300"
            >
              إلغاء
            </Button>
            <Button
              onClick={handleSubmit}
              className="bg-gradient-to-r from-green-600 to-emerald-700 border-0"
            >
              إضافة المنتج
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}