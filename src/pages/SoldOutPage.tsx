import { useState, useEffect } from 'react';
import { Search, XCircle, RotateCcw, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { useAppStore } from '../stores/useAppStore';
import { cn } from '../lib/utils';

export function SoldOutPage() {
  const { 
    dishes, 
    soldOutRecords,
    categories,
    fetchDishes, 
    fetchCategories,
    fetchTodaySoldOut,
    markSoldOut,
    restoreDish,
    loading 
  } = useAppStore();

  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  const [reasonModalOpen, setReasonModalOpen] = useState(false);
  const [selectedDishId, setSelectedDishId] = useState<number | null>(null);
  const [soldOutReason, setSoldOutReason] = useState('');

  useEffect(() => {
    fetchDishes({ status: 'on' });
    fetchTodaySoldOut();
    fetchCategories();
  }, []);

  const availableDishes = dishes.filter(
    d => d.status === 'on' && !d.isSoldOut
  );

  const filteredDishes = availableDishes.filter(d => {
    if (keyword && !d.name.toLowerCase().includes(keyword.toLowerCase())) return false;
    if (selectedCategory !== 'all' && d.categoryId !== selectedCategory) return false;
    return true;
  });

  const handleMarkSoldOut = (dishId: number) => {
    setSelectedDishId(dishId);
    setSoldOutReason('');
    setReasonModalOpen(true);
  };

  const confirmSoldOut = async () => {
    if (!selectedDishId) return;
    await markSoldOut(selectedDishId, soldOutReason || undefined);
    setReasonModalOpen(false);
  };

  const handleRestore = async (dishId: number) => {
    if (confirm('确定要恢复这个菜品的供应吗？')) {
      await restoreDish(dishId);
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <Card.Header>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                    <XCircle className="text-primary-500" size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-warm-900">可沽清菜品</h2>
                    <p className="text-sm text-warm-500">共 {filteredDishes.length} 道在售菜品</p>
                  </div>
                </div>
                <div className="relative w-56">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-400" size={16} />
                  <Input
                    placeholder="搜索菜品..."
                    value={keyword}
                    onChange={e => setKeyword(e.target.value)}
                    className="pl-9 py-2"
                  />
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="flex flex-wrap gap-2 mb-4">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-medium transition-all',
                    selectedCategory === 'all'
                      ? 'bg-primary-500 text-white'
                      : 'bg-warm-100 text-warm-600 hover:bg-warm-200'
                  )}
                >
                  全部
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-xs font-medium transition-all',
                      selectedCategory === cat.id
                        ? 'bg-primary-500 text-white'
                        : 'bg-warm-100 text-warm-600 hover:bg-warm-200'
                    )}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              {filteredDishes.length === 0 ? (
                <div className="py-12 text-center text-warm-400">
                  <CheckCircle size={48} className="mx-auto mb-3 opacity-50" />
                  <p>没有找到可沽清的菜品</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto scrollbar-thin pr-2">
                  {filteredDishes.map(dish => (
                    <div
                      key={dish.id}
                      className="flex items-center gap-3 p-3 rounded-xl border border-warm-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all group"
                    >
                      <img
                        src={dish.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=80&h=80&fit=crop'}
                        alt={dish.name}
                        className="w-14 h-14 rounded-lg object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=80&h=80&fit=crop';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-warm-900 truncate">{dish.name}</h4>
                        <p className="text-sm text-primary-500 font-semibold">¥{dish.price.toFixed(2)}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleMarkSoldOut(dish.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        沽清
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="h-full">
            <Card.Header>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                  <AlertTriangle className="text-red-500" size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-warm-900">今日沽清</h2>
                  <p className="text-sm text-warm-500">共 {soldOutRecords.length} 道</p>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              {soldOutRecords.length === 0 ? (
                <div className="py-12 text-center text-warm-400">
                  <CheckCircle size={48} className="mx-auto mb-3 text-success-500 opacity-50" />
                  <p>暂无沽清菜品</p>
                  <p className="text-xs mt-1">所有菜品正常供应</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto scrollbar-thin pr-1">
                  {soldOutRecords.map(record => {
                    const dish = dishes.find(d => d.id === record.dishId);
                    return (
                      <div
                        key={record.id}
                        className="p-3 rounded-xl border border-red-100 bg-red-50/50 animate-slide-in-right"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={dish?.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=80&h=80&fit=crop'}
                            alt={record.dishName}
                            className="w-12 h-12 rounded-lg object-cover"
                            onError={(e) => {
                              e.currentTarget.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=80&h=80&fit=crop';
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium text-warm-900 truncate">
                                {record.dishName}
                              </h4>
                              <Badge variant="danger" size="sm">售罄</Badge>
                            </div>
                            {record.reason && (
                              <p className="text-xs text-warm-500 mt-1 line-clamp-1">
                                原因：{record.reason}
                              </p>
                            )}
                            <div className="flex items-center gap-1 mt-1.5 text-xs text-warm-400">
                              <Clock size={12} />
                              <span>{formatTime(record.soldOutAt)} 沽清</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-red-100">
                          <Button
                            size="sm"
                            variant="success"
                            fullWidth
                            leftIcon={<RotateCcw size={14} />}
                            onClick={() => handleRestore(record.dishId)}
                          >
                            恢复供应
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card.Body>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={reasonModalOpen}
        onClose={() => setReasonModalOpen(false)}
        title="确认沽清"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-warm-600">
            确定要将此菜品标记为沽清吗？沽清后点餐端将显示售罄状态。
          </p>
          <div>
            <label className="block text-sm font-medium text-warm-700 mb-1.5">
              沽清原因（选填）
            </label>
            <textarea
              value={soldOutReason}
              onChange={e => setSoldOutReason(e.target.value)}
              placeholder="如：原材料不足..."
              rows={3}
              className="w-full px-4 py-2.5 rounded-lg border border-warm-200 bg-white text-warm-900 placeholder-warm-300 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 transition-all resize-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              onClick={() => setReasonModalOpen(false)}
            >
              取消
            </Button>
            <Button
              variant="danger"
              onClick={confirmSoldOut}
              loading={loading}
            >
              确认沽清
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
