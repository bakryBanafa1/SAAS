import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth';
import { useThemeStore } from '../../store/theme';
import { authService } from '../../services/api';
import { Settings as SettingsIcon, User, Lock, Bell, Palette, Globe, Loader, Save, Key } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';

export default function Settings() {
  const { user, updateUser, logout } = useAuthStore();
  const { theme, setTheme, language, setLanguage, direction } = useThemeStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({ name: '', email: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || '', email: user.email || '' });
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authService.updateProfile(profile);
      updateUser(response.data.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await authService.changePassword(passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Failed to change password:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {language === 'ar' ? 'الإعدادات' : 'Settings'}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          {language === 'ar' ? 'إدارة إعدادات حسابك' : 'Manage your account settings'}
        </p>
      </div>

      {saved && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg">
          {language === 'ar' ? 'تم الحفظ بنجاح!' : 'Saved successfully!'}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                {language === 'ar' ? 'معلومات الملف الشخصي' : 'Profile Information'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <Input
                  label={language === 'ar' ? 'الاسم' : 'Name'}
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                />
                <Input
                  label={language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                  value={profile.email}
                  disabled
                />
                <Button type="submit" loading={loading}>
                  <Save className="w-4 h-4 mr-2" />
                  {language === 'ar' ? 'حفظ' : 'Save'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5" />
                {language === 'ar' ? 'تغيير كلمة المرور' : 'Change Password'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <Input
                  label={language === 'ar' ? 'كلمة المرور الحالية' : 'Current Password'}
                  type="password"
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                />
                <Input
                  label={language === 'ar' ? 'كلمة المرور الجديدة' : 'New Password'}
                  type="password"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                />
                <Button type="submit" loading={loading}>
                  {language === 'ar' ? 'تغيير كلمة المرور' : 'Change Password'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5" />
                {language === 'ar' ? 'اللغة والعرض' : 'Language & Display'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {language === 'ar' ? 'اللغة' : 'Language'}
                </label>
                <div className="flex gap-2">
                  <Button
                    variant={language === 'en' ? 'primary' : 'secondary'}
                    onClick={() => setLanguage('en')}
                  >
                    English
                  </Button>
                  <Button
                    variant={language === 'ar' ? 'primary' : 'secondary'}
                    onClick={() => setLanguage('ar')}
                  >
                    العربية
                  </Button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {language === 'ar' ? 'المظهر' : 'Theme'}
                </label>
                <div className="flex gap-2">
                  <Button
                    variant={theme === 'light' ? 'primary' : 'secondary'}
                    onClick={() => setTheme('light')}
                  >
                    {language === 'ar' ? 'فاتح' : 'Light'}
                  </Button>
                  <Button
                    variant={theme === 'dark' ? 'primary' : 'secondary'}
                    onClick={() => setTheme('dark')}
                  >
                    {language === 'ar' ? 'داكن' : 'Dark'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'معلومات الحساب' : 'Account Info'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{language === 'ar' ? 'الاسم' : 'Name'}</p>
                <p className="font-medium text-gray-900 dark:text-white">{user?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{language === 'ar' ? 'البريد الإلكتروني' : 'Email'}</p>
                <p className="font-medium text-gray-900 dark:text-white">{user?.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{language === 'ar' ? 'الدور' : 'Role'}</p>
                <Badge variant="info">{user?.role}</Badge>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{language === 'ar' ? 'الاشتراك' : 'Subscription'}</p>
                <Badge variant="success">{user?.subscriptionTier || 'Free'}</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'خيارات' : 'Options'}</CardTitle>
            </CardHeader>
            <CardContent>
              <Button variant="danger" className="w-full" onClick={handleLogout}>
                {language === 'ar' ? 'تسجيل الخروج' : 'Logout'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
