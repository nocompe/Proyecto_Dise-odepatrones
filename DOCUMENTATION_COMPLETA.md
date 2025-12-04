# 📋 DOCUMENTACIÓN COMPLETA DEL PROYECTO
## Sistema Bancario Digital con Patrones de Diseño

---

## 1️⃣ ARQUITECTURA DEL SISTEMA

### Descripción General
El proyecto es una **aplicación web bancaria educativa** que implementa varios patrones de diseño clásicos en una interfaz moderna con React, Tailwind CSS y Vite. El objetivo es demostrar cómo los patrones de diseño resuelven problemas reales en un contexto financiero.

### Estructura de Carpetas
```
sistema-bancario/
├── src/
│   ├── components/          # Componentes React (UI)
│   │   ├── App.jsx         # Componente raíz
│   │   ├── Auth.jsx        # Login/Registro
│   │   ├── Dashboard.jsx   # Resumen de cuenta
│   │   ├── Cards.jsx       # Gestión de tarjetas
│   │   ├── Savings.jsx     # Sistema de ahorros
│   │   ├── Loans.jsx       # Sistema de préstamos
│   │   ├── DigitalBanking.jsx # Historial (Memento)
│   │   └── Profile.jsx     # Perfil de usuario
│   ├── patterns/            # Implementación de patrones
│   │   ├── Singleton.js    # Patrón Singleton
│   │   ├── Observer.js     # Patrón Observer
│   │   ├── Memento.js      # Patrón Memento
│   │   ├── Proxy.js        # Patrón Proxy
│   │   └── Decorator.js    # Patrón Decorator
│   ├── services/            # Servicios
│   │   └── dbService.js    # API para gestión de datos
│   ├── db/
│   │   └── db.json         # Datos iniciales
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── public/
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

### Flujo de Datos
```
┌─────────────────────────────────────────────────────────────┐
│                        App.jsx (ROOT)                        │
│  - Estado global: user, balance, transactionHistory          │
│  - handleTransaction() → guarda snapshot en Memento          │
│  - restoreState() → restaura snapshot del undo               │
└─────────────────────────────────────────────────────────────┘
                              │
            ┌─────────────────┼─────────────────┐
            │                 │                 │
      ┌─────▼─────┐   ┌──────▼──────┐  ┌──────▼──────┐
      │  Auth.jsx │   │ Cards.jsx   │  │ Savings.jsx │
      │ - Login   │   │ - Tarjetas  │  │ - Depósitos │
      │ - Registro│   │ - Transac.  │  │ - Interés   │
      └─────┬─────┘   └──────┬──────┘  └──────┬──────┘
            │                │                │
            └────────────────┼────────────────┘
                        DBService
                   (localStorage)
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
      users            cards                transactions
    (persistido)    (persistido)           (persistido)
```

---

## 2️⃣ PATRONES DE DISEÑO IMPLEMENTADOS

### 📌 PATRÓN 1: SINGLETON

**Definición:** Garantiza que una clase tenga una única instancia y proporciona un punto de acceso global a ella.

**Implementación en el proyecto:**
```javascript
// src/patterns/Singleton.js
class BankingSystem {
  static instance = null;
  
  constructor() {
    if (BankingSystem.instance) {
      return BankingSystem.instance;  // ← Retorna instancia existente
    }
    this.transactions = [];
    BankingSystem.instance = this;
  }
  
  static getInstance() {  // ← Acceso global
    if (!BankingSystem.instance) {
      BankingSystem.instance = new BankingSystem();
    }
    return BankingSystem.instance;
  }
  
  addTransaction(transaction) {
    this.transactions.push({...transaction, date: new Date()});
  }
  
  getTransactions() {
    return this.transactions;
  }
}
```

**¿Por qué en este proyecto?**
- Necesitamos un registro central de transacciones accesible desde cualquier componente
- Evita prop drilling (pasar propiedades por múltiples niveles)
- Asegura que todos los componentes escriban en el mismo log

**Uso en la app:**
```javascript
// En App.jsx
const bankSystem = BankingSystem.getInstance();

// En handleTransaction
bankSystem.addTransaction(transaction);

// En Dashboard.jsx - acceso a transacciones recientes
const recientes = bankSystem.getTransactions().slice(-5);
```

---

### 📌 PATRÓN 2: OBSERVER

**Definición:** Define una relación de uno a muchos entre objetos de modo que cuando uno cambia de estado, todos los dependientes son notificados automáticamente.

**Implementación en el proyecto:**
```javascript
// src/patterns/Observer.js
class NotificationSubject {
  constructor() {
    this.observers = [];  // Lista de "observadores"
  }
  
  subscribe(observer) {
    this.observers.push(observer);  // ← Se suscribe
  }
  
  unsubscribe(observer) {
    this.observers = this.observers.filter(obs => obs !== observer);
  }
  
  notify(notification) {
    // ← Notifica a todos los observadores
    this.observers.forEach(observer => observer.update(notification));
  }
}
```

**¿Por qué en este proyecto?**
- Queremos que las notificaciones lleguen a cualquier componente sin pasar props
- Desacoplamiento: componentes no necesitan conocerse entre sí
- Cuando hay una transacción, todos los interesados se enteras automáticamente

**Uso en la app:**
```javascript
// En App.jsx - crear sujeto
const [notificationSubject] = useState(new NotificationSubject());

// Componentes se suscriben
useEffect(() => {
  const observer = {
    update: (notification) => {
      setNotifications(prev => [...prev, notification]);  // UI actualiza
    }
  };
  notificationSubject.subscribe(observer);
  return () => notificationSubject.unsubscribe(observer);
}, []);

// Cuando ocurre una transacción
const addNotification = (message, type = 'info') => {
  const notification = { id: Date.now(), message, type };
  notificationSubject.notify(notification);  // ← Todos se enteras
};
```

---

### 📌 PATRÓN 3: MEMENTO

**Definición:** Captura y externaliza un estado interno de un objeto sin violar la encapsulación, permitiendo restaurar el objeto a este estado más tarde.

**Implementación en el proyecto:**
```javascript
// src/patterns/Memento.js
class TransactionMemento {
  constructor(state) {
    this.state = { ...state };  // ← Copia del estado
    this.timestamp = new Date();
  }
  
  getState() { return this.state; }
  getTimestamp() { return this.timestamp; }
}

class TransactionHistory {
  constructor() {
    this.mementos = [];  // ← Stack de snapshots
  }
  
  save(state) {
    const memento = new TransactionMemento(state);
    this.mementos.push(memento);
    return memento;
  }
  
  undo() {
    // ← Devuelve el snapshot que se deshace
    if (this.mementos.length > 0) {
      const popped = this.mementos.pop();
      return popped.getState();
    }
    return null;
  }
  
  getHistory() { return this.mementos; }
}
```

**¿Por qué en este proyecto?**
- Necesitamos "deshacer" transacciones (Undo)
- El usuario quiere recuperar balances anteriores
- Guardamos snapshot COMPLETO: saldo usuario, saldos tarjetas, metadata transacción

**Qué se guarda en cada snapshot:**
```javascript
// En App.jsx - handleTransaction()
const snapshot = {
  // Estado a restaurar
  userId: user?.id,
  balance,              // Saldo en cuenta
  savingsBalance,       // Saldo en ahorros
  cards: [              // Saldos de tarjetas
    { id: 1, balance: 2300 },
    { id: 2, balance: 5600 }
  ],
  // Metadata de la transacción
  type: 'debit',
  amount: 150,
  description: 'Cargo en tarjeta VISA',
  timestamp: '2025-12-03T21:48:55.000Z'
};

transactionHistory.save(snapshot);  // ← Guardamos
```

**Flujo de Undo:**
```
1. Usuario presiona "Deshacer Última"
   ↓
2. transactionHistory.undo() devuelve snapshot anterior
   ↓
3. App.restoreState(snapshot) restaura:
   - balance → setBalance(snapshot.balance)
   - savingsBalance → setSavingsBalance(snapshot.savingsBalance)
   - Tarjetas → DBService.updateCard() para cada { id, balance }
   ↓
4. DBService emite 'dbUpdated' → Cards recarga UI
   ↓
5. Usuario ve saldos vueltos al estado anterior
```

---

### 📌 PATRÓN 4: PROXY

**Definición:** Proporciona un objeto sustituto o marcador de posición para otro objeto a fin de controlar el acceso a este.

**Implementación en el proyecto:**
```javascript
// src/patterns/Proxy.js
class TransactionServiceProxy {
  constructor() {
    this.dailyLimit = 100000;       // Límite diario
    this.dailyUsed = 0;
    this.maxTransaction = 50000;    // Máximo por transacción
    this.transactionCount = 0;
    this.accessLog = [];
  }
  
  processTransaction(amount, type, description) {
    // ← VALIDACIÓN #1: Monto válido
    if (amount <= 0) {
      return { success: false, message: '❌ Monto inválido' };
    }
    
    // ← VALIDACIÓN #2: No excede máximo
    if (amount > this.maxTransaction) {
      return { 
        success: false, 
        message: `❌ Excede máximo de $${this.maxTransaction}`
      };
    }
    
    // ← VALIDACIÓN #3: Límite diario
    if (this.dailyUsed + amount > this.dailyLimit) {
      return { 
        success: false, 
        message: `❌ Excedería límite diario`
      };
    }
    
    // Si todo está bien → Procesa
    this.dailyUsed += amount;
    this.transactionCount++;
    
    // Registra el acceso (para auditoría)
    this.accessLog.push({
      amount,
      type,
      description,
      timestamp: new Date(),
      success: true
    });
    
    return { success: true, message: '✓ Transacción aprobada' };
  }
  
  getDailyRemaining() {
    return this.dailyLimit - this.dailyUsed;
  }
  
  getAccessLog() { return this.accessLog; }
}
```

**¿Por qué en este proyecto?**
- No queremos que cualquier transacción sea aceptada sin control
- Un proxy **interpone** validaciones antes de permitir la operación
- Protección contra fraude, límites, reglas de negocio

**Uso en Savings.jsx:**
```javascript
const [proxyService] = useState(new TransactionServiceProxy());

const handleDeposit = () => {
  // ← Primero valida con Proxy
  const result = proxyService.processTransaction(
    amountValue,
    'credit',
    'Depósito a Ahorros'
  );
  
  if (result.success) {
    // ← Solo si pasó validación
    handleTransaction('credit', amountValue, 'Depósito a Ahorros');
    setSavingsBalance(prev => prev + amountValue);
  } else {
    setErrorMessage(result.message);
  }
};
```

---

### 📌 PATRÓN 5: DECORATOR

**Definición:** Adjunta responsabilidades adicionales a un objeto dinámicamente. Los decoradores proporcionan una alternativa flexible a la creación de subclases.

**Implementación en el proyecto:**
```javascript
// src/patterns/Decorator.js

// Clase base
class BankAccount {
  constructor(balance) {
    this.balance = balance;
  }
  
  getBalance() { return this.balance; }
  getDescription() { return 'Cuenta Básica'; }
}

// Decorador #1: Cuenta Premium
class PremiumAccountDecorator {
  constructor(account) {
    this.account = account;
    this.bonus = 100;  // Bonus adicional
  }
  
  getBalance() {
    return this.account.getBalance() + this.bonus;  // ← Suma bonus
  }
  
  getDescription() {
    return this.account.getDescription() + ' + Premium (Bono $100)';
  }
}

// Decorador #2: Cashback
class CashbackDecorator {
  constructor(account) {
    this.account = account;
    this.cashbackPercent = 0.02;  // 2%
  }
  
  getBalance() {
    const baseBalance = this.account.getBalance();
    const cashback = baseBalance * this.cashbackPercent;
    return baseBalance + cashback;  // ← Suma cashback
  }
  
  getDescription() {
    return this.account.getDescription() + ' + Cashback 2%';
  }
}
```

**¿Por qué en este proyecto?**
- Queremos mostrar el balance con beneficios añadidos (Premium, Cashback)
- Sin modificar la clase original (BankAccount)
- Podemos composición flexible: aplicar o quitar decoradores dinámicamente

**Uso en Dashboard.jsx:**
```javascript
// Crear cuenta
const account = new BankAccount(balance);

// Aplicar decoradores en cadena
const premiumAccount = new PremiumAccountDecorator(account);
const cashbackAccount = new CashbackDecorator(premiumAccount);

// Mostrar en UI
return (
  <div>
    <h3>
      {showBalance 
        ? `$${cashbackAccount.getBalance().toLocaleString()}` 
        : '****'}
    </h3>
    <p>{cashbackAccount.getDescription()}</p>
  </div>
);
```

---

## 3️⃣ TECNOLOGÍAS USADAS

### Frontend (Client-side)
| Tecnología | Versión | Uso |
|------------|---------|-----|
| **React** | 18.2.0 | Framework principal - componentes, estado, hooks |
| **Vite** | 7.2.6 | Build tool - compilación, hot reload (HMR) |
| **Tailwind CSS** | 3.3.2 | Styling - clases utilitarias, responsive design |
| **Lucide React** | 0.263.1 | Iconografía - 1000+ iconos reutilizables |
| **Anime.js** | 4.2.2 | Animaciones - transiciones suaves |

### Configuración
```json
// package.json
{
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

### Persistencia
- **localStorage** (clave: `sistema_bancario_db_v1`)
  - Guarda `dbData` en formato JSON
  - Persiste entre sesiones del navegador
  - Manejado por `DBService` y `storageAdapter` (SRP/DIP)

### No hay backend
- La app **corre 100% en el navegador**
- Datos iniciales vienen de `src/db/db.json`
- Cambios se guardan en memoria y localStorage
- Para persistencia real → necesitaría Node.js + DB

---

## 4️⃣ LENGUAJES DE PROGRAMACIÓN USADOS

| Lenguaje | Archivo | Uso |
|----------|---------|-----|
| **JavaScript (ES6+)** | `.jsx`, `.js` | Lógica, patrones, componentes |
| **JSX** | `.jsx` | Sintaxis React (HTML en JS) |
| **CSS** | Tailwind | Estilos (utility-first) |
| **JSON** | `package.json`, `db.json` | Configuración, datos |

---

## 5️⃣ APIs UTILIZADAS

### API Interna: DBService
```javascript
// src/services/dbService.js

// USUARIOS
DBService.findUserByEmail(email)
DBService.findUserById(userId)
DBService.validateUser(email, password)
DBService.createUser(email, pass, name)
DBService.updateUserBalance(userId, amount)
DBService.updateUserSavingsBalance(userId, amt)

// TARJETAS
DBService.getCardsByUserId(userId)
DBService.getCardById(cardId)
DBService.createCard(userId, cardData)
DBService.updateCard(cardId, updates)
DBService.deleteCard(cardId)

// TRANSACCIONES
DBService.addTransaction(transaction)
DBService.getTransactionsByUserId(userId)
DBService.getFullDatabase()

// EVENTOS
window.addEventListener('dbUpdated', () => { /* sincroniza componentes */ });
```

### Browser APIs Usadas
```javascript
localStorage.getItem('sistema_bancario_db_v1')
localStorage.setItem('sistema_bancario_db_v1', JSON.stringify(data))
window.addEventListener('dbUpdated', handler)
window.dispatchEvent(new Event('dbUpdated'))
new Date().toISOString()
JSON.parse(string)
JSON.stringify(object)
navigator.clipboard.writeText(cardNumber)
```

---

## 6️⃣ IMPLEMENTACIÓN: JFRAME (Java Framework) - N/A

**Este proyecto NO usa JFrame** porque:
- Es una **aplicación web** (React), no desktop (Swing/AWT)
- Corre en el navegador, no en JVM
- Si fuera Java Swing, usarías JFrame para ventanas

---

## 7️⃣ VALIDACIÓN DE PATRONES PARA EL SISTEMA

### ✅ Checklist de Validación

#### SINGLETON ✓
- [x] Existe una única instancia global (`BankingSystem.getInstance()`)
- [x] Constructor evita instancias múltiples
- [x] Acceso controlado mediante static method
- [x] Se usa para registro centralizado de transacciones

#### OBSERVER ✓
- [x] Subject mantiene lista de observers
- [x] Observers pueden subscribirse y desuscribirse
- [x] Notify dispara update en todos los observadores
- [x] Desacoplamiento: componentes no se conocen entre sí

#### MEMENTO ✓
- [x] `TransactionMemento` guarda estado inmutable + timestamp
- [x] `TransactionHistory` actúa como Caretaker
- [x] `undo()` restaura snapshot anterior
- [x] Snapshot incluye: usuario, balances, tarjetas, metadata transacción

#### PROXY ✓
- [x] `TransactionServiceProxy` interpone validaciones
- [x] Valida límites (diario, por transacción)
- [x] Mantiene log de acceso para auditoría
- [x] Controla acceso a operaciones sensibles
- [x] Usado en `Savings.jsx` para depósitos

#### DECORATOR ✓
- [x] `BankAccount` es clase base simple
- [x] `PremiumAccountDecorator` añade funcionalidad (bonus)
- [x] `CashbackDecorator` añade más funcionalidad (cashback)
- [x] Composición flexible: se pueden apilar múltiples decoradores
- [x] No modifica clase original
- [x] Usado en `Dashboard.jsx` para mostrar balance con beneficios

---

## 8️⃣ METODOLOGÍAS ÁGILES APLICADAS

### 1. **Sprints de Desarrollo**
- Desarrollar por funcionalidad (Auth → Dashboard → Cards → etc)
- Cada patrón es una "historia" completables

### 2. **User Stories** (implícitas)
```
Como usuario quiero...
✓ Poder registrarme/logearme (Auth.jsx)
✓ Ver mi saldo y tarjetas (Dashboard.jsx, Cards.jsx)
✓ Hacer transacciones con mis tarjetas (Cards.jsx + Modal)
✓ Deshacer una transacción si me equivoco (Memento)
✓ Ver un historial de transacciones (DigitalBanking.jsx)
✓ Recibir notificaciones cuando ocurren eventos (Observer)
✓ Ahorrar dinero con interés (Savings.jsx)
✓ Que mis datos persistan entre sesiones (DBService + localStorage)
```

### 3. **Iteración Incremental**
```
Versión 1: Interfaz básica + Auth
Versión 2: Dashboard + Cards (visualización)
Versión 3: Transacciones + Proxy (validación)
Versión 4: Memento + Undo (recuperación)
Versión 5: Notificaciones + Observer (comunicación)
Versión 6: Persistencia + DBService (durabilidad)
```

---

## 🚀 RESUMEN EJECUTIVO

### Qué es
Un **sistema bancario web educativo** que implementa patrones de diseño en una aplicación React moderna, con persistencia en localStorage y UX completa.

### Patrones (resumen rápido)
| Patrón | Problema que resuelve | Ventaja |
|--------|----------------------|---------|
| **Singleton** | Múltiples instancias de log de transacciones | Una única fuente de verdad |
| **Observer** | Componentes necesitan notificarse entre sí | Desacoplamiento total |
| **Memento** | No poder deshacer transacciones | Snapshot completo restaurable |
| **Proxy** | Transacciones sin límites/reglas | Validación centralizada |
| **Decorator** | Balance sin beneficios adicionales | Composición flexible |

### Stack
- **Frontend:** React 18 + Tailwind + Vite
- **Persistencia:** localStorage (sin backend)
- **Patrones:** clásico de GoF implementados
- **Metodología:** Ágil incremental

### Estado Actual
- ✅ Patrones funcionales
- ✅ Persistencia en localStorage
- ✅ UI completa y responsiva
- ✅ Undo con Memento
- ✅ Historial de transacciones
- ✅ Validaciones con Proxy

---

**Fecha:** Diciembre 3, 2025
**Autor:** Equipo del proyecto
**Versión:** 1.0
