import { useState, useEffect } from 'react';
import { useThemeStore } from '../../store/theme';
import { promptService } from '../../services/api';
import { Bot, Plus, Loader, Trash2, Edit, Play, Copy, Check, FileText } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, EmptyState, Loader as PageLoader } from '../../components/ui/Card';
import { Button, IconButton } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal, ConfirmModal } from '../../components/ui/Modal';

const MODELS = [
  { value: 'gpt-4', label: 'GPT-4' },
  { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
  { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
  { value: 'claude-3-5-sonnet-20241022', label: 'Claude 3.5 Sonnet' },
  { value: 'claude-3-opus-20240229', label: 'Claude 3 Opus' },
];

export default function Prompts() {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [testMessage, setTestMessage] = useState('');
  const [formData, setFormData] = useState({
    name: '', description: '', systemPrompt: '', model: 'gpt-4', temperature: 0.7, maxTokens: 500, isDefault: false
  });
  const [saving, setSaving] = useState(false);
  const { language } = useThemeStore();

  useEffect(() => {
    loadPrompts();
  }, []);

  const loadPrompts = async () => {
    try {
      const response = await promptService.list();
      setPrompts(response.data.data);
    } catch (error) {
      console.error('Failed to load prompts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingPrompt) {
        await promptService.update(editingPrompt.id, formData);
      } else {
        await promptService.create(formData);
      }
      setShowModal(false);
      setEditingPrompt(null);
      setFormData({ name: '', description: '', systemPrompt: '', model: 'gpt-4', temperature: 0.7, maxTokens: 500, isDefault: false });
      loadPrompts();
    } catch (error) {
      console.error('Failed to save prompt:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await promptService.delete(deletingId);
      setShowDeleteConfirm(false);
      setDeletingId(null);
      loadPrompts();
    } catch (error) {
      console.error('Failed to delete prompt:', error);
    }
  };

  const handleTest = async (promptId) => {
    setTesting(true);
    setTestResult(null);
    setEditingPrompt(prompts.find(p => p.id === promptId));
    setShowTestModal(true);

    try {
      const response = await promptService.test(promptId, { testMessage });
      setTestResult(response.data.data);
    } catch (error) {
      console.error('Failed to test prompt:', error);
    } finally {
      setTesting(false);
    }
  };

  const openEdit = (prompt) => {
    setEditingPrompt(prompt);
    setFormData({
      name: prompt.name,
      description: prompt.description || '',
      systemPrompt: prompt.systemPrompt,
      model: prompt.model,
      temperature: prompt.temperature,
      maxTokens: prompt.maxTokens,
      isDefault: prompt.isDefault,
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'الذكاء الاصطناعي' : 'AI Prompts'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {language === 'ar' ? 'إدارة prompts الذكاء الاصطناعي' : 'Manage AI prompts for auto-replies'}
          </p>
        </div>
        <Button onClick={() => { setEditingPrompt(null); setFormData({ name: '', description: '', systemPrompt: '', model: 'gpt-4', temperature: 0.7, maxTokens: 500, isDefault: false }); setShowModal(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          {language === 'ar' ? 'إضافة prompt' : 'Add Prompt'}
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <PageLoader size="lg" />
        </div>
      ) : prompts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {prompts.map((prompt) => (
            <Card key={prompt.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <Bot className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{prompt.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{prompt.model}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {prompt.isDefault && <Badge variant="info">Default</Badge>}
                    {prompt.isActive ? <Badge variant="success">Active</Badge> : <Badge>Inactive</Badge>}
                  </div>
                </div>

                {prompt.description && (
                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{prompt.description}</p>
                )}

                <div className="mt-4 flex gap-2">
                  <Button variant="secondary" size="sm" className="flex-1" onClick={() => handleTest(prompt.id)}>
                    <Play className="w-4 h-4 mr-1" />
                    {language === 'ar' ? 'اختبار' : 'Test'}
                  </Button>
                  <IconButton size="sm" onClick={() => openEdit(prompt)}>
                    <Edit className="w-4 h-4" />
                  </IconButton>
                  <IconButton size="sm" onClick={() => { setDeletingId(prompt.id); setShowDeleteConfirm(true); }}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </IconButton>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Bot}
          title={language === 'ar' ? 'لا توجد prompts' : 'No prompts'}
          description={language === 'ar' ? 'أنشئ prompt للبدء' : 'Create a prompt to get started'}
          action={
            <Button onClick={() => setShowModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'إضافة prompt' : 'Add Prompt'}
            </Button>
          }
        />
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingPrompt ? (language === 'ar' ? 'تعديل Prompt' : 'Edit Prompt') : (language === 'ar' ? 'إضافة Prompt' : 'Add Prompt')} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label={language === 'ar' ? 'الاسم' : 'Name'} value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          <Input label={language === 'ar' ? 'الوصف' : 'Description'} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
          <Textarea label={language === 'ar' ? 'System Prompt' : 'System Prompt'} value={formData.systemPrompt} onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })} rows={6} required placeholder={language === 'ar' ? 'أنت مساعد ذكي...' : 'You are a helpful assistant...'} />
          <div className="grid grid-cols-2 gap-4">
            <Select label={language === 'ar' ? 'الموديل' : 'Model'} value={formData.model} onChange={(e) => setFormData({ ...formData, model: e.target.value })} options={MODELS} />
            <Input label={language === 'ar' ? 'Max Tokens' : 'Max Tokens'} type="number" value={formData.maxTokens} onChange={(e) => setFormData({ ...formData, maxTokens: parseInt(e.target.value) })} />
          </div>
          <Input label={language === 'ar' ? 'Temperature' : 'Temperature'} type="number" step="0.1" min="0" max="2" value={formData.temperature} onChange={(e) => setFormData({ ...formData, temperature: parseFloat(e.target.value) })} />
          <div className="flex gap-3 justify-end">
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>{language === 'ar' ? 'إلغاء' : 'Cancel'}</Button>
            <Button type="submit" loading={saving}>{language === 'ar' ? 'حفظ' : 'Save'}</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showTestModal} onClose={() => setShowTestModal(false)} title={language === 'ar' ? 'اختبار Prompt' : 'Test Prompt'} size="lg">
        <div className="space-y-4">
          <Textarea
            label={language === 'ar' ? 'رسالة الاختبار' : 'Test Message'}
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            rows={3}
            placeholder={language === 'ar' ? 'أدخل رسالة للاختبار...' : 'Enter a message to test...'}
          />
          <Button onClick={() => handleTest(editingPrompt?.id)} loading={testing} className="w-full">
            <Play className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'تشغيل الاختبار' : 'Run Test'}
          </Button>

          {testResult && (
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{language === 'ar' ? 'النتيجة' : 'Result'}:</p>
              <p className="text-gray-900 dark:text-white whitespace-pre-wrap">{testResult.response}</p>
              <p className="text-xs text-gray-500 mt-2">{testResult.tokens} tokens • {testResult.model}</p>
            </div>
          )}
        </div>
      </Modal>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title={language === 'ar' ? 'حذف Prompt' : 'Delete Prompt'}
        message={language === 'ar' ? 'هل أنت متأكد من حذف هذا الـ prompt؟' : 'Are you sure you want to delete this prompt?'}
      />
    </div>
  );
}
