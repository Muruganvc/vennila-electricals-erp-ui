import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiService } from './api.service';

export interface CompanyProfile {
  companyName: string;
  legalName: string;
  gstNumber: string;
  phone: string;
  email: string;
  address: string;
  invoicePrefix: string;
  receiptPaperWidth: '58mm' | '80mm';
}

const configuredProfile: CompanyProfile = {
  companyName: environment.companyName,
  legalName: environment.companyName,
  gstNumber: '',
  phone: '',
  email: '',
  address: '',
  invoicePrefix: 'INV',
  receiptPaperWidth: '80mm',
};

@Injectable({ providedIn: 'root' })
export class CompanyProfileService {
  private readonly api = inject(ApiService);
  private readonly profileState = signal<CompanyProfile>(configuredProfile);
  readonly profile = this.profileState.asReadonly();
  readonly companyName = computed(() => this.profileState().companyName || environment.companyName);

  load = (): Observable<CompanyProfile> => {
    return this.api
      .get<CompanyProfile>('company-profile')
      .pipe(tap((profile) => this.profileState.set(profile)));
  };

  save = (profile: CompanyProfile): Observable<CompanyProfile> => {
    return this.api
      .put<CompanyProfile, CompanyProfile>('company-profile', profile)
      .pipe(tap((saved) => this.profileState.set(saved)));
  };

  setProfile = (profile: CompanyProfile): void => {
    this.profileState.set(profile);
  };
}
