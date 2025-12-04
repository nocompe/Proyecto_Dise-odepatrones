// ==================== PATRÓN 2: OBSERVER ====================
// Ubicación: src/patterns/Observer.js
// Función: Sistema de notificaciones que observa cambios en el sistema

class NotificationSubject {
  constructor() {
    this.observers = [];
  }
  
  subscribe(observer) {
    this.observers.push(observer);
  }
  
  unsubscribe(observer) {
    this.observers = this.observers.filter(obs => obs !== observer);
  }
  
  notify(notification) {
    this.observers.forEach(observer => observer.update(notification));
  }
}

export default NotificationSubject;