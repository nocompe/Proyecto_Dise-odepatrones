import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Edit2, X, Check, AlertCircle } from 'lucide-react';

function Profile({ user, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: localStorage.getItem(`userPhone_${user?.id}`) || '',
    address: localStorage.getItem(`userAddress_${user?.id}`) || '',
    city: localStorage.getItem(`userCity_${user?.id}`) || '',
    country: localStorage.getItem(`userCountry_${user?.id}`) || ''
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  const validateForm = () => {
    const newErrors = {};

    // Validar nombre
    if (!formData.name?.trim()) {
      newErrors.name = 'El nombre es requerido';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'El nombre debe tener al menos 3 caracteres';
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(formData.name)) {
      newErrors.name = 'El nombre solo debe contener letras';
    }

    // Validar email
    if (!formData.email?.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    // Validar teléfono
    if (formData.phone && !/^\d{10,}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Teléfono inválido (mínimo 10 dígitos)';
    }

    // Validar dirección
    if (formData.address && !/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s,.-]+$/.test(formData.address)) {
      newErrors.address = 'La dirección contiene caracteres inválidos';
    }

    // Validar ciudad - SOLO LETRAS
    if (formData.city && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s-]+$/.test(formData.city)) {
      newErrors.city = 'La ciudad solo debe contener letras';
    }

    // Validar país - SOLO LETRAS
    if (formData.country && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s-]+$/.test(formData.country)) {
      newErrors.country = 'El país solo debe contener letras';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    localStorage.setItem(`userPhone_${user?.id}`, formData.phone);
    localStorage.setItem(`userAddress_${user?.id}`, formData.address);
    localStorage.setItem(`userCity_${user?.id}`, formData.city);
    localStorage.setItem(`userCountry_${user?.id}`, formData.country);

    setSuccessMessage('Perfil actualizado correctamente');
    setTimeout(() => {
      setSuccessMessage('');
      setIsEditing(false);
    }, 1500);
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: localStorage.getItem(`userPhone_${user?.id}`) || '',
      address: localStorage.getItem(`userAddress_${user?.id}`) || '',
      city: localStorage.getItem(`userCity_${user?.id}`) || '',
      country: localStorage.getItem(`userCountry_${user?.id}`) || ''
    });
    setErrors({});
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <User size={32} className="text-blue-600" />
            Mi Perfil
          </h2>
          <p className="text-gray-600 mt-1">Edita tu información personal</p>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition flex items-center gap-2 font-semibold"
          >
            <Edit2 size={20} />
            Editar Perfil
          </button>
        )}
      </div>

      {/* Tarjeta de perfil */}
      <div className="bg-white rounded-2xl shadow-lg p-8">
        {/* Avatar y nombre */}
        <div className="flex items-center gap-6 mb-8 pb-8 border-b border-gray-200">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
            <User size={48} className="text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-800">{formData.name}</h3>
            <p className="text-gray-600">{formData.email}</p>
            <p className="text-sm text-gray-500 mt-2">ID de usuario: {user?.id}</p>
          </div>
        </div>

        {/* Mensaje de éxito */}
        {successMessage && (
          <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg mb-6">
            <Check className="text-green-600" size={20} />
            <span className="text-green-800 font-medium text-sm">{successMessage}</span>
          </div>
        )}

        {isEditing ? (
          <form className="space-y-6">
            {/* Nombre */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <User size={16} />
                  Nombre Completo
                </span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.name
                    ? 'border-red-400 focus:ring-red-300'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle size={14} /> {errors.name}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <Mail size={16} />
                  Correo Electrónico
                </span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.email
                    ? 'border-red-400 focus:ring-red-300'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle size={14} /> {errors.email}
                </p>
              )}
            </div>

            {/* Teléfono */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <Phone size={16} />
                  Teléfono
                </span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  setFormData({ ...formData, phone: value });
                }}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.phone
                    ? 'border-red-400 focus:ring-red-300'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="612345678"
              />
              {errors.phone && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle size={14} /> {errors.phone}
                </p>
              )}
            </div>

            {/* Dirección */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <MapPin size={16} />
                  Dirección
                </span>
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.address
                    ? 'border-red-400 focus:ring-red-300'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="Calle Principal, 123"
              />
              {errors.address && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle size={14} /> {errors.address}
                </p>
              )}
            </div>

            {/* Ciudad y País */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Ciudad
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\d/g, '');
                    setFormData({ ...formData, city: value });
                  }}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition ${
                    errors.city
                      ? 'border-red-400 focus:ring-red-300'
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="Madrid"
                />
                {errors.city && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <AlertCircle size={14} /> {errors.city}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  País
                </label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\d/g, '');
                    setFormData({ ...formData, country: value });
                  }}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition ${
                    errors.country
                      ? 'border-red-400 focus:ring-red-300'
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="España"
                />
                {errors.country && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <AlertCircle size={14} /> {errors.country}
                  </p>
                )}
              </div>
            </div>

            {/* Botones */}
            <div className="flex gap-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition flex items-center justify-center gap-2"
              >
                <X size={20} />
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg transition flex items-center justify-center gap-2"
              >
                <Check size={20} />
                Guardar Cambios
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            {/* Información mostrada */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-xs text-gray-500 font-semibold mb-1">TELÉFONO</p>
                <p className="text-lg font-semibold text-gray-800">
                  {formData.phone || 'No especificado'}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-xs text-gray-500 font-semibold mb-1">DIRECCIÓN</p>
                <p className="text-lg font-semibold text-gray-800">
                  {formData.address || 'No especificada'}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-xs text-gray-500 font-semibold mb-1">CIUDAD</p>
                <p className="text-lg font-semibold text-gray-800">
                  {formData.city || 'No especificada'}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-xs text-gray-500 font-semibold mb-1">PAÍS</p>
                <p className="text-lg font-semibold text-gray-800">
                  {formData.country || 'No especificado'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
