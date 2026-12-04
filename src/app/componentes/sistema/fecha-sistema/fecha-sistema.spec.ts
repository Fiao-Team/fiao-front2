import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import { FechaSistemaComponente } from './fecha-sistema';

const URL_FECHA = `${environment.apiUrl}/sistema/fecha`;
const URL_CAMBIAR = `${environment.apiUrl}/sistema/fecha-simulada`;

describe('FechaSistemaComponente', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FechaSistemaComponente],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function crear(fechaSimulada: string | null = null) {
    const fixture = TestBed.createComponent(FechaSistemaComponente);
    fixture.detectChanges();
    http.expectOne(URL_FECHA).flush({
      fecha_real: '2026-12-02',
      fecha_simulada: fechaSimulada,
      hoy: fechaSimulada ?? '2026-12-02',
    });
    fixture.detectChanges();
    return fixture;
  }

  function elegirFecha(el: HTMLElement, valor: string) {
    const input = el.querySelector<HTMLInputElement>('#fs-fecha')!;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
  }

  function boton(el: HTMLElement, texto: string) {
    return [...el.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent!.includes(texto))!;
  }

  it('muestra la fecha real sin simulación', () => {
    const el: HTMLElement = crear().nativeElement;
    expect(el.textContent).toContain('02/12/2026');
    expect(el.textContent).toContain('Real');
    expect(boton(el, 'Volver a la fecha real').disabled).toBe(true);
    expect(boton(el, 'Aplicar fecha').disabled).toBe(true);
  });

  it('aplica una fecha y muestra cuántos listados se generaron', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    elegirFecha(el, '2026-10-04');
    fixture.detectChanges();
    boton(el, 'Aplicar fecha').click();

    const req = http.expectOne(URL_CAMBIAR);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ fecha_simulada: '2026-10-04' });
    req.flush({ fecha_real: '2026-12-02', fecha_simulada: '2026-10-04', hoy: '2026-10-04', listados_generados: 2 });
    fixture.detectChanges();

    expect(el.textContent).toContain('Fecha cambiada al 04/10/2026. Se generaron 2 listados de pago.');
    expect(el.textContent).toContain('Simulada');
    expect(el.textContent).toContain('Fecha real: 02/12/2026');
  });

  it('muestra el error del backend si se intenta retroceder', () => {
    const fixture = crear('2026-10-04');
    const el: HTMLElement = fixture.nativeElement;
    elegirFecha(el, '2026-09-01');
    fixture.detectChanges();
    boton(el, 'Aplicar fecha').click();

    const detalle = 'No se puede retroceder: hay movimientos hasta el 22/09/2026. Elige esa fecha o una posterior.';
    http.expectOne(URL_CAMBIAR).flush({ detail: detalle }, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();

    expect(el.textContent).toContain(detalle);
    expect(el.textContent).toContain('04/10/2026'); // la fecha no cambió
  });

  it('vuelve a la fecha real enviando null', () => {
    const fixture = crear('2026-10-04');
    const el: HTMLElement = fixture.nativeElement;
    boton(el, 'Volver a la fecha real').click();

    const req = http.expectOne(URL_CAMBIAR);
    expect(req.request.body).toEqual({ fecha_simulada: null });
    req.flush({ fecha_real: '2026-12-02', fecha_simulada: null, hoy: '2026-12-02', listados_generados: 1 });
    fixture.detectChanges();

    expect(el.textContent).toContain('Se volvió a la fecha real (02/12/2026). Se generó 1 listado de pago.');
  });
});
