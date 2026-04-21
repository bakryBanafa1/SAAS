import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/auth';
import { useThemeStore } from '../../store/theme';
import { analyticsService } from '../../services/api';
import { Smartphone, Users, MessageSquare, Bot, TrendingUp, TrendingDown, Loader } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, StatCard, Badge, EmptyState } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const { language } = useThemeStore();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await analyticsService.getDashboard();
      setData(response.data.data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader size="lg" />
      </div>
    );
  }

  const stats = data?.stats || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'لوحة التحكم' : 'Dashboard'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {language === 'ar'
              ? `مرحباً، ${user?.name || 'المستخدم'}! إليك نظرة عامة على نشاطك`
              : `Welcome back, ${user?.name || 'User'}! Here's what's happening`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title={language === 'ar' ? 'الجولات' : 'Instances'}
          value={stats.instances || 0}
          icon={Smartphone}
          change={stats.activeInstances > 0 ? `${stats.activeInstances} ${language === 'ar' ? 'نشط' : 'active'}` : null}
          changeType="positive"
        />
        <StatCard
          title={language === 'ar' ? 'جهات الاتصال' : 'Contacts'}
          value={stats.contacts || 0}
          icon={Users}
        />
        <StatCard
          title={language === 'ar' ? 'الرسائل' : 'Messages'}
          value={stats.messages || 0}
          icon={MessageSquare}
        />
        <StatCard
          title={language === 'ar' ? 'ردود AI' : 'AI Replies'}
          value={stats.aiReplies || 0}
          icon={Bot}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'النشاط الأخير' : 'Recent Activity'}</CardTitle>
          </CardHeader>
          <CardContent>
            {data?.recentMessages?.length > 0 ? (
              <div className="space-y-4">
                {data.recentMessages.slice(0, 5).map((msg) => (
                  <div key={msg.id} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className={`w-2 h-2 rounded-full mt-2 ${msg.direction === 'incoming' ? 'bg-green-500' : 'bg-blue-500'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">
                        {msg.contact?.name || msg.contact?.phone}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {msg.content}
                      </p>
                    </div>
                    <Badge variant={msg.direction === 'incoming' ? 'success' : 'info'}>
                      {msg.direction === 'incoming' ? (language === 'ar' ? 'وارد' : 'IN') : (language === 'ar' ? 'صادر' : 'OUT')}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={MessageSquare}
                title={language === 'ar' ? 'لا توجد رسائل بعد' : 'No messages yet'}
                description={language === 'ar' ? 'قم بإنشاء جولة واتساب لبدء الاستلام' : 'Create a WhatsApp instance to start receiving messages'}
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'أفضل جهات الاتصال' : 'Top Contacts'}</CardTitle>
          </CardHeader>
          <CardContent>
            {data?.topContacts?.length > 0 ? (
              <div className="space-y-4">
                {data.topContacts.slice(0, 5).map((contact, index) => (
                  <div key={contact.id} className="flex items-center gap-3">
                    <span className="w-6 h-6 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center text-sm font-medium text-primary-600 dark:text-primary-400">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{contact.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{contact.phone}</p>
                    </div>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {contact.totalMessages} {language === 'ar' ? 'رسالة' : 'msgs'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Users}
                title={language === 'ar' ? 'لا توجد جهات اتصال' : 'No contacts yet'}
                description={language === 'ar' ? 'جهات الاتصال ستظهر هنا عند وصول رسائل' : 'Contacts will appear here when messages arrive'}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}