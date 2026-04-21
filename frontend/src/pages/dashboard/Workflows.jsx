import { useState, useEffect } from 'react';
import { useThemeStore } from '../../store/theme';
import { workflowService } from '../../services/api';
import { Workflow, Plus, Loader, Trash2, Edit, Play, Webhook, ToggleLeft, ToggleRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, EmptyState, Loader as PageLoader } from '../../components/ui/Card';
import { Button, IconButton } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal, ConfirmModal } from '../../components/ui/Modal';

export default function Workflows() {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [testing, setTesting] = useState(false);
  const [formData, setFormData] = useState({
    name: '', description: '', n8nWebhookUrl: '', triggerType: 'webhook', isActive: true
  });
  const [saving, setSaving] = useState(false);
  const { language } = useThemeStore();

  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = async () => {
    try {
      const response = await workflowService.list();
      setWorkflows(response.data.data);
    } catch (error) {
      console.error('Failed to load workflows:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingWorkflow) {
        await workflowService.update(editingWorkflow.id, formData);
      } else {
        await workflowService.create(formData);
      }
      setShowModal(false);
      setEditingWorkflow(null);
      setFormData({ name: '', description: '', n8nWebhookUrl: '', triggerType: 'webhook', isActive: true });
      loadWorkflows();
    } catch (error) {
      console.error('Failed to save workflow:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await workflowService.delete(deletingId);
      setShowDeleteConfirm(false);
      setDeletingId(null);
      loadWorkflows();
    } catch (error) {
      console.error('Failed to delete workflow:', error);
    }
  };

  const handleTest = async (workflowId) => {
    setTesting(true);
    try {
      await workflowService.test(workflowId, { test: true });
      alert(language === 'ar' ? 'تم إرسال طلب الاختبار بنجاح' : 'Test request sent successfully');
    } catch (error) {
      console.error('Failed to test workflow:', error);
    } finally {
      setTesting(false);
    }
  };

  const handleToggle = async (workflow) => {
    try {
      await workflowService.update(workflow.id, { isActive: !workflow.isActive });
      loadWorkflows();
    } catch (error) {
      console.error('Failed to toggle workflow:', error);
    }
  };

  const openEdit = (workflow) => {
    setEditingWorkflow(workflow);
    setFormData({
      name: workflow.name,
      description: workflow.description || '',
      n8nWebhookUrl: workflow.n8nWebhookUrl || '',
      triggerType: workflow.triggerType,
      isActive: workflow.isActive,
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'أتمتة العمل' : 'Workflows'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {language === 'ar' ? 'إدارة workflows مع n8n' : 'Manage n8n workflow integrations'}
          </p>
        </div>
        <Button onClick={() => { setEditingWorkflow(null); setFormData({ name: '', description: '', n8nWebhookUrl: '', triggerType: 'webhook', isActive: true }); setShowModal(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          {language === 'ar' ? 'إضافة workflow' : 'Add Workflow'}
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <PageLoader size="lg" />
        </div>
      ) : workflows.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workflows.map((workflow) => (
            <Card key={workflow.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                      <Webhook className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{workflow.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{workflow.triggerType}</p>
                    </div>
                  </div>
                  <button onClick={() => handleToggle(workflow)}>
                    {workflow.isActive ? (
                      <ToggleRight className="w-6 h-6 text-green-500" />
                    ) : (
                      <ToggleLeft className="w-6 h-6 text-gray-400" />
                    )}
                  </button>
                </div>

                {workflow.description && (
                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{workflow.description}</p>
                )}

                {workflow.n8nWebhookUrl && (
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 truncate">{workflow.n8nWebhookUrl}</p>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => handleTest(workflow.id)} disabled={testing}>
                      <Play className="w-4 h-4 mr-1" />
                      {language === 'ar' ? 'اختبار' : 'Test'}
                    </Button>
                    <IconButton size="sm" onClick={() => openEdit(workflow)}>
                      <Edit className="w-4 h-4" />
                    </IconButton>
                    <IconButton size="sm" onClick={() => { setDeletingId(workflow.id); setShowDeleteConfirm(true); }}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </IconButton>
                  </div>
                  <Badge variant={workflow.isActive ? 'success' : 'default'}>
                    {workflow.isActive ? (language === 'ar' ? 'نشط' : 'Active') : (language === 'ar' ? 'غير نشط' : 'Inactive')}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Workflow}
          title={language === 'ar' ? 'لا توجد workflows' : 'No workflows'}
          description={language === 'ar' ? 'أنشئ workflow للبدء' : 'Create a workflow to get started'}
          action={
            <Button onClick={() => setShowModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'إضافة workflow' : 'Add Workflow'}
            </Button>
          }
        />
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingWorkflow ? (language === 'ar' ? 'تعديل Workflow' : 'Edit Workflow') : (language === 'ar' ? 'إضافة Workflow' : 'Add Workflow')} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label={language === 'ar' ? 'الاسم' : 'Name'} value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          <Input label={language === 'ar' ? 'الوصف' : 'Description'} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
          <Input label={language === 'ar' ? 'رابط Webhook' : 'Webhook URL'} value={formData.n8nWebhookUrl} onChange={(e) => setFormData({ ...formData, n8nWebhookUrl: e.target.value })} placeholder="https://your-n8n.com/webhook/..." />
          <Select
            label={language === 'ar' ? 'نوع المحفز' : 'Trigger Type'}
            value={formData.triggerType}
            onChange={(e) => setFormData({ ...formData, triggerType: e.target.value })}
            options={[
              { value: 'webhook', label: 'Webhook' },
              { value: 'message', label: language === 'ar' ? 'رسالة جديدة' : 'New Message' },
              { value: 'contact', label: language === 'ar' ? 'جهة اتصال جديدة' : 'New Contact' },
            ]}
          />
          <div className="flex gap-3 justify-end">
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>{language === 'ar' ? 'إلغاء' : 'Cancel'}</Button>
            <Button type="submit" loading={saving}>{language === 'ar' ? 'حفظ' : 'Save'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title={language === 'ar' ? 'حذف Workflow' : 'Delete Workflow'}
        message={language === 'ar' ? 'هل أنت متأكد من حذف هذا الـ workflow؟' : 'Are you sure you want to delete this workflow?'}
      />
    </div>
  );
}
