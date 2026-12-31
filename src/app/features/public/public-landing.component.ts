import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-public-landing',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, RouterLink],
  templateUrl: './public-landing.component.html',
  styleUrl: './public-landing.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicLandingComponent {
  readonly isNativeApp = Capacitor.isNativePlatform();
  readonly appVersion = environment.appVersion;
  readonly companyName = environment.companyName;
  readonly address = environment.publicSite.address;
  readonly phone = environment.publicSite.phone;
  readonly email = environment.publicSite.email;
  readonly services = environment.publicSite.services;
  readonly year = new Date().getFullYear();

  scrollToSection = (event: Event, sectionId: string): void => {
    event.preventDefault();
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', `#${sectionId}`);
  };
}
