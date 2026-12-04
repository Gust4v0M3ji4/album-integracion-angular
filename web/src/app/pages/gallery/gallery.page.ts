import { Component, inject, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FotosService } from '../../services/fotos.service';
import { Foto } from '../../models/foto';

@Component({
  selector: 'app-gallery-page',
  imports: [FormsModule, RouterLink, DecimalPipe],
  templateUrl: './gallery.page.html',
  styleUrl: './gallery.page.css',
})
export class GalleryPage implements OnInit {
  private readonly service = inject(FotosService);
  protected readonly auth = inject(AuthService);
  protected readonly fotos = signal<Foto[]>([]);
  protected readonly total = signal(0);
  protected readonly page = signal(1);
  protected readonly limit = 12;
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected q = '';
  protected etiqueta = '';
  protected orden: 'asc' | 'desc' = 'desc';
  protected ratings: Record<number, number> = {};

  ngOnInit() { this.cargar(); }

  cargar() {
    this.loading.set(true);
    this.error.set('');
    this.service.listar({ q: this.q, etiqueta: this.etiqueta, orden: this.orden, page: this.page(), limit: this.limit }).subscribe({
      next: (result) => { this.fotos.set(result.data); this.total.set(result.total); this.loading.set(false); },
      error: () => { this.error.set('No se pudo conectar con la galería. Revisa que la API esté activa.'); this.loading.set(false); },
    });
  }

  buscar() { this.page.set(1); this.cargar(); }
  get totalPaginas() { return Math.max(1, Math.ceil(this.total() / this.limit)); }
  cambiarPagina(delta: number) { this.page.update((value) => value + delta); this.cargar(); }
  puedeEditar(foto: Foto) { return this.auth.isAdmin() || foto.autor?.id === this.auth.usuario()?.id; }

  actualizar(foto: Foto) {
    const calificacion = Number(this.ratings[foto.id] ?? foto.calificacion);
    this.service.actualizarCalificacion(foto.id, calificacion).subscribe({
      next: (updated) => this.fotos.update((list) => list.map((item) => item.id === updated.id ? updated : item)),
      error: (error) => this.error.set(error.status === 403 ? 'Solo el autor o un administrador puede editar esta foto.' : 'No se pudo actualizar la calificación.'),
    });
  }

  eliminar(foto: Foto) {
    if (!confirm(`¿Eliminar “${foto.titulo}”?`)) return;
    this.service.eliminar(foto.id).subscribe({
      next: () => { this.fotos.update((list) => list.filter((item) => item.id !== foto.id)); this.total.update((value) => value - 1); },
      error: (error) => this.error.set(error.status === 403 ? 'Solo un administrador puede eliminar fotos.' : 'No se pudo eliminar la foto.'),
    });
  }
}
