# FiaoFrontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.4.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Portal del cliente

Las rutas /cliente/inicio, /cliente/mi-cuenta, /cliente/mis-cuotas, /cliente/mis-pagos y /cliente/mis-condiciones muestran el crédito, movimientos, cronogramas, comprobantes y condiciones del cliente autenticado. La API obtiene al cliente desde el token de sesión; la interfaz no decide qué cliente consultar.

## Reportes

La ruta /negocio/reportes reúne el estado de cuenta de un cliente, las cuentas por cobrar y los clientes en mora. Permite descargar el reporte en Excel (.xlsx, lo arma el backend) o imprimirlo como PDF. Los totales y atrasos se muestran a partir de los cálculos de la API.
