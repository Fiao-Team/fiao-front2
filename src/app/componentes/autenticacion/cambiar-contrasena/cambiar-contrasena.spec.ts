import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { environment } from '../../../../environments/environment';
import { CambiarContrasena } from './cambiar-contrasena';

describe('CambiarContrasena', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    if (!HTMLDialogElement.prototype.showModal) {
      HTMLDialogElement.prototype.showModal = function () {
        this.setAttribute('open', '');
      };
    }

    await TestBed.configureTestingModule({
      imports: [CambiarContrasena],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('quita el error del servidor en cuanto el usuario corrige un campo', () => {
    const fixture = TestBed.createComponent(CambiarContrasena);
    fixture.detectChanges();
    fixture.componentInstance.abrir();
    fixture.detectChanges();

    const escribir = (id: string, valor: string) => {
      const input: HTMLInputElement = fixture.nativeElement.querySelector(`#${id}`);
      input.value = valor;
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur'));
    };
    escribir('clave-actual', 'equivocada');
    escribir('clave-nueva', 'ClaveNueva123');
    escribir('clave-repetir', 'ClaveNueva123');
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));

    http
      .expectOne(`${environment.apiUrl}/auth/cambiar-contrasena`)
      .flush({ detail: 'La contraseña actual no es correcta' }, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('La contraseña actual no es correcta');

    escribir('clave-actual', 'correcta');
    escribir('clave-repetir', 'OtraClave123');
    fixture.detectChanges();

    const texto = fixture.nativeElement.textContent as string;
    expect(texto).not.toContain('La contraseña actual no es correcta');
    expect(texto).toContain('Las contraseñas no coinciden');
  });
});
