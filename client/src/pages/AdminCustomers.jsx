import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';
import { Users, Search, Mail, Phone, Award, Trash2, Pencil } from 'lucide-react';
import toast from 'react-hot-toast';
import AddCustomerModal from '../components/AddCustomerModal';
import ConfirmModal from '../components/ConfirmModal';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    fetchCustomers();
    if (location.state?.openAddModal) {
      setIsModalOpen(true);
    }
  }, [location.state]);

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/customers');
      setCustomers(response.data);
    } catch (error) {
      toast.error('Failed to fetch customers');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = (customer) => {
    setCustomerToDelete(customer);
    setIsDeleteModalOpen(true);
  };

  const executeDelete = async () => {
    if (!customerToDelete) return;
    
    try {
      await api.delete(`/customers/${customerToDelete.id}`);
      toast.success('Customer deleted successfully');
      fetchCustomers();
    } catch (error) {
      toast.error('Failed to delete customer');
    } finally {
      setIsDeleteModalOpen(false);
      setCustomerToDelete(null);
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (isLoading) return <div className="p-8">Loading customers...</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-surface-900">Customers & Users</h1>
          <p className="text-surface-500 mt-1">Manage your customer relationships and loyalty scores</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Users size={20} />
          Add New Customer
        </button>
      </div>

      <AddCustomerModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onCustomerAdded={fetchCustomers} 
      />

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setCustomerToDelete(null);
        }}
        onConfirm={executeDelete}
        title="Delete Customer"
        message={`Are you sure you want to delete "${customerToDelete?.name}"? Customer data and loyalty points will be permanently removed.`}
        confirmText="Delete Customer"
        type="danger"
      />

      <div className="card mb-8">
        <div className="p-4 border-b border-surface-200 bg-surface-50">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
            <input
              type="text"
              placeholder="Search by name or email..."
              className="input-field pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-100 text-surface-600 font-medium uppercase tracking-wider text-xs">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4">Loyalty Points</th>
                <th className="px-6 py-4">Joined At</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-200">
              {filteredCustomers.map(customer => (
                <tr key={customer.id} className="hover:bg-surface-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-surface-900">{customer.name}</div>
                    <div className="text-xs text-surface-500">ID: #{customer.id}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-surface-600">
                        <Mail size={14} className="opacity-50" />
                        <span>{customer.email || 'No email provided'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-surface-600">
                        <Phone size={14} className="opacity-50" />
                        <span>{customer.phone || 'No phone recorded'}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-amber-600 font-bold">
                       <Award size={18} />
                       <span>{customer.loyalty_points} pts</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-surface-500">
                    {new Date(customer.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                       <button 
                          className="p-2 text-surface-400 hover:text-primary-600 transition-colors"
                          title="Edit Customer"
                       >
                          <Pencil size={18} />
                       </button>
                       {user?.role === 'admin' && (
                         <button 
                            onClick={() => handleDeleteClick(customer)}
                            className="p-2 text-surface-400 hover:text-red-600 transition-colors"
                            title="Delete Customer"
                         >
                            <Trash2 size={18} />
                         </button>
                       )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminCustomers;
