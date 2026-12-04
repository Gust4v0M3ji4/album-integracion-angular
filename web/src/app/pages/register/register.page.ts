import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.page.html',
  styleUrl: '../auth-page.css',
})
export class RegisterPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected nombre = '';
  protected email = '';
  protected password = '';
  protected error = '';
  protected loading = false;

  crearCuenta() {
    this.error = '';
    this.loading = true;
    this.auth.register(this.nombre, this.email, this.password).subscribe({
      next: () => this.auth.login(this.email, this.password).subscribe({
        next: () => { this.loading = false; void this.router.navigate(['/']); },
        error: () => { this.loading = false; this.error = 'La cuenta se creó; inicia sesión para continuar.'; },
      }),
      error: (response) => { this.loading = false; this.error = response.status === 409 ? 'Ya existe una cuenta con ese correo.' : 'No pudimos crear la cuenta. Revisa los datos.'; },
    });
  }
}
