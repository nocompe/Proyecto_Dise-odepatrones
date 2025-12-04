// Adapter de almacenamiento: separa la lógica de persistencia (SRP + DIP)
// Provee una capa única para interactuar con localStorage u otros backends
class LocalStorageAdapter {
  constructor(options = {}) {
    this.key = options.key || 'sistema_bancario_db_v1';
    this.eventName = options.eventName || 'dbUpdated';
  }

  load(initialData) {
    if (typeof window === 'undefined' || !window.localStorage) {
      return JSON.parse(JSON.stringify(initialData));
    }

    try {
      const stored = window.localStorage.getItem(this.key);
      if (stored) return JSON.parse(stored);
      window.localStorage.setItem(this.key, JSON.stringify(initialData));
      return JSON.parse(JSON.stringify(initialData));
    } catch (e) {
      console.warn('StorageAdapter: localStorage unavailable, using initial data', e);
      return JSON.parse(JSON.stringify(initialData));
    }
  }

  save(data) {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(this.key, JSON.stringify(data));
      // Notificar al resto de la app
      window.dispatchEvent(new Event(this.eventName));
    } catch (e) {
      console.warn('StorageAdapter: failed to save to localStorage', e);
    }
  }
}

export default LocalStorageAdapter;
