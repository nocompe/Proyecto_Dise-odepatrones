// Ubicación: src/components/Dashboard.jsx
import React from 'react';
import { PiggyBank, CreditCard, TrendingUp, Eye, EyeOff } from 'lucide-react';
import { BankAccount, PremiumAccountDecorator, CashbackDecorator } from '../patterns/Decorator';
import BankingSystem from '../patterns/Singleton';

const Dashboard = ({ balance, savingsBalance, showBalance, setShowBalance }) => {
  const bankSystem = BankingSystem.getInstance();
  
  // Aplicar decoradores a la cuenta (PATRÓN DECORATOR)
  const account = new BankAccount(balance);
  const premiumAccount = new PremiumAccountDecorator(account);
  const cashbackAccount = new CashbackDecorator(premiumAccount);
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">Dashboard</h2>
        <button 
          onClick={() => setShowBalance(!showBalance)}
          className="p-2 hover:bg-gray-100 rounded-lg transition"
        >
          {showBalance ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
      </div>
      
      {/* Balance con Decoradores */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
        <p className="text-sm opacity-90">Balance Total</p>
        <h3 className="text-4xl font-bold mt-2">
          {showBalance ? `$${cashbackAccount.getBalance().toLocaleString()}` : '****'}
        </h3>
        <p className="text-sm mt-2 opacity-75">{cashbackAccount.getDescription()}</p>
        <p className="text-xs mt-1 opacity-60">Patrón: Decorator</p>
      </div>
      
      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <PiggyBank className="text-green-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Ahorros</p>
              <p className="text-xl font-bold">${savingsBalance.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-100 rounded-lg">
              <CreditCard className="text-orange-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Tarjetas</p>
              <p className="text-xl font-bold">3 Activas</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <TrendingUp className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Préstamos</p>
              <p className="text-xl font-bold">2 Activos</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Transacciones recientes (PATRÓN SINGLETON) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Transacciones Recientes</h3>
          <span className="text-xs text-gray-500">Patrón: Singleton</span>
        </div>
        <div className="space-y-3">
          {bankSystem.getTransactions().slice(-5).reverse().map((tx, idx) => (
            <div key={idx} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg transition">
              <div>
                <p className="font-medium">{tx.description}</p>
                <p className="text-sm text-gray-500">{new Date(tx.date).toLocaleDateString()}</p>
              </div>
              <span className={`font-semibold ${tx.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                {tx.type === 'credit' ? '+' : '-'}${tx.amount}
              </span>
            </div>
          ))}
          {bankSystem.getTransactions().length === 0 && (
            <p className="text-center text-gray-500 py-4">No hay transacciones recientes</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;