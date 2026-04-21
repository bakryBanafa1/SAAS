import { useState, useEffect } from 'react';
import { useThemeStore } from '../../store/theme';
import { broadcastService, instanceService, contactService } from '../../services/api';
import { Send, Plus, Loader, Trash2, Play, Pause, XCircle, BarChart2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, EmptyState, Loader as PageLoader } from '../../components/ui/Card';
import { Button, IconButton } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal, ConfirmModal } from '../../components/ui/Modal';

export default function Broadcasts() {
  const [broadcasts, setBroadcasts] = useState([]);
  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', messageTemplate: '', instanceId: '', delayBetween: 5, batchSize: 10
  });
  const [saving, setSaving] = useState(false);
  const { language } = useThemeStore();

  useEffect(() => {
    loadBroadcasts();
    loadInstances();
  }, [pagination.page]);

  const loadBroadcasts = async () => {
    try {
      const response = await broadcastService.list({ page: pagination.page, limit: pagination.limit });
      setBroadcasts(response.data.data.broadcasts);
      setPagination(prev => ({ ...prev, ...response.data.data.pagination }));
    } catch (error) {
      console.error('Failed to load broadcasts:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadInstances = async () => {
    try {
      const response = await instanceService.list();
      setInstances(response.data.data);
      if (response.data.data.length > 0) {
        setFormData(prev => ({ ...prev, instanceId: response.data.data[0].id }));
      }
    } catch (error) {
      console.error('Failed to load instances:', error);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await broadcastService.create(formData);
      setShowModal(false);
      setFormData({ name: '', messageTemplate: '', instanceId: instances[0]?.id || '', delayBetween: 5, batchSize: 10 });
      loadBroadcasts();
    } catch (error) {
      console.error('Failed to create broadcast:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleStart = async (id) => {
    try {
      await broadcastService.start(id);
      loadBroadcasts();
    } catch (error) {
      console.error('Failed to start broadcast:', error);
    }
  };

  const handlePause = async (id) => {
    try {
      await broadcastService.pause(id);
      loadBroadcasts();
    } catch (error) {
      console.error('Failed to pause broadcast:', error);
    }
  };

  const handleCancel = async (id) => {
    try {
      await broadcastService.cancel(id);
      loadBroadcasts();
    } catch (error) {
      console.error('Failed to cancel broadcast:', error);
    }
  };

  const handleDelete = async () => {
    try {
      await broadcastService.delete(deletingId);
      setShowDeleteConfirm(false);
      setDeletingId(null);
      loadBroadcasts();
    } catch (error) {
      console.error('Failed to delete broadcast:', error);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      draft: 'default',
      running: 'info',
      completed: 'success',
      paused: 'warning',
      cancelled: 'danger',
    };
    const labels = {
      draft: language === 'ar' ? 'مسودة' : 'Draft',
      running: language === 'ar' ? 'قيد التشغيل' : 'Running',
      completed: language === 'ar' ? 'مكتمل' : 'Completed',
      paused: language === 'ar' ? 'متوقف' : 'Paused',
      cancelled: language === 'ar' ? 'ملغى' : 'Cancelled',
    };
    return <Badge variant={variants[status] || 'default'}>{labels[status] || status}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'البث' : 'Broadcasts'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {language === 'ar' ? 'إرسال رسائل جماعية' : 'Send bulk messages to contacts'}
          </p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {language === 'ar' ? 'إنشاء حملة' : 'Create Campaign'}
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <PageLoader size="lg" />
        </div>
      ) : broadcasts.length > 0 ? (
        <div className="space-y-4">
          {broadcasts.map((broadcast) => (
            <Card key={broadcast.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${broadcast.status === 'running' ? 'bg-blue-100 dark:bg-blue-900/20' : 'bg-gray-100 dark:bg-gray-800'}`}>
                      <Send className={`w-6 h-6 ${broadcast.status === 'running' ? 'text-blue-600' : 'text-gray-400'}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{broadcast.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {broadcast.instance?.name || '-'}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(broadcast.status)}
                </div>

                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                  {broadcast.messageTemplate}
                </p>

                <div className="mt-4 grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">{language === 'ar' ? 'إجمالي' : 'Total'}</p>
                    <p className="font-medium text-gray-900 dark:text-white">{broadcast.totalContacts}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">{language === 'ar' ? 'تم الإرسال' : 'Sent'}</p>
                    <p className="font-medium text-green-600">{broadcast.sentCount}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">{language === 'ar' ? 'فشل' : 'Failed'}</p>
                    <p className="font-medium text-red-600">{broadcast.failedCount}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">{language === 'ar' ? 'نسبة النجاح' : 'Success Rate'}</p>
                    <p className="font-medium text-gray-900 dark:text-white">{broadcast.deliveryRate?.toFixed(1) || 0}%</p>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  {broadcast.status === 'draft' && (
                    <Button size="sm" onClick={() => handleStart(broadcast.id)}>
                      <Play className="w-4 h-4 mr-1" />
                      {language === 'ar' ? 'بدء' : 'Start'}
                    </Button>
                  )}
                  {broadcast.status === 'running' && (
                    <>
                      <Button size="sm" variant="secondary" onClick={() => handlePause(broadcast.id)}>
                        <Pause className="w-4 h-4 mr-1" />
                        {language === 'ar' ? 'إيقاف مؤقت' : 'Pause'}
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleCancel(broadcast.id)}>
                        <XCircle className="w-4 h-4 mr-1" />
                        {language === 'ar' ? 'إلغاء' : 'Cancel'}
                      </Button>
                    </>
                  )}
                  <IconButton onClick={() => { setDeletingId(broadcast.id); setShowDeleteConfirm(true); }} disabled={broadcast.status === 'running'}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </IconButton>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Send}
          title={language === 'ar' ? 'لا توجد حملات' : 'No broadcasts'}
          description={language === 'ar' ? 'أنشئ حملة بث للبدء' : 'Create a broadcast campaign to get started'}
          action={
            <Button onClick={() => setShowModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'إنشاء حملة' : 'Create Campaign'}
            </Button>
          }
        />
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={language === 'ar' ? 'إنشاء حملة جديدة' : 'Create New Campaign'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label={language === 'ar' ? 'اسم الحملة' : 'Campaign Name'} value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          <Select
            label={language === 'ar' ? 'الجولة' : 'Instance'}
            value={formData.instanceId}
            onChange={(e) => setFormData({ ...formData, instanceId: e.target.value })}
            options={instances.map(i => ({ value: i.id, label: i.name }))}
            required
          />
          <Textarea
            label={language === 'ar' ? 'نص الرسالة' : 'Message Template'}
            value={formData.messageTemplate}
            onChange={(e) => setFormData({ ...formData, messageTemplate: e.target.value })}
            rows={4}
            required
            placeholder={language === 'ar' ? 'مرحباً {name}!...' : 'Hello {name}!...'}
          />
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {language === 'ar' ? 'استخدم {name} لإدراج اسم جهة الاتصال' : 'Use {name} to insert contact name'}
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Input label={language === 'ar' ? 'التأخير (ثواني)' : 'Delay (seconds)'} type="number" value={formData.delayBetween} onChange={(e) => setFormData({ ...formData, delayBetween: parseInt(e.target.value) })} />
            <Input label={language === 'ar' ? 'حجم الدفعة' : 'Batch Size'} type="number" value={formData.batchSize} onChange={(e) => setFormData({ ...formData, batchSize: parseInt(e.target.value) })} />
          </div>
          <div className="flex gap-3 justify-end">
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>{language === 'ar' ? 'إلغاء' : 'Cancel'}</Button>
            <Button type="submit" loading={saving}>{language === 'ar' ? 'إنشاء' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title={language === 'ar' ? 'حذف الحملة' : 'Delete Campaign'}
        message={language === 'ar' ? 'هل أنت متأكد من حذف هذه الحملة؟' : 'Are you sure you want to delete this campaign?'}
      />
    </div>
  );
}
