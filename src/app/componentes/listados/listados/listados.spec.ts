import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import { ListadoDetalle, ListadoResumen } from '../../../modelo/listado';
import { ListadosPago } from './listados';

const URL = `${environment.apiUrl}/listados`;

// Juego 2: Carlos vencido el 04/10 (8 días) y Rosa pagada
const CARLOS: ListadoResumen = {
  listado_id: 7, cliente_id: 2, cliente: 'Carlos Mendoza', moneda: 'PEN',
  fecha_corte: '2026-09-20', fecha_pago_pactada: '2026-09-26', cantidad_items: 2,
  subtotal: '293.54', dias_atraso: 8, interes_comp_atraso: '1.94', interes_mora: '0.33',
  total: '295.81', estado: 'VENCIDO', fecha_pago_real: null,
};
const ROSA: ListadoResumen = {
  ...CARLOS, listado_id: 6, cliente_id: 1, cliente: 'Rosa Díaz', cantidad_items: 1,
  subtotal: '45.36', dias_atraso: 0, interes_comp_atraso: '0.00', interes_mora: '0.00',
  total: '45.36', estado: 'PAGADO', fecha_pago_real: '2026-09-26',
};
const DETALLE_CARLOS: ListadoDetalle = {
  ...CARLOS, fecha_referencia: '2026-10-04', tea_comp: '34.4888824', tea_mora: '5.1161898',
  items: [
    { fecha: '2026-09-05', descripcion: 'Arroz Costeño 5 kg, Aceite vegetal 1 L', es_cuota: false,
      monto: '180.00', dias: 21, interes: '3.14', total: '183.14' },
    { fecha: '2026-09-26', descripcion: 'Cuota 1 de 2 · Licuadora Oster', es_cuota: true,
      monto: '105.08', dias: 30, interes: '5.32', total: '110.40' },
  ],
};

describe('ListadosPago', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    HTMLDialogElement.prototype.showModal ??= function () { this.setAttribute('open', ''); };
    HTMLDialogElement.prototype.close ??= function () { this.removeAttribute('open'); };
    await TestBed.configureTestingModule({
      imports: [ListadosPago],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function crear() {
    const fixture = TestBed.createComponent(ListadosPago);
    fixture.detectChanges();
    const req = http.expectOne((r) => r.url === URL);
    expect(req.request.params.has('periodo')).toBe(false); // el backend elige el último corte
    req.flush({ periodo: '2026-09', listados: [CARLOS, ROSA] });
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el período del último corte y cada listado con su total y estado (Fig. 23)', () => {
    const el: HTMLElement = crear().nativeElement;
    expect(el.querySelector<HTMLInputElement>('#fl-periodo')!.value).toBe('2026-09');
    const texto = el.textContent!;
    expect(texto).toContain('Carlos Mendoza');
    expect(texto).toContain('Corte 20/09/2026 · 2 ítems');
    expect(texto).toContain('S/ 295.81');
    expect(texto).toContain('Vencido');
    expect(texto).toContain('Incluye 8 días de atraso');
    expect(texto).toContain('Corte 20/09/2026 · 1 ítem');
    expect(texto).toContain('Pagado');
  });

  it('filtra por estado manteniendo el período', () => {
    const fixture = crear();
    const select = fixture.nativeElement.querySelector('#fl-estado') as HTMLSelectElement;
    select.value = 'VENCIDO';
    select.dispatchEvent(new Event('change'));

    const req = http.expectOne((r) => r.url === URL);
    expect(req.request.params.get('estado')).toBe('VENCIDO');
    expect(req.request.params.get('periodo')).toBe('2026-09');
    req.flush({ periodo: '2026-09', listados: [] });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No hay listados en este período.');
  });

  it('si cambias rápido de período, una respuesta vieja no reemplaza a la última', () => {
    const fixture = crear();
    const periodo = fixture.nativeElement.querySelector('#fl-periodo') as HTMLInputElement;
    for (const valor of ['2026-08', '2026-09']) {
      periodo.value = valor;
      periodo.dispatchEvent(new Event('change'));
    }
    const agosto = http.expectOne((r) => r.params.get('periodo') === '2026-08');
    const septiembre = http.expectOne((r) => r.params.get('periodo') === '2026-09');
    septiembre.flush({ periodo: '2026-09', listados: [CARLOS] });
    agosto.flush({ periodo: '2026-08', listados: [] }); // llega tarde
    fixture.detectChanges();

    expect(periodo.value).toBe('2026-09');
    expect(fixture.nativeElement.textContent).toContain('Carlos Mendoza');
  });

  it('abre el detalle con el subtotal, el atraso y el total a pagar (Fig. 24)', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector<HTMLButtonElement>('button[aria-label="Ver listado de Carlos Mendoza"]')!.click();
    http.expectOne(`${URL}/7`).flush(DETALLE_CARLOS);
    fixture.detectChanges();

    const texto = el.querySelector('app-listado-detalle-dialogo dialog')!.textContent!;
    expect(texto).toContain('Listado de pago · Carlos Mendoza');
    expect(texto).toContain('Cuota 1 de 2 · Licuadora Oster');
    expect(texto).toContain('Subtotal al 26/09/2026');
    expect(texto).toContain('S/ 293.54');
    expect(texto).toContain('por 8 días de atraso');
    expect(texto).toContain('TEA moratoria 5.1161898 %');
    expect(texto).toContain('S/ 0.33');
    expect(texto).toContain('Total a pagar');
    expect(texto).toContain('S/ 295.81');
    expect(texto).toContain('Calculado al 04/10/2026.');
  });

  it('al imprimir sugiere el nombre del PDF y luego devuelve el título', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector<HTMLButtonElement>('button[aria-label="Ver listado de Carlos Mendoza"]')!.click();
    http.expectOne(`${URL}/7`).flush(DETALLE_CARLOS);
    fixture.detectChanges();

    document.title = 'Listados de pago · Fiao';
    let tituloAlImprimir = '';
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => (tituloAlImprimir = document.title));
    [...el.querySelectorAll('button')].find((b) => b.textContent!.includes('Imprimir'))!.click();

    expect(imprimir).toHaveBeenCalled();
    expect(tituloAlImprimir).toBe('Listado de pago - Carlos Mendoza - 20-09-2026');
    window.dispatchEvent(new Event('afterprint'));
    expect(document.title).toBe('Listados de pago · Fiao');
    imprimir.mockRestore();
  });

  it('un listado pagado sin atraso no muestra filas de mora', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector<HTMLButtonElement>('button[aria-label="Ver listado de Rosa Díaz"]')!.click();
    http.expectOne(`${URL}/6`).flush({
      ...ROSA, fecha_referencia: '2026-09-26', tea_comp: '30.0000000', tea_mora: '5.0000000',
      items: [DETALLE_CARLOS.items[0]],
    } satisfies ListadoDetalle);
    fixture.detectChanges();

    const texto = el.querySelector('app-listado-detalle-dialogo dialog')!.textContent!;
    expect(texto).toContain('Pagado el 26/09/2026');
    expect(texto).toContain('Total pagado');
    expect(texto).not.toContain('Intereses por mora');
  });
});
