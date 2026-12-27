
import React, { useState, useEffect } from 'react';
import { ViewMode, Campaign, Client, Publication, FileAsset, Notification, SystemSettings, LogEntry, Template, HashtagGroup, NotificationHistoryItem, User, Invoice } from './types';
import { Dashboard } from './components/Dashboard';
import { AIStudio } from './components/AIStudio';
import { Campaigns } from './components/Campaigns';
import { Clients } from './components/Clients';
import { Publications } from './components/Publications';
import { Calendar } from './components/Calendar';
import { MetaPanel } from './components/MetaPanel';
import { MediaLibrary } from './components/MediaLibrary';
import { Reports } from './components/Reports';
import { ActivityLogs } from './components/ActivityLogs';
import { HashtagManager } from './components/HashtagManager';
import { ToastContainer } from './components/Toast';
import { ClientPortal } from './components/ClientPortal';
import { Login } from './components/Login';
import { LegalPages } from './components/LegalPages';
import { UserManagement } from './components/UserManagement';
import { Invoicing } from './components/Invoicing';
import { LayoutDashboard, Megaphone, Sparkles, Settings, LogOut, Code2, Users as UsersIcon, Calendar as CalendarIcon, FileText, ImageIcon, BarChart, History, Loader2, Hash, Moon, Sun, Bell, DollarSign, UserCog, Scale } from 'lucide-react';
import { api } from './services/api';

// --- MOCK DATA FOR OFFLINE FALLBACK ---
const MOCK_CLIENTS: Client[] = [
    { id: 1, name: 'La Plaza', company_name: 'Restaurante La Plaza', contact_name: 'Juan Pérez', socials: { instagram: 'laplaza_rest', facebook: 'laplaza' }, status: 'Active', meta_connected: true, meta_ad_account_id: 'act_123456789' },
    { id: 2, name: 'TechStore', company_name: 'TechStore Argentina', contact_name: 'Ana Gómez', socials: { instagram: 'techstore.ar', tiktok: 'techstore' }, status: 'Active', meta_connected: false },
    { id: 3, name: 'Moda Chic', company_name: 'Moda Chic S.A.', contact_name: 'Laura Diaz', socials: { instagram: 'modachic', tiktok: 'modachic_ok' }, status: 'Active', meta_connected: true }
];

const MOCK_CAMPAIGNS: Campaign[] = [
    { id: 101, name: 'Lanzamiento Verano', client_id: 1, client_name: 'La Plaza', objective: 'Awareness', budget: 5000, status: 'Active', start_date: '2024-01-01', impressions: 15000, clicks: 450, ctr: 3.0, spend: 1200, roas: 3.5, conversion_value: 4200, conversions: 50 },
    { id: 102, name: 'Promo 2x1', client_id: 1, client_name: 'La Plaza', objective: 'Sales', budget: 3000, status: 'Paused', start_date: '2024-01-10', impressions: 8000, clicks: 200, ctr: 2.5, spend: 800, roas: 1.2 },
    { id: 103, name: 'Black Friday', client_id: 2, client_name: 'TechStore', objective: 'Sales', budget: 10000, status: 'Active', start_date: '2024-02-01', impressions: 50000, clicks: 1200, ctr: 2.4, spend: 4000, roas: 4.1, conversion_value: 16400, conversions: 120 }
];

const MOCK_PUBLICATIONS: Publication[] = [
    { id: 201, client_id: 1, platform: 'Instagram', content: '¡Nuevo menú de verano! 🥗 Ven a probarlo.', status: 'Published', scheduled_date: '2024-02-15T12:00', media_type: 'image' },
    { id: 202, client_id: 2, platform: 'TikTok', content: 'Unboxing del nuevo smartwatch ⌚', status: 'Scheduled', scheduled_date: '2024-02-20T18:00', media_type: 'video' },
    { id: 203, client_id: 3, platform: 'Instagram', content: 'Liquidación de temporada 👗', status: 'Draft', scheduled_date: '2024-02-25T10:00', media_type: 'image' }
];

const MOCK_LOGS: LogEntry[] = [
    { id: 'l1', timestamp: new Date().toISOString(), module: 'SYSTEM', action: 'ERROR', details: 'Modo Offline activado: Backend no detectado.', user: 'System' }
];

const DEFAULT_SETTINGS: SystemSettings = {
    gemini_api_key: '',
    meta_app_id: '',
    meta_app_secret: '',
    meta_access_token: '',
    meta_ad_account_id: '',
    agency_fee_type: 'percentage',
    agency_fee_amount: 15,
    branding: { agency_name: 'MarketAI', primary_color: '#2563EB', logo_url: '' }
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAppReady, setIsAppReady] = useState(false);
  const [currentView, setCurrentView] = useState<ViewMode>(ViewMode.DASHBOARD);
  
  // Data
  const [clients, setClients] = useState<Client[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [assets, setAssets] = useState<FileAsset[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [hashtagGroups, setHashtagGroups] = useState<HashtagGroup[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  
  // UX State
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationHistory, setNotificationHistory] = useState<NotificationHistoryItem[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      return localStorage.getItem('theme') as 'dark' | 'light' || 'dark';
    }
    return 'dark';
  });

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  // LOAD DATA FROM API ON STARTUP
  useEffect(() => {
    const fetchData = async () => {
        try {
            const [fetchedClients, fetchedCampaigns, fetchedPubs, fetchedAssets, fetchedSettings, fetchedLogs] = await Promise.all([
                api.clients.getAll(),
                api.campaigns.getAll(),
                api.publications.getAll(),
                api.assets.getAll(),
                api.settings.get(),
                api.logs.getAll()
            ]);
            
            setClients(fetchedClients);
            setCampaigns(fetchedCampaigns);
            setPublications(fetchedPubs);
            setAssets(fetchedAssets);
            setLogs(fetchedLogs);
            if (fetchedSettings && fetchedSettings.agency_fee_type) {
                setSettings(fetchedSettings);
            }
        } catch (error) {
            console.warn("Backend no detectado. Activando Modo Demo/Offline.", error);
            // FALLBACK TO MOCK DATA
            setClients(MOCK_CLIENTS);
            setCampaigns(MOCK_CAMPAIGNS);
            setPublications(MOCK_PUBLICATIONS);
            setLogs(MOCK_LOGS);
            // Optionally notify user
            addNotification('info', 'Modo Offline: Usando datos de demostración.');
        } finally {
            setIsAppReady(true);
        }
    };

    fetchData();
  }, []);

  const addNotification = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, type, message }]);
    setNotificationHistory(prev => [{
        id,
        title: type === 'success' ? 'Éxito' : type === 'error' ? 'Error' : 'Info',
        message,
        timestamp: new Date().toISOString(),
        read: false,
        type: (type === 'error' ? 'warning' : type === 'success' ? 'success' : 'info') as 'warning' | 'success' | 'info'
    }, ...prev].slice(0, 20));
  };

  const removeNotification = (id: string) => setNotifications(prev => prev.filter(n => n.id !== id));
  
  const addLog = async (module: LogEntry['module'], action: LogEntry['action'], details: string) => {
    // Optimistic Update
    const newLog: LogEntry = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        module,
        action,
        details,
        user: currentUser?.name || 'System'
    };
    setLogs(prev => [newLog, ...prev]);
    
    // Send to API
    try {
        await api.logs.create({ module, action, details, user: currentUser?.name || 'System' });
    } catch (e) { 
        // Silent fail in offline mode
    }
  };

  // --- API WRAPPERS FOR CHILD COMPONENTS ---
  // Instead of passing setState, we pass handlers that call API then update state
  
  const handleSaveClient = async (clientData: any) => {
      try {
          let savedClient;
          if (clientData.id && clientData.id > 1000) { // Check if it's a real ID or mock
              savedClient = await api.clients.update(clientData.id, clientData);
          } else if (clientData.id) {
              // Mock update
              savedClient = clientData;
          } else {
              try {
                savedClient = await api.clients.create(clientData);
              } catch(e) {
                // Mock create
                savedClient = { ...clientData, id: Date.now() };
              }
          }
          
          if (clientData.id) {
             setClients(prev => prev.map(c => c.id === savedClient.id ? savedClient : c));
          } else {
             setClients(prev => [...prev, savedClient]);
          }
          return savedClient;
      } catch (e) {
          // If API fails, update local state anyway for Demo
          if (clientData.id) {
             setClients(prev => prev.map(c => c.id === clientData.id ? { ...clientData } : c));
          } else {
             setClients(prev => [...prev, { ...clientData, id: Date.now() }]);
          }
          addNotification('info', 'Guardado localmente (Sin conexión al servidor)');
          return clientData;
      }
  };

  const handleDeleteClient = async (id: number) => {
      try {
          await api.clients.delete(id);
      } catch (e) {
          // Ignore error in offline mode
      }
      setClients(prev => prev.filter(c => c.id !== id));
  };

  const handleUpdateSettings = async (newSettings: SystemSettings) => {
    try {
        await api.settings.update(newSettings);
        addNotification('success', 'Configuración guardada en el servidor.');
    } catch (e) {
        // Fallback
        addNotification('info', 'Configuración guardada localmente.');
    }
    setSettings(newSettings);
  };

  const handleLogin = async (user: User) => {
      setCurrentUser(user);
      addNotification('success', `Bienvenido, ${user.name}`);
  };

  const handleLogout = () => {
      setCurrentUser(null);
      setCurrentView(ViewMode.DASHBOARD);
  };

  // --- RENDERING ---

  if (!isAppReady) {
    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center text-white">
            <div className="bg-blue-600 p-4 rounded-2xl mb-6 shadow-lg shadow-blue-500/20 animate-bounce">
                <Code2 size={48} />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">MarketAI</h1>
            <p className="text-gray-400 mb-8">Iniciando sistema...</p>
            <Loader2 size={24} className="animate-spin text-blue-500" />
        </div>
    );
  }

  // 1. PUBLIC ROUTE: LOGIN
  if (!currentUser) {
      return (
        <>
            <div className="print:hidden"><ToastContainer notifications={notifications} removeNotification={removeNotification} /></div>
            <Login onLogin={handleLogin} clients={clients} />
        </>
      );
  }

  // 2. CLIENT ROUTE: PORTAL
  if (currentUser.role === 'CLIENT' && currentUser.clientId) {
      const client = clients.find(c => c.id === currentUser.clientId);
      if (!client) return <div>Error crítico: Cliente no encontrado</div>;

      return (
        <>
            <div className="print:hidden"><ToastContainer notifications={notifications} removeNotification={removeNotification} /></div>
            <ClientPortal 
                client={client}
                publications={publications}
                campaigns={campaigns}
                assets={assets}
                setPublications={setPublications} // TODO: Change to API handler
                onLogout={handleLogout}
                addLog={addLog}
                updateClientConnection={(connected) => {
                    handleSaveClient({ ...client, meta_connected: connected });
                }}
                branding={settings.branding}
            />
        </>
      );
  }

  const NavItem = ({ view, icon: Icon, label }: { view: ViewMode, icon: any, label: string }) => (
    <button onClick={() => setCurrentView(view)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentView === view ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'}`}>
        <Icon size={20} /> <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white flex font-sans transition-colors duration-200">
      <div className="print:hidden"><ToastContainer notifications={notifications} removeNotification={removeNotification} /></div>
      
      {/* Admin Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col fixed h-full z-10 print:hidden overflow-y-auto custom-scrollbar">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg"><Code2 size={20} className="text-white" /></div>
            <h1 className="font-bold text-xl tracking-tight">MarketAI</h1>
        </div>
        <nav className="flex-1 p-4 space-y-1">
            <NavItem view={ViewMode.DASHBOARD} icon={LayoutDashboard} label="Dashboard" />
            <NavItem view={ViewMode.CLIENTS} icon={UsersIcon} label="Clientes" />
            <NavItem view={ViewMode.CAMPAIGNS} icon={Megaphone} label="Campañas Activas" />
            <NavItem view={ViewMode.PUBLICATIONS} icon={FileText} label="Publicaciones" />
            <NavItem view={ViewMode.HASHTAGS} icon={Hash} label="Hashtags" />
            <NavItem view={ViewMode.MEDIA} icon={ImageIcon} label="Biblioteca" />
            <NavItem view={ViewMode.CALENDAR} icon={CalendarIcon} label="Calendario" />
            <NavItem view={ViewMode.REPORTS} icon={BarChart} label="Analítica Pro" />
            <NavItem view={ViewMode.INVOICING} icon={DollarSign} label="Facturación" />
            
            {currentUser.role === 'ADMIN' && (
                <>
                    <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-800 mb-2 px-4 text-xs font-bold text-gray-400 uppercase">Administración</div>
                    <NavItem view={ViewMode.USERS} icon={UserCog} label="Usuarios y Roles" />
                    <NavItem view={ViewMode.LOGS} icon={History} label="Logs Actividad" />
                    <NavItem view={ViewMode.METAPANEL} icon={Settings} label="Configuración" />
                </>
            )}
            
            <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-800">
                <NavItem view={ViewMode.AISTUDIO} icon={Sparkles} label="Estudio IA" />
            </div>
            <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-800">
                <NavItem view={ViewMode.LEGAL_PRIVACY} icon={Scale} label="Legal / GDPR" />
            </div>
        </nav>
        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
             <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors">
                <LogOut size={20} /> <span className="font-medium">Cerrar Sesión</span>
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 flex flex-col h-screen print:ml-0 print:h-auto">
        <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-8 print:hidden shrink-0">
            <div className="flex items-center gap-3">
                <img src={currentUser.avatar} alt="Avatar" className="w-8 h-8 rounded-full" />
                <div>
                    <span className="text-sm font-medium block">{currentUser.name}</span>
                    <span className="text-xs text-gray-500 block">{currentUser.role}</span>
                </div>
            </div>
            <div className="flex items-center gap-4">
                 <div className="relative">
                    <button onClick={() => setShowNotifications(!showNotifications)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 relative">
                        <Bell size={20} />
                        {notificationHistory.filter(n => !n.read).length > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-gray-900"></span>}
                    </button>
                    {showNotifications && (
                        <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden">
                            <div className="p-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
                                <h3 className="font-bold text-sm">Notificaciones</h3>
                                <button onClick={() => setNotificationHistory(prev => prev.map(n => ({ ...n, read: true })))} className="text-xs text-blue-500 hover:underline">Marcar leídas</button>
                            </div>
                            <div className="max-h-80 overflow-y-auto">
                                {notificationHistory.map(n => (
                                    <div key={n.id} className={`p-3 border-b border-gray-100 dark:border-gray-700/50 text-sm ${!n.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                                        <p className="font-bold text-xs mb-1">{n.title}</p>
                                        <p className="text-gray-600 dark:text-gray-400">{n.message}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                 </div>
                 <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400">{theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}</button>
            </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 bg-gray-50 dark:bg-gray-900 print:p-0 print:bg-white transition-colors duration-200">
            {currentView === ViewMode.DASHBOARD && <Dashboard clients={clients} campaigns={campaigns} onUpdateCampaignStatus={() => {}} />}
            {currentView === ViewMode.CLIENTS && <Clients clients={clients} setClients={setClients} addLog={addLog} />}
            {currentView === ViewMode.CAMPAIGNS && <Campaigns campaigns={campaigns} setCampaigns={setCampaigns} clients={clients} addLog={addLog} />}
            {currentView === ViewMode.PUBLICATIONS && <Publications publications={publications} setPublications={setPublications} clients={clients} campaigns={campaigns} assets={assets} addNotification={addNotification} addLog={addLog} templates={templates} setTemplates={setTemplates} hashtagGroups={hashtagGroups} onEnterPortal={() => {}} />}
            {currentView === ViewMode.METAPANEL && <MetaPanel settings={settings} onUpdateSettings={handleUpdateSettings} onFactoryReset={() => {}} />}
            {currentView === ViewMode.AISTUDIO && <AIStudio clients={clients} onSaveAsset={(asset) => setAssets(prev => [asset, ...prev])} onSchedulePosts={(posts) => setPublications(prev => [...prev, ...posts])} addNotification={addNotification} settings={settings} templates={templates} setTemplates={setTemplates} />}
            {currentView === ViewMode.MEDIA && <MediaLibrary assets={assets} setAssets={setAssets} clients={clients} addNotification={addNotification} addLog={addLog} />}
            {currentView === ViewMode.REPORTS && <Reports clients={clients} campaigns={campaigns} publications={publications} updateClientMeta={() => {}} settings={settings} />}
            {currentView === ViewMode.LOGS && <ActivityLogs logs={logs} />}
            {currentView === ViewMode.HASHTAGS && <HashtagManager groups={hashtagGroups} setGroups={setHashtagGroups} addLog={addLog} addNotification={addNotification} />}
            {currentView === ViewMode.INVOICING && <Invoicing invoices={invoices} setInvoices={setInvoices} clients={clients} campaigns={campaigns} settings={settings} addLog={addLog} addNotification={addNotification} />}
            {currentView === ViewMode.USERS && <UserManagement users={users} setUsers={setUsers} clients={clients} addLog={addLog} addNotification={addNotification} currentUser={currentUser} />}
            {currentView === ViewMode.LEGAL_PRIVACY && <LegalPages mode="privacy" />}
            {currentView === ViewMode.LEGAL_TERMS && <LegalPages mode="terms" />}
            {currentView === ViewMode.LEGAL_DELETION && <LegalPages mode="deletion" />}
            {currentView === ViewMode.CALENDAR && <Calendar publications={publications} campaigns={campaigns} clients={clients} />}
        </div>
      </main>
    </div>
  );
};

export default App;
