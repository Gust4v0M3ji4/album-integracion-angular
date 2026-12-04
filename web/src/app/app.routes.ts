import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { GalleryPage } from './pages/gallery/gallery.page';
import { LoginPage } from './pages/login/login.page';
import { NewPhotoPage } from './pages/new-photo/new-photo.page';
import { RegisterPage } from './pages/register/register.page';

export const routes: Routes = [
  { path: '', component: GalleryPage, title: 'Galería · Folio' },
  { path: 'login', component: LoginPage, title: 'Ingresar · Folio' },
  { path: 'registro', component: RegisterPage, title: 'Crear cuenta · Folio' },
  { path: 'fotos/nueva', component: NewPhotoPage, canActivate: [authGuard], title: 'Nueva foto · Folio' },
  { path: '**', redirectTo: '' },
];
