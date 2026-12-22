// Données saisies par l'utilisateur dans le formulaire.
export interface InvestmentInputData {
  initialInvestment: number;
  annualInvestment: number;
  expectedReturn: number;
  duration: number;
}

// Une ligne du tableau de résultats (une année).
export interface InvestmentResultData {
  year: number;
  interest: number;
  valueEndOfYear: number;
  annualInvestment: number;
  totalInterest: number;
  totalAmountInvested: number;
}