import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useThemeStore } from '../../store/theme';
import { instanceService, promptService } from '../../services/api';
import { ArrowLeft, Smartphone, Wifi, WifiOff, QrCode, Loader, Copy, Check, RefreshCw, Power, Trash2, MessageSquare, Users, Settings } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, Loader as PageLoader } from '../../components/ui/Card';
import { Button, IconButton } from '../../components/ui/Button';
import { Input, Checkbox, Select } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';

export default function InstanceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [instance, setInstance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [qrCode, setQrCode] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const [settings, setSettings] = useState({ typingSimulator: true, AIEnabled: false, aiPromptId: '' });
  const [prompts, setPrompts] = useState([]);
  const { language } = useThemeStore();

  // Auto-refresh status when QR modal is open
  useEffect(() => {
    if (!showQR || instance?.status === 'connected') {
      return;
    }

    const interval = setInterval(async () => {
      try {
        const response = await instanceService.getQR(id);
        const data = response.data.data;

        if (data?.status === 'connected') {
          setShowQR(false);
          loadInstance();
        } else if (data?.base64) {
          setQrCode(data.base64);
        } else if (data?.qrcode) {
          setQrCode(data.qrcode);
        }
      } catch (error) {
        // Ignore errors during auto-refresh
      }
    }, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, [showQR, id, instance?.status]);

  useEffect(() => {
    loadInstance();
    loadPrompts();
  }, [id]);

  const loadPrompts = async () => {
    try {
      const response = await promptService.list();
      setPrompts(response.data.data || []);
    } catch (error) {
      console.error('Failed to load prompts:', error);
    }
  };

  const loadInstance = async () => {
    try {
      const response = await instanceService.get(id);
      setInstance(response.data.data);
      setSettings({
        typingSimulator: response.data.data.typingSimulator,
        AIEnabled: response.data.data.AIEnabled,
        aiPromptId: response.data.data.aiPromptId || ''
      });
    } catch (error) {
      console.error('Failed to load instance:', error);
      navigate('/instances');
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const response = await instanceService.connect(id);
      // Evolution API returns base64 image directly
      if (response.data.data?.base64) {
        setQrCode(response.data.data.base64);
        setShowQR(true);
      } else if (response.data.data?.qrcode) {
        setQrCode(response.data.data.qrcode);
        setShowQR(true);
      }
    } catch (error) {
      console.error('Failed to connect:', error);
      alert(error.response?.data?.message || 'Failed to connect');
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await instanceService.disconnect(id);
      loadInstance();
    } catch (error) {
      console.error('Failed to disconnect:', error);
    }
  };

  const handleQRRefresh = async () => {
    try {
      const response = await instanceService.getQR(id);
      const data = response.data.data;

      // If connected, close modal and reload
      if (data?.status === 'connected') {
        setShowQR(false);
        loadInstance();
      }
      // Otherwise show QR code
      else if (data?.base64) {
        setQrCode(data.base64);
        setShowQR(true);
      } else if (data?.qrcode) {
        setQrCode(data.qrcode);
        setShowQR(true);
      }
    } catch (error) {
      console.error('Failed to get QR:', error);
    }
  };

  const handleSaveSettings = async () => {
    try {
      // Save main settings
      await instanceService.update(id, settings);

      // Save webhook URL separately
      if (instance?.webhookUrl) {
        await instanceService.updateWebhook(id, instance.webhookUrl);
      }

      loadInstance();
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure you want to delete?')) {
      return;
    }

    try {
      await instanceService.delete(id);
      navigate('/instances');
    } catch (error) {
      console.error('Failed to delete instance:', error);
    }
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
      <div className="flex items-center gap-4">
        <Link to="/instances">
          <IconButton>
            <ArrowLeft className="w-5 h-5" />
          </IconButton>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{instance?.name}</h1>
          <p className="text-gray-500 dark:text-gray-400">
            {instance?.phoneNumber || (language === 'ar' ? 'لم يتم الاتصال بعد' : 'Not connected yet')}
          </p>
        </div>
        <Badge variant={instance?.status === 'connected' ? 'success' : 'danger'}>
          {instance?.status === 'connected' ? (language === 'ar' ? 'متصل' : 'Connected') : (language === 'ar' ? 'غير متصل' : 'Disconnected')}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'إجراءات الجولة' : 'Instance Actions'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3">
                {instance?.status === 'connected' ? (
                  <Button variant="danger" onClick={handleDisconnect}>
                    <Power className="w-4 h-4 mr-2" />
                    {language === 'ar' ? 'قطع الاتصال' : 'Disconnect'}
                  </Button>
                ) : (
                  <Button onClick={handleConnect} loading={connecting}>
                    <QrCode className="w-4 h-4 mr-2" />
                    {language === 'ar' ? 'إنشاء رمز QR' : 'Generate QR Code'}
                  </Button>
                )}
                <Button variant="secondary" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  {language === 'ar' ? 'حذف' : 'Delete'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'إعدادات متقدمة' : 'Advanced Settings'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Checkbox
                label={language === 'ar' ? 'محاكاة الكتابة' : 'Typing Simulator'}
                checked={settings.typingSimulator}
                onChange={(e) => setSettings({ ...settings, typingSimulator: e.target.checked })}
              />
              <Checkbox
                label={language === 'ar' ? 'تفعيل الذكاء الاصطناعي' : 'Enable AI Auto-Reply'}
                checked={settings.AIEnabled}
                onChange={(e) => setSettings({ ...settings, AIEnabled: e.target.checked })}
              />
              {settings.AIEnabled && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {language === 'ar' ? 'اختر البرومبت' : 'Select AI Prompt'}
                  </label>
                  <select
                    value={settings.aiPromptId}
                    onChange={(e) => setSettings({ ...settings, aiPromptId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">{language === 'ar' ? 'اختر برومبت...' : 'Select a prompt...'}</option>
                    {prompts.map(prompt => (
                      <option key={prompt.id} value={prompt.id}>
                        {prompt.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {language === 'ar' ? 'رابط Webhook' : 'Webhook URL'}
                </label>
                <Input
                  type="text"
                  value={instance?.webhookUrl || ''}
                  onChange={(e) => setInstance({ ...instance, webhookUrl: e.target.value })}
                  placeholder="https://your-domain.com/webhook"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {language === 'ar'
                    ? 'رابط استقبال رسائل WhatsApp (يُستخدم للتواصل مع Evolution API)'
                    : 'URL to receive WhatsApp messages (used for Evolution API communication)'}
                </p>
              </div>
              <Button onClick={handleSaveSettings}>
                {language === 'ar' ? 'حفظ الإعدادات' : 'Save Settings'}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'الإحصائيات' : 'Statistics'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-500 dark:text-gray-400">{language === 'ar' ? 'جهات الاتصال' : 'Contacts'}</span>
                <span className="font-semibold text-gray-900 dark:text-white">{instance?._count?.contacts || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 dark:text-gray-400">{language === 'ar' ? 'الرسائل' : 'Messages'}</span>
                <span className="font-semibold text-gray-900 dark:text-white">{instance?._count?.messages || 0}</span>
              </div>
              <Link to={`/contacts?instanceId=${id}`}>
                <Button variant="secondary" className="w-full">
                  <Users className="w-4 h-4 mr-2" />
                  {language === 'ar' ? 'عرض جهات الاتصال' : 'View Contacts'}
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal isOpen={showQR} onClose={() => setShowQR(false)} title={language === 'ar' ? 'امسح رمز QR' : 'Scan QR Code'} size="md">
        <div className="text-center space-y-4">
          {qrCode ? (
            <img src={qrCode} alt="QR Code" className="w-64 h-64 mx-auto" />
          ) : (
            <div className="w-64 h-64 mx-auto flex items-center justify-center">
              <Loader className="w-8 h-8 animate-spin" />
            </div>
          )}
          <p className="text-gray-500 dark:text-gray-400">
            {language === 'ar' ? 'امسح هذا الرمز باستخدام واتساب على هاتفك' : 'Scan this code with WhatsApp on your phone'}
          </p>
          <Button variant="secondary" onClick={handleQRRefresh}>
            <RefreshCw className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'تحديث' : 'Refresh'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}