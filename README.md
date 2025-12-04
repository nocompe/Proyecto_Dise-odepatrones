# Mi Banco Digital — Documentación del Proyecto

Resumen breve
-------------
Aplicación demo de banca digital construida con React + Vite que demuestra el uso de varios patrones de diseño (Singleton, Observer, Proxy, Decorator, Memento y una implementación de Strategy no integrada). Es una SPA cliente-only con persistencia simple en `localStorage` para fines de demo.

**Estructura del repositorio**
- `index.html` — HTML principal.
- `package.json`, `vite.config.js` — configuración del proyecto.
- `src/` — código fuente:
	- `src/main.jsx` — entrypoint que monta `App`.
	- `src/App.jsx` — componente principal / orquestador.
	- `src/components/` — componentes de IU (Auth, Dashboard, Savings, Loans, Cards, DigitalBanking, Profile).
	- `src/patterns/` — implementaciones de patrones:
		- `Singleton.js` — `BankingSystem`.
		- `Observer.js` — `NotificationSubject`.
		- `Proxy.js` — `TransactionServiceProxy`, `AuthServiceProxy`, `RealTransactionService`, `RealAuthService`.
		- `Decorator.js` — `BankAccount` y decoradores (Premium, Cashback, Insurance).
		- `Memento.js` — `TransactionMemento` y `TransactionHistory`.
		- `Strategy.js` — estrategias de cálculo de interés (implementadas pero no integradas).
	- `src/services/dbService.js` — persistencia en memoria + `localStorage`, API estática para usuarios, tarjetas y transacciones.
	- `src/db/db.json` — datos iniciales de demo.

**Arquitectura del sistema**
- Tipo: SPA (React + Vite).
- Orquestación: `App.jsx` centraliza:
	- instanciación del `Singleton` de transacciones,
	- subject de notificaciones (Observer),
	- `TransactionHistory` (Memento) para undo,
	- orquesta llamadas a `DBService` y la UI.
- Persistencia: `DBService` mantiene `dbData` en memoria y lo persiste en `localStorage` bajo la clave `sistema_bancario_db_v1`. Emite evento DOM `dbUpdated` cuando guarda.

**Patrones de diseño usados (qué, dónde y por qué)**
- **Singleton** (`src/patterns/Singleton.js`)
	- Qué: `BankingSystem` asegura una sola instancia con `getInstance()`.
	- Dónde se usa: `App.jsx`, `Dashboard.jsx` — para registrar y leer transacciones globales.
	- Por qué: estado compartido accesible desde cualquier componente sin pasarlo por props.

- **Observer** (`src/patterns/Observer.js`)
	- Qué: `NotificationSubject` con `subscribe`, `unsubscribe`, `notify`.
	- Dónde: `App.jsx` crea `notificationSubject`, componentes o el propio `App` notifica eventos; `App` se suscribe para mostrar notificaciones.
	- Por qué: desacopla emisores de notificaciones de quienes las muestran.

- **Proxy** (`src/patterns/Proxy.js`)
	- Qué: proxy sobre servicios reales (`RealTransactionService`, `RealAuthService`) que añade validaciones, logging y caching.
	- Dónde: `Savings.jsx` instancia `TransactionServiceProxy()` y lo usa para validar transacciones antes de aplicar cambios; `AuthServiceProxy` existe pero no está integrado en `Auth.jsx`.
	- Por qué: añadir capa de control (validaciones, límites, logs) sin tocar el servicio real.
	- Nota: hay una inconsistencia en el chequeo del máximo por transacción (mensaje menciona $10,000 pero condición usa 1000). Recomendado corregir.

- **Decorator** (`src/patterns/Decorator.js`)
	- Qué: `BankAccount` (base) + `PremiumAccountDecorator`, `CashbackDecorator`, `InsuranceDecorator`.
	- Dónde: `Dashboard.jsx` crea y encadena decoradores para mostrar un balance "decorado".
	- Por qué: añadir comportamientos adicionales a cuentas sin modificar la clase base.

- **Memento** (`src/patterns/Memento.js`)
	- Qué: `TransactionMemento` (snapshot) y `TransactionHistory` (stack).
	- Dónde: `App.jsx` guarda snapshots antes de aplicar transacciones; `DigitalBanking.jsx` muestra historial y permite `undo()`.
	- Por qué: implementar deshacer (undo) de transacciones restaurando estados previos.

- **Strategy** (`src/patterns/Strategy.js`)
	- Qué: varias estrategias de cálculo de interés (`SavingsInterestStrategy`, `MortgageInterestStrategy`, etc.).
	- Estado actual: implementado pero no integrado en `Loans.jsx` ni en `Savings.jsx`.
	- Recomendación: refactorizar lógica de cálculo de intereses para usar Strategy (mejor separación y flexibilidad).

**Cómo fluyen las transacciones (ejemplo)**
1. Usuario inicia una acción (depósito, cargo, préstamo) desde un componente (`Savings`, `Cards`, `Loans`).
2. Si existe, el componente valida vía `TransactionServiceProxy.processTransaction(...)` (Proxy).
3. `App.handleTransaction` guarda un snapshot en `TransactionHistory` (Memento).
4. `App` registra la transacción en el `BankingSystem` (Singleton).
5. `App` llama `addNotification(...)` que usa `NotificationSubject.notify(...)` (Observer).
6. Si el usuario deshace, `DigitalBanking` invoca `transactionHistory.undo()` y `App.restoreState` aplica el snapshot (actualiza balances y tarjetas via `DBService`).

**Persistencia y datos**
- Datos iniciales: `src/db/db.json`.
- Persistencia runtime: `localStorage` (clave `sistema_bancario_db_v1`).
- Evento: `window.dispatchEvent(new Event('dbUpdated'))` para que componentes recarguen datos.
- Limitación: contraseñas en `db.json` se almacenan en texto — sólo para demo.

**Cómo ejecutar el proyecto (desarrollo) — Windows**
- Requisitos: Node.js (v16+ recomendado), npm.
- Comandos (PowerShell / CMD funcionan; aquí se muestran en PowerShell):

```powershell
# instalar dependencias
npm install

# lanzar servidor de desarrollo (Vite)
npm run dev

# construir bundle para producción
npm run build

# vista previa del build local
npm run preview
```

**Pruebas y validación**
- Estado actual: no hay tests automatizados incluidos.
- Recomendación inmediata:
	- Añadir tests unitarios (Jest) para:
		- `TransactionServiceProxy` (validaciones y logging),
		- `TransactionHistory` (save/undo),
		- `DBService` (CRUD básico para usuarios/tarjetas/transacciones).
	- Añadir tests de integración/End-to-End con Cypress o Playwright para escenarios clave (registro, crear tarjeta, transacción, deshacer).

**Validación de los patrones (criterios y checklist)**
- Singleton:
	- Criterio: `BankingSystem.getInstance()` siempre devuelve la misma referencia.
	- Verificación: probar que `addTransaction` desde diferentes componentes modifica la misma lista.
- Observer:
	- Criterio: notificaciones emitidas con `notify` llegan a los suscriptores registrados.
	- Verificación: simular `notificationSubject.notify(...)` y comprobar el estado de UI.
- Proxy:
	- Criterio: rechaza transacciones fuera de límites y registra intentos.
	- Verificación: unit tests para montos pequeños (<1), montos excesivos, y límite diario.
- Decorator:
	- Criterio: encadenar decoradores modifica comportamiento sin cambiar clase base.
	- Verificación: instanciar `BankAccount`, aplicar decoradores y comparar `getBalance()`/`getDescription()`.
- Memento:
	- Criterio: cada `save()` crea snapshot inmutable; `undo()` restaura estado anterior.
	- Verificación: test de ciclo save → apply cambios → undo → comprobar estado restaurado.
- Strategy:
	- Criterio: calcular intereses usando estrategias intercambiables.
	- Verificación: reemplazar estrategia en `Loans` y validar resultados.

**Seguridad y limitaciones**
- Contraseñas: NO almacenar en texto en producción. Para demo está permitido, pero documentarlo.
- Autenticación: demo sin backend real; `Auth` usa `DBService.validateUser`. Considerar usar `AuthServiceProxy` o un backend real con hashing.
- Datos sensibles: CVV y números de tarjeta se muestran y se copian en portapapeles — revisar para ambientes reales.

**Sugerencias de mejora (priorizadas)**
1. Corregir inconsistencia en `src/patterns/Proxy.js` (chequeo `amount > 1000` vs mensaje $10,000).
2. Integrar `Strategy` para cálculos de interés en `Loans.jsx` y `Savings.jsx`.
3. Añadir tests unitarios e integración y configurar CI (GitHub Actions).
4. Persistir `TransactionHistory` en `localStorage` si se necesita historial tras recarga.
5. Reemplazar almacenamiento de contraseñas por llamados a un backend con hashing.

**Metodologías ágiles (cómo organizar el trabajo para entrega o demo)**
- Opciones: Scrum (sprints 1–2 semanas) o Kanban para flujo continuo.
- Ejemplo de backlog inicial (user stories):
	- Registro / Login.
	- Crear / editar / eliminar tarjeta.
	- Realizar transacción y ver historial.
	- Deshacer última transacción (Memento).
	- Validaciones de transacciones (Proxy).
	- Refactor: usar Strategy para cálculo de intereses.
- Criterio de aceptación en cada story: UI, tests unitarios, documentación y revisión de seguridad.

**Archivos clave (mapa rápido)**
- `src/App.jsx` — orquesta patrones y UI global.
- `src/patterns/*` — implementaciones de patrones.
- `src/services/dbService.js` — persistencia y API local.
- `src/components/*` — vistas y componentes con ejemplos de patrones.

**Próximos pasos (si quieres que los haga ahora)**
- A) Corregir bug del Proxy + extraer constantes (rápido).
- B) Integrar `Strategy` en `Loans.jsx` y `Savings.jsx` (refactor medio).
- C) Añadir tests básicos para Proxy y Memento (añadir Jest + tests).
- D) Preparar un documento de validación para entrega (pasos y checklist listo para imprimir).

Para continuar, dime la letra de la opción que prefieres (A/B/C/D) o pide otra cosa (por ejemplo: generar plantilla de tests, crear `CHANGELOG.md`, o desplegar en Netlify).
