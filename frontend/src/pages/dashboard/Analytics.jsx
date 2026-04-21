import { useState, useEffect } from 'react';
import { useThemeStore } from '../../store/theme';
import { analyticsService, instanceService } from '../../services/api';
import { BarChart3, MessageSquare, Users, Bot, Loader, TrendingUp } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, StatCard, Loader as PageLoader } from '../../components/ui/Card';
import { Select } from '../../components/ui/Input';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444'];

export default function Analytics() {
  const [messagesData, setMessagesData] = useState(null);
  const [contactsData, setContactsData] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [instanceId, setInstanceId] = useState('');
  const { language } = useThemeStore();

  useEffect(() => {
    loadData();
    loadInstances();
  }, [instanceId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [messages, contacts, ai] = await Promise.all([
        analyticsService.getMessages({ instanceId, days: 30 }),
        analyticsService.getContacts({ days: 30 }),
        analyticsService.getAI({ days: 30 }),
      ]);
      setMessagesData(messages.data.data);
      setContactsData(contacts.data.data);
      setAiData(ai.data.data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadInstances = async () => {
    try {
      const response = await instanceService.list();
      setInstances(response.data.data);
    } catch (error) {
      console.error('Failed to load instances:', error);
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'التحليلات' : 'Analytics'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {language === 'ar' ? 'إحصائيات وتقارير شاملة' : 'Comprehensive statistics and reports'}
          </p>
        </div>
        <Select
          value={instanceId}
          onChange={(e) => setInstanceId(e.target.value)}
          options={[{ value: '', label: language === 'ar' ? 'كل الجولات' : 'All Instances' }, ...instances.map(i => ({ value: i.id, label: i.name }))]}
          className="w-48"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title={language === 'ar' ? 'إجمالي الرسائل' : 'Total Messages'}
          value={messagesData?.summary?.total || 0}
          icon={MessageSquare}
        />
        <StatCard
          title={language === 'ar' ? 'الرسائل الواردة' : 'Received'}
          value={messagesData?.summary?.received || 0}
          icon={TrendingUp}
        />
        <StatCard
          title={language === 'ar' ? 'جهات الاتصال' : 'Contacts'}
          value={contactsData?.summary?.total || 0}
          icon={Users}
        />
        <StatCard
          title={language === 'ar' ? 'ردود AI' : 'AI Replies'}
          value={aiData?.totalReplies || 0}
          icon={Bot}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'نشاط الرسائل' : 'Message Activity'}</CardTitle>
          </CardHeader>
          <CardContent>
            {messagesData?.dailyStats?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={messagesData.dailyStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Line type="monotone" dataKey="sent" stroke="#0ea5e9" strokeWidth={2} dot={false} name={language === 'ar' ? 'مرسلة' : 'Sent'} />
                  <Line type="monotone" dataKey="received" stroke="#22c55e" strokeWidth={2} dot={false} name={language === 'ar' ? 'مستلمة' : 'Received'} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-500">
                {language === 'ar' ? 'لا توجد بيانات' : 'No data available'}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'جهات الاتصال الجديدة' : 'New Contacts'}</CardTitle>
          </CardHeader>
          <CardContent>
            {contactsData?.newContacts?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={contactsData.newContacts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} name={language === 'ar' ? 'جديد' : 'New'} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-500">
                {language === 'ar' ? 'لا توجد بيانات' : 'No data available'}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'المصادر' : 'Sources'}</CardTitle>
          </CardHeader>
          <CardContent>
            {contactsData?.bySource?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={contactsData.bySource}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="source"
                    label={({ source, count }) => `${source}: ${count}`}
                  >
                    {contactsData.bySource.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-500">
                {language === 'ar' ? 'لا توجد بيانات' : 'No data available'}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'نشاط AI' : 'AI Activity'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <span className="text-gray-600 dark:text-gray-400">{language === 'ar' ? 'إجمالي الردود' : 'Total Replies'}</span>
                <span className="font-bold text-gray-900 dark:text-white">{aiData?.totalReplies || 0}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <span className="text-gray-600 dark:text-gray-400">{language === 'ar' ? 'إجمالي الرموز' : 'Total Tokens'}</span>
                <span className="font-bold text-gray-900 dark:text-white">{aiData?.totalTokens || 0}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <span className="text-gray-600 dark:text-gray-400">{language === 'ar' ? 'نماذج نشطة' : 'Active Models'}</span>
                <span className="font-bold text-gray-900 dark:text-white">{aiData?.prompts?.length || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
