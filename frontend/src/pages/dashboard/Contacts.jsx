import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useThemeStore } from '../../store/theme';
import { contactService, instanceService } from '../../services/api';
import { Users, Plus, Search, Loader, Trash2, Edit, Star, MoreVertical, Download, Upload, Filter } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, EmptyState, Loader as PageLoader } from '../../components/ui/Card';
import { Button, IconButton } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal, ConfirmModal } from '../../components/ui/Modal';

export default function Contacts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [contacts, setContacts] = useState([]);
  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [filters, setFilters] = useState({ search: '', instanceId: searchParams.get('instanceId') || '' });
  const [showModal, setShowModal] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', company: '', notes: '', instanceId: '' });
  const [saving, setSaving] = useState(false);
  const { language } = useThemeStore();

  useEffect(() => {
    loadContacts();
    loadInstances();
  }, [pagination.page, filters]);

  const loadContacts = async () => {
    try {
      const response = await contactService.list({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      });
      setContacts(response.data.data.contacts);
      setPagination(prev => ({ ...prev, ...response.data.data.pagination }));
    } catch (error) {
      console.error('Failed to load contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadInstances = async () => {
    try {
      const response = await instanceService.list();
      setInstances(response.data.data);
      if (!filters.instanceId && response.data.data.length > 0) {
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
      if (editingContact) {
        await contactService.update(editingContact.id, formData);
      } else {
        await contactService.create(formData);
      }
      setShowModal(false);
      setEditingContact(null);
      setFormData({ name: '', phone: '', email: '', company: '', notes: '', instanceId: instances[0]?.id || '' });
      loadContacts();
    } catch (error) {
      console.error('Failed to save contact:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await contactService.delete(deletingId);
      setShowDeleteConfirm(false);
      setDeletingId(null);
      loadContacts();
    } catch (error) {
      console.error('Failed to delete contact:', error);
    }
  };

  const openEdit = (contact) => {
    setEditingContact(contact);
    setFormData({
      name: contact.name,
      phone: contact.phone,
      email: contact.email || '',
      company: contact.company || '',
      notes: contact.notes || '',
      instanceId: contact.instance?.id || '',
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'جهات الاتصال' : 'Contacts'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {language === 'ar' ? 'إدارة جهات الاتصال' : 'Manage your contacts'}
          </p>
        </div>
        <Button onClick={() => { setEditingContact(null); setFormData({ name: '', phone: '', email: '', company: '', notes: '', instanceId: instances[0]?.id || '' }); setShowModal(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          {language === 'ar' ? 'إضافة جهة اتصال' : 'Add Contact'}
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder={language === 'ar' ? 'البحث...' : 'Search...'}
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="w-full pr-10 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
                />
              </div>
            </div>
            <Select
              value={filters.instanceId}
              onChange={(e) => setFilters({ ...filters, instanceId: e.target.value })}
              options={[
                { value: '', label: language === 'ar' ? 'كل الجولات' : 'All Instances' },
                ...instances.map(i => ({ value: i.id, label: i.name }))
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
      ) : contacts.length > 0 ? (
        <>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{language === 'ar' ? 'الاسم' : 'Name'}</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{language === 'ar' ? 'الهاتف' : 'Phone'}</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{language === 'ar' ? 'البريد' : 'Email'}</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{language === 'ar' ? 'الجولة' : 'Instance'}</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{language === 'ar' ? 'الرسائل' : 'Messages'}</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {contacts.map((contact) => (
                    <tr key={contact.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center">
                            <span className="text-primary-600 dark:text-primary-400 font-medium">{contact.name.charAt(0)}</span>
                          </div>
                          <span className="font-medium text-gray-900 dark:text-white">{contact.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{contact.phone}</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{contact.email || '-'}</td>
                      <td className="px-6 py-4">
                        <Badge>{contact.instance?.name || '-'}</Badge>
                      </td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{contact.totalMessages}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <IconButton onClick={() => openEdit(contact)}>
                            <Edit className="w-4 h-4" />
                          </IconButton>
                          <IconButton onClick={() => { setDeletingId(contact.id); setShowDeleteConfirm(true); }}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {language === 'ar' ? `عرض ${contacts.length} من ${pagination.total}` : `Showing ${contacts.length} of ${pagination.total}`}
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
          icon={Users}
          title={language === 'ar' ? 'لا توجد جهات اتصال' : 'No contacts'}
          description={language === 'ar' ? 'أضف جهة اتصال للبدء' : 'Add a contact to get started'}
          action={
            <Button onClick={() => setShowModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'إضافة جهة اتصال' : 'Add Contact'}
            </Button>
          }
        />
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingContact ? (language === 'ar' ? 'تعديل جهة الاتصال' : 'Edit Contact') : (language === 'ar' ? 'إضافة جهة اتصال' : 'Add Contact')}>
        <form onSubmit={handleSave} className="space-y-4">
          <Select
            label={language === 'ar' ? 'الجولة' : 'Instance'}
            value={formData.instanceId}
            onChange={(e) => setFormData({ ...formData, instanceId: e.target.value })}
            options={instances.map(i => ({ value: i.id, label: i.name }))}
            required
          />
          <Input label={language === 'ar' ? 'الاسم' : 'Name'} value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          <Input label={language === 'ar' ? 'الهاتف' : 'Phone'} value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
          <Input label={language === 'ar' ? 'البريد الإلكتروني' : 'Email'} type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          <Input label={language === 'ar' ? 'الشركة' : 'Company'} value={formData.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} />
          <Textarea label={language === 'ar' ? 'ملاحظات' : 'Notes'} value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows={3} />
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
        title={language === 'ar' ? 'حذف جهة الاتصال' : 'Delete Contact'}
        message={language === 'ar' ? 'هل أنت متأكد من حذف هذه جهة الاتصال؟' : 'Are you sure you want to delete this contact?'}
      />
    </div>
  );
}
