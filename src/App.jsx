// Ubicación: src/App.jsx
// Componente principal que integra todos los patrones

import React, { useState, useEffect, useRef } from 'react';
import { DollarSign, User, Bell, TrendingUp, PiggyBank, Home, CreditCard, Smartphone, GripVertical, LogOut, Settings } from 'lucide-react';

// Importar los patrones
import BankingSystem from './patterns/Singleton';
import NotificationSubject from './patterns/Observer';
import { TransactionHistory } from './patterns/Memento';
import DBService from './services/dbService';

// Importar componentes
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Savings from './components/Savings';
import Loans from './components/Loans';
import Cards from './components/Cards';
import DigitalBanking from './components/DigitalBanking';
import Profile from './components/Profile';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [notifications, setNotifications] = useState([]);
  const [showNotificationsPanel, setShowNotificationsPanel] = useState(false);
  const [showProfilePanel, setShowProfilePanel] = useState(false);
  const [balance, setBalance] = useState(5000);
  const [savingsBalance, setSavingsBalance] = useState(10000);
  const [showBalance, setShowBalance] = useState(true);
  const [transactionHistory] = useState(new TransactionHistory());
  
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 16, y: window.innerHeight - 250 });
  const dragRef = useRef(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  
  const bankSystem = BankingSystem.getInstance();
  const [notificationSubject] = useState(new NotificationSubject());
  
  useEffect(() => {
    if (user) {
      setBalance(user.balance);
      setSavingsBalance(user.savingsBalance);
    }
  }, [user]);

  const handleAuthenticate = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    addNotification(`¡Bienvenido ${userData.name}!`, 'success');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    setNotifications([]);
    setActiveSection('dashboard');
  };
  
  useEffect(() => {
    const observer = {
      update: (notification) => {
        setNotifications(prev => [...prev, notification]);
      }
    };
    notificationSubject.subscribe(observer);
    
    return () => {
      notificationSubject.unsubscribe(observer);
    };
  }, [notificationSubject]);
  
  const handleMouseDown = (e) => {
    setIsDragging(true);
    offsetRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    };
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const newX = e.clientX - offsetRef.current.x;
      const newY = e.clientY - offsetRef.current.y;
      
      const maxX = window.innerWidth - 320;
      const maxY = window.innerHeight - 250;
      
      setPosition({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);
  
  const addNotification = (message, type = 'info') => {
    const notification = {
      id: Date.now(),
      message,
      type,
      timestamp: new Date().toLocaleTimeString()
    };
    notificationSubject.notify(notification);
  };
  
  const handleTransaction = (type, amount, description) => {
    // Save a snapshot of relevant state BEFORE applying the transaction
    const snapshot = {
      // state to restore
      userId: user?.id,
      balance,
      savingsBalance,
      cards: user?.id ? DBService.getCardsByUserId(user.id).map(c => ({ id: c.id, balance: c.balance })) : [],
      // transaction metadata so history shows the description like before
      type,
      amount,
      description,
      timestamp: new Date().toISOString()
    };

    transactionHistory.save(snapshot);

    const transaction = { type, amount, description };
    bankSystem.addTransaction(transaction);
    addNotification(`${description}: $${amount}`, 'success');
  };

  // Restore snapshot popped from TransactionHistory
  const restoreState = (snapshot) => {
    if (!snapshot) return;
    // Restore user balances
    if (snapshot.userId) {
      setBalance(snapshot.balance);
      setSavingsBalance(snapshot.savingsBalance);
      setUser(prev => prev ? { ...prev, balance: snapshot.balance, savingsBalance: snapshot.savingsBalance } : prev);

      // Restore card balances
      if (Array.isArray(snapshot.cards)) {
        snapshot.cards.forEach(c => {
          DBService.updateCard(c.id, { balance: c.balance });
        });
      }

      // Notify other components via dbUpdated event already triggered by DBService.saveDB
    }
  };
  
  if (!isAuthenticated) {
    return <Auth onAuthenticate={handleAuthenticate} />;
  }
  
  const navItems = [
    { id: 'dashboard', label: 'Inicio', icon: TrendingUp },
    { id: 'savings', label: 'Ahorros', icon: PiggyBank },
    { id: 'loans', label: 'Préstamos', icon: Home },
    { id: 'cards', label: 'Tarjetas', icon: CreditCard },
    { id: 'digital', label: 'Digital', icon: Smartphone }
  ];

  const sections = {
    dashboard: <Dashboard 
      balance={balance} 
      savingsBalance={savingsBalance}
      showBalance={showBalance}
      setShowBalance={setShowBalance}
    />,
    savings: <Savings 
      savingsBalance={savingsBalance}
      setSavingsBalance={setSavingsBalance}
      handleTransaction={handleTransaction}
    />,
    loans: <Loans 
      setBalance={setBalance}
      handleTransaction={handleTransaction}
    />,
    cards: <Cards 
      userId={user?.id}
      handleTransaction={handleTransaction}
    />,
    digital: <DigitalBanking 
      transactionHistory={transactionHistory}
      onRestore={restoreState}
    />,
    profile: <Profile 
      user={user}
      onUpdate={setUser}
    />
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <DollarSign className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Mi Banco Digital</h1>
                <p className="text-xs text-gray-500">Sistema con 5 Patrones de Diseño</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="relative">
                <button 
                  onClick={() => setShowNotificationsPanel(!showNotificationsPanel)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <Bell className="text-gray-600" size={24} />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-pulse">
                      {notifications.length}
                    </span>
                  )}
                </button>
                
                {/* Desplegable de notificaciones */}
                {showNotificationsPanel && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 max-h-96 overflow-y-auto notification-dropdown">
                    <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-white rounded-t-xl flex justify-between items-center">
                      <h3 className="font-semibold">Notificaciones</h3>
                      <button 
                        onClick={() => setShowNotificationsPanel(false)}
                        className="text-white hover:opacity-80 transition"
                      >
                        ✕
                      </button>
                    </div>
                    
                    {notifications.length > 0 ? (
                      <div className="divide-y divide-gray-100">
                        {notifications.map(notif => (
                          <div key={notif.id} className="p-4 hover:bg-gray-50 transition">
                            <p className="text-sm font-medium text-gray-900">{notif.message}</p>
                            <p className="text-xs text-gray-500 mt-1">{notif.timestamp}</p>
                          </div>
                        ))}
                        <div className="p-3 text-center">
                          <button 
                            onClick={() => setNotifications([])}
                            className="text-sm text-blue-600 hover:underline font-medium"
                          >
                            Limpiar todas ({notifications.length})
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-8 text-center text-gray-500">
                        <Bell size={32} className="mx-auto mb-2 opacity-30" />
                        <p>No hay notificaciones</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="relative">
                <button
                  onClick={() => setShowProfilePanel(!showProfilePanel)}
                  className="flex items-center gap-3 hover:bg-gray-100 rounded-lg p-2 transition"
                >
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                  </div>
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-sm">
                    <User size={20} className="text-white" />
                  </div>
                </button>

                {/* Panel de Perfil */}
                {showProfilePanel && (
                  <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 max-h-[600px] overflow-y-auto">
                    <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-white rounded-t-xl flex justify-between items-center">
                      <h3 className="font-semibold">Mi Perfil</h3>
                      <button 
                        onClick={() => setShowProfilePanel(false)}
                        className="text-white hover:opacity-80 transition"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="p-6 space-y-6">
                      {/* Avatar y Nombre */}
                      <div className="text-center">
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                          <User size={32} className="text-white" />
                        </div>
                        <h4 className="text-lg font-bold text-gray-800">{user?.name}</h4>
                        <p className="text-sm text-gray-500">{user?.email}</p>
                      </div>

                      {/* Información del Usuario */}
                      <div className="space-y-3 border-t pt-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">ID de usuario:</span>
                          <span className="font-semibold text-gray-800">{user?.id}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Teléfono:</span>
                          <span className="font-semibold text-gray-800">{localStorage.getItem(`userPhone_${user?.id}`) || 'No especificado'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Ciudad:</span>
                          <span className="font-semibold text-gray-800">{localStorage.getItem(`userCity_${user?.id}`) || 'No especificada'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">País:</span>
                          <span className="font-semibold text-gray-800">{localStorage.getItem(`userCountry_${user?.id}`) || 'No especificado'}</span>
                        </div>
                      </div>

                      {/* Botón Ver Perfil Completo */}
                      <button
                        onClick={() => {
                          setShowProfilePanel(false);
                          setActiveSection('profile');
                        }}
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg hover:shadow-lg transition font-semibold text-sm"
                      >
                        Ver Perfil Completo
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600 hover:text-red-600"
                title="Cerrar sesión"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <div className="bg-white border-b border-gray-200 sticky top-[73px] z-40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-6 overflow-x-auto scrollbar-hide">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`flex items-center gap-2 py-4 px-2 border-b-2 transition whitespace-nowrap ${
                  activeSection === id 
                    ? 'border-blue-600 text-blue-600' 
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 pb-32">
        {sections[activeSection]}
      </div>
      
      {/* Indicadores de Patrones - Footer MOVIBLE */}
      <div 
        ref={dragRef}
        style={{
          position: 'fixed',
          left: `${position.x}px`,
          top: `${position.y}px`,
          cursor: isDragging ? 'grabbing' : 'default'
        }}
        className="bg-white rounded-xl shadow-2xl border-2 border-gray-300 w-80 z-50"
      >
        {/* Barra de arrastre */}
        <div 
          onMouseDown={handleMouseDown}
          className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-t-xl p-3 cursor-grab active:cursor-grabbing flex items-center gap-2"
        >
          <GripVertical className="text-white" size={20} />
          <h4 className="font-semibold text-sm text-white flex-1">🎨 Patrones Activos</h4>
          <span className="text-xs text-white opacity-75">Arrastra aquí</span>
        </div>
        
        {/* Contenido */}
        <div className="p-4">
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-gray-700 font-medium">Singleton - Sistema Bancario</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
              <span className="text-gray-700 font-medium">Observer - Notificaciones</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-yellow-50 rounded-lg">
              <span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></span>
              <span className="text-gray-700 font-medium">Proxy - Control de Acceso</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-purple-50 rounded-lg">
              <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></span>
              <span className="text-gray-700 font-medium">Decorator - Cuentas</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-red-50 rounded-lg">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              <span className="text-gray-700 font-medium">Memento - Historial</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
