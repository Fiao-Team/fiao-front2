import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';

import { ClienteItem } from '../../modelo/cliente';
import { EstadoCuentaReporte } from '../../modelo/reportes';
import { ClienteService } from '../../servicios/cliente-service';
import { ListadoService } from '../../servicios/listado-service';
import { ReporteService } from '../../servicios/reporte-service';
import { Reportes } from './reportes';

describe('Reportes', () => {
  let fixture: ComponentFixture<Reportes>;
  let solicitudes: { clienteId: number; respuesta: Subject<EstadoCuentaReporte> }[];
  let descargas: { ruta: string; filtros: object }[];

  beforeEach(async () => {
    solicitudes = [];
    descargas = [];
    const clientes = [
      { cliente_id: 1, nombres_apellidos: 'Cliente uno' },
      { cliente_id: 2, nombres_apellidos: 'Cliente dos' },
    ] as unknown as ClienteItem[];
    await TestBed.configureTestingModule({
      imports: [Reportes],
      providers: [
        { provide: ClienteService, useValue: { listar: () => of(clientes) } },
        { provide: ListadoService, useValue: { listar: () => of({ periodo: '2026-09' }) } },
        {
          provide: ReporteService,
          useValue: {
            estadoCuenta: (clienteId: number) => {
              const respuesta = new Subject<EstadoCuentaReporte>();
              solicitudes.push({ clienteId, respuesta });
              return respuesta.asObservable();
            },
            cuentasPorCobrar: () => new Subject(),
            clientesEnMora: () => new Subject(),
            descargarExcel: (ruta: string, filtros: object) => {
              descargas.push({ ruta, filtros });
              return of(new Blob(['xlsx']));
            },
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Reportes);
  });

  it('el selector muestra el cliente del reporte que se ve', () => {
    fixture.detectChanges();
    const selector = fixture.nativeElement.querySelector('#cliente') as HTMLSelectElement;
    expect(solicitudes.map((solicitud) => solicitud.clienteId)).toEqual([1]);
    expect(selector.value).toBe('1');
    expect(selector.options[selector.selectedIndex].text).toBe('Cliente uno');
  });

  it('ignora resultados tardíos y conserva los filtros seleccionados para exportar', () => {
    fixture.detectChanges();
    const componente = fixture.componentInstance as unknown as {
      cambiarCliente(evento: Event): void;
      estado(): EstadoCuentaReporte | null;
    };
    expect(solicitudes.map((solicitud) => solicitud.clienteId)).toEqual([1]);

    componente.cambiarCliente({ target: { value: '2' } } as unknown as Event);
    expect(solicitudes.map((solicitud) => solicitud.clienteId)).toEqual([1, 2]);

    const reporteNuevo = reporteConDetalle('Resultado cliente dos');
    solicitudes[1].respuesta.next(reporteNuevo);
    solicitudes[1].respuesta.complete();
    solicitudes[0].respuesta.next(reporteConDetalle('Resultado obsoleto cliente uno'));
    solicitudes[0].respuesta.complete();

    expect(componente.estado()).toBe(reporteNuevo);
  });

  it('exporta a Excel pidiendo el .xlsx al backend con los filtros del reporte', () => {
    fixture.detectChanges();
    const opciones = [...fixture.nativeElement.querySelectorAll('#formato option')]
      .map((opcion: HTMLOptionElement) => opcion.textContent?.trim());
    expect(opciones).toEqual(['PDF', 'Excel (.xlsx)']);

    solicitudes[0].respuesta.next(reporteConDetalle('Compra'));
    const formato = fixture.nativeElement.querySelector('#formato') as HTMLSelectElement;
    formato.value = 'XLSX';
    formato.dispatchEvent(new Event('change'));
    const crearUrl = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:prueba');
    const soltarUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    (fixture.componentInstance as unknown as { exportar(): void }).exportar();

    expect(descargas).toEqual([{ ruta: 'estado-cuenta', filtros: { clienteId: 1, periodo: '2026-09', moneda: '' } }]);
    expect(crearUrl).toHaveBeenCalled();
    crearUrl.mockRestore();
    soltarUrl.mockRestore();
  });
});

function reporteConDetalle(detalle: string): EstadoCuentaReporte {
  return {
    periodo: '2026-09',
    nombre_tienda: 'Bodega de prueba',
    direccion_tienda: null,
    telefono_tienda: null,
    representante: 'Dueño de prueba',
    cliente: { cliente_id: 2, nombres_apellidos: 'Cliente dos' } as unknown as ClienteItem,
    fecha_pago: null,
    total_a_pagar: '0.00',
    capital_a_pagar: '0.00',
    interes_a_pagar: '0.00',
    mora_a_pagar: '0.00',
    movimientos: [{
      fecha: '2026-09-15', detalle, forma_pago: 'Fin de mes', monto: '24.00', dias: 15,
      interes: '0.20', total: '24.20', estado: 'PENDIENTE', fecha_cancelacion: null,
    }],
    listados: [],
    cuotas: [],
  };
}
