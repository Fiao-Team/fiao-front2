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

describe('PortalCliente · inicio', () => {
  const INICIO = {
    cliente_id: 1, nombres_apellidos: 'Rosa Díaz', moneda: 'PEN', deuda_total: '211.69', limite_credito: '500.00',
    disponible: '288.31', porcentaje_credito_usado: 42, proximo_pago: '2026-10-26', proximo_pago_monto: '74.86',
    dias_atraso: 18, cuotas_pagadas: 0, cuotas_total: 3, tienda: 'Bodega Don Pepe', direccion_tienda: null, telefono_tienda: null,
  };

  async function crear(inicio: object) {
    await TestBed.configureTestingModule({
      imports: [PortalCliente],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { data: of({ vista: 'inicio' }) } },
        { provide: PortalService, useValue: { inicio: () => of(inicio) } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(PortalCliente);
    fixture.detectChanges();
    return fixture.nativeElement.textContent as string;
  }

  it('con atraso avisa los días en lugar de "Paga hasta" (4.9)', async () => {
    const texto = await crear(INICIO);
    expect(texto).toContain('Tienes 18 días de atraso');
    expect(texto).toContain('venció el 26/10/2026');
    expect(texto).not.toContain('Paga hasta');
  });

  it('sin atraso muestra hasta cuándo pagar', async () => {
    const texto = await crear({ ...INICIO, dias_atraso: 0 });
    expect(texto).toContain('Paga hasta el 26/10/2026');
    expect(texto).not.toContain('días de atraso');
  });
});
