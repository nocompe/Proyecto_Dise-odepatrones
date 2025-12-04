// Ubicación: src/components/Savings.jsx
import React, { useState } from 'react';
import { TransactionServiceProxy } from '../patterns/Proxy';

const Savings = ({ savingsBalance, setSavingsBalance, handleTransaction }) => {
  const [amount, setAmount] = useState('');
  const [months, setMonths] = useState(12);
  const [proxyService] = useState(new TransactionServiceProxy());
  const [errorMessage, setErrorMessage] = useState('');
  
  // Cálculo simple de interés (3% anual)
  const annualRate = 0.03;
  const interest = amount ? parseFloat(amount) * (annualRate / 12) * months : 0;
  
  const handleDeposit = () => {
    if (amount && parseFloat(amount) > 0) {
      const amountValue = parseFloat(amount);
      
      // PATRÓN PROXY: Validar la transacción a través del proxy
      const result = proxyService.processTransaction(
        amountValue,
        'credit',
        'Depósito a Ahorros'
      );
      
      if (result.success) {
        handleTransaction('credit', amountValue, 'Depósito a Ahorros');
        setSavingsBalance(prev => prev + amountValue);
        setAmount('');
        setErrorMessage('');
      } else {
        setErrorMessage(result.message);
        setTimeout(() => setErrorMessage(''), 4000);
      }
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">Ahorros</h2>
        <span className="text-xs text-gray-500 bg-yellow-100 px-3 py-1 rounded-full">
          Patrón: Proxy
        </span>
      </div>
      
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl">
        <p className="text-sm opacity-90">Tu Ahorro Total</p>
        <h3 className="text-4xl font-bold mt-2">${savingsBalance.toLocaleString()}</h3>
        <p className="text-sm mt-2 opacity-75">Tasa: 3% anual</p>
      </div>
      
      {/* Mensaje de error del Proxy */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-300 rounded-lg p-4 animate-slide-up">
          <p className="text-red-800 font-medium">❌ {errorMessage}</p>
        </div>
      )}
      
      {/* Información del Proxy */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 mb-2">🛡️ Protección con Proxy</h4>
        <div className="text-sm text-blue-800 space-y-1">
          <p>✓ Límite diario disponible: <span className="font-bold">${proxyService.getDailyRemaining().toLocaleString()}</span></p>
          <p>✓ Transacciones realizadas: <span className="font-bold">{proxyService.getTransactionCount()}</span></p>
          <p>✓ Monto máximo por transacción: <span className="font-bold">$10,000</span></p>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold mb-4">Calcular Intereses</h3>
        <p className="text-sm text-gray-600 mb-4">
          Las transacciones son validadas por el proxy antes de procesarse
        </p>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Monto a Ahorrar</label>
            <input 
              type="number" 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Ingresa el monto"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">
              Plazo (meses): <span className="font-bold text-green-600">{months}</span>
            </label>
            <input 
              type="range" 
              min="1" 
              max="60" 
              value={months}
              onChange={(e) => setMonths(e.target.value)}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>1 mes</span>
              <span>60 meses</span>
            </div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <p className="text-sm text-gray-600">Interés estimado</p>
            <p className="text-2xl font-bold text-green-600">${interest.toFixed(2)}</p>
            <p className="text-sm text-gray-600 mt-1">
              Total: ${(parseFloat(amount || 0) + interest).toFixed(2)}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Cuota mensual: ${((parseFloat(amount || 0) + interest) / months).toFixed(2)}
            </p>
          </div>
          
          <button 
            onClick={handleDeposit}
            disabled={!amount || parseFloat(amount) <= 0}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Depositar a Ahorros (con Validación Proxy)
          </button>
        </div>
      </div>
      
      {/* Log de accesos del Proxy */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold mb-4">Registro de Accesos (Proxy)</h3>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {proxyService.getAccessLog().slice(-5).reverse().map((log, idx) => (
            <div key={idx} className={`p-3 rounded-lg ${log.success ? 'bg-green-50' : 'bg-red-50'}`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium">{log.description}</p>
                  <p className="text-xs text-gray-500">{log.timestamp.toLocaleString()}</p>
                </div>
                <span className={`text-sm font-bold ${log.success ? 'text-green-600' : 'text-red-600'}`}>
                  {log.success ? '✓ Aprobado' : '✗ Rechazado'}
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-1">Monto: ${log.amount}</p>
            </div>
          ))}
          {proxyService.getAccessLog().length === 0 && (
            <p className="text-center text-gray-500 py-4">No hay registros aún</p>
          )}
        </div>
      </div>
      
      {/* Información del patrón */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h4 className="font-semibold text-purple-900 mb-2">💡 Sobre el Patrón Proxy</h4>
        <p className="text-sm text-purple-800">
          Este componente usa el patrón Proxy para controlar el acceso a las transacciones:
        </p>
        <ul className="text-sm text-purple-800 mt-2 space-y-1 list-disc list-inside">
          <li>Valida montos mínimos y máximos ($1 - $10,000)</li>
          <li>Controla límite diario de transacciones ($10,000)</li>
          <li>Registra todos los intentos de acceso (exitosos y fallidos)</li>
          <li>Delega al servicio real solo si pasa las validaciones</li>
        </ul>
      </div>
    </div>
  );
};

export default Savings;