// ==================== PATRÓN 3: PROXY ====================
// Ubicación: src/patterns/Proxy.js
// Función: Controla el acceso a servicios bancarios con validaciones y logging

// Servicio real de transacciones
class RealTransactionService {
  constructor() {
    this.transactionCount = 0;
  }

  processTransaction(amount, type, description) {
    this.transactionCount++;
    return {
      success: true,
      transactionId: `TXN-${Date.now()}`,
      amount,
      type,
      description,
      timestamp: new Date().toISOString()
    };
  }

  getTransactionCount() {
    return this.transactionCount;
  }
}

// Proxy que controla el acceso al servicio real
class TransactionServiceProxy {
  constructor() {
    this.realService = new RealTransactionService();
    this.accessLog = [];
    this.dailyLimit = 10000;
    this.dailyTotal = 0;
  }

  // Validar acceso antes de procesar
  validateAccess(amount, type) {
    // Validación 1: Monto mínimo
    if (amount < 1) {
      return { valid: false, message: 'El monto debe ser mayor a $0' };
    }

    // Validación 2: Monto máximo por transacción
    if (amount > 1000) {
      return { valid: false, message: 'El monto máximo por transacción es $10,000' };
    }

    // Validación 3: Límite diario
    if (type === 'debit' && this.dailyTotal + amount > this.dailyLimit) {
      return { 
        valid: false, 
        message: `Límite diario excedido. Disponible: $${(this.dailyLimit - this.dailyTotal).toFixed(2)}` 
      };
    }

    return { valid: true };
  }

  // Logging de acceso
  logAccess(amount, type, description, success) {
    this.accessLog.push({
      timestamp: new Date(),
      amount,
      type,
      description,
      success,
      dailyTotal: this.dailyTotal
    });
  }

  // Método proxy que controla el acceso
  processTransaction(amount, type, description) {
    // Validar acceso
    const validation = this.validateAccess(amount, type);
    
    if (!validation.valid) {
      this.logAccess(amount, type, description, false);
      return {
        success: false,
        message: validation.message
      };
    }

    // Si pasa las validaciones, delegar al servicio real
    const result = this.realService.processTransaction(amount, type, description);
    
    // Actualizar límite diario
    if (type === 'debit') {
      this.dailyTotal += amount;
    }

    // Registrar acceso exitoso
    this.logAccess(amount, type, description, true);

    return result;
  }

  getAccessLog() {
    return this.accessLog;
  }

  getDailyRemaining() {
    return this.dailyLimit - this.dailyTotal;
  }

  getTransactionCount() {
    return this.realService.getTransactionCount();
  }

  resetDailyLimit() {
    this.dailyTotal = 0;
  }
}

// Servicio de autenticación real
class RealAuthService {
  authenticate(username, password) {
    // Simulación de autenticación
    return { authenticated: true, token: 'real-token-' + Date.now() };
  }

  validateToken(token) {
    return token && token.startsWith('real-token-');
  }
}

// Proxy de autenticación con caché
class AuthServiceProxy {
  constructor() {
    this.realAuthService = new RealAuthService();
    this.cache = new Map();
    this.attemptLog = [];
  }

  authenticate(username, password) {
    // Registrar intento
    this.attemptLog.push({
      username,
      timestamp: new Date(),
      success: false
    });

    // Verificar caché
    const cacheKey = `${username}:${password}`;
    if (this.cache.has(cacheKey)) {
      console.log('🔐 Proxy: Autenticación desde caché');
      this.attemptLog[this.attemptLog.length - 1].success = true;
      return this.cache.get(cacheKey);
    }

    // Delegar al servicio real
    console.log('🔐 Proxy: Autenticación desde servicio real');
    const result = this.realAuthService.authenticate(username, password);
    
    // Guardar en caché
    this.cache.set(cacheKey, result);
    this.attemptLog[this.attemptLog.length - 1].success = true;

    return result;
  }

  getAttemptLog() {
    return this.attemptLog;
  }

  clearCache() {
    this.cache.clear();
  }
}

export { 
  TransactionServiceProxy, 
  AuthServiceProxy,
  RealTransactionService,
  RealAuthService 
};