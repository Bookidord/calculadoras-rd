# Calculadoras laborales y fiscales de República Dominicana

Cinco calculadoras en un solo archivo, sin dependencias, para pegar en tu web. Hechas por [Gestióndo](https://gestiondo.com.do).

| Tipo | Qué calcula | Versión en línea |
|---|---|---|
| `prestaciones` | Preaviso, cesantía, vacaciones, regalía y bonificación | [Calculadora de prestaciones laborales](https://gestiondo.com.do/calculadora-prestaciones-laborales-rd/) |
| `salario-neto` | Lo que queda del sueldo después de AFP, SFS e ISR | [Calculadora de salario neto](https://gestiondo.com.do/calculadora-salario-neto-rd/) |
| `nomina-tss` | Descuentos, aportes y costo total de un empleado | [Calculadora de nómina y TSS](https://gestiondo.com.do/calculadora-nomina-tss-rd/) |
| `regalia` | Regalía pascual (salario de Navidad) | [Calculadora de regalía pascual](https://gestiondo.com.do/calculadora-regalia-pascual-rd/) |
| `itbis` | ITBIS 18 % y propina legal 10 % | [Calculadora de ITBIS](https://gestiondo.com.do/calculadora-itbis/) |

## Cómo se usa

Descarga `calculadoras.js` y ponlo junto a tu página:

```html
<div data-gdo-calc="regalia"></div>
<script src="calculadoras.js"></script>
```

Usa una calculadora por página. El cálculo se hace en el navegador de quien la usa: no se envía ningún dato a ningún servidor.

En WordPress usa el plugin de la carpeta [`wordpress/`](wordpress/) y escribe `[gdo_calculadora tipo="regalia"]`.

## Normas que aplica

Código de Trabajo (Ley 16-92), artículos 76, 80, 82, 177, 180, 219 y 223; escala de ISR de la DGII y topes de la TSS vigentes desde el 1 de febrero de 2026.

Los resultados son estimados. Para un caso concreto, confirma con un contador o con el Ministerio de Trabajo.

## ¿Encontraste un error?

Abre un *issue* con el caso (salario, fechas y resultado que esperabas) o escribe a hola@gestiondo.com.do. Antes de enviar un cambio, corre `node pruebas.js`.

## Licencia

[MIT](LICENSE). Úsalas gratis, también en proyectos comerciales. Si te sirven, un enlace a [gestiondo.com.do](https://gestiondo.com.do) nos ayuda.
