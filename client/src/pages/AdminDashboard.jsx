import { useState, useEffect } from 'react';
import api from '../api/axios';
import { BarChart3, TrendingUp, Package, Users, Activity, Plus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Routes, Route, NavLink } from 'react-router-dom';
import AdminInventory from './AdminInventory';
import AdminCustomers from './AdminCustomers';
import UserManagement from './UserManagement';
import SystemSettings from './SystemSettings';

const Overview = ({ dashboardData }) => {
  const { salesSummary, lowStock } = dashboardData;
  const navigate = useNavigate();
  
  return (
    <>
      <h1 className="text-3xl font-bold text-surface-900 mb-8">Today's Overview</h1>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="card p-4 border-l-4 border-primary-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-surface-500 mb-1">Total Revenue</p>
              <h3 className="text-2xl font-bold text-surface-900">${(salesSummary.total_revenue || 0).toFixed(2)}</h3>
            </div>
            <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
              <TrendingUp size={20} />
            </div>
          </div>
        </div>

        <div className="card p-4 border-l-4 border-blue-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-surface-500 mb-1">Transactions</p>
              <h3 className="text-2xl font-bold text-surface-900">{salesSummary.total_transactions || 0}</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <Activity size={20} />
            </div>
          </div>
        </div>

        <div className="card p-4 border-l-4 border-amber-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-surface-500 mb-1">Low Stock Alerts</p>
              <h3 className="text-2xl font-bold text-surface-900">{lowStock.length}</h3>
            </div>
            <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
              <Package size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Details / Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card">
          <div className="p-6 border-b border-surface-200">
            <h2 className="text-xl font-bold text-surface-900">Low Stock Items</h2>
          </div>
          <div className="p-0 text-left">
            {lowStock.length > 0 ? (
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-50 text-surface-600">
                  <tr>
                    <th className="px-6 py-3 font-medium">Product Name</th>
                    <th className="px-6 py-3 font-medium text-right">In Stock</th>
                    <th className="px-6 py-3 font-medium text-right">Threshold</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-200">
                  {lowStock.map((item, idx) => (
                    <tr key={idx} className="hover:bg-surface-50">
                      <td className="px-6 py-4 font-medium text-surface-900">{item.name}</td>
                      <td className="px-6 py-4 text-right text-red-600 font-bold">{item.quantity}</td>
                      <td className="px-6 py-4 text-right text-surface-500">{item.low_stock_threshold}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
               <div className="p-8 text-center text-surface-500">All inventory levels are healthy.</div>
            )}
          </div>
        </div>
        
        <div className="card p-6 text-left">
          <h2 className="text-xl font-bold text-surface-900 mb-4">Quick Actions</h2>
          <div className="space-y-4">
            <button 
              onClick={() => navigate('/admin/inventory', { state: { openAddModal: true } })}
              className="w-full btn-secondary py-3 flex justify-between items-center group"
            >
              <span className="font-medium text-surface-700">Add New Product</span>
              <Plus size={18} className="text-surface-400 group-hover:text-primary-600 transition-colors" />
            </button>
            <button 
              onClick={() => navigate('/admin/inventory', { state: { openReceiveModal: true } })}
              className="w-full btn-secondary py-3 flex justify-between items-center group"
            >
              <span className="font-medium text-surface-700">Receive Inventory</span>
              <Package size={18} className="text-surface-400 group-hover:text-primary-600 transition-colors" />
            </button>
            <button 
              onClick={() => navigate('/admin/customers', { state: { openAddModal: true } })}
              className="w-full btn-secondary py-3 flex justify-between items-center group"
            >
              <span className="font-medium text-surface-700">Add New Customer</span>
              <Users size={18} className="text-surface-400 group-hover:text-primary-600 transition-colors" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

const AdminDashboard = () => {
  const defaultData = { salesSummary: { total_transactions: 0, total_revenue: 0 }, lowStock: [] };
  const [dashboardData, setDashboardData] = useState(defaultData);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/reports/dashboard');
        setDashboardData(response.data);
      } catch (error) {
        console.error('Failed to fetch dashboard', error);
        setFetchError(true);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (isLoading) return <div className="p-8">Loading dashboard metrics...</div>;
  if (fetchError) return (
    <div className="flex h-screen items-center justify-center bg-surface-50">
      <div className="text-center p-8">
        <p className="text-xl font-semibold text-red-600 mb-2">Failed to load dashboard</p>
        <p className="text-surface-500 mb-4">Could not connect to the server. Make sure the backend is running.</p>
        <button onClick={() => { setFetchError(false); setIsLoading(true); }} className="btn-primary px-4 py-2">Retry</button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-surface-50 overflow-hidden">
      {/* Admin Sidebar */}
      <div className="w-64 bg-surface-900 text-white flex flex-col shrink-0">
        <div className="p-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Activity className="text-primary-400" />
            Admin Panel
          </h2>
          <p className="text-sm text-surface-400 mt-1">Hello, {user?.username}</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4 text-left">
          <NavLink 
            to="/admin" 
            end
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/50' : 'text-surface-300 hover:bg-surface-800 hover:text-white'
              }`
            }
          >
            <BarChart3 size={20} />
            Overview
          </NavLink>
          <NavLink 
            to="/admin/inventory" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/50' : 'text-surface-300 hover:bg-surface-800 hover:text-white'
              }`
            }
          >
            <Package size={20} />
            Inventory & Products
          </NavLink>
          <NavLink 
            to="/admin/customers" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/50' : 'text-surface-300 hover:bg-surface-800 hover:text-white'
              }`
            }
          >
            <Users size={20} />
            Customers & Users
          </NavLink>

          {user?.role === 'admin' && (
            <>
              <NavLink 
                to="/admin/users" 
                className={({ isActive }) => 
                  `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                    isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/50' : 'text-surface-300 hover:bg-surface-800 hover:text-white'
                  }`
                }
              >
                <Activity size={20} />
                User Management
              </NavLink>
              <NavLink 
                to="/admin/settings" 
                className={({ isActive }) => 
                  `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                    isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/50' : 'text-surface-300 hover:bg-surface-800 hover:text-white'
                  }`
                }
              >
                <Plus size={20} />
                System Settings
              </NavLink>
            </>
          )}
        </nav>
        
        <div className="p-4 border-t border-surface-800">
           <button onClick={() => navigate('/')} className="w-full text-left px-4 py-2 text-surface-300 hover:text-white mb-2 transition-colors">Back to POS</button>
           <button onClick={logout} className="w-full text-left px-4 py-2 text-red-400 hover:text-red-300 transition-colors">Logout</button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-surface-50 text-left">
        <Routes>
          <Route index element={<Overview dashboardData={dashboardData} />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="customers" element={<AdminCustomers />} />
          {user?.role === 'admin' && (
            <>
              <Route path="users" element={<UserManagement />} />
              <Route path="settings" element={<SystemSettings />} />
            </>
          )}
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;
