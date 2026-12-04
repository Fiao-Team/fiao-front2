import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';

import { PortalCuenta } from '../../modelo/portal';
import { PortalService } from '../../servicios/portal-service';
import { PortalCliente } from './portal';

describe('PortalCliente', () => {
  let fixture: ComponentFixture<PortalCliente>;
  let solicitudes: { estado: string; respuesta: Subject<PortalCuenta> }[];

  beforeEach(async () => {
    solicitudes = [];
    await TestBed.configureTestingModule({
      imports: [PortalCliente],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { data: of({ vista: 'cuenta' }) } },
        {
          provide: PortalService,
          useValue: {
            inicio: () => of({}),
            miCuenta: (estado: string) => {
              const respuesta = new Subject<PortalCuenta>();
              solicitudes.push({ estado, respuesta });
              return respuesta.asObservable();
            },
            cuotas: () => of([]),
            pagos: () => of([]),
            condiciones: () => of({}),
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(PortalCliente);
  });

  it('solo muestra la respuesta del último filtro elegido aunque las anteriores terminen después', () => {
    fixture.detectChanges();
    const componente = fixture.componentInstance as unknown as {
      cambiarEstado(estado: string): void;
      cuenta(): PortalCuenta | null;
      estadoFiltro(): string;
      cargando(): boolean;
    };
    expect(solicitudes.map((solicitud) => solicitud.estado)).toEqual(['TODOS']);

    componente.cambiarEstado('PENDIENTE');
    componente.cambiarEstado('PAGADO');
    expect(solicitudes.map((solicitud) => solicitud.estado)).toEqual(['TODOS', 'PENDIENTE', 'PAGADO']);

    const cuentaPagada = cuentaCon('PAGADO');
    solicitudes[2].respuesta.next(cuentaPagada);
    solicitudes[2].respuesta.complete();
    solicitudes[1].respuesta.next(cuentaCon('PENDIENTE'));
    solicitudes[1].respuesta.complete();
    solicitudes[0].respuesta.next(cuentaCon('TODOS'));
    solicitudes[0].respuesta.complete();

    expect(componente.estadoFiltro()).toBe('PAGADO');
    expect(componente.cuenta()).toBe(cuentaPagada);
    expect(componente.cargando()).toBe(false);
  });
});

function cuentaCon(filtro: string): PortalCuenta {
  return {
    moneda: 'PEN',
    listados: [{
      listado_id: 1,
      periodo: filtro,
      fecha_pago_pactada: '2026-09-26',
      fecha_pago_real: null,
      dias_atraso: 0,
      total: '10.00',
      estado: 'PENDIENTE',
      items: [],
    }],
    pendientes_de_corte: [],
  };
}
