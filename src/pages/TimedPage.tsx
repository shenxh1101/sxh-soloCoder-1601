import { useState, useEffect } from 'react';
import { Plus, Clock, Edit3, Trash2, Settings, UtensilsCrossed } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { useAppStore } from '../stores/useAppStore';
import { cn } from '../lib/utils';
import type { TimedSlot, Dish } from '../../shared/types';

export function TimedPage() {
  const { 
    timedSlots, 
    dishes,
    fetchTimedSlots, 
    fetchDishes,
    createTimedSlot,
    updateTimedSlot,
    deleteTimedSlot,
    toggleSlotEnabled,
    loading 
  } = useAppStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimedSlot | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    startTime: '',
    endTime: '',
    dishIds: [] as number[],
  });
  const [dishModalOpen, setDishModalOpen] = useState(false);
  const [currentSlotId, setCurrentSlotId] = useState<number | null>(null);

  useEffect(() => {
    fetchTimedSlots();
    fetchDishes();
  }, []);

  const handleAdd = () => {
    setEditingSlot(null);
    setFormData({
      name: '',
      startTime: '06:00',
      endTime: '10:00',
      dishIds: [],
    });
    setIsModalOpen(true);
  };

  const handleEdit = (slot: TimedSlot) => {
    setEditingSlot(slot);
    setFormData({
      name: slot.name,
      startTime: slot.startTime,
      endTime: slot.endTime,
      dishIds: slot.dishIds,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.startTime || !formData.endTime) return;

    if (editingSlot) {
      await updateTimedSlot(editingSlot.id, formData);
    } else {
      await createTimedSlot(formData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm('确定要删除这个时段吗？')) {
      await deleteTimedSlot(id);
    }
  };

  const handleToggle = async (id: number, enabled: boolean) => {
    await toggleSlotEnabled(id, enabled);
  };

  const openDishModal = (slot: TimedSlot) => {
    setCurrentSlotId(slot.id);
    setFormData(prev => ({ ...prev, dishIds: [...slot.dishIds] }));
    setDishModalOpen(true);
  };

  const saveDishSelection = async () => {
    if (currentSlotId) {
      await updateTimedSlot(currentSlotId, { dishIds: formData.dishIds });
      setDishModalOpen(false);
    }
  };

  const toggleDish = (dishId: number) => {
    setFormData(prev => ({
      ...prev,
      dishIds: prev.dishIds.includes(dishId)
        ? prev.dishIds.filter(id => id !== dishId)
        : [...prev.dishIds, dishId],
    }));
  };

  const onSaleDishes = dishes.filter(d => d.status === 'on');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-warm-500 mt-1">
            设置菜品定时上下架时段，系统将自动在指定时间上架和下架
          </p>
        </div>
        <Button leftIcon={<Plus size={18} />} onClick={handleAdd}>
          新增时段
        </Button>
      </div>

      {timedSlots.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="text-warm-300 mb-4">
            <Clock size={48} className="mx-auto" />
          </div>
          <p className="text-warm-500 mb-4">暂无定时时段</p>
          <Button leftIcon={<Plus size={16} />} size="sm" onClick={handleAdd}>
            创建第一个时段
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {timedSlots.map((slot, index) => {
            const slotDishes = dishes.filter(d => slot.dishIds.includes(d.id));
            
            return (
              <Card 
                key={slot.id}
                className="animate-slide-up"
              >
                <Card.Header>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center',
                        slot.enabled ? 'bg-primary-100' : 'bg-warm-100'
                      )}>
                        <Clock className={slot.enabled ? 'text-primary-500' : 'text-warm-400'} size={22} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-warm-900">{slot.name}</h3>
                        <p className="text-sm text-warm-500">
                          {slot.startTime} - {slot.endTime}
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slot.enabled}
                        onChange={e => handleToggle(slot.id, e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className={cn(
                        'w-11 h-6 rounded-full transition-colors',
                        slot.enabled ? 'bg-primary-500' : 'bg-warm-200',
                        'peer-focus:ring-2 peer-focus:ring-primary-300'
                      )}>
                        <div className={cn(
                          'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow',
                          slot.enabled ? 'translate-x-5' : 'translate-x-0'
                        )} />
                      </div>
                    </label>
                  </div>
                </Card.Header>

                <Card.Body>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-warm-500">
                      关联菜品：{slot.dishIds.length} 道
                    </span>
                    <button
                      onClick={() => openDishModal(slot)}
                      className="text-sm text-primary-500 hover:text-primary-600 font-medium"
                    >
                      管理菜品
                    </button>
                  </div>
                  
                  <div className="flex flex-wrap gap-1.5">
                    {slotDishes.slice(0, 4).map(dish => (
                      <Badge key={dish.id} variant="default" size="sm">
                        {dish.name}
                      </Badge>
                    ))}
                    {slot.dishIds.length > 4 && (
                      <Badge variant="default" size="sm">
                        +{slot.dishIds.length - 4}
                      </Badge>
                    )}
                    {slot.dishIds.length === 0 && (
                      <span className="text-sm text-warm-400">暂未关联菜品</span>
                    )}
                  </div>
                </Card.Body>

                <Card.Footer className="flex items-center justify-end gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<Edit3 size={14} />}
                    onClick={() => handleEdit(slot)}
                  >
                    编辑
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    leftIcon={<Trash2 size={14} />}
                    onClick={() => handleDelete(slot.id)}
                  >
                    删除
                  </Button>
                </Card.Footer>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSlot ? '编辑时段' : '新增时段'}
        size="md"
      >
        <div className="space-y-5">
          <Input
            label="时段名称"
            value={formData.name}
            onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="如：早餐时段"
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-warm-700 mb-1.5">
                开始时间
              </label>
              <input
                type="time"
                value={formData.startTime}
                onChange={e => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-lg border border-warm-200 bg-white text-warm-900 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-warm-700 mb-1.5">
                结束时间
              </label>
              <input
                type="time"
                value={formData.endTime}
                onChange={e => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-lg border border-warm-200 bg-white text-warm-900 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 transition-all"
              />
            </div>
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
              {editingSlot ? '保存修改' : '创建时段'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={dishModalOpen}
        onClose={() => setDishModalOpen(false)}
        title="选择关联菜品"
        size="lg"
      >
        <div className="space-y-4">
          <p className="text-sm text-warm-500">
          选择在该时段自动上架的菜品
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-96 overflow-y-auto scrollbar-thin pr-2">
            {onSaleDishes.map(dish => (
              <div
                key={dish.id}
                onClick={() => toggleDish(dish.id)}
                className={cn(
                  'p-3 rounded-xl border-2 cursor-pointer transition-all',
                  formData.dishIds.includes(dish.id)
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-warm-100 hover:border-warm-200'
                )}
              >
                <div className="flex items-center gap-2">
                  <img
                    src={dish.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=60&h=60&fit=crop'}
                    alt={dish.name}
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-warm-900 truncate">{dish.name}</p>
                    <p className="text-xs text-primary-500">¥{dish.price}</p>
                  </div>
                  {formData.dishIds.includes(dish.id) && (
                    <div className="w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between pt-4 border-t border-warm-100">
            <span className="text-sm text-warm-500">
              已选择 {formData.dishIds.length} 道菜品
            </span>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => setDishModalOpen(false)}
              >
                取消
              </Button>
              <Button
                variant="primary"
                onClick={saveDishSelection}
                loading={loading}
              >
                保存
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
