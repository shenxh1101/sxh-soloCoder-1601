import { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Trash2, 
  ArrowUpCircle, 
  Edit3, 
  EyeOff, 
  Eye,
  Star,
  StarOff,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { useAppStore } from '../stores/useAppStore';
import { cn } from '../lib/utils';
import type { Dish } from '../../shared/types';

export function DishesPage() {
  const { 
    dishes, 
    categories, 
    user,
    fetchDishes, 
    fetchCategories,
    createDish,
    updateDish,
    deleteDish,
    updateDishStatus,
    setDishTop,
    loading 
  } = useAppStore();

  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    categoryId: 0,
    price: '',
    image: '',
    description: '',
  });

  useEffect(() => {
    fetchDishes();
    fetchCategories();
  }, []);

  useEffect(() => {
    const params: { categoryId?: number; status?: string; keyword?: string } = {};
    if (selectedCategory !== 'all') params.categoryId = selectedCategory;
    if (statusFilter !== 'all') params.status = statusFilter;
    if (keyword) params.keyword = keyword;
    fetchDishes(params);
  }, [selectedCategory, statusFilter, keyword]);

  const handleAdd = () => {
    setEditingDish(null);
    setFormData({
      name: '',
      categoryId: categories[0]?.id || 0,
      price: '',
      image: '',
      description: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (dish: Dish) => {
    setEditingDish(dish);
    setFormData({
      name: dish.name,
      categoryId: dish.categoryId,
      price: String(dish.price),
      image: dish.image,
      description: dish.description,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.categoryId || !formData.price) return;

    const data = {
      ...formData,
      categoryId: Number(formData.categoryId),
      price: Number(formData.price),
    };

    if (editingDish) {
      await updateDish(editingDish.id, data);
    } else {
      await createDish(data);
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm('确定要删除这个菜品吗？')) {
      await deleteDish(id);
    }
  };

  const handleToggleStatus = async (dish: Dish) => {
    await updateDishStatus(dish.id, dish.status === 'on' ? 'off' : 'on');
  };

  const handleSetTop = async (id: number) => {
    await setDishTop(id);
  };

  const handleToggleRecommend = async (dish: Dish) => {
    await updateDish(dish.id, { isRecommended: !dish.isRecommended });
  };

  const statusTabs = [
    { value: 'all', label: '全部' },
    { value: 'on', label: '上架中' },
    { value: 'off', label: '已下架' },
  ];

  const isManager = user?.role === 'manager';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-400" size={18} />
            <Input
              placeholder="搜索菜品名称..."
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex items-center gap-2 bg-white rounded-lg p-1 border border-warm-100">
            {statusTabs.map(tab => (
              <button
                key={tab.value}
                onClick={() => setStatusFilter(tab.value)}
                className={cn(
                  'px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-200',
                  statusFilter === tab.value
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'text-warm-600 hover:bg-warm-50'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isManager && (
          <Button leftIcon={<Plus size={18} />} onClick={handleAdd}>
            新增菜品
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory('all')}
          className={cn(
            'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
            selectedCategory === 'all'
              ? 'bg-primary-500 text-white shadow-warm'
              : 'bg-white text-warm-600 border border-warm-200 hover:border-primary-300 hover:text-primary-600'
          )}
        >
          全部
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
              selectedCategory === cat.id
                ? 'bg-primary-500 text-white shadow-warm'
                : 'bg-white text-warm-600 border border-warm-200 hover:border-primary-300 hover:text-primary-600'
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {dishes.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="text-warm-300 mb-4">
            <Search size={48} className="mx-auto" />
          </div>
          <p className="text-warm-500">暂无菜品数据</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {dishes.map((dish, index) => (
            <Card 
              key={dish.id} 
              hoverable 
              className="animate-slide-up"
            >
              <div className="relative">
                <img
                  src={dish.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=250&fit=crop'}
                  alt={dish.name}
                  className="w-full h-44 object-cover"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=250&fit=crop';
                  }}
                />
                
                <div className="absolute top-3 left-3 flex gap-2">
                  {dish.isRecommended && (
                    <Badge variant="warning" size="sm">
                      <Star size={12} className="mr-1 fill-current" />
                      推荐
                    </Badge>
                  )}
                  {dish.isSoldOut && (
                    <Badge variant="danger" size="sm">
                      售罄
                    </Badge>
                  )}
                </div>

                <div className="absolute top-3 right-3">
                  <Badge 
                    variant={dish.status === 'on' ? 'success' : 'default'} 
                    size="sm"
                  >
                    {dish.status === 'on' ? '在售' : '下架'}
                  </Badge>
                </div>
              </div>

              <Card.Body className="pb-3">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-warm-900 text-lg">{dish.name}</h3>
                  <span className="text-primary-500 font-bold text-lg">
                    ¥{dish.price.toFixed(2)}
                  </span>
                </div>
                <p className="text-warm-500 text-sm line-clamp-2 min-h-[40px]">
                  {dish.description || '暂无描述'}
                </p>
              </Card.Body>

              <Card.Footer className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {isManager && (
                    <>
                      <button
                        onClick={() => handleSetTop(dish.id)}
                        className="p-2 rounded-lg text-warm-400 hover:text-primary-500 hover:bg-primary-50 transition-colors"
                        title="置顶"
                      >
                        <ArrowUpCircle size={18} />
                      </button>
                      <button
                        onClick={() => handleToggleRecommend(dish)}
                        className={`p-2 rounded-lg transition-colors ${
                          dish.isRecommended
                            ? 'text-amber-500 bg-amber-50'
                            : 'text-warm-400 hover:text-amber-500 hover:bg-amber-50'
                        }`}
                        title={dish.isRecommended ? '取消推荐' : '设为推荐'}
                      >
                        {dish.isRecommended ? <Star size={18} className="fill-current" /> : <StarOff size={18} />}
                      </button>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {isManager && (
                    <>
                      <button
                        onClick={() => handleToggleStatus(dish)}
                        className={`p-2 rounded-lg transition-colors ${
                          dish.status === 'on'
                            ? 'text-success-500 hover:bg-emerald-50'
                            : 'text-warm-400 hover:bg-warm-100'
                        }`}
                        title={dish.status === 'on' ? '下架' : '上架'}
                      >
                        {dish.status === 'on' ? <Eye size={18} /> : <EyeOff size={18} />}
                      </button>
                      <button
                        onClick={() => handleEdit(dish)}
                        className="p-2 rounded-lg text-warm-400 hover:text-primary-500 hover:bg-primary-50 transition-colors"
                        title="编辑"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(dish.id)}
                        className="p-2 rounded-lg text-warm-400 hover:text-danger-500 hover:bg-red-50 transition-colors"
                        title="删除"
                      >
                        <Trash2 size={18} />
                      </button>
                    </>
                  )}
                </div>
              </Card.Footer>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDish ? '编辑菜品' : '新增菜品'}
        size="lg"
      >
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="菜品名称"
              value={formData.name}
              onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="请输入菜品名称"
            />
            <Input
              label="价格 (元)"
              type="number"
              value={formData.price}
              onChange={e => setFormData(prev => ({ ...prev, price: e.target.value }))}
              placeholder="0.00"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-warm-700 mb-1.5">
                菜品分类
              </label>
              <select
                value={formData.categoryId}
                onChange={e => setFormData(prev => ({ ...prev, categoryId: Number(e.target.value) }))}
                className="w-full px-4 py-2.5 rounded-lg border border-warm-200 bg-white text-warm-900 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 transition-all"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="图片链接"
              value={formData.image}
              onChange={e => setFormData(prev => ({ ...prev, image: e.target.value }))}
              placeholder="https://..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-warm-700 mb-1.5">
              菜品描述
            </label>
            <textarea
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="请输入菜品描述..."
              rows={3}
              className="w-full px-4 py-2.5 rounded-lg border border-warm-200 bg-white text-warm-900 placeholder-warm-300 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 transition-all resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
            >
              取消
            </Button>
            <Button
              variant="primary"
              onClick={handleSubmit}
              loading={loading}
            >
              {editingDish ? '保存修改' : '创建菜品'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
