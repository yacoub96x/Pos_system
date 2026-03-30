import { Users, Plus, Shield, ShieldCheck } from 'lucide-react';

const UserManagement = () => {
  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8 text-left">
        <div>
          <h1 className="text-3xl font-bold text-surface-900">User Management</h1>
          <p className="text-surface-500 mt-1">Manage system accounts and permissions</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Add New User
        </button>
      </div>

      <div className="card text-left">
        <div className="p-8 text-center text-surface-500 border-2 border-dashed border-surface-200 rounded-xl">
           <ShieldCheck size={48} className="mx-auto mb-4 opacity-20" />
           <p className="text-lg font-medium text-surface-900">User Management Portal</p>
           <p className="mt-1">This high-security area is restricted to system administrators.</p>
           <div className="mt-6 flex justify-center gap-4">
              <div className="p-4 bg-surface-50 rounded-xl border border-surface-100 flex flex-col items-center w-32">
                 <span className="text-2xl font-bold text-surface-900">1</span>
                 <span className="text-xs uppercase font-bold text-surface-400">Admin</span>
              </div>
              <div className="p-4 bg-surface-50 rounded-xl border border-surface-100 flex flex-col items-center w-32">
                 <span className="text-2xl font-bold text-surface-900">2</span>
                 <span className="text-xs uppercase font-bold text-surface-400">Managers</span>
              </div>
              <div className="p-4 bg-surface-50 rounded-xl border border-surface-100 flex flex-col items-center w-32">
                 <span className="text-2xl font-bold text-surface-900">3</span>
                 <span className="text-xs uppercase font-bold text-surface-400">Cashiers</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
