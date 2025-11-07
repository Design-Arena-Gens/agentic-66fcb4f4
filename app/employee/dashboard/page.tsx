'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { format, addDays } from 'date-fns';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  department?: string;
}

interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  nutritionalInfo?: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  };
}

interface Menu {
  id: string;
  date: string;
  breakfast: MenuItem[];
  lunch: MenuItem[];
  eveningSnacks: MenuItem[];
}

export default function EmployeeDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selections, setSelections] = useState<{ [key: string]: any }>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/');
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);

    fetchMenus(token);
  }, [router]);

  useEffect(() => {
    if (menus.length > 0 && !selectedDate) {
      setSelectedDate(menus[0].date);
    }
  }, [menus, selectedDate]);

  useEffect(() => {
    if (selectedDate && user) {
      fetchSelection(selectedDate);
    }
  }, [selectedDate, user]);

  const fetchMenus = async (token: string) => {
    try {
      const response = await fetch('/api/menus', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setMenus(data);
      }
    } catch (error) {
      console.error('Error fetching menus:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSelection = async (date: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`/api/selections?date=${date}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data) {
          setSelections((prev) => ({ ...prev, [date]: data }));
        }
      }
    } catch (error) {
      console.error('Error fetching selection:', error);
    }
  };

  const handleSaveSelection = async () => {
    const token = localStorage.getItem('token');
    if (!token || !selectedDate) return;

    setSaving(true);
    const menu = menus.find((m) => m.date === selectedDate);
    if (!menu) return;

    const currentSelection = selections[selectedDate] || {
      breakfast: false,
      lunch: false,
      eveningSnacks: false,
    };

    try {
      const response = await fetch('/api/selections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          menuId: menu.id,
          date: selectedDate,
          ...currentSelection,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setSelections((prev) => ({ ...prev, [selectedDate]: data }));
        alert('Meal selection saved successfully!');
      }
    } catch (error) {
      console.error('Error saving selection:', error);
      alert('Failed to save selection');
    } finally {
      setSaving(false);
    }
  };

  const toggleMeal = (mealType: 'breakfast' | 'lunch' | 'eveningSnacks') => {
    setSelections((prev) => ({
      ...prev,
      [selectedDate]: {
        ...(prev[selectedDate] || {}),
        [mealType]: !prev[selectedDate]?.[mealType],
      },
    }));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const currentMenu = menus.find((m) => m.date === selectedDate);
  const currentSelection = selections[selectedDate] || {
    breakfast: false,
    lunch: false,
    eveningSnacks: false,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Karmic Canteen</h1>
            <p className="text-sm text-gray-600">Welcome, {user?.name}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Date
          </label>
          <select
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {menus.map((menu) => (
              <option key={menu.date} value={menu.date}>
                {format(new Date(menu.date), 'EEEE, MMMM d, yyyy')}
              </option>
            ))}
          </select>
        </div>

        {currentMenu && (
          <div className="space-y-6">
            <MenuSection
              title="Breakfast"
              items={currentMenu.breakfast}
              selected={currentSelection.breakfast}
              onToggle={() => toggleMeal('breakfast')}
            />
            <MenuSection
              title="Lunch"
              items={currentMenu.lunch}
              selected={currentSelection.lunch}
              onToggle={() => toggleMeal('lunch')}
            />
            <MenuSection
              title="Evening Snacks"
              items={currentMenu.eveningSnacks}
              selected={currentSelection.eveningSnacks}
              onToggle={() => toggleMeal('eveningSnacks')}
            />

            <div className="flex justify-center">
              <button
                onClick={handleSaveSelection}
                disabled={saving}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400"
              >
                {saving ? 'Saving...' : 'Save Selection'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MenuSection({
  title,
  items,
  selected,
  onToggle,
}: {
  title: string;
  items: MenuItem[];
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={selected}
            onChange={onToggle}
            className="w-5 h-5 text-blue-600"
          />
          <span className="text-sm font-medium">
            {selected ? 'Opted In' : 'Opt In'}
          </span>
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-semibold text-gray-800">{item.name}</h3>
              <span
                className={`text-xs px-2 py-1 rounded ${
                  item.category === 'vegetarian'
                    ? 'bg-green-100 text-green-700'
                    : item.category === 'vegan'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {item.category}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-3">{item.description}</p>
            {item.nutritionalInfo && (
              <div className="text-xs text-gray-500 space-y-1">
                <p>Calories: {item.nutritionalInfo.calories}</p>
                <p>
                  P: {item.nutritionalInfo.protein}g | C:{' '}
                  {item.nutritionalInfo.carbs}g | F: {item.nutritionalInfo.fats}
                  g
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
