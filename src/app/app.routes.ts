import { Routes } from '@angular/router';

import { EnConstruccion } from './componentes/compartidos/en-construccion/en-construccion';
import { Layout } from './componentes/compartidos/layout/layout';
import { IniciarSesion } from './componentes/autenticacion/iniciar-sesion/iniciar-sesion';
import { Clientes } from './componentes/clientes/clientes/clientes';
import { ListadosPago } from './componentes/listados/listados/listados';
import { InicioNegocioComponente } from './componentes/negocio/inicio-negocio/inicio-negocio';
import { RegistrarPago } from './componentes/pagos/registrar-pago/registrar-pago';
import { Productos } from './componentes/productos/productos/productos';
import { FechaSistemaComponente } from './componentes/sistema/fecha-sistema/fecha-sistema';
import { Tiendas } from './componentes/tiendas/tiendas/tiendas';
import { NuevaVenta } from './componentes/ventas/nueva-venta/nueva-venta';
import { PortalCliente } from './componentes/portal/portal';
import { soloRol, soloSinSesion } from './servicios/autenticacion-guard';

/** Crea una ruta provisional (pantalla "En construcción"). */
const pendiente = (path: string, titulo: string, figura: string) => ({
  path,
  component: EnConstruccion,
  data: { titulo, figura },
  title: `${titulo} · Fiao`,
});

export const routes: Routes = [
  { path: 'login', component: IniciarSesion, canActivate: [soloSinSesion], title: 'Iniciar sesión · Fiao' },

  // Administrador del sistema (Fig. 2 a 5)
  {
    path: 'admin',
    component: Layout,
    canActivate: [soloRol('ADMIN_SISTEMA')],
    children: [
      { path: 'tiendas', component: Tiendas, title: 'Tiendas · Fiao' },
      { path: 'fecha', component: FechaSistemaComponente, title: 'Fecha del sistema · Fiao' },
      { path: '', redirectTo: 'tiendas', pathMatch: 'full' },
    ],
  },

  // Administrador del negocio (Fig. 6 a 27)
  {
    path: 'negocio',
    component: Layout,
    canActivate: [soloRol('ADMIN_NEGOCIO')],
    children: [
      { path: 'inicio', component: InicioNegocioComponente, title: 'Inicio · Fiao' },
      { path: 'productos', component: Productos, title: 'Productos · Fiao' },
      { path: 'clientes', component: Clientes, title: 'Clientes · Fiao' },
      { path: 'nueva-venta', component: NuevaVenta, title: 'Nueva venta · Fiao' },
      { path: 'registrar-pago', component: RegistrarPago, title: 'Registrar pago · Fiao' },
      { path: 'listados', component: ListadosPago, title: 'Listados de pago · Fiao' },
      pendiente('reportes', 'Reportes', 'las Fig. 25 a 27'),
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
    ],
  },

  // Cliente (Fig. 28 a 34)
  {
    path: 'cliente',
    component: Layout,
    canActivate: [soloRol('CLIENTE')],
    children: [
      { path: 'inicio', component: PortalCliente, data: { vista: 'inicio' }, title: 'Inicio · Fiao' },
      { path: 'mi-cuenta', component: PortalCliente, data: { vista: 'cuenta' }, title: 'Mi cuenta · Fiao' },
      { path: 'mis-cuotas', component: PortalCliente, data: { vista: 'cuotas' }, title: 'Mis cuotas · Fiao' },
      { path: 'mis-pagos', component: PortalCliente, data: { vista: 'pagos' }, title: 'Mis pagos · Fiao' },
      { path: 'mis-condiciones', component: PortalCliente, data: { vista: 'condiciones' }, title: 'Mis condiciones · Fiao' },
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
    ],
  },

  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' },
];
