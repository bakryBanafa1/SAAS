import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '../../store/theme';
import { instanceService } from '../../services/api';
import { Smartphone, Plus, Wifi, WifiOff, Loader, MoreVertical, Trash2, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, EmptyState, Loader as PageLoader } from '../../components/ui/Card';
import { Button, IconButton } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';

export default function Instances() {
  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newInstance, setNewInstance] = useState({ name: '' });
  const [error, setError] = useState('');
  const { language } = useThemeStore();

  useEffect(() => {
    loadInstances();
  }, []);

  const loadInstances = async () => {
    try {
      const response = await instanceService.list();
      setInstances(response.data.data);
    } catch (error) {
      console.error('Failed to load instances:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);

    try {
      await instanceService.create(newInstance);
      setShowModal(false);
      setNewInstance({ name: '' });
      loadInstances();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create instance');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure you want to delete?')) {
      return;
    }

    try {
      await instanceService.delete(id);
      loadInstances();
    } catch (error) {
      console.error('Failed to delete instance:', error);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      connected: 'success',
      disconnected: 'danger',
      pending: 'warning',
    };
    const labels = {
      connected: language === 'ar' ? 'متصل' : 'Connected',
      disconnected: language === 'ar' ? 'غير متصل' : 'Disconnected',
      pending: language === 'ar' ? 'قيد الانتظار' : 'Pending',
    };
    return <Badge variant={variants[status] || 'default'}>{labels[status] || status}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <PageLoader size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'جولات واتساب' : 'WhatsApp Instances'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {language === 'ar' ? 'إدارة جولات واتساب' : 'Manage your WhatsApp instances'}
          </p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {language === 'ar' ? 'إضافة جولة' : 'Add Instance'}
        </Button>
      </div>

      {instances.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {instances.map((instance) => (
            <Card key={instance.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${instance.status === 'connected' ? 'bg-green-100 dark:bg-green-900/20' : 'bg-gray-100 dark:bg-gray-800'}`}>
                      <Smartphone className={`w-6 h-6 ${instance.status === 'connected' ? 'text-green-600' : 'text-gray-400'}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{instance.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{instance.phoneNumber || '-'}</p>
                    </div>
                  </div>
                  {getStatusBadge(instance.status)}
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Link to={`/instances/${instance.id}`} className="flex-1">
                    <Button variant="secondary" className="w-full">
                      {language === 'ar' ? 'فتح' : 'Open'}
                    </Button>
                  </Link>
                  <IconButton onClick={() => handleDelete(instance.id)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </IconButton>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Smartphone}
          title={language === 'ar' ? 'لا توجد جولات' : 'No instances'}
          description={language === 'ar' ? 'أنشئ جولة واتساب للبدء' : 'Create a WhatsApp instance to get started'}
          action={
            <Button onClick={() => setShowModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'إنشاء جولة' : 'Create Instance'}
            </Button>
          }
        />
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={language === 'ar' ? 'إنشاء جولة جديدة' : 'Create New Instance'} size="sm">
        <form onSubmit={handleCreate} className="space-y-4">
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm">
              {error}
            </div>
          )}

          <Input
            label={language === 'ar' ? 'اسم الجولة' : 'Instance Name'}
            value={newInstance.name}
            onChange={(e) => setNewInstance({ ...newInstance, name: e.target.value })}
            placeholder={language === 'ar' ? 'مثال: جولة العمل' : 'e.g., Business'}
            required
          />

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button type="submit" loading={creating}>
              {language === 'ar' ? 'إنشاء' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}