import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { CambioFechaResultado, FechaSistema } from '../modelo/sistema';

/** API de la fecha del sistema. Solo ADMIN_SISTEMA. */
@Injectable({ providedIn: 'root' })
export class SistemaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/sistema`;

  consultarFecha(): Observable<FechaSistema> {
    return this.http.get<FechaSistema>(`${this.url}/fecha`);
  }

  /** null = volver a la fecha real. */
  cambiarFecha(fecha: string | null): Observable<CambioFechaResultado> {
    return this.http.put<CambioFechaResultado>(`${this.url}/fecha-simulada`, { fecha_simulada: fecha });
  }
}
