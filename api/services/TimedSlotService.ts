import { getDb, generateId, saveDb } from '../data/database.js';
import type { TimedSlot } from '../../shared/types.js';

export class TimedSlotService {
  static getSlots() {
    const db = getDb();
    const slots = [...db.timedSlots].sort((a, b) => 
      a.startTime.localeCompare(b.startTime)
    );

    return {
      success: true,
      data: slots,
    };
  }

  static getSlot(id: number) {
    const db = getDb();
    const slot = db.timedSlots.find(s => s.id === id);

    if (!slot) {
      return { success: false, message: '时段不存在' };
    }

    return { success: true, data: slot };
  }

  static createSlot(data: {
    name: string;
    startTime: string;
    endTime: string;
    dishIds: number[];
  }) {
    const db = getDb();
    const now = new Date().toISOString();

    const newSlot: TimedSlot = {
      id: generateId(db.timedSlots),
      name: data.name,
      startTime: data.startTime,
      endTime: data.endTime,
      enabled: true,
      dishIds: data.dishIds || [],
      createdAt: now,
    };

    db.timedSlots.push(newSlot);
    saveDb();

    return { success: true, data: newSlot };
  }

  static updateSlot(id: number, data: Partial<TimedSlot>) {
    const db = getDb();
    const index = db.timedSlots.findIndex(s => s.id === id);

    if (index === -1) {
      return { success: false, message: '时段不存在' };
    }

    db.timedSlots[index] = {
      ...db.timedSlots[index],
      ...data,
    };

    saveDb();

    return { success: true, data: db.timedSlots[index] };
  }

  static deleteSlot(id: number) {
    const db = getDb();
    const index = db.timedSlots.findIndex(s => s.id === id);

    if (index === -1) {
      return { success: false, message: '时段不存在' };
    }

    db.timedSlots.splice(index, 1);
    saveDb();

    return { success: true };
  }

  static toggleEnabled(id: number, enabled: boolean) {
    return this.updateSlot(id, { enabled });
  }

  static checkAndExecuteTimedSlots() {
    const db = getDb();
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    for (const slot of db.timedSlots) {
      if (!slot.enabled) continue;

      const isInSlot = currentTime >= slot.startTime && currentTime < slot.endTime;
      
      for (const dishId of slot.dishIds) {
        const dish = db.dishes.find(d => d.id === dishId);
        if (dish) {
          if (isInSlot && dish.status === 'off') {
            dish.status = 'on';
            dish.updatedAt = new Date().toISOString();
          } else if (!isInSlot && dish.status === 'on') {
            dish.status = 'off';
            dish.updatedAt = new Date().toISOString();
          }
        }
      }
    }

    saveDb();
  }
}
