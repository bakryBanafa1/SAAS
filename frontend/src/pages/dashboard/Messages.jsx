import { useState, useEffect } from 'react';
import { useThemeStore } from '../../store/theme';
import { messageService, contactService, instanceService } from '../../services/api';
import { MessageSquare, Loader, Send, Filter, Search, ArrowLeft, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, EmptyState, Loader as PageLoader } from '../../components/ui/Card';
import { Button, IconButton } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 50, total: 0, pages: 0 });
  const [filters, setFilters] = useState({ instanceId: '', contactId: '', direction: '' });
  const [showSendModal, setShowSendModal] = useState(false);
  const [sending, setSending] = useState(false);
  const [formData, setFormData] = useState({ instanceId: '', contactId: '', content: '' });
  const [stats, setStats] = useState(null);
  const { language } = useThemeStore();

  useEffect(() => {
    loadMessages();
    loadData();
  }, [pagination.page, filters]);

  const loadMessages = async () => {
    try {
      const response = await messageService.list({ page: pagination.page, limit: pagination.limit, ...filters });
      setMessages(response.data.data.messages);
      setPagination(prev => ({ ...prev, ...response.data.data.pagination }));
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadData = async () => {
    try {
      const [instancesRes, contactsRes, statsRes] = await Promise.all([
        instanceService.list(),
        contactService.list({ limit: 100 }),
        messageService.getStats(),
      ]);
      setInstances(instancesRes.data.data);
      setContacts(contactsRes.data.data.contacts);
      setStats(statsRes.data.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);

    try {
      await messageService.send(formData);
      setShowSendModal(false);
      setFormData({ instanceId: '', contactId: '', content: '' });
      loadMessages();
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'الرسائل' : 'Messages'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {language === 'ar' ? 'عرض وإرسال الرسائل' : 'View and send messages'}
          </p>
        </div>
        <Button onClick={() => setShowSendModal(true)}>
          <Send className="w-4 h-4 mr-2" />
          {language === 'ar' ? 'إرسال رسالة' : 'Send Message'}
        </Button>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">{language === 'ar' ? 'إجمالي الرسائل' : 'Total Messages'}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">{language === 'ar' ? 'الواردة' : 'Received'}</p>
            <p className="text-2xl font-bold text-green-600">{stats.byDirection || 0}</p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">{language === 'ar' ? 'الصادرة' : 'Sent'}</p>
            <p className="text-2xl font-bold text-blue-600">{stats.byDirectionSent || 0}</p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">{language === 'ar' ? 'ردود AI' : 'AI Replies'}</p>
            <p className="text-2xl font-bold text-purple-600">{stats.aiGenerated || 0}</p>
          </Card>
        </div>
      )}

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <Select
              value={filters.instanceId}
              onChange={(e) => setFilters({ ...filters, instanceId: e.target.value })}
              options={[{ value: '', label: language === 'ar' ? 'كل الجولات' : 'All Instances' }, ...instances.map(i => ({ value: i.id, label: i.name }))]}
              className="w-40"
            />
            <Select
              direction=""
              value={filters.direction}
              onChange={(e) => setFilters({ ...filters, direction: e.target.value })}
              options={[
                { value: '', label: language === 'ar' ? 'كلاهما' : 'All' },
                { value: 'incoming', label: language === 'ar' ? 'واردة' : 'Received' },
                { value: 'outgoing', label: language === 'ar' ? 'صادرة' : 'Sent' }
              ]}
              className="w-40"
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <PageLoader size="lg" />
        </div>
      ) : messages.length > 0 ? (
        <>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{language === 'ar' ? 'الاتجاه' : 'Direction'}</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{language === 'ar' ? 'جهة الاتصال' : 'Contact'}</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{language === 'ar' ? 'المحتوى' : 'Content'}</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{language === 'ar' ? 'النوع' : 'Type'}</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{language === 'ar' ? 'التاريخ' : 'Date'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {messages.map((msg) => (
                    <tr key={msg.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="px-6 py-4">
                        <Badge variant={msg.direction === 'incoming' ? 'success' : 'info'}>
                          {msg.direction === 'incoming' ? (language === 'ar' ? 'وارد' : 'IN') : (language === 'ar' ? 'صادر' : 'OUT')}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-gray-900 dark:text-white">{msg.contact?.name || msg.contact?.phone}</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400 max-w-xs truncate">{msg.content}</td>
                      <td className="px-6 py-4">
                        <Badge variant={msg.isAIGenerated ? 'warning' : 'default'}>
                          {msg.isAIGenerated ? 'AI' : msg.messageType}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-gray-500 dark:text-gray-400 text-sm">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {language === 'ar' ? `صفحة ${pagination.page} من ${pagination.pages}` : `Page ${pagination.page} of ${pagination.pages}`}
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" disabled={pagination.page === 1} onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}>
                {language === 'ar' ? 'السابق' : 'Previous'}
              </Button>
              <Button variant="secondary" disabled={pagination.page >= pagination.pages} onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}>
                {language === 'ar' ? 'التالي' : 'Next'}
              </Button>
            </div>
          </div>
        </>
      ) : (
        <EmptyState
          icon={MessageSquare}
          title={language === 'ar' ? 'لا توجد رسائل' : 'No messages'}
          description={language === 'ar' ? 'ستظهر الرسائل هنا' : 'Messages will appear here'}
        />
      )}

      <Modal isOpen={showSendModal} onClose={() => setShowSendModal(false)} title={language === 'ar' ? 'إرسال رسالة' : 'Send Message'}>
        <form onSubmit={handleSend} className="space-y-4">
          <Select
            label={language === 'ar' ? 'الجولة' : 'Instance'}
            value={formData.instanceId}
            onChange={(e) => setFormData({ ...formData, instanceId: e.target.value })}
            options={instances.filter(i => i.status === 'connected').map(i => ({ value: i.id, label: i.name }))}
            required
          />
          <Select
            label={language === 'ar' ? 'جهة الاتصال' : 'Contact'}
            value={formData.contactId}
            onChange={(e) => setFormData({ ...formData, contactId: e.target.value })}
            options={contacts.map(c => ({ value: c.id, label: `${c.name} - ${c.phone}` }))}
            required
          />
          <Textarea
            label={language === 'ar' ? 'الرسالة' : 'Message'}
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            rows={4}
            required
          />
          <div className="flex gap-3 justify-end">
            <Button type="button" variant="secondary" onClick={() => setShowSendModal(false)}>{language === 'ar' ? 'إلغاء' : 'Cancel'}</Button>
            <Button type="submit" loading={sending}>{language === 'ar' ? 'إرسال' : 'Send'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
