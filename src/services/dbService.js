import db from '../db/db.json';
import LocalStorageAdapter from './storageAdapter';

// SOLID refactor notes:
// - SRP: separate persistence (LocalStorageAdapter) from data operations (DBService)
// - DIP: DBService depends on an abstraction (the adapter) instead of directly using localStorage

const storage = new LocalStorageAdapter({ key: 'sistema_bancario_db_v1', eventName: 'dbUpdated' });

// Initialize in-memory DB from static JSON or from the storage adapter
let dbData = storage.load(db);

function saveDB() {
  storage.save(dbData);
}

class DBService {
  // USUARIO
  static findUserByEmail(email) {
    return dbData.users.find(user => user.email === email);
  }

  static findUserById(userId) {
    return dbData.users.find(user => user.id === userId);
  }

  static validateUser(email, password) {
    const user = this.findUserByEmail(email);
    if (user && user.password === password) {
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        balance: user.balance,
        savingsBalance: user.savingsBalance
      };
    }
    return null;
  }

  static createUser(email, password, name) {
    const nextId = dbData.users.length ? Math.max(...dbData.users.map(u => u.id)) + 1 : 1;
    const newUser = {
      id: nextId,
      email,
      password,
      name,
      balance: 5000,
      savingsBalance: 10000,
      createdAt: new Date().toISOString().split('T')[0]
    };
    dbData.users.push(newUser);
    saveDB();
    return this.validateUser(email, password);
  }

  static updateUserBalance(userId, newBalance) {
    const user = this.findUserById(userId);
    if (user) {
      user.balance = newBalance;
      saveDB();
      return true;
    }
    return false;
  }

  static updateUserSavingsBalance(userId, newSavingsBalance) {
    const user = this.findUserById(userId);
    if (user) {
      user.savingsBalance = newSavingsBalance;
      saveDB();
      return true;
    }
    return false;
  }

  // TARJETAS
  static getCardsByUserId(userId) {
    return dbData.cards.filter(card => card.userId === userId);
  }

  static getCardById(cardId) {
    return dbData.cards.find(card => card.id === cardId);
  }

  static createCard(userId, cardData) {
    const nextId = dbData.cards.length ? Math.max(...dbData.cards.map(c => c.id)) + 1 : 1;
    const newCard = {
      id: nextId,
      userId,
      ...cardData,
      isActive: true,
      balance: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };
    dbData.cards.push(newCard);
    saveDB();
    return newCard;
  }

  static updateCard(cardId, updates) {
    const card = this.getCardById(cardId);
    if (card) {
      Object.assign(card, updates);
      saveDB();
      return card;
    }
    return null;
  }

  static deleteCard(cardId) {
    const index = dbData.cards.findIndex(card => card.id === cardId);
    if (index > -1) {
      dbData.cards.splice(index, 1);
      saveDB();
      return true;
    }
    return false;
  }

  // TRANSACCIONES
  static addTransaction(transaction) {
    const nextId = dbData.transactions.length ? Math.max(...dbData.transactions.map(t => t.id)) + 1 : 1;
    const newTransaction = {
      id: nextId,
      ...transaction,
      timestamp: new Date().toISOString()
    };
    dbData.transactions.push(newTransaction);
    saveDB();
    return newTransaction;
  }

  static getTransactionsByUserId(userId) {
    return dbData.transactions.filter(t => t.userId === userId);
  }

  static getFullDatabase() {
    return dbData;
  }
}

export default DBService;
