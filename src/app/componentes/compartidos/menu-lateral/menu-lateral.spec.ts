import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { Sesion } from '../../../modelo/autenticacion';
import { soloConFechaSimulada } from '../../../servicios/autenticacion-guard';
import { SesionService } from '../../../servicios/sesion-service';
import { MenuLateral } from './menu-lateral';

const ADMIN: Sesion = { token: 't', rol: 'ADMIN_SISTEMA', nombres: 'Admin', tiendaId: null, clienteId: null };

describe('Fecha del sistema según la versión', () => {
  const sesion = signal<Sesion | null>(null);

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MenuLateral],
      providers: [provideRouter([]), { provide: SesionService, useValue: { sesion } }],
    });
  });

  function opcionesDelMenu(): string[] {
    const fixture = TestBed.createComponent(MenuLateral);
    fixture.detectChanges();
    return [...fixture.nativeElement.querySelectorAll('nav a')].map((a: HTMLElement) => a.textContent!.trim());
  }

  function guardia(): unknown {
    return TestBed.runInInjectionContext(() => soloConFechaSimulada({} as never, {} as never));
  }

  it('demo: el menú muestra "Fecha del sistema" y deja entrar', () => {
    sesion.set({ ...ADMIN, fechaSimulada: true });
    expect(opcionesDelMenu()).toEqual(['Tiendas', 'Fecha del sistema']);
    expect(guardia()).toBe(true);
  });

  it('versión oficial: la oculta y quien escribe /admin/fecha va a Tiendas', () => {
    sesion.set({ ...ADMIN, fechaSimulada: false });
    expect(opcionesDelMenu()).toEqual(['Tiendas']);
    expect(String(guardia())).toBe('/admin/tiendas');
  });

  it('una sesión guardada antes de este cambio (sin el dato) la toma como apagada', () => {
    sesion.set(ADMIN);
    expect(opcionesDelMenu()).toEqual(['Tiendas']);
    expect(String(guardia())).toBe(TestBed.inject(Router).parseUrl('/admin/tiendas').toString());
  });
});
