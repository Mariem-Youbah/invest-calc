import { NgModule, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule, registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';

import { App } from './app';
import { Header } from './header/header';
import { InvestmentResults } from './investment-results/investment-results';
import { UserInputModule } from './user-input/user-input-module';

registerLocaleData(localeFr);

@NgModule({
  declarations: [App, Header, InvestmentResults],
  imports: [BrowserModule, CommonModule, UserInputModule],
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'fr' },
  ],
  bootstrap: [App],
})
export class AppModule {}