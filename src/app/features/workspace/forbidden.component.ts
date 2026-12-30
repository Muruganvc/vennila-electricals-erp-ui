import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-forbidden',
  standalone: true,
  imports: [RouterLink, MatButtonModule],
  template: `<main class="forbidden">
    <p>403</p>
    <h1>Access denied</h1>
    <span>Your account does not have permission to open this area.</span
    ><a mat-flat-button color="primary" routerLink="/dashboard">Return to dashboard</a>
  </main>`,
  styles: [
    `
      .forbidden {
        display: grid;
        justify-items: center;
        gap: 0.8rem;
        padding: 5rem 1rem;
        text-align: center;
      }
      .forbidden p {
        margin: 0;
        color: #18866b;
        font-size: 3rem;
        font-weight: 800;
      }
      .forbidden h1 {
        margin: 0;
      }
      .forbidden span {
        color: #667085;
      }
      .forbidden a {
        margin-top: 0.5rem;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForbiddenComponent {}
