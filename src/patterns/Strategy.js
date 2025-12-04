// ==================== PATRÓN 3: STRATEGY ====================
// Ubicación: src/patterns/Strategy.js
// Función: Diferentes estrategias de cálculo de intereses

class InterestStrategy {
  calculate(amount, months) {
    return 0;
  }
}

class SavingsInterestStrategy extends InterestStrategy {
  calculate(amount, months) {
    const annualRate = 0.03; // 3% anual
    return amount * (annualRate / 12) * months;
  }
}

class MortgageInterestStrategy extends InterestStrategy {
  calculate(amount, months) {
    const annualRate = 0.08; // 8% anual
    return amount * (annualRate / 12) * months;
  }
}

class VehicleInterestStrategy extends InterestStrategy {
  calculate(amount, months) {
    const annualRate = 0.12; // 12% anual
    return amount * (annualRate / 12) * months;
  }
}

class CreditCardInterestStrategy extends InterestStrategy {
  calculate(amount, months) {
    const annualRate = 0.36; // 36% anual
    return amount * (annualRate / 12) * months;
  }
}

export {
  InterestStrategy,
  SavingsInterestStrategy,
  MortgageInterestStrategy,
  VehicleInterestStrategy,
  CreditCardInterestStrategy
};