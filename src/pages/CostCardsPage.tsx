import { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit3, 
  Calculator, 
  TrendingUp,
  DollarSign,
  Percent,
  X
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { useAppStore } from '../stores/useAppStore';
import { cn } from '../lib/utils';
import type { CostCardIngredient, Ingredient } from '../../../shared/types';

interface IngredientFormItem {
  ingredientId: number;
  ingredientName: string;
  quantity: string;
  unit: string;
  price: number;
}

export function CostCardsPage() {
  const { 
    costCards, 
    ingredients,
    dishes,
    fetchCostCards, 
    fetchIngredients,
    fetchDishes,
    saveCostCard,
    createIngredient,
    loading 
  } = useAppStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDishId, setSelectedDishId] = useState<number | null>(null);
  const [ingredientForm, setIngredientForm] = useState<IngredientFormItem[]>([]);
  
  const [ingredientModalOpen, setIngredientModalOpen] = useState(false);
  const [newIngredient, setNewIngredient] = useState({
    name: '',
    unit: '',
    price: '',
  });

  useEffect(() => {
    fetchCostCards();
    fetchIngredients();
    fetchDishes();
  }, []);

  const handleEdit = (dishId: number) => {
    const costCard = costCards.find(c => c.dishId === dishId);
    setSelectedDishId(dishId);
    
    if (costCard && costCard.ingredients && costCard.ingredients.length > 0) {
      setIngredientForm(
        costCard.ingredients.map(ing => ({
          ingredientId: ing.ingredientId,
          ingredientName: ing.ingredientName || '',
          quantity: String(ing.quantity),
          unit: ing.unit,
          price: ingredients.find(i => i.id === ing.ingredientId)?.price || 0,
        }))
      );
    } else {
      setIngredientForm([]);
    }
    
    setIsModalOpen(true);
  };

  const handleAddIngredient = () => {
    if (ingredients.length > 0) {
      const firstIngredient = ingredients[0];
      setIngredientForm(prev => [
        ...prev,
        {
          ingredientId: firstIngredient.id,
          ingredientName: firstIngredient.name,
          quantity: '0',
          unit: firstIngredient.unit,
          price: firstIngredient.price,
        },
      ]);
    }
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredientForm(prev => prev.filter((_, i) => i !== index));
  };

  const handleIngredientChange = (index: number, field: string, value: string) => {
    setIngredientForm(prev => {
      const updated = [...prev];
      if (field === 'ingredientId') {
        const ing = ingredients.find(i => i.id === Number(value));
        if (ing) {
          updated[index] = {
            ...updated[index],
            ingredientId: ing.id,
            ingredientName: ing.name,
            unit: ing.unit,
            price: ing.price,
          };
        }
      } else {
        updated[index] = { ...updated[index], [field]: value };
      }
      return updated;
    });
  };

  const calculateTotalCost = () => {
    return ingredientForm.reduce((sum, item) => {
      const qty = parseFloat(item.quantity) || 0;
      return sum + qty * item.price;
    }, 0);
  };

  const handleSave = async () => {
    if (!selectedDishId) return;

    const ingredientsData = ingredientForm.map(item => ({
      ingredientId: item.ingredientId,
      quantity: parseFloat(item.quantity) || 0,
      unit: item.unit,
    }));

    const success = await saveCostCard(selectedDishId, ingredientsData);
    if (success) {
      setIsModalOpen(false);
    }
  };

  const handleCreateIngredient = async () => {
    if (!newIngredient.name || !newIngredient.unit || !newIngredient.price) return;

    const success = await createIngredient({
      name: newIngredient.name,
      unit: newIngredient.unit,
      price: Number(newIngredient.price),
    });

    if (success) {
      setNewIngredient({ name: '', unit: '', price: '' });
      setIngredientModalOpen(false);
    }
  };

  const dishesWithoutCostCard = dishes.filter(
    d => !costCards.some(c => c.dishId === d.id)
  );

  const getMarginColor = (margin: number) => {
    if (margin >= 60) return 'text-emerald-600';
    if (margin >= 40) return 'text-amber-600';
    return 'text-red-500';
  };

  const getMarginBgColor = (margin: number) => {
    if (margin >= 60) return 'bg-emerald-500';
    if (margin >= 40) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card>
          <Card.Body className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center">
              <Calculator className="text-primary-500" size={28} />
            </div>
            <div>
              <p className="text-warm-500 text-sm">已建档菜品</p>
              <p className="text-2xl font-bold text-warm-900 font-display">
                {costCards.length}
              </p>
            </div>
          </Card.Body>
        </Card>
        <Card>
          <Card.Body className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center">
              <TrendingUp className="text-amber-500" size={28} />
            </div>
            <div>
              <p className="text-warm-500 text-sm">平均毛利率</p>
              <p className="text-2xl font-bold text-warm-900 font-display">
                {costCards.length > 0
                  ? (costCards.reduce((sum, c) => sum + c.grossMargin, 0) / costCards.length).toFixed(1)
                  : 0}%
              </p>
            </div>
          </Card.Body>
        </Card>
        <Card>
          <Card.Body className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center">
              <DollarSign className="text-emerald-500" size={28} />
            </div>
            <div>
              <p className="text-warm-500 text-sm">原材料种类</p>
              <p className="text-2xl font-bold text-warm-900 font-display">
                {ingredients.length}
              </p>
            </div>
          </Card.Body>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-warm-900">成本卡列表</h2>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            leftIcon={<Plus size={16} />}
            onClick={() => setIngredientModalOpen(true)}
          >
            添加原材料
          </Button>
          {dishesWithoutCostCard.length > 0 && (
            <div className="relative">
              <select
                className="appearance-none pl-4 pr-10 py-2.5 rounded-lg border border-warm-200 bg-white text-warm-900 text-sm font-medium cursor-pointer hover:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
                onChange={e => {
                  if (e.target.value) {
                    handleEdit(Number(e.target.value));
                    e.target.value = '';
                  }
                }}
                defaultValue=""
              >
                <option value="" disabled>
                  新建成本卡
                </option>
                {dishesWithoutCostCard.map(dish => (
                  <option key={dish.id} value={dish.id}>
                    {dish.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {costCards.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="text-warm-300 mb-4">
            <Calculator size={48} className="mx-auto" />
          </div>
          <p className="text-warm-500 mb-4">暂无成本卡数据</p>
          {dishesWithoutCostCard.length > 0 && (
            <Button leftIcon={<Plus size={16} />} onClick={() => handleEdit(dishesWithoutCostCard[0].id)}>
              创建第一个成本卡
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {costCards.map((card, index) => {
            const dish = dishes.find(d => d.id === card.dishId);
            
            return (
              <Card key={card.id} className="animate-slide-up">
                <Card.Header>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={dish?.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=80&h=80&fit=crop'}
                        alt={card.dishName}
                        className="w-12 h-12 rounded-xl object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=80&h=80&fit=crop';
                        }}
                      />
                      <div>
                        <h3 className="font-semibold text-warm-900">{card.dishName}</h3>
                        <p className="text-sm text-primary-500 font-medium">售价 ¥{dish?.price.toFixed(2)}</p>
                      </div>
                    </div>
                    <Badge 
                      variant={card.grossMargin >= 50 ? 'success' : card.grossMargin >= 30 ? 'warning' : 'danger'}
                      size="sm"
                    >
                      {card.grossMargin.toFixed(1)}% 毛利
                    </Badge>
                  </div>
                </Card.Header>
                <Card.Body>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-warm-500">总成本</span>
                      <span className="font-medium text-warm-900">¥{card.totalCost.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-warm-500">毛利润</span>
                      <span className="font-medium text-emerald-600">¥{card.grossProfit.toFixed(2)}</span>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="text-warm-500">毛利率</span>
                        <span className={cn('font-semibold', getMarginColor(card.grossMargin))}>
                          {card.grossMargin.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 bg-warm-100 rounded-full overflow-hidden">
                        <div
                          className={cn('h-full rounded-full transition-all duration-500', getMarginBgColor(card.grossMargin))}
                          style={{ width: `${Math.min(card.grossMargin, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-warm-100">
                    <p className="text-sm text-warm-500 mb-2">原材料明细</p>
                    <div className="space-y-1.5 max-h-32 overflow-y-auto scrollbar-thin">
                      {card.ingredients && card.ingredients.length > 0 ? (
                        card.ingredients.map(ing => (
                          <div key={ing.id} className="flex items-center justify-between text-sm">
                            <span className="text-warm-700">
                              {ing.ingredientName} × {ing.quantity}{ing.unit}
                            </span>
                            <span className="text-warm-600">¥{ing.subtotal.toFixed(2)}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-warm-400">暂无原材料</p>
                      )}
                    </div>
                  </div>
                </Card.Body>
                <Card.Footer>
                  <Button
                    fullWidth
                    variant="secondary"
                    leftIcon={<Edit3 size={16} />}
                    onClick={() => handleEdit(card.dishId)}
                  >
                    编辑成本卡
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
        title="编辑成本卡"
        size="xl"
      >
        <div className="space-y-5">
          <div className="p-4 bg-warm-50 rounded-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-warm-600">总成本</span>
              <span className="text-xl font-bold text-warm-900">
                ¥{calculateTotalCost().toFixed(2)}
              </span>
            </div>
            {selectedDishId && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-warm-500">预计毛利率</span>
                <span className={cn(
                  'font-semibold',
                  getMarginColor(
                    ((dishes.find(d => d.id === selectedDishId)?.price || 0) - calculateTotalCost()) / 
                    (dishes.find(d => d.id === selectedDishId)?.price || 1) * 100
                  )
                )}>
                  {(() => {
                    const dish = dishes.find(d => d.id === selectedDishId);
                    if (!dish || dish.price <= 0) return '0%';
                    const margin = ((dish.price - calculateTotalCost()) / dish.price) * 100;
                    return `${margin.toFixed(1)}%`;
                  })()}
                </span>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-warm-900">原材料列表</h4>
              <Button size="sm" variant="secondary" leftIcon={<Plus size={14} />} onClick={handleAddIngredient}>
                添加
              </Button>
            </div>
            
            {ingredientForm.length === 0 ? (
              <div className="py-8 text-center text-warm-400 text-sm border-2 border-dashed border-warm-200 rounded-xl">
                暂无原材料，点击上方按钮添加
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto scrollbar-thin pr-2">
                {ingredientForm.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-warm-50 rounded-xl">
                    <div className="flex-1">
                      <select
                        value={item.ingredientId}
                        onChange={e => handleIngredientChange(index, 'ingredientId', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-warm-200 bg-white text-sm text-warm-900 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
                      >
                        {ingredients.map(ing => (
                          <option key={ing.id} value={ing.id}>
                            {ing.name} (¥{ing.price}/{ing.unit})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="w-24">
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={e => handleIngredientChange(index, 'quantity', e.target.value)}
                        className="py-2 text-sm"
                      />
                    </div>
                    <div className="w-20 text-sm text-warm-600">
                      {item.unit}
                    </div>
                    <div className="w-20 text-sm font-medium text-warm-900 text-right">
                      ¥{(parseFloat(item.quantity) || 0) * item.price}
                    </div>
                    <button
                      onClick={() => handleRemoveIngredient(index)}
                      className="p-1.5 text-warm-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-warm-100">
            <Button
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
            >
              取消
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              loading={loading}
            >
              保存成本卡
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={ingredientModalOpen}
        onClose={() => setIngredientModalOpen(false)}
        title="添加原材料"
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="原材料名称"
            value={newIngredient.name}
            onChange={e => setNewIngredient(prev => ({ ...prev, name: e.target.value }))}
            placeholder="如：鸡胸肉"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="单位"
              value={newIngredient.unit}
              onChange={e => setNewIngredient(prev => ({ ...prev, unit: e.target.value }))}
              placeholder="如：500g"
            />
            <Input
              label="单价 (元)"
              type="number"
              value={newIngredient.price}
              onChange={e => setNewIngredient(prev => ({ ...prev, price: e.target.value }))}
              placeholder="0.00"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              onClick={() => setIngredientModalOpen(false)}
            >
              取消
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateIngredient}
              loading={loading}
            >
              添加
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
