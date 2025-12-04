// Ubicación: src/components/Loans.jsx
import React, { useState } from 'react';
import { Home, Car } from 'lucide-react';

const Loans = ({ setBalance, handleTransaction }) => {
  const [loanType, setLoanType] = useState('mortgage');
  const [loanAmount, setLoanAmount] = useState('');
  const [loanMonths, setLoanMonths] = useState(120);
  
  // Cálculo simple de intereses
  const interestRates = {
    mortgage: 0.08,  // 8% anual
    vehicle: 0.12    // 12% anual
  };
  
  const currentRate = interestRates[loanType];
  const interest = loanAmount ? parseFloat(loanAmount) * (currentRate / 12) * loanMonths : 0;
  const totalAmount = parseFloat(loanAmount || 0) + interest;
  const monthlyPayment = totalAmount / loanMonths;
  
  const handleLoanRequest = () => {
    if (loanAmount && parseFloat(loanAmount) > 0) {
      const loanTypeName = loanType === 'mortgage' ? 'Hipotecario' : 'Vehicular';
      handleTransaction('credit', parseFloat(loanAmount), `Préstamo ${loanTypeName}`);
      setBalance(prev => prev + parseFloat(loanAmount));
      setLoanAmount('');
    }
  };
  
  const loanTypes = {
    mortgage: {
      title: 'Crédito Hipotecario',
      rate: '8% anual',
      icon: Home,
      color: 'blue',
      description: 'Financia la compra de tu hogar'
    },
    vehicle: {
      title: 'Crédito Vehicular',
      rate: '12% anual',
      icon: Car,
      color: 'purple',
      description: 'Compra el auto de tus sueños'
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">Préstamos y Créditos</h2>
      </div>
      
      {/* Selector de tipo de préstamo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(loanTypes).map(([key, loan]) => {
          const Icon = loan.icon;
          const isSelected = loanType === key;
          
          return (
            <div 
              key={key}
              onClick={() => setLoanType(key)}
              className={`p-6 rounded-xl border-2 cursor-pointer transition transform hover:scale-105 ${
                isSelected 
                  ? `border-${loan.color}-600 bg-${loan.color}-50 shadow-lg` 
                  : 'border-gray-200 hover:border-blue-300 bg-white'
              }`}
            >
              <Icon className={`text-${loan.color}-600 mb-3`} size={32} />
              <h3 className="font-semibold text-lg">{loan.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{loan.description}</p>
              <p className="text-sm font-medium text-green-600 mt-2">Tasa: {loan.rate}</p>
              {isSelected && (
                <div className="mt-2 inline-block bg-blue-600 text-white text-xs px-2 py-1 rounded">
                  ✓ Seleccionado
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Simulador de préstamo */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold mb-4">Simular Préstamo</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Monto del Préstamo</label>
            <input 
              type="number" 
              value={loanAmount}
              onChange={(e) => setLoanAmount(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ingresa el monto"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">
              Plazo (meses): <span className="font-bold text-blue-600">{loanMonths}</span>
            </label>
            <input 
              type="range" 
              min="12" 
              max="360" 
              value={loanMonths}
              onChange={(e) => setLoanMonths(e.target.value)}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>12 meses (1 año)</span>
              <span>360 meses (30 años)</span>
            </div>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Monto solicitado</p>
                <p className="text-xl font-bold text-blue-600">
                  ${parseFloat(loanAmount || 0).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Interés total</p>
                <p className="text-xl font-bold text-orange-600">${interest.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total a pagar</p>
                <p className="text-xl font-bold text-red-600">${totalAmount.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Cuota mensual</p>
                <p className="text-xl font-bold text-green-600">${monthlyPayment.toFixed(2)}</p>
              </div>
            </div>
          </div>
          
          <button 
            onClick={handleLoanRequest}
            disabled={!loanAmount || parseFloat(loanAmount) <= 0}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Solicitar Préstamo
          </button>
        </div>
      </div>
      
      {/* Información adicional */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
        <h4 className="font-semibold text-lg mb-2">📊 Información de Préstamos</h4>
        <ul className="text-sm space-y-1">
          <li>✓ Aprobación en 24 horas</li>
          <li>✓ Sin comisiones ocultas</li>
          <li>✓ Pagos anticipados sin penalización</li>
          <li>✓ Tasa fija durante todo el plazo</li>
        </ul>
      </div>
    </div>
  );
};

export default Loans;