import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FotosService } from '../../services/fotos.service';

@Component({
  selector: 'app-new-photo-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './new-photo.page.html',
  styleUrl: './new-photo.page.css',
})
export class NewPhotoPage {
  private readonly fotos = inject(FotosService);
  private readonly router = inject(Router);
  protected titulo = '';
  protected descripcion = '';
  protected ruta = '';
  protected calificacion = 4;
  protected tags = '';
  protected error = '';
  protected loading = false;

  guardar() {
    this.error = '';
    this.loading = true;
    this.fotos.crear({
      titulo: this.titulo.trim(),
      descripcion: this.descripcion.trim() || null,
      ruta: this.ruta.trim(),
      calificacion: Number(this.calificacion),
      etiquetas: this.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    }).subscribe({
      next: () => { this.loading = false; void this.router.navigate(['/']); },
      error: (response) => {
        this.loading = false;
        const messages = response.error?.message;
        this.error = Array.isArray(messages) ? messages.join(' · ') : (messages ?? 'No se pudo guardar la foto.');
      },
    });
  }
}
