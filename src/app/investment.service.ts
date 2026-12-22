import { computed, Service, signal } from '@angular/core';
import { InvestmentInputData, InvestmentResultData } from './investment.model';

@Service()
export class InvestmentService {
  // État privé : seul le service peut le modifier.
  private resultsData = signal<InvestmentResultData[] | undefined>(undefined);

  readonly results = this.resultsData.asReadonly();

  readonly finalValue = computed(() => this.resultsData()?.at(-1)?.valueEndOfYear ?? 0);
  readonly totalInvested = computed(() => this.resultsData()?.at(-1)?.totalAmountInvested ?? 0);
  readonly totalInterest = computed(() => this.resultsData()?.at(-1)?.totalInterest ?? 0);


  calculate(data: InvestmentInputData) {
    const { initialInvestment, annualInvestment, expectedReturn, duration } = data;
    const annualData: InvestmentResultData[] = [];
    let investmentValue = initialInvestment;

    for (let i = 0; i < duration; i++) {
      const year = i + 1;
      const interestEarnedInYear = investmentValue * (expectedReturn / 100);
      investmentValue += interestEarnedInYear + annualInvestment;
      const totalInterest = investmentValue - annualInvestment * year - initialInvestment;

      annualData.push({
        year,
        interest: interestEarnedInYear,
        valueEndOfYear: investmentValue,
        annualInvestment,
        totalInterest,
        totalAmountInvested: initialInvestment + annualInvestment * year,
      });
    }

    this.resultsData.set(annualData);
  }

    reset() {
    this.resultsData.set(undefined);
  }

    

  }