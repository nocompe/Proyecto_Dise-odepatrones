// ==================== PATRÓN 4: DECORATOR ====================
// Ubicación: src/patterns/Decorator.js
// Función: Decoradores para diferentes tipos de cuentas bancarias

class BankAccount {
  constructor(balance = 0) {
    this.balance = balance;
  }
  
  getBalance() {
    return this.balance;
  }
  
  getDescription() {
    return "Cuenta Básica";
  }
  
  deposit(amount) {
    this.balance += amount;
  }
  
  withdraw(amount) {
    if (this.balance >= amount) {
      this.balance -= amount;
      return true;
    }
    return false;
  }
}

class PremiumAccountDecorator {
  constructor(account) {
    this.account = account;
    this.bonus = 100;
  }
  
  getBalance() {
    return this.account.getBalance() + this.bonus;
  }
  
  getDescription() {
    return this.account.getDescription() + " + Premium (Bono $100)";
  }
  
  deposit(amount) {
    this.account.deposit(amount);
  }
  
  withdraw(amount) {
    return this.account.withdraw(amount);
  }
}

class CashbackDecorator {
  constructor(account) {
    this.account = account;
    this.cashbackRate = 0.02; // 2% cashback
    this.cashbackAccumulated = 0;
  }
  
  getBalance() {
    return this.account.getBalance() + this.cashbackAccumulated;
  }
  
  getDescription() {
    return this.account.getDescription() + " + Cashback 2%";
  }
  
  applyCashback(amount) {
    const cashback = amount * this.cashbackRate;
    this.cashbackAccumulated += cashback;
    return cashback;
  }
  
  deposit(amount) {
    this.account.deposit(amount);
  }
  
  withdraw(amount) {
    return this.account.withdraw(amount);
  }
}

class InsuranceDecorator {
  constructor(account) {
    this.account = account;
    this.insuranceFee = 10;
  }
  
  getBalance() {
    return this.account.getBalance() - this.insuranceFee;
  }
  
  getDescription() {
    return this.account.getDescription() + " + Seguro ($10/mes)";
  }
  
  deposit(amount) {
    this.account.deposit(amount);
  }
  
  withdraw(amount) {
    return this.account.withdraw(amount);
  }
}

export {
  BankAccount,
  PremiumAccountDecorator,
  CashbackDecorator,
  InsuranceDecorator
};