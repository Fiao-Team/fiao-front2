import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';

import { ClienteItem } from '../../modelo/cliente';
import { dinero, fecha, tasa } from '../../modelo/formato';
import { ClientesEnMoraReporte, CuentasPorCobrarReporte, EstadoCuentaReporte } from '../../modelo/reportes';
import { Moneda } from '../../modelo/venta';
import { ClienteService } from '../../servicios/cliente-service';
import { ListadoService } from '../../servicios/listado-service';
import { ReporteService } from '../../servicios/reporte-service';
import { Ayuda } from '../compartidos/ayuda/ayuda';
import { ComoUsar } from '../compartidos/como-usar/como-usar';
import { Icono } from '../compartidos/icono/icono';

type TipoReporte = 'estado-cuenta' | 'cuentas-cobrar' | 'clientes-mora';
type FormatoReporte = 'PDF' | 'XLSX';

const PASOS = [
  'Elige uno de los tres reportes disponibles.',
  'Indica el mes, cliente o moneda que quieres consultar. Los importes y los recargos los calcula el sistema.',
  'Revisa la vista previa antes de exportar.',
  'Selecciona PDF para imprimir o guardar, o Excel (.xlsx) para trabajar los datos en una hoja de cálculo.',
];

/** Reportes del negocio según las Fig. 25 a 27. */
@Component({
  selector: 'app-reportes',
  imports: [ComoUsar, Ayuda, Icono],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css',
})
export class Reportes implements OnInit {
  private readonly clientesApi = inject(ClienteService);
  private readonly listadosApi = inject(ListadoService);
  private readonly reportesApi = inject(ReporteService);

  protected readonly tipo = signal<TipoReporte>('estado-cuenta');
  protected readonly periodo = signal('');
  protected readonly clientes = signal<ClienteItem[]>([]);
  protected readonly clienteId = signal<number | null>(null);
  protected readonly moneda = signal<Moneda | ''>('');
  protected readonly formato = signal<FormatoReporte>('PDF');
  protected readonly estado = signal<EstadoCuentaReporte | null>(null);
  protected readonly cuentas = signal<CuentasPorCobrarReporte | null>(null);
  protected readonly mora = signal<ClientesEnMoraReporte | null>(null);
  protected readonly cargando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly f = { dinero, fecha, tasa };
  private cargaVersion = 0;

  ngOnInit(): void {
    this.clientesApi.listar().subscribe({
      next: (r) => {
        this.clientes.set(r);
        if (this.clienteId() === null && r.length > 0) this.clienteId.set(r[0].cliente_id);
        this.cargar();
      },
      error: (e: HttpErrorResponse) => this.fallar(e),
    });
    this.listadosApi.listar(null, 'TODOS').subscribe({
      next: (r) => {
        this.periodo.set(r.periodo);
        this.cargar();
      },
      error: (e: HttpErrorResponse) => this.fallar(e),
    });
  }

  protected elegirReporte(tipo: TipoReporte): void {
    this.tipo.set(tipo);
    this.cargar();
  }

  protected cambiarPeriodo(evento: Event): void {
    this.periodo.set((evento.target as HTMLInputElement).value);
    this.cargar();
  }

  protected cambiarCliente(evento: Event): void {
    const valor = (evento.target as HTMLSelectElement).value;
    this.clienteId.set(valor ? Number(valor) : null);
    this.cargar();
  }

  protected cambiarMoneda(evento: Event): void {
    this.moneda.set((evento.target as HTMLSelectElement).value as Moneda | '');
    this.cargar();
  }

  protected cambiarFormato(evento: Event): void {
    this.formato.set((evento.target as HTMLSelectElement).value as FormatoReporte);
  }

  protected nombreMes(periodo: string): string {
    const [anio, mes] = periodo.split('-').map(Number);
    const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    return `${meses[mes - 1]} de ${anio}`;
  }

  protected etiquetaSituacion(situacion: string): string {
    return ({ EN_MORA: 'En mora', CON_DEUDA: 'Con deuda', AL_DIA: 'Al día', VENCIDO: 'Vencido', PENDIENTE: 'Pendiente', PAGADA: 'Pagada', PAGADO: 'Pagado', ANULADA: 'Anulada' } as Record<string, string>)[situacion] ?? situacion;
  }

  protected exportar(): void {
    if (this.cargando() || !this.hayReporteActual()) return;
    if (this.formato() === 'PDF') {
      window.print();
      return;
    }
    const tipo = this.tipo();
    const ruta = ({
      'estado-cuenta': 'estado-cuenta',
      'cuentas-cobrar': 'cuentas-por-cobrar',
      'clientes-mora': 'clientes-en-mora',
    } as const)[tipo];
    this.reportesApi
      .descargarExcel(ruta, {
        clienteId: tipo === 'estado-cuenta' ? this.clienteId() : null,
        periodo: tipo === 'clientes-mora' ? '' : this.periodo(),
        moneda: tipo === 'estado-cuenta' ? '' : this.moneda(),
      })
      .subscribe({
        next: (archivo) => {
          const url = URL.createObjectURL(archivo);
          const enlace = document.createElement('a');
          enlace.href = url;
          enlace.download = `fiao-${ruta}-${this.periodo() || 'actual'}.xlsx`;
          enlace.click();
          URL.revokeObjectURL(url);
        },
        error: (e: HttpErrorResponse) => this.fallar(e),
      });
  }

  protected errorMensaje(e: HttpErrorResponse): string {
    if (e.status === 0) return 'No se pudo conectar con el servidor. Intenta de nuevo en un momento.';
    return e.error?.detail ?? 'No se pudo cargar el reporte.';
  }

  private cargar(): void {
    const version = ++this.cargaVersion;
    const tipo = this.tipo();
    const periodo = this.periodo();
    const clienteId = this.clienteId();
    const moneda = this.moneda();
    this.estado.set(null);
    this.cuentas.set(null);
    this.mora.set(null);
    if (!periodo) {
      this.cargando.set(false);
      return;
    }
    if (tipo === 'estado-cuenta' && clienteId === null) {
      this.estado.set(null);
      this.cargando.set(false);
      return;
    }
    this.error.set(null);
    this.cargando.set(true);

    if (tipo === 'estado-cuenta') {
      this.reportesApi.estadoCuenta(clienteId!, periodo).subscribe({
        next: (r) => {
          if (version !== this.cargaVersion) return;
          this.estado.set(r);
          this.cargando.set(false);
        },
        error: (e: HttpErrorResponse) => {
          if (version === this.cargaVersion) this.fallar(e);
        },
      });
    } else if (tipo === 'cuentas-cobrar') {
      this.reportesApi.cuentasPorCobrar(periodo, moneda).subscribe({
        next: (r) => {
          if (version !== this.cargaVersion) return;
          this.cuentas.set(r);
          this.cargando.set(false);
        },
        error: (e: HttpErrorResponse) => {
          if (version === this.cargaVersion) this.fallar(e);
        },
      });
    } else {
      this.reportesApi.clientesEnMora(moneda).subscribe({
        next: (r) => {
          if (version !== this.cargaVersion) return;
          this.mora.set(r);
          this.cargando.set(false);
        },
        error: (e: HttpErrorResponse) => {
          if (version === this.cargaVersion) this.fallar(e);
        },
      });
    }
  }

  private fallar(e: HttpErrorResponse): void {
    this.error.set(this.errorMensaje(e));
    this.cargando.set(false);
  }

  private hayReporteActual(): boolean {
    if (this.cargando() || this.error()) return false;
    if (this.tipo() === 'estado-cuenta') return this.estado() !== null;
    if (this.tipo() === 'cuentas-cobrar') return this.cuentas() !== null;
    return this.mora() !== null;
  }
}
