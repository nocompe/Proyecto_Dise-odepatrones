// Ubicación: src/components/DigitalBanking.jsx
import React, { useState, useEffect } from 'react';
import { Undo2 } from 'lucide-react';

const DigitalBanking = ({ transactionHistory, onRestore }) => {
  const [history, setHistory] = useState([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    updateHistory();
  }, [refreshTrigger, transactionHistory]);

  const updateHistory = () => {
    setHistory([...transactionHistory.getHistory()]);
  };

  const handleUndo = () => {
    const poppedState = transactionHistory.undo();
    if (poppedState) {
      // Apply restored state via callback in App
      if (typeof onRestore === 'function') {
        onRestore(poppedState);
      }
      setRefreshTrigger(prev => prev + 1);
      setTimeout(() => {
        updateHistory();
      }, 100);
      alert('✓ Última transacción deshecha exitosamente');
    } else {
      alert('⚠️ No hay transacciones para deshacer');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">Banca Digital</h2>
        <span className="text-xs text-gray-500 bg-yellow-100 px-3 py-1 rounded-full">
          Patrón: Memento
        </span>
      </div>
      
      {/* Historial con Patrón Memento */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-lg font-semibold">Historial de Transacciones</h3>
            <p className="text-sm text-gray-600">Patrón Memento - Estados guardados</p>
          </div>
          <button 
            onClick={handleUndo}
            className="flex items-center gap-2 bg-red-100 text-red-700 px-4 py-2 rounded-lg hover:bg-red-200 transition font-medium text-sm"
          >
            <Undo2 size={18} />
            Deshacer Última
          </button>
        </div>
        
        <div className="space-y-2">
          {history.length > 0 ? (
            history.slice(-8).reverse().map((memento, idx) => {
              const state = memento.getState();
              const timestamp = memento.getTimestamp();
              
              return (
                <div key={idx} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition animate-fadeIn">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{state.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {timestamp.toLocaleDateString()} - {timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${state.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                      {state.type === 'credit' ? '+' : '-'}${state.amount}
                    </p>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                      Estado #{history.length - idx}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 text-gray-500">
              <div className="text-6xl mb-4">📋</div>
              <p className="text-lg font-medium">No hay transacciones guardadas</p>
              <p className="text-sm mt-2">Realiza una operación para ver el historial</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Información sobre el patrón Memento */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
        <h4 className="font-semibold text-indigo-900 mb-2">💡 Sobre el Patrón Memento</h4>
        <p className="text-sm text-indigo-800 mb-2">
          Este componente implementa el patrón Memento que permite:
        </p>
        <ul className="text-sm text-indigo-800 space-y-1 list-disc list-inside">
          <li>Guardar el estado completo de cada transacción con timestamp</li>
          <li>Restaurar estados anteriores (función deshacer)</li>
          <li>Mantener un historial completo de todas las operaciones</li>
          <li>Cada <code className="bg-indigo-100 px-1 rounded">TransactionMemento</code> almacena un estado inmutable</li>
        </ul>
        <p className="text-xs text-indigo-700 mt-3">
          Clases: <code className="bg-indigo-100 px-1 rounded">TransactionMemento</code>, 
          <code className="bg-indigo-100 px-1 rounded ml-1">TransactionHistory</code>
        </p>
      </div>
      
      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl text-white shadow-lg">
          <p className="text-sm opacity-90">Total de Transacciones</p>
          <p className="text-4xl font-bold mt-2">{history.length}</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl text-white shadow-lg">
          <p className="text-sm opacity-90">Estados Guardados</p>
          <p className="text-4xl font-bold mt-2">{history.length}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl text-white shadow-lg">
          <p className="text-sm opacity-90">Última Transacción</p>
          <p className="text-lg font-bold mt-2">
            {history.length > 0 
              ? history[history.length - 1]?.getTimestamp().toLocaleTimeString()
              : 'N/A'
            }
          </p>
        </div>
      </div>
    </div>
  );
};

export default DigitalBanking;