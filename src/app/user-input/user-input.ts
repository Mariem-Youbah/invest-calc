import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InvestmentService } from '../investment.service';

@Component({
  selector: 'app-user-input',
  //imports: [FormsModule],
  standalone: false,
  templateUrl: './user-input.html',
  styleUrl: './user-input.css',
})
export class UserInput {
  private investmentService = inject(InvestmentService);

  initialInvestment = signal(0);
  annualInvestment = signal(0);
  expectedReturn = signal(5);
  duration = signal(10);

  isValid = computed(() => {
    const duration = this.duration();
    const initial = this.initialInvestment();
    const annual = this.annualInvestment();
    return (
      Number.isFinite(duration) && duration >= 1 && duration <= 50 &&
      Number.isFinite(initial) && initial >= 0 &&
      Number.isFinite(annual) && annual >= 0
    );
  });

  onSubmit() {
    if (!this.isValid()) {
      return;
    }
    this.investmentService.calculate({
      initialInvestment: this.initialInvestment(),
      annualInvestment: this.annualInvestment(),
      expectedReturn: this.expectedReturn(),
      duration: this.duration(),
    });
  }

  onReset() {
    this.initialInvestment.set(0);
    this.annualInvestment.set(0);
    this.expectedReturn.set(5);
    this.duration.set(10);
    this.investmentService.reset();
  }
}