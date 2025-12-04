// Ubicación: src/components/Cards.jsx
import React, { useState, useEffect } from 'react';
import { CreditCard, Lock, Copy, Eye, EyeOff, Trash2, Plus, Edit2, X, DollarSign } from 'lucide-react';
import DBService from '../services/dbService';

function Cards({ userId, handleTransaction }) {
  const [cards, setCards] = useState([]);
  const [visibleCVV, setVisibleCVV] = useState({});
  const [copiedCard, setCopiedCard] = useState(null);
  const [editingCard, setEditingCard] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCardForm, setNewCardForm] = useState({});
  const [createErrors, setCreateErrors] = useState({});
  const [lockedCards, setLockedCards] = useState({});
  const [selectedCardForTransaction, setSelectedCardForTransaction] = useState(null);
  const [transactionModal, setTransactionModal] = useState(false);
  const [transactionForm, setTransactionForm] = useState({ amount: '', type: 'charge' });

  const cardColors = [
    { name: 'Azul Océano', gradient: 'from-blue-600 to-cyan-400', accent: 'bg-blue-500' },
    { name: 'Rosa Fuerte', gradient: 'from-pink-600 to-rose-400', accent: 'bg-pink-500' },
    { name: 'Púrpura Real', gradient: 'from-purple-600 to-violet-400', accent: 'bg-purple-500' },
    { name: 'Verde Esmeralda', gradient: 'from-emerald-600 to-teal-400', accent: 'bg-emerald-500' },
    { name: 'Naranja Fuego', gradient: 'from-orange-600 to-amber-400', accent: 'bg-orange-500' },
    { name: 'Rojo Pasión', gradient: 'from-red-600 to-orange-400', accent: 'bg-red-500' },
    { name: 'Indigo Profundo', gradient: 'from-indigo-600 to-blue-400', accent: 'bg-indigo-500' },
    { name: 'Turquesa', gradient: 'from-teal-600 to-cyan-400', accent: 'bg-teal-500' }
  ];

  const cardTypes = ['visa', 'mastercard', 'amex', 'discover'];

  useEffect(() => {
    loadCards();
    loadLockedCards();

    // Listen for DB updates (e.g., restore from undo) and reload cards
    const onDBUpdated = () => loadCards();
    window.addEventListener('dbUpdated', onDBUpdated);

    return () => {
      window.removeEventListener('dbUpdated', onDBUpdated);
    };
  }, [userId]);

  const loadCards = () => {
    const userCards = DBService.getCardsByUserId(userId);
    setCards(userCards);
  };

  const loadLockedCards = () => {
    const stored = localStorage.getItem(`lockedCards_${userId}`);
    if (stored) {
      setLockedCards(JSON.parse(stored));
    }
  };

  const saveLockedCards = (locked) => {
    localStorage.setItem(`lockedCards_${userId}`, JSON.stringify(locked));
  };

  const maskCardNumber = (cardNumber) => {
    const last4 = cardNumber.slice(-4);
    return `**** **** **** ${last4}`;
  };

  const formatCardNumberDisplay = (cardNumber) => {
    return cardNumber.replace(/(\d{4})/g, '$1 ').trim();
  };

  const toggleCVVVisibility = (cardId) => {
    setVisibleCVV(prev => ({
      ...prev,
      [cardId]: !prev[cardId]
    }));
  };

  const toggleCardLock = (cardId) => {
    setLockedCards(prev => {
      const updated = {
        ...prev,
        [cardId]: !prev[cardId]
      };
      saveLockedCards(updated);
      return updated;
    });
  };

  const copyToClipboard = (text, cardId) => {
    navigator.clipboard.writeText(text);
    setCopiedCard(cardId);
    setTimeout(() => setCopiedCard(null), 2000);
  };

  const openEditModal = (card) => {
    setEditingCard(card.id);
    setEditForm({
      cardHolder: card.cardHolder,
      cardColor: card.cardColor,
      limit: card.limit,
      isActive: card.isActive
    });
  };

  const closeEditModal = () => {
    setEditingCard(null);
    setEditForm({});
  };

  const saveEditedCard = () => {
    const updatedCard = DBService.updateCard(editingCard, editForm);
    if (updatedCard) {
      const updatedCards = cards.map(card => 
        card.id === editingCard ? updatedCard : card
      );
      setCards(updatedCards);
      closeEditModal();
    }
  };

  const deleteCard = (cardId) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta tarjeta?')) {
      if (DBService.deleteCard(cardId)) {
        setCards(cards.filter(c => c.id !== cardId));
      }
    }
  };

  const openCreateModal = () => {
    setNewCardForm({
      cardHolder: '',
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      cardType: 'visa',
      cardColor: 'from-blue-600 to-cyan-400',
      limit: 5000
    });
    setCreateErrors({});
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setNewCardForm({});
    setCreateErrors({});
  };

  const validateCreateForm = () => {
    const errors = {};

    if (!newCardForm.cardHolder?.trim()) {
      errors.cardHolder = 'El nombre del titular es requerido';
    } else if (newCardForm.cardHolder.trim().length < 3) {
      errors.cardHolder = 'El nombre debe tener al menos 3 caracteres';
    }

    if (!newCardForm.cardNumber?.trim()) {
      errors.cardNumber = 'El número de tarjeta es requerido';
    } else if (!/^\d{16}$/.test(newCardForm.cardNumber.replace(/\s/g, ''))) {
      errors.cardNumber = 'El número debe tener 16 dígitos';
    }

    if (!newCardForm.expiryDate?.trim()) {
      errors.expiryDate = 'La fecha de vencimiento es requerida';
    } else if (!/^\d{2}\/\d{2}$/.test(newCardForm.expiryDate)) {
      errors.expiryDate = 'Formato: MM/YY';
    }

    if (!newCardForm.cvv?.trim()) {
      errors.cvv = 'El CVV es requerido';
    } else if (!/^\d{3,4}$/.test(newCardForm.cvv)) {
      errors.cvv = 'El CVV debe tener 3 o 4 dígitos';
    }

    if (!newCardForm.limit || newCardForm.limit < 100) {
      errors.limit = 'El límite debe ser mayor a $100';
    }

    setCreateErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const createNewCard = () => {
    if (!validateCreateForm()) {
      return;
    }

    const newCard = DBService.createCard(userId, {
      cardNumber: newCardForm.cardNumber.replace(/\s/g, ''),
      cardHolder: newCardForm.cardHolder.toUpperCase(),
      expiryDate: newCardForm.expiryDate,
      cvv: newCardForm.cvv,
      cardType: newCardForm.cardType,
      cardColor: newCardForm.cardColor,
      limit: parseInt(newCardForm.limit)
    });

    setCards([...cards, newCard]);
    closeCreateModal();
  };

  const openTransactionModal = (card) => {
    setSelectedCardForTransaction(card);
    setTransactionForm({ amount: '', type: 'charge' });
    setTransactionModal(true);
  };

  const closeTransactionModal = () => {
    setTransactionModal(false);
    setSelectedCardForTransaction(null);
    setTransactionForm({ amount: '', type: 'charge' });
  };

  const processCardTransaction = () => {
    const amount = parseFloat(transactionForm.amount);
    if (!amount || amount <= 0) {
      alert('Ingresa un monto válido');
      return;
    }

    if (!selectedCardForTransaction.isActive) {
      alert('La tarjeta está inactiva, no se pueden realizar transacciones');
      return;
    }

    const card = selectedCardForTransaction;
    const newBalance = transactionForm.type === 'charge' 
      ? card.balance + amount 
      : Math.max(0, card.balance - amount);

    // Verificar límite
    if (newBalance > card.limit) {
      alert(`❌ Límite excedido. Límite: $${card.limit}, Nuevo saldo: $${newBalance}`);
      return;
    }

    // Registrar transacción (guardará snapshot antes de aplicar cambios)
    if (handleTransaction) {
      const description = transactionForm.type === 'charge' 
        ? `Cargo en tarjeta ${card.cardType.toUpperCase()}`
        : `Pago de tarjeta ${card.cardType.toUpperCase()}`;

      handleTransaction(
        transactionForm.type === 'charge' ? 'debit' : 'credit',
        amount,
        description
      );
    }

    // Aplicar cambio en la tarjeta
    const updatedCard = DBService.updateCard(card.id, { balance: newBalance });
    const updatedCards = cards.map(c => c.id === card.id ? updatedCard : c);
    setCards(updatedCards);

    closeTransactionModal();
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <CreditCard size={32} className="text-blue-600" />
            Mis Tarjetas
          </h2>
          <p className="text-gray-600 mt-1">Gestiona todas tus tarjetas de crédito</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition flex items-center gap-2 font-semibold"
        >
          <Plus size={20} />
          Nueva Tarjeta
        </button>
      </div>

      {/* Grid de Tarjetas */}
      {cards.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {cards.map(card => {
            const isLocked = lockedCards[card.id];
            return (
              <div
                key={card.id}
                className={`relative h-72 rounded-3xl shadow-2xl overflow-hidden transform transition hover:scale-105 bg-gradient-to-br ${card.cardColor} group cursor-pointer`}
                onClick={() => {
                  if (isLocked) {
                    toggleCardLock(card.id);
                  }
                }}
              >
                {/* Fondo decorativo mejorado */}
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute top-0 right-0 w-56 h-56 bg-white rounded-full -mr-20 -mt-20"></div>
                  <div className="absolute bottom-0 left-0 w-40 h-40 bg-white rounded-full -ml-20 -mb-20"></div>
                </div>

                {/* Overlay de bloqueo - Ahora clickeable */}
                {isLocked && (
                  <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center z-20 rounded-3xl hover:bg-opacity-50 transition cursor-pointer">
                    <div className="text-white text-center">
                      <Lock size={48} className="mx-auto mb-2 animate-pulse" />
                      <p className="font-bold text-lg">TARJETA BLOQUEADA</p>
                      <p className="text-sm opacity-75 mt-2">Haz clic para desbloquear</p>
                    </div>
                  </div>
                )}

                {/* Contenido - Mejor diseño */}
                <div className={`relative h-full p-8 flex flex-col justify-between text-white ${isLocked ? 'opacity-50' : ''}`}>
                  {/* Top Section - Badge y Logo */}
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-2">
                      {/* Tipo de tarjeta prominente */}
                      <div className="text-xs font-bold opacity-90 tracking-widest uppercase">
                        {card.cardType}
                      </div>
                      {/* Estado */}
                      {!card.isActive && (
                        <span className="bg-red-500 text-white text-xs px-3 py-1 rounded-full font-bold w-fit">
                          INACTIVA
                        </span>
                      )}
                      {card.isActive && (
                        <span className="bg-green-500 text-white text-xs px-3 py-1 rounded-full font-bold w-fit">
                          ACTIVA
                        </span>
                      )}
                    </div>
                    {/* Chip de tarjeta - Botón de bloqueo */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCardLock(card.id);
                      }}
                      className={`w-12 h-12 border-2 border-white rounded-lg opacity-80 hover:opacity-100 flex items-center justify-center transition z-10 ${
                        isLocked ? 'bg-red-500 bg-opacity-50 hover:bg-opacity-70' : 'hover:bg-white hover:bg-opacity-20'
                      }`}
                      title={isLocked ? 'Desbloquear tarjeta (clic en el candado o en la tarjeta)' : 'Bloquear tarjeta'}
                    >
                      <Lock size={20} className="opacity-90" />
                    </button>
                  </div>

                  {/* Middle Section - Número de tarjeta DESTACADO */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-mono font-bold tracking-widest leading-relaxed">
                        {formatCardNumberDisplay(card.cardNumber)}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          copyToClipboard(card.cardNumber, card.id);
                        }}
                        className="hover:bg-white hover:bg-opacity-30 p-2 rounded-lg transition backdrop-blur-sm z-10"
                        title="Copiar número"
                      >
                        {copiedCard === card.id ? (
                          <span className="text-xs font-bold">✓</span>
                        ) : (
                          <Copy size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Bottom Section - Titular y Vencimiento DESTACADOS */}
                  <div className="space-y-3 pt-4 border-t border-white border-opacity-30">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-xs opacity-75 font-semibold tracking-wide">TITULAR</p>
                        <p className="text-lg font-bold">{card.cardHolder}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs opacity-75 font-semibold tracking-wide">VENCE</p>
                        <p className="text-2xl font-bold">{card.expiryDate}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Botones de acción flotantes - Esquina inferior */}
                <div className="absolute bottom-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition z-10">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openTransactionModal(card);
                    }}
                    className="bg-green-500 bg-opacity-40 hover:bg-opacity-60 text-white p-2 rounded-lg transition backdrop-blur-sm"
                    title="Realizar transacción"
                  >
                    <DollarSign size={18} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditModal(card);
                    }}
                    className="bg-white bg-opacity-25 hover:bg-opacity-40 text-white p-2 rounded-lg transition backdrop-blur-sm"
                    title="Editar tarjeta"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteCard(card.id);
                    }}
                    className="bg-red-500 bg-opacity-30 hover:bg-opacity-50 text-white p-2 rounded-lg transition backdrop-blur-sm"
                    title="Eliminar tarjeta"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-gray-100 rounded-2xl p-12 text-center">
          <CreditCard size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 text-lg font-semibold">No tienes tarjetas</p>
          <p className="text-gray-500 mt-2">Crea una nueva tarjeta para comenzar</p>
          <button 
            onClick={openCreateModal}
            className="mt-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition font-semibold"
          >
            Crear Primera Tarjeta
          </button>
        </div>
      )}

      {/* Detalles de tarjetas */}
      {cards.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-2xl font-bold text-gray-800 mt-8 mb-4">Detalles de Tarjetas</h3>
          <div className="grid grid-cols-1 gap-4">
            {cards.map(card => (
              <div key={card.id} className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-lg font-bold text-gray-800">{card.cardType.toUpperCase()}</h4>
                    <p className="text-sm text-gray-600">Últimos 4 dígitos: {card.cardNumber.slice(-4)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(card)}
                      className="p-2 hover:bg-blue-100 text-blue-600 rounded-lg transition"
                      title="Editar tarjeta"
                    >
                      <Edit2 size={20} />
                    </button>
                    <button
                      onClick={() => deleteCard(card.id)}
                      className="p-2 hover:bg-red-100 text-red-600 rounded-lg transition"
                      title="Eliminar tarjeta"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-500 font-semibold">TITULAR</p>
                    <p className="text-sm font-semibold text-gray-800">{card.cardHolder}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-semibold">VENCIMIENTO</p>
                    <p className="text-sm font-semibold text-gray-800">{card.expiryDate}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-semibold">CVV</p>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-800">
                        {visibleCVV[card.id] ? card.cvv : '***'}
                      </span>
                      <button
                        onClick={() => toggleCVVVisibility(card.id)}
                        className="hover:bg-gray-200 p-1 rounded transition"
                      >
                        {visibleCVV[card.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-semibold">LÍMITE</p>
                    <p className="text-sm font-semibold text-gray-800">${card.limit.toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-xs text-gray-500">Saldo Disponible</p>
                    <p className="text-lg font-bold text-blue-600">${card.balance.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Estado</p>
                    <p className={`font-semibold ${card.isActive ? 'text-green-600' : 'text-red-600'}`}>
                      {card.isActive ? '✓ Activa' : '✗ Inactiva'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal de edición - FULLSCREEN OVERLAY */}
      {editingCard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center sticky top-0 bg-white pb-4 border-b">
              <h3 className="text-2xl font-bold text-gray-800">Editar Tarjeta</h3>
              <button
                onClick={closeEditModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            {/* Nombre del titular */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Nombre del Titular
              </label>
              <input
                type="text"
                value={editForm.cardHolder || ''}
                onChange={(e) => setEditForm({ ...editForm, cardHolder: e.target.value.toUpperCase() })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Límite de crédito */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Límite de Crédito
              </label>
              <input
                type="number"
                value={editForm.limit || ''}
                onChange={(e) => setEditForm({ ...editForm, limit: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Color de tarjeta */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Color de Tarjeta
              </label>
              <div className="grid grid-cols-4 gap-2">
                {cardColors.map((color) => (
                  <button
                    key={color.gradient}
                    onClick={() => setEditForm({ ...editForm, cardColor: color.gradient })}
                    className={`h-12 rounded-lg bg-gradient-to-br ${color.gradient} transition transform ${
                      editForm.cardColor === color.gradient ? 'ring-4 ring-blue-500 scale-110' : 'hover:scale-105'
                    }`}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Estado de la tarjeta */}
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.isActive || false}
                  onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm font-semibold text-gray-700">
                  {editForm.isActive ? '✓ Tarjeta Activa' : '✗ Tarjeta Inactiva'}
                </span>
              </label>
            </div>

            {/* Botones de acción */}
            <div className="flex gap-4 pt-4 sticky bottom-0 bg-white border-t">
              <button
                onClick={closeEditModal}
                className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={saveEditedCard}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg transition"
              >
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de crear tarjeta - FULLSCREEN OVERLAY */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-6 my-8">
            {/* Header */}
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-800">Nueva Tarjeta</h3>
              <button
                onClick={closeCreateModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            {/* Nombre del titular */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Nombre del Titular
              </label>
              <input
                type="text"
                value={newCardForm.cardHolder || ''}
                onChange={(e) => setNewCardForm({ ...newCardForm, cardHolder: e.target.value })}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  createErrors.cardHolder ? 'border-red-400 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="Juan Pérez"
              />
              {createErrors.cardHolder && (
                <p className="text-red-500 text-xs mt-1">{createErrors.cardHolder}</p>
              )}
            </div>

            {/* Número de tarjeta */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Número de Tarjeta (16 dígitos)
              </label>
              <input
                type="text"
                value={newCardForm.cardNumber || ''}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 16);
                  setNewCardForm({ ...newCardForm, cardNumber: value });
                }}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  createErrors.cardNumber ? 'border-red-400 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="4532123456789010"
              />
              {createErrors.cardNumber && (
                <p className="text-red-500 text-xs mt-1">{createErrors.cardNumber}</p>
              )}
            </div>

            {/* Vencimiento y CVV */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Vencimiento
                </label>
                <input
                  type="text"
                  value={newCardForm.expiryDate || ''}
                  onChange={(e) => {
                    let value = e.target.value.replace(/\D/g, '').slice(0, 4);
                    if (value.length >= 2) {
                      value = value.slice(0, 2) + '/' + value.slice(2);
                    }
                    setNewCardForm({ ...newCardForm, expiryDate: value });
                  }}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    createErrors.expiryDate ? 'border-red-400 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="MM/YY"
                />
                {createErrors.expiryDate && (
                  <p className="text-red-500 text-xs mt-1">{createErrors.expiryDate}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  CVV
                </label>
                <input
                  type="text"
                  value={newCardForm.cvv || ''}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setNewCardForm({ ...newCardForm, cvv: value });
                  }}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    createErrors.cvv ? 'border-red-400 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="123"
                />
                {createErrors.cvv && (
                  <p className="text-red-500 text-xs mt-1">{createErrors.cvv}</p>
                )}
              </div>
            </div>

            {/* Tipo de tarjeta */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Tipo de Tarjeta
              </label>
              <select
                value={newCardForm.cardType || 'visa'}
                onChange={(e) => setNewCardForm({ ...newCardForm, cardType: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {cardTypes.map(type => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Límite de crédito */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Límite de Crédito
              </label>
              <input
                type="number"
                value={newCardForm.limit || ''}
                onChange={(e) => setNewCardForm({ ...newCardForm, limit: parseInt(e.target.value) || 0 })}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  createErrors.limit ? 'border-red-400 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="5000"
              />
              {createErrors.limit && (
                <p className="text-red-500 text-xs mt-1">{createErrors.limit}</p>
              )}
            </div>

            {/* Color de tarjeta */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Color de Tarjeta
              </label>
              <div className="grid grid-cols-4 gap-2">
                {cardColors.map((color) => (
                  <button
                    key={color.gradient}
                    onClick={() => setNewCardForm({ ...newCardForm, cardColor: color.gradient })}
                    className={`h-12 rounded-lg bg-gradient-to-br ${color.gradient} transition transform ${
                      newCardForm.cardColor === color.gradient ? 'ring-4 ring-blue-500 scale-110' : 'hover:scale-105'
                    }`}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Botones de acción */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={closeCreateModal}
                className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={createNewCard}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg transition"
              >
                Crear Tarjeta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de transacción */}
      {transactionModal && selectedCardForTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-800">Transacción Tarjeta</h3>
              <button
                onClick={closeTransactionModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            {/* Info de tarjeta */}
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-4 text-white">
              <p className="text-sm opacity-90">Tarjeta Seleccionada</p>
              <p className="text-lg font-bold mt-1">{selectedCardForTransaction.cardType.toUpperCase()}</p>
              <p className="text-sm mt-2">Últimos 4 dígitos: {selectedCardForTransaction.cardNumber.slice(-4)}</p>
              <div className="flex justify-between mt-3 pt-3 border-t border-white border-opacity-30">
                <div>
                  <p className="text-xs opacity-75">Saldo Actual</p>
                  <p className="text-lg font-bold">${selectedCardForTransaction.balance.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs opacity-75">Límite</p>
                  <p className="text-lg font-bold">${selectedCardForTransaction.limit.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Tipo de transacción */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Tipo de Transacción
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setTransactionForm({ ...transactionForm, type: 'charge' })}
                  className={`p-3 rounded-lg border-2 transition font-medium ${
                    transactionForm.type === 'charge'
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-300 hover:border-red-300 text-gray-700'
                  }`}
                >
                  Cargo/Compra
                </button>
                <button
                  onClick={() => setTransactionForm({ ...transactionForm, type: 'payment' })}
                  className={`p-3 rounded-lg border-2 transition font-medium ${
                    transactionForm.type === 'payment'
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-300 hover:border-green-300 text-gray-700'
                  }`}
                >
                  Pago
                </button>
              </div>
            </div>

            {/* Monto */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Monto
              </label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-600 font-bold">$</span>
                <input
                  type="number"
                  value={transactionForm.amount}
                  onChange={(e) => setTransactionForm({ ...transactionForm, amount: e.target.value })}
                  className="w-full pl-7 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Resumen */}
            {transactionForm.amount && (
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Saldo Actual</span>
                  <span className="font-semibold">${selectedCardForTransaction.balance.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {transactionForm.type === 'charge' ? 'Cargo' : 'Abono'}
                  </span>
                  <span className={`font-semibold ${transactionForm.type === 'charge' ? 'text-red-600' : 'text-green-600'}`}>
                    {transactionForm.type === 'charge' ? '+' : '-'}${parseFloat(transactionForm.amount || 0).toLocaleString()}
                  </span>
                </div>
                <div className="border-t border-gray-300 pt-2 flex justify-between">
                  <span className="font-semibold text-gray-800">Nuevo Saldo</span>
                  <span className={`text-lg font-bold ${
                    (transactionForm.type === 'charge' 
                      ? selectedCardForTransaction.balance + parseFloat(transactionForm.amount || 0)
                      : selectedCardForTransaction.balance - parseFloat(transactionForm.amount || 0)
                    ) > selectedCardForTransaction.limit ? 'text-red-600' : 'text-green-600'
                  }`}>
                    ${(transactionForm.type === 'charge' 
                      ? selectedCardForTransaction.balance + parseFloat(transactionForm.amount || 0)
                      : selectedCardForTransaction.balance - parseFloat(transactionForm.amount || 0)
                    ).toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            {/* Botones de acción */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={closeTransactionModal}
                className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={processCardTransaction}
                disabled={!transactionForm.amount || parseFloat(transactionForm.amount) <= 0}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg transition disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cards;