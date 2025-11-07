export interface User {
  id: string;
  email: string;
  name: string;
  role: 'employee' | 'admin';
  department?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: 'vegetarian' | 'non-vegetarian' | 'vegan';
  allergens?: string[];
  nutritionalInfo?: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  };
}

export interface Menu {
  id: string;
  date: string;
  breakfast: MenuItem[];
  lunch: MenuItem[];
  eveningSnacks: MenuItem[];
}

export interface MealSelection {
  id: string;
  userId: string;
  menuId: string;
  date: string;
  breakfast: boolean;
  lunch: boolean;
  eveningSnacks: boolean;
  selectedItems: {
    breakfast?: string[];
    lunch?: string[];
    eveningSnacks?: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface FoodWasteReport {
  date: string;
  mealType: 'breakfast' | 'lunch' | 'eveningSnacks';
  itemName: string;
  preparedQuantity: number;
  consumedQuantity: number;
  wastedQuantity: number;
  wastePercentage: number;
}
