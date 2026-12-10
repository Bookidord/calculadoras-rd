// Comprueba el cálculo con casos hechos a mano. Uso: node pruebas.js
const assert = require("node:assert");
require("./calculadoras.js");
const C = globalThis.GDOCalc;
const cerca = (a, b, que) => assert.ok(Math.abs(a - b) < 0.01, `${que}: esperaba ${b} y salió ${a}`);

cerca(C.regalia(30000, 12), 30000, "regalía de un año completo");
cerca(C.regalia(25000, 7), 14583.33, "regalía de 7 meses");
cerca(C.itbis({ monto: 1000, incluido: false, propina: true }).total, 1280, "ITBIS más propina");
cerca(C.itbis({ monto: 1180, incluido: true, propina: false }).base, 1000, "sacar el ITBIS incluido");
cerca(C.salarioNeto(50000).neto, 45191, "salario neto de RD$50,000");
cerca(C.nominaTss(10000).costo, 11629, "costo de un empleado de RD$10,000");
const p = C.prestaciones({ salario: 23830, ingreso: "2023-01-01", salida: "2026-01-01", tipo: "desahucio" });
cerca(p.preaviso.monto, 28000, "preaviso con 3 años");
cerca(p.cesantia.monto, 63000, "cesantía con 3 años");
console.log("8 de 8 bien");
