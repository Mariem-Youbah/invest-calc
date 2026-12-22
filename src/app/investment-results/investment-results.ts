import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { InvestmentService } from '../investment.service';

@Component({
  selector: 'app-investment-results',
  //imports: [CurrencyPipe],
  standalone: false,
  templateUrl: './investment-results.html',
  styleUrl: './investment-results.css',
})
export class InvestmentResults {
  private investmentService = inject(InvestmentService);
  results = this.investmentService.results;
  finalValue = this.investmentService.finalValue;
  totalInvested = this.investmentService.totalInvested;
  totalInterest = this.investmentService.totalInterest;
}