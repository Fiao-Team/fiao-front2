import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { IniciarSesion } from './iniciar-sesion';

describe('IniciarSesion', () => {
  const AVISO = 'Tu cuenta o tu tienda fue desactivada. Consulta con el administrador.';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([{ path: 'login', component: IniciarSesion }])],
    });
  });

  it('explica por qué se cerró la sesión cuando la cuenta quedó inactiva', async () => {
    const harness = await RouterTestingHarness.create('/login?motivo=inactiva');
    expect(harness.routeNativeElement?.textContent).toContain(AVISO);
  });

  it('sin motivo no muestra ningún aviso', async () => {
    const harness = await RouterTestingHarness.create('/login');
    expect(harness.routeNativeElement?.textContent).not.toContain(AVISO);
  });
});
