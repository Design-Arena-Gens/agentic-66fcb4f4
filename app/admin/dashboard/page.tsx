'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { format, addDays } from 'date-fns';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface Stats {
  totalEmployees: number;
  breakfastCount: number;
  lunchCount: number;
  eveningSnacksCount: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [selectedDate, setSelectedDate] = useState(format(addDays(new Date(), 1), 'yyyy-MM-dd'));
  const [stats, setStats] = useState<Stats | null>(null);
  const [wasteReports, setWasteReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'stats' | 'waste'>('stats');

  // Waste report form
  const [wasteForm, setWasteForm] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    mealType: 'breakfast',
    itemName: '',
    preparedQuantity: 0,
    consumedQuantity: 0,
    wastedQuantity: 0,
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'admin') {
      router.push('/employee/dashboard');
      return;
    }

    setUser(parsedUser);
    fetchStats(token, selectedDate);
    fetchWasteReports(token);
  }, [router, selectedDate]);

  const fetchStats = async (token: string, date: string) => {
    try {
      const response = await fetch(`/api/admin/stats?date=${date}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWasteReports = async (token: string) => {
    try {
      const response = await fetch('/api/admin/waste', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setWasteReports(data);
      }
    } catch (error) {
      console.error('Error fetching waste reports:', error);
    }
  };

  const handleWasteFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch('/api/admin/waste', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(wasteForm),
      });

      if (response.ok) {
        alert('Waste report submitted successfully!');
        setWasteForm({
          date: format(new Date(), 'yyyy-MM-dd'),
          mealType: 'breakfast',
          itemName: '',
          preparedQuantity: 0,
          consumedQuantity: 0,
          wastedQuantity: 0,
        });
        fetchWasteReports(token);
      }
    } catch (error) {
      console.error('Error submitting waste report:', error);
      alert('Failed to submit waste report');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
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
            <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
            <p className="text-sm text-gray-600">Karmic Canteen Management</p>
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
        <div className="mb-6 flex space-x-4 border-b">
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'stats'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600'
            }`}
          >
            Meal Statistics
          </button>
          <button
            onClick={() => setActiveTab('waste')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'waste'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600'
            }`}
          >
            Waste Management
          </button>
        </div>

        {activeTab === 'stats' && (
          <div className="space-y-6">
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Total Employees"
                  value={stats.totalEmployees}
                  color="blue"
                />
                <StatCard
                  title="Breakfast Orders"
                  value={stats.breakfastCount}
                  color="green"
                />
                <StatCard
                  title="Lunch Orders"
                  value={stats.lunchCount}
                  color="orange"
                />
                <StatCard
                  title="Evening Snacks"
                  value={stats.eveningSnacksCount}
                  color="purple"
                />
              </div>
            )}

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Preparation Summary for {format(new Date(selectedDate), 'MMMM d, yyyy')}
              </h2>
              {stats && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-gray-50 rounded">
                    <span className="font-medium">Breakfast</span>
                    <span className="text-lg font-bold text-green-600">
                      {stats.breakfastCount} meals
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gray-50 rounded">
                    <span className="font-medium">Lunch</span>
                    <span className="text-lg font-bold text-orange-600">
                      {stats.lunchCount} meals
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gray-50 rounded">
                    <span className="font-medium">Evening Snacks</span>
                    <span className="text-lg font-bold text-purple-600">
                      {stats.eveningSnacksCount} meals
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'waste' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Record Food Waste
              </h2>
              <form onSubmit={handleWasteFormSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date
                    </label>
                    <input
                      type="date"
                      value={wasteForm.date}
                      onChange={(e) =>
                        setWasteForm({ ...wasteForm, date: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meal Type
                    </label>
                    <select
                      value={wasteForm.mealType}
                      onChange={(e) =>
                        setWasteForm({ ...wasteForm, mealType: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="breakfast">Breakfast</option>
                      <option value="lunch">Lunch</option>
                      <option value="eveningSnacks">Evening Snacks</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Item Name
                  </label>
                  <input
                    type="text"
                    value={wasteForm.itemName}
                    onChange={(e) =>
                      setWasteForm({ ...wasteForm, itemName: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Prepared Quantity (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={wasteForm.preparedQuantity}
                      onChange={(e) =>
                        setWasteForm({
                          ...wasteForm,
                          preparedQuantity: parseFloat(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Consumed Quantity (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={wasteForm.consumedQuantity}
                      onChange={(e) =>
                        setWasteForm({
                          ...wasteForm,
                          consumedQuantity: parseFloat(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Wasted Quantity (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={wasteForm.wastedQuantity}
                      onChange={(e) =>
                        setWasteForm({
                          ...wasteForm,
                          wastedQuantity: parseFloat(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700"
                >
                  Submit Waste Report
                </button>
              </form>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Waste Reports History
              </h2>
              {wasteReports.length === 0 ? (
                <p className="text-gray-600">No waste reports recorded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">
                          Date
                        </th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">
                          Meal Type
                        </th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">
                          Item
                        </th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">
                          Prepared (kg)
                        </th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">
                          Wasted (kg)
                        </th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">
                          Waste %
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {wasteReports.map((report, index) => (
                        <tr key={index} className="border-t">
                          <td className="px-4 py-2 text-sm">
                            {format(new Date(report.date), 'MMM d, yyyy')}
                          </td>
                          <td className="px-4 py-2 text-sm capitalize">
                            {report.mealType}
                          </td>
                          <td className="px-4 py-2 text-sm">{report.itemName}</td>
                          <td className="px-4 py-2 text-sm">
                            {report.preparedQuantity}
                          </td>
                          <td className="px-4 py-2 text-sm">
                            {report.wastedQuantity}
                          </td>
                          <td className="px-4 py-2 text-sm">
                            <span
                              className={`px-2 py-1 rounded ${
                                report.wastePercentage > 20
                                  ? 'bg-red-100 text-red-700'
                                  : report.wastePercentage > 10
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : 'bg-green-100 text-green-700'
                              }`}
                            >
                              {report.wastePercentage}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  const colorClasses: { [key: string]: string } = {
    blue: 'bg-blue-100 text-blue-800',
    green: 'bg-green-100 text-green-800',
    orange: 'bg-orange-100 text-orange-800',
    purple: 'bg-purple-100 text-purple-800',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-sm font-medium text-gray-600 mb-2">{title}</h3>
      <p className={`text-3xl font-bold ${colorClasses[color]}`}>{value}</p>
    </div>
  );
}
