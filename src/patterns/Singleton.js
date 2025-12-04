// ==================== PATRÓN 1: SINGLETON ====================
// Ubicación: src/patterns/Singleton.js
// Función: Gestiona una única instancia del sistema bancario

class BankingSystem {
  static instance = null;
  
  constructor() {
    if (BankingSystem.instance) {
      return BankingSystem.instance;
    }
    this.users = new Map();
    this.transactions = [];
    BankingSystem.instance = this;
  }
  
  static getInstance() {
    if (!BankingSystem.instance) {
      BankingSystem.instance = new BankingSystem();
    }
    return BankingSystem.instance;
  }
  
  addTransaction(transaction) {
    this.transactions.push({
      ...transaction,
      id: Date.now(),
      date: new Date().toISOString()
    });
  }
  
  getTransactions() {
    return this.transactions;
  }
  
  clearTransactions() {
    this.transactions = [];
  }
}

export default BankingSystem;