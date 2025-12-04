// ==================== PATRÓN 5: MEMENTO ====================
// Ubicación: src/patterns/Memento.js
// Función: Guarda y restaura estados anteriores de transacciones

class TransactionMemento {
  constructor(state) {
    this.state = { ...state };
    this.timestamp = new Date();
  }
  
  getState() {
    return this.state;
  }
  
  getTimestamp() {
    return this.timestamp;
  }
}

class TransactionHistory {
  constructor() {
    this.mementos = [];
  }
  
  save(state) {
    const memento = new TransactionMemento(state);
    this.mementos.push(memento);
    return memento;
  }
  
  undo() {
      
    if (this.mementos.length > 0) {
      const popped = this.mementos.pop();
      return popped.getState();
    }
    return null;
  }
  
  getHistory() {
    return this.mementos;
  }
  
  getLastMemento() {
    return this.mementos[this.mementos.length - 1];
  }
  
  clear() {
    this.mementos = [];
  }
  
  getStateAt(index) {
    if (index >= 0 && index < this.mementos.length) {
      return this.mementos[index].getState();
    }
    return null;
  }
}

export {
  TransactionMemento,
  TransactionHistory
};