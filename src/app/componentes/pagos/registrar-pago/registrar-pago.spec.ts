import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import { Comprobante, PreparacionPago } from '../../../modelo/pago';
import { RegistrarPago } from './registrar-pago';

const URL = `${environment.apiUrl}/pagos`;

// Juego 2: Carlos paga el 04/10 con 8 días de atraso
const CARLOS: PreparacionPago = {
  cliente_id: 2, cliente: 'Carlos Mendoza', moneda: 'PEN', listado_id: 7,
  fecha_corte: '2026-09-20', fecha_pago_pactada: '2026-09-26', fecha_pago_efectiva: '2026-10-04',
  dias_atraso: 8, capital: '285.08', interes_compensatorio: '8.46', interes_comp_atraso: '1.94',
  interes_mora: '0.33', total: '295.81', otros_listados_pendientes: 0,
};
const COMPROBANTE: Comprobante = {
  pago_id: 3, tienda: 'Bodega Don Pepe', cliente: 'Carlos Mendoza', moneda: 'PEN',
  fecha_pago: '2026-10-04T11:00:00', listado_id: 7, fecha_corte: '2026-09-20', dias_atraso: 8,
  total: '295.81', mora: '0.33', interes: '10.40', capital: '285.08', disponible: '532.30',
};

describe('RegistrarPago', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    HTMLDialogElement.prototype.showModal ??= function () { this.setAttribute('open', ''); };
    HTMLDialogElement.prototype.close ??= function () { this.removeAttribute('open'); };
    await TestBed.configureTestingModule({
      imports: [RegistrarPago],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function crearConCarlos(preparacion: PreparacionPago = CARLOS) {
    const fixture = TestBed.createComponent(RegistrarPago);
    fixture.detectChanges();
    http.expectOne(`${URL}/clientes`).flush([
      { cliente_id: 2, nombres_apellidos: 'Carlos Mendoza', moneda: 'PEN', listados_pendientes: 1 },
    ]);
    fixture.detectChanges();
    const select = fixture.nativeElement.querySelector('#rp-cliente') as HTMLSelectElement;
    select.value = '2';
    select.dispatchEvent(new Event('change'));
    http.expectOne(`${URL}/preparar/2`).flush(preparacion);
    fixture.detectChanges();
    return fixture;
  }

  function escribir(fixture: ComponentFixture<RegistrarPago>, monto: string) {
    const input = fixture.nativeElement.querySelector('#rp-monto') as HTMLInputElement;
    input.value = monto;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function botonConfirmar(fixture: ComponentFixture<RegistrarPago>): HTMLButtonElement {
    return [...fixture.nativeElement.querySelectorAll('button')].find((b: HTMLButtonElement) =>
      b.textContent!.includes('Confirmar pago'))!;
  }

  it('muestra el desglose a hoy con el atraso en líneas aparte (Fig. 21)', () => {
    const texto = crearConCarlos().nativeElement.textContent as string;
    expect(texto).toContain('26/09/2026');
    expect(texto).toContain('04/10/2026');
    expect(texto).toContain('8 días de atraso');
    expect(texto).toContain('S/ 285.08');
    expect(texto).toContain('S/ 8.46');
    expect(texto).toContain('Interés por 8 días de atraso');
    expect(texto).toContain('S/ 1.94');
    expect(texto).toContain('S/ 0.33');
    expect(texto).toContain('S/ 295.81');
  });

  it('con un monto incompleto avisa y no deja confirmar (Fig. 21)', () => {
    const fixture = crearConCarlos();
    expect(botonConfirmar(fixture).disabled).toBe(true); // monto vacío
    escribir(fixture, '290.00');
    expect(fixture.nativeElement.textContent).toContain('Pago incompleto');
    expect(fixture.nativeElement.textContent).toContain('El monto debe ser S/ 295.81');
    expect(botonConfirmar(fixture).disabled).toBe(true);
    escribir(fixture, '300');
    expect(fixture.nativeElement.textContent).toContain('Monto mayor al total');
  });

  it('con el monto exacto registra el pago y muestra el comprobante (Fig. 22)', () => {
    const fixture = crearConCarlos();
    escribir(fixture, '295.81');
    expect(botonConfirmar(fixture).disabled).toBe(false);
    botonConfirmar(fixture).click();

    const req = http.expectOne(URL);
    expect(req.request.body).toEqual({ listado_id: 7, monto_pagado: '295.81' });
    req.flush(COMPROBANTE);
    http.expectOne(`${URL}/clientes`).flush([]); // la lista se actualiza
    fixture.detectChanges();

    const comprobante = (fixture.nativeElement as HTMLElement).querySelector('app-comprobante-dialogo dialog')!.textContent!;
    expect(comprobante).toContain('S/ 295.81');
    expect(comprobante).toContain('Pago registrado para Carlos Mendoza - 04/10/2026');
    expect(comprobante).toContain('Bodega Don Pepe');
    expect(comprobante).toContain('1.° Mora');
    expect(comprobante).toContain('S/ 0.33');
    expect(comprobante).toContain('S/ 10.40');
    expect(comprobante).toContain('S/ 285.08');
    expect(comprobante).toContain('Nuevo disponible: S/ 532.30');
  });

  it('sin atraso muestra "Al día" (Fig. 20) y avisa si hay otro listado pendiente', () => {
    const texto = crearConCarlos({
      ...CARLOS, cliente: 'Rosa Díaz', dias_atraso: 0, capital: '45.00', interes_compensatorio: '0.36',
      interes_comp_atraso: '0.00', interes_mora: '0.00', total: '45.36', otros_listados_pendientes: 1,
    }).nativeElement.textContent as string;
    expect(texto).toContain('Al día');
    expect(texto).toContain('S/ 45.36');
    expect(texto).toContain('Tiene 1 listado(s) más por pagar');
  });
});
