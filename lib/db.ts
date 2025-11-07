import { Menu, MenuItem, MealSelection, FoodWasteReport } from './types';
import { addDays, format } from 'date-fns';

// In-memory database for demo purposes
// In production, this would be replaced with a real database

const menuItems: MenuItem[] = [
  // Breakfast items
  {
    id: 'b1',
    name: 'Idli Sambar',
    description: 'Steamed rice cakes with lentil curry',
    category: 'vegetarian',
    nutritionalInfo: { calories: 250, protein: 8, carbs: 45, fats: 2 }
  },
  {
    id: 'b2',
    name: 'Masala Dosa',
    description: 'Crispy rice crepe with spiced potato filling',
    category: 'vegetarian',
    nutritionalInfo: { calories: 350, protein: 10, carbs: 60, fats: 8 }
  },
  {
    id: 'b3',
    name: 'Poha',
    description: 'Flattened rice with vegetables',
    category: 'vegetarian',
    nutritionalInfo: { calories: 200, protein: 5, carbs: 40, fats: 3 }
  },
  {
    id: 'b4',
    name: 'Omelette',
    description: 'Three-egg omelette with vegetables',
    category: 'non-vegetarian',
    nutritionalInfo: { calories: 280, protein: 18, carbs: 5, fats: 20 }
  },
  // Lunch items
  {
    id: 'l1',
    name: 'Dal Rice',
    description: 'Yellow lentil curry with steamed rice',
    category: 'vegetarian',
    nutritionalInfo: { calories: 400, protein: 15, carbs: 70, fats: 5 }
  },
  {
    id: 'l2',
    name: 'Chicken Biryani',
    description: 'Aromatic rice with spiced chicken',
    category: 'non-vegetarian',
    nutritionalInfo: { calories: 550, protein: 30, carbs: 65, fats: 18 }
  },
  {
    id: 'l3',
    name: 'Paneer Butter Masala',
    description: 'Cottage cheese in rich tomato gravy',
    category: 'vegetarian',
    nutritionalInfo: { calories: 480, protein: 20, carbs: 35, fats: 25 }
  },
  {
    id: 'l4',
    name: 'Mixed Vegetable Curry',
    description: 'Seasonal vegetables in curry sauce',
    category: 'vegan',
    nutritionalInfo: { calories: 320, protein: 10, carbs: 45, fats: 10 }
  },
  // Evening snacks
  {
    id: 's1',
    name: 'Samosa',
    description: 'Crispy pastry with potato filling',
    category: 'vegetarian',
    nutritionalInfo: { calories: 250, protein: 5, carbs: 30, fats: 12 }
  },
  {
    id: 's2',
    name: 'Sandwich',
    description: 'Grilled vegetable sandwich',
    category: 'vegetarian',
    nutritionalInfo: { calories: 300, protein: 12, carbs: 40, fats: 10 }
  },
  {
    id: 's3',
    name: 'Fruit Salad',
    description: 'Fresh seasonal fruits',
    category: 'vegan',
    nutritionalInfo: { calories: 150, protein: 2, carbs: 35, fats: 1 }
  }
];

// Generate menus for next 7 days
const menus: Menu[] = [];
for (let i = 0; i < 7; i++) {
  const date = format(addDays(new Date(), i + 1), 'yyyy-MM-dd');
  menus.push({
    id: `menu-${i + 1}`,
    date,
    breakfast: menuItems.filter(item => item.id.startsWith('b')),
    lunch: menuItems.filter(item => item.id.startsWith('l')),
    eveningSnacks: menuItems.filter(item => item.id.startsWith('s'))
  });
}

const mealSelections: MealSelection[] = [];
const wasteReports: FoodWasteReport[] = [];

export function getMenuForDate(date: string): Menu | null {
  return menus.find(menu => menu.date === date) || null;
}

export function getUpcomingMenus(): Menu[] {
  return menus;
}

export function saveMealSelection(selection: Omit<MealSelection, 'id' | 'createdAt' | 'updatedAt'>): MealSelection {
  const existing = mealSelections.find(
    s => s.userId === selection.userId && s.date === selection.date
  );

  if (existing) {
    Object.assign(existing, {
      ...selection,
      updatedAt: new Date().toISOString()
    });
    return existing;
  }

  const newSelection: MealSelection = {
    ...selection,
    id: `sel-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  mealSelections.push(newSelection);
  return newSelection;
}

export function getMealSelection(userId: string, date: string): MealSelection | null {
  return mealSelections.find(s => s.userId === userId && s.date === date) || null;
}

export function getUserMealSelections(userId: string): MealSelection[] {
  return mealSelections.filter(s => s.userId === userId);
}

export function getAllMealSelections(date: string): MealSelection[] {
  return mealSelections.filter(s => s.date === date);
}

export function getWasteReports(startDate?: string, endDate?: string): FoodWasteReport[] {
  let reports = wasteReports;
  if (startDate) {
    reports = reports.filter(r => r.date >= startDate);
  }
  if (endDate) {
    reports = reports.filter(r => r.date <= endDate);
  }
  return reports;
}

export function saveWasteReport(report: FoodWasteReport): void {
  wasteReports.push(report);
}

export function getMealStats(date: string) {
  const selections = getAllMealSelections(date);
  return {
    totalEmployees: selections.length,
    breakfastCount: selections.filter(s => s.breakfast).length,
    lunchCount: selections.filter(s => s.lunch).length,
    eveningSnacksCount: selections.filter(s => s.eveningSnacks).length
  };
}
