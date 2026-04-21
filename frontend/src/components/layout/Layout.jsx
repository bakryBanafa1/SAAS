import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth';
import { useThemeStore } from '../../store/theme';
import {
  LayoutDashboard,
  Smartphone,
  Users,
  MessageSquare,
  Bot,
  Workflow,
  Send,
  BarChart3,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
  Globe,
  LogOut,
  ChevronRight,
  User,
} from 'lucide-react';
import { Button, IconButton } from '../ui/Button';

const navigation = [
  { name: 'Dashboard', nameAr: 'لوحة التحكم', icon: LayoutDashboard, path: '/' },
  { name: 'Instances', nameAr: 'الجولات', icon: Smartphone, path: '/instances' },
  { name: 'Contacts', nameAr: 'جهات الاتصال', icon: Users, path: '/contacts' },
  { name: 'Messages', nameAr: 'الرسائل', icon: MessageSquare, path: '/messages' },
  { name: 'AI Prompts', nameAr: 'الذكاء الاصطناعي', icon: Bot, path: '/prompts' },
  { name: 'Workflows', nameAr: 'أتمتة العمل', icon: Workflow, path: '/workflows' },
  { name: 'Broadcasts', nameAr: 'البث', icon: Send, path: '/broadcasts' },
  { name: 'Analytics', nameAr: 'التحليلات', icon: BarChart3, path: '/analytics' },
  { name: 'Settings', nameAr: 'الإعدادات', icon: Settings, path: '/settings' },
];

export default function Layout() {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme, language, toggleLanguage, direction } = useThemeStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.add(theme);
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
  }, [theme, direction, language]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-xl font-bold text-primary-600">WhatsApp SaaS</h1>
          <IconButton className="lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </IconButton>
        </div>

        <nav className="p-4 space-y-1">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{language === 'ar' ? item.nameAr : item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between h-full px-4 lg:px-8">
            <div className="flex items-center gap-4">
              <IconButton className="lg:hidden" onClick={() => setSidebarOpen(true)}>
                <Menu className="w-5 h-5" />
              </IconButton>
            </div>

            <div className="flex items-center gap-2">
              <IconButton onClick={toggleLanguage}>
                <Globe className="w-5 h-5" />
              </IconButton>
              <IconButton onClick={toggleTheme}>
                {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </IconButton>

              <div className="relative">
                <button
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                >
                  <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                  </div>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 animate-fade-in">
                    <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                      <p className="font-medium text-gray-900 dark:text-white">{user?.name}</p>
                      <p className="text-sm text-gray-500">{user?.email}</p>
                    </div>
                    <button
                      className="flex items-center gap-2 w-full px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                      onClick={() => { navigate('/settings'); setUserMenuOpen(false); }}
                    >
                      <Settings className="w-4 h-4" />
                      <span>{language === 'ar' ? 'الإعدادات' : 'Settings'}</span>
                    </button>
                    <button
                      className="flex items-center gap-2 w-full px-4 py-2 text-red-600 hover:bg-gray-100 dark:hover:bg-gray-800"
                      onClick={handleLogout}
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{language === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}