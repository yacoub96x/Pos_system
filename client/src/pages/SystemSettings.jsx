import { useState, useRef } from 'react';
import { Settings, Shield, Save, Database, Cloud, Download, Upload } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const SystemSettings = () => {
  const [isRestoring, setIsRestoring] = useState(false);
  const fileInputRef = useRef(null);

  const handleBackup = async () => {
    try {
      const response = await api.get('/backup/download', {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      const contentDisposition = response.headers['content-disposition'];
      let fileName = 'pos_backup.db';
      if (contentDisposition) {
        const fileNameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
        if (fileNameMatch && fileNameMatch.length === 2)
            fileName = fileNameMatch[1];
      }

      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Backup downloaded successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to download backup');
    }
  };

  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!confirm('WARNING: This will overwrite your current active database and replace it. Any unsaved data will be lost. The system will restart automatically. Are you sure you want to proceed?')) {
      e.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('database', file);

    try {
      setIsRestoring(true);
      toast.loading('Restoring database...', { id: 'restore' });
      
      await api.post('/backup/restore', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      toast.success('Database restored successfully! Restarting...', { id: 'restore' });
      
      setTimeout(() => {
        window.location.reload();
      }, 2000);
      
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Failed to restore database', { id: 'restore' });
      setIsRestoring(false);
    }
    
    e.target.value = '';
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8 text-left">
        <div>
          <h1 className="text-3xl font-bold text-surface-900">System Settings</h1>
          <p className="text-surface-500 mt-1">Configure global application parameters</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Save size={20} />
          Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
        <div className="card p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Database size={20} className="text-primary-500" />
            Database Backup & Recovery
          </h2>
          <p className="text-surface-500 text-sm mb-6">Create and manage snapshots of your local SQLite database.</p>
          
          <div className="flex flex-col gap-3">
            <button 
              onClick={handleBackup}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2"
            >
              <Download size={20} />
              Download Full Backup
            </button>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept=".db,.sqlite,.sqlite3" 
              className="hidden" 
            />
            
            <button 
              onClick={handleRestoreClick}
              disabled={isRestoring}
              className="btn-secondary w-full py-3 flex items-center justify-center gap-2 border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300 transition-colors"
            >
              <Upload size={20} />
              {isRestoring ? 'Restoring...' : 'Restore Database'}
            </button>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Shield size={20} className="text-amber-500" />
            Security Defaults
          </h2>
          <p className="text-surface-500 text-sm mb-6">Manage session timeouts and mandatory two-factor authentication.</p>
          <button className="btn-secondary w-full py-3">Configure Security</button>
        </div>
      </div>
    </div>
  );
};

export default SystemSettings;
