/*! Calculadoras laborales y fiscales de República Dominicana · Gestióndo · licencia MIT
 *  https://gestiondo.com.do/calculadoras/
 *  Sin dependencias. Uso: <div data-gdo-calc="prestaciones"></div> + este archivo.
 *  Tipos: prestaciones, salario-neto, nomina-tss, regalia, itbis.
 *  Fuentes: Código de Trabajo (Ley 16-92) arts. 76, 80, 82, 177, 180, 219 y 223; escala de ISR de la DGII y topes de la TSS 2026.
 */
(function (g) {
  "use strict";

  var TOPE_AFP = 464460, TOPE_SFS = 232230, TOPE_SRL = 92892; // TSS, desde el 1-feb-2026

  /* ───────── cálculo (sin DOM) ───────── */
  function diasMes(a, m) { return new Date(Date.UTC(a, m, 0)).getUTCDate(); }
  function fecha(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    return m ? { a: +m[1], m: +m[2], d: +m[3], t: Date.UTC(+m[1], +m[2] - 1, +m[3]) } : null;
  }
  function antiguedad(i, s) {
    var a = s.a - i.a, mo = s.m - i.m, d = s.d - i.d;
    if (d < 0) { mo--; d += diasMes(s.m === 1 ? s.a - 1 : s.a, s.m === 1 ? 12 : s.m - 1); }
    if (mo < 0) { a--; mo += 12; }
    return { anos: a, meses: mo, dias: d };
  }
  // Meses trabajados dentro del año de salida (para regalía y bonificación).
  function mesesDelAno(i, s) {
    var ini = i.a === s.a ? i : { a: s.a, m: 1, d: 1 };
    return Math.max(0, (s.m - ini.m) + s.d / diasMes(s.a, s.m) - (ini.d - 1) / diasMes(ini.a, ini.m));
  }
  // Art. 180: vacaciones cuando todavía no se cumple el primer año.
  function vacPrimerAno(meses) { return meses > 11 ? 12 : meses > 10 ? 11 : meses > 9 ? 10 : meses > 8 ? 9 : meses > 7 ? 8 : meses > 6 ? 7 : meses > 5 ? 6 : 0; }

  var MODO = { desahucio: "pc", despido_injustificado: "pc", dimision_justificada: "pc", jubilacion: "pc", despido_justificado: "der", renuncia: "der", muerte: "ae", incapacidad: "ae" };

  function prestaciones(e) {
    var i = fecha(e.ingreso), s = fecha(e.salida);
    if (!(e.salario > 0) || !i || !s || s.t <= i.t) return null;
    var an = antiguedad(i, s);
    var totalMeses = an.anos * 12 + an.meses;
    var conDias = totalMeses + an.dias / 30;
    var fraccion = an.meses + an.dias / 30;
    var diario = e.salario / 23.83;
    var modo = MODO[e.tipo] || "pc";
    var pre = 0, ces = 0, asi = 0;
    if (modo === "pc") {
      pre = conDias >= 12 ? 28 : conDias > 6 ? 14 : conDias >= 3 ? 7 : 0;
      if (totalMeses >= 12) {
        // Art. 80: 21 días por año hasta 5 años; 5 años o más, 23 días por CADA año. La fracción mayor de 3 meses, por los ordinales 1 y 2 (6 meses exactos: ordinal 2, lo más favorable).
        ces = an.anos * (an.anos >= 5 ? 23 : 21) + (fraccion >= 6 ? 13 : fraccion > 3 ? 6 : 0);
      } else ces = totalMeses >= 6 ? 13 : totalMeses >= 3 ? 6 : 0;
    } else if (modo === "ae") {
      if (totalMeses >= 12) asi = an.anos * 15 + (fraccion >= 6 ? 10 : fraccion > 3 ? 5 : 0);
      else asi = totalMeses >= 6 ? 10 : totalMeses >= 3 ? 5 : 0;
    }
    var vac;
    if (totalMeses < 12) vac = vacPrimerAno(conDias);
    else {
      var aniversario = Date.UTC(i.a + an.anos, i.m - 1, i.d);
      var desde = Math.max(0, (s.t - aniversario) / 86400000 / 30.4375);
      vac = (an.anos >= 5 ? 18 : 14) * (desde / 12); // Art. 177
    }
    var mesesAno = mesesDelAno(i, s);
    var bonoDias = e.bono ? (an.anos >= 3 ? 60 : 45) * (mesesAno / 12) : 0; // Art. 223
    var r = {
      antiguedad: an,
      diario: diario,
      preaviso: { dias: pre, monto: pre * diario },
      cesantia: { dias: ces, monto: ces * diario },
      asistencia: { dias: asi, monto: asi * diario },
      vacaciones: { dias: vac, monto: vac * diario },
      regalia: { meses: mesesAno, monto: e.salario * mesesAno / 12 }, // Art. 219
      bonificacion: { dias: bonoDias, monto: bonoDias * diario },
      pendiente: e.pendiente || 0,
      antesDelCodigo: i.t < Date.UTC(1992, 4, 29)
    };
    r.total = r.preaviso.monto + r.cesantia.monto + r.asistencia.monto + r.vacaciones.monto + r.regalia.monto + r.bonificacion.monto + r.pendiente;
    return r;
  }

  function isrAnual(b) {
    if (b <= 416220) return 0;
    if (b <= 624329) return (b - 416220) * 0.15;
    if (b <= 867123) return 31216 + (b - 624329) * 0.2;
    return 79776 + (b - 867123) * 0.25;
  }
  function salarioNeto(s) {
    var afp = 0.0287 * Math.min(s, TOPE_AFP), sfs = 0.0304 * Math.min(s, TOPE_SFS);
    var isr = isrAnual((s - afp - sfs) * 12) / 12;
    return { afp: afp, sfs: sfs, isr: isr, neto: s - afp - sfs - isr };
  }
  function nominaTss(s) {
    var emp = { afp: 0.0287 * Math.min(s, TOPE_AFP), sfs: 0.0304 * Math.min(s, TOPE_SFS) };
    emp.total = emp.afp + emp.sfs;
    var pat = { afp: 0.071 * Math.min(s, TOPE_AFP), sfs: 0.0709 * Math.min(s, TOPE_SFS), srl: 0.011 * Math.min(s, TOPE_SRL), infotep: 0.01 * s };
    pat.total = pat.afp + pat.sfs + pat.srl + pat.infotep;
    return { empleado: emp, empleador: pat, neto: s - emp.total, costo: s + pat.total };
  }
  function regalia(salario, meses) { return salario * Math.min(12, Math.max(0, meses)) / 12; }
  function r2(n) { return Math.round(n * 100) / 100; }
  function itbis(e) {
    var base = e.incluido ? e.monto / 1.18 : e.monto;
    var imp = base * 0.18, prop = e.propina ? base * 0.1 : 0;
    return { base: r2(base), itbis: r2(imp), propina: r2(prop), total: r2(base + imp + prop) };
  }

  /* ───────── formulario ───────── */
  function campo(id, etiqueta, atributos, completo) {
    return '<div' + (completo ? ' class="gc-full"' : "") + '><label class="gc-l" for="' + id + '">' + etiqueta + "</label><input id=\"" + id + '" ' + atributos + "></div>";
  }
  function casilla(id, etiqueta, marcada) {
    return '<label class="gc-full gc-chk" for="' + id + '"><input type="checkbox" id="' + id + '"' + (marcada ? " checked" : "") + "> " + etiqueta + "</label>";
  }
  var DINERO = 'inputmode="decimal" autocomplete="off" ';
  var CAMPOS = {
    prestaciones: function () {
      return campo("gc-sal", "Salario mensual promedio del último año (RD$)", DINERO + 'placeholder="Ej. 35,000"', true) +
        campo("gc-in", "Fecha de ingreso", 'type="date"') + campo("gc-out", "Fecha de salida", 'type="date"') +
        '<div class="gc-full"><label class="gc-l" for="gc-tipo">Cómo termina el contrato</label><select id="gc-tipo">' +
        '<option value="desahucio">Desahucio (el empleador termina sin causa)</option><option value="despido_injustificado">Despido injustificado</option>' +
        '<option value="dimision_justificada">Dimisión justificada</option><option value="jubilacion">Jubilación o retiro</option>' +
        '<option value="despido_justificado">Despido justificado</option><option value="renuncia">Renuncia o abandono</option>' +
        '<option value="muerte">Muerte del trabajador</option><option value="incapacidad">Incapacidad o enfermedad</option></select></div>' +
        campo("gc-pend", "Salario pendiente (opcional, RD$)", DINERO + 'placeholder="Días u horas sin pagar"', true) +
        casilla("gc-bono", "La empresa tuvo beneficios (incluir bonificación, Art. 223)");
    },
    "salario-neto": function () { return campo("gc-sal", "Salario bruto mensual (RD$)", DINERO + 'placeholder="Ej. 50,000"', true); },
    "nomina-tss": function () { return campo("gc-sal", "Salario bruto mensual del empleado (RD$)", DINERO + 'placeholder="Ej. 35,000"', true); },
    regalia: function () {
      return campo("gc-sal", "Salario mensual (RD$)", DINERO + 'placeholder="Ej. 35,000"') +
        campo("gc-mes", "Meses trabajados este año (0 a 12)", DINERO + 'value="12"');
    },
    itbis: function () {
      return campo("gc-sal", "Monto (RD$)", DINERO + 'placeholder="Ej. 1,500"', true) +
        '<div class="gc-full"><label class="gc-l" for="gc-modo">El monto que escribiste</label><select id="gc-modo"><option value="sin">No incluye ITBIS: súmalo</option><option value="con">Ya incluye ITBIS: sácalo</option></select></div>' +
        casilla("gc-prop", "Sumar la propina legal del 10 % (bares, restaurantes y hoteles)", true);
    }
  };
  var VACIO = {
    prestaciones: "Escribe el salario y la fecha de ingreso para ver tu liquidación.",
    "salario-neto": "Escribe tu salario bruto para ver el desglose.",
    "nomina-tss": "Escribe el salario bruto para ver el desglose.",
    regalia: "Escribe tu salario para ver el cálculo.",
    itbis: "Escribe el monto para ver el ITBIS."
  };
  function marcado(tipo) {
    return '<div class="gc-card"><div class="gc-grid">' + CAMPOS[tipo]() + "</div>" +
      (tipo === "prestaciones" ? '<div class="gc-nota" id="gc-nota">Corresponden preaviso, cesantía y derechos adquiridos.</div>' : "") +
      '<div id="gc-res" aria-live="polite"><div class="gc-note">' + VACIO[tipo] + "</div></div></div>";
  }

  var CSS = ".gdo-c{--navy:#0b0f1a;--navy2:#121826;--card:#161d2e;--orange:#FF8A4C;--green:#00F8A0;--txt:#E8ECF3;--mute:#9aa6bf;--line:#35415f;font-family:Manrope,system-ui,sans-serif;color:var(--txt);max-width:720px;margin:16px auto 24px;background:var(--navy);padding:20px;border-radius:18px;text-align:left}" +
    ".gdo-c *{box-sizing:border-box}.gdo-c .gc-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px}" +
    ".gdo-c .gc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:14px}.gdo-c .gc-full{grid-column:1/-1}.gdo-c .gc-grid>*{min-width:0}" +
    ".gdo-c label.gc-l{color:var(--mute);font-size:13px;font-weight:600;margin:0 0 6px;display:block}" +
    ".gdo-c input:not([type=checkbox]),.gdo-c select{width:100%;min-width:0;min-height:46px;background:var(--navy2);color:var(--txt);border:1px solid var(--line);border-radius:10px;padding:10px 13px;font-size:16px}" +
    ".gdo-c input:focus-visible,.gdo-c select:focus-visible,.gdo-c button:focus-visible{outline:2px solid var(--green);outline-offset:2px}" +
    ".gdo-c .gc-chk{display:flex;align-items:center;gap:10px;color:var(--txt);font-size:14px;line-height:1.45;cursor:pointer}" +
    ".gdo-c .gc-chk input[type=checkbox]{width:20px;min-width:20px;height:20px;margin:0;flex:none;accent-color:var(--orange)}" +
    ".gdo-c .gc-nota{background:rgba(255,138,76,.08);border:1px solid var(--line);border-left:3px solid var(--orange);border-radius:8px;padding:10px 12px;margin-top:14px;color:var(--mute);font-size:13px;line-height:1.5}" +
    ".gdo-c .gc-note{color:var(--mute);font-size:13px;line-height:1.6;margin-top:16px}" +
    ".gdo-c .gc-head{color:var(--orange);font-weight:700;font-size:13px;text-transform:uppercase;letter-spacing:.5px;margin:18px 0 4px}" +
    ".gdo-c .gc-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)}" +
    ".gdo-c .gc-lab{font-weight:600;font-size:14px}.gdo-c .gc-sub{color:var(--mute);font-size:12px}" +
    ".gdo-c .gc-amt{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}.gdo-c .gc-amt.gc-n{color:var(--orange)}" +
    ".gdo-c .gc-total{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;margin-top:16px;padding:16px 18px;background:var(--navy2);border:1px solid var(--green);border-radius:12px}" +
    ".gdo-c .gc-total .gc-amt{color:var(--green);font-size:24px}" +
    "@media (max-width:560px){.gdo-c{padding:8px}.gdo-c .gc-card{padding:14px}.gdo-c .gc-grid{gap:10px}.gdo-c .gc-total .gc-amt{font-size:21px}}";

  /* ───────── pantalla ───────── */
  function dinero(n, decimales) {
    return "RD$ " + (n || 0).toLocaleString("es-DO", { minimumFractionDigits: decimales || 0, maximumFractionDigits: decimales || 0 });
  }
  function numero(v) { return parseFloat(String(v || "").replace(/[^0-9.]/g, "")) || 0; }
  function fila(etiqueta, sub, monto, naranja) {
    return '<div class="gc-row"><div><div class="gc-lab">' + etiqueta + "</div>" + (sub ? '<div class="gc-sub">' + sub + "</div>" : "") +
      '</div><div class="gc-amt' + (naranja ? " gc-n" : "") + '">' + monto + "</div></div>";
  }
  function total(etiqueta, monto) { return '<div class="gc-total"><b>' + etiqueta + '</b><div class="gc-amt">' + monto + "</div></div>"; }
  var d1 = function (n) { return (Math.round(n * 10) / 10).toLocaleString("es-DO", { maximumFractionDigits: 1 }); };
  var NOTAS = { desahucio: "Corresponden preaviso, cesantía y derechos adquiridos.", despido_injustificado: "Preaviso, cesantía y derechos adquiridos.", dimision_justificada: "Se paga como un despido injustificado: preaviso, cesantía y derechos.", jubilacion: "Art. 83: compensación equivalente a las prestaciones del desahucio.", despido_justificado: "Solo derechos adquiridos. No hay preaviso ni cesantía.", renuncia: "Solo derechos adquiridos.", muerte: "Art. 82: asistencia económica y derechos, para el beneficiario o los herederos.", incapacidad: "Art. 82: asistencia económica y derechos." };

  var PINTAR = {
    prestaciones: function (v) {
      var r = prestaciones({ salario: numero(v("gc-sal").value), ingreso: v("gc-in").value, salida: v("gc-out").value, tipo: v("gc-tipo").value, pendiente: numero(v("gc-pend").value), bono: v("gc-bono").checked });
      v("gc-nota").textContent = NOTAS[v("gc-tipo").value];
      if (!r) {
        var mal = v("gc-in").value && v("gc-out").value && v("gc-out").value <= v("gc-in").value;
        return mal ? { html: '<div class="gc-note">La fecha de salida debe ser posterior a la de ingreso.</div>' } : null;
      }
      var a = r.antiguedad;
      var h = '<div class="gc-note">Antigüedad: <b>' + a.anos + " años, " + a.meses + " meses, " + a.dias + " días</b> · Salario diario: <b>" + dinero(r.diario, 2) + "</b></div>";
      if (r.preaviso.dias) h += fila("Preaviso", r.preaviso.dias + " días · exento de ISR", dinero(r.preaviso.monto));
      if (r.cesantia.dias) h += fila("Auxilio de cesantía", r.cesantia.dias + " días · exento de ISR", dinero(r.cesantia.monto), true);
      if (r.asistencia.dias) h += fila("Asistencia económica (Art. 82)", r.asistencia.dias + " días", dinero(r.asistencia.monto), true);
      h += fila("Vacaciones proporcionales", d1(r.vacaciones.dias) + " días" + (a.anos ? " desde tu último aniversario; si no tomaste las del año anterior, súmalas" : ""), dinero(r.vacaciones.monto));
      h += fila("Regalía pascual proporcional", d1(r.regalia.meses) + " meses · exenta de ISR", dinero(r.regalia.monto));
      if (r.bonificacion.monto) h += fila("Bonificación (máximo estimado)", d1(r.bonificacion.dias) + " días", dinero(r.bonificacion.monto));
      if (r.pendiente) h += fila("Salario pendiente", "", dinero(r.pendiente));
      h += total("Total estimado", dinero(r.total));
      if (r.antesDelCodigo) h += '<div class="gc-note">Los años anteriores al Código de Trabajo de 1992 se pagan a 15 días por año (Art. 80); este estimado no los separa.</div>';
      return { html: h, listo: true };
    },
    "salario-neto": function (v) {
      var s = numero(v("gc-sal").value); if (!s) return null;
      var r = salarioNeto(s);
      return { listo: true, html: fila("AFP (pensiones, 2.87 %)", "Descuento de tu salario", "- " + dinero(r.afp)) + fila("SFS (salud, 3.04 %)", "Descuento de tu salario", "- " + dinero(r.sfs)) +
        fila("ISR (impuesto sobre la renta)", r.isr > 0 ? "Sobre el salario después de AFP y SFS" : "Exento a este nivel de salario", "- " + dinero(r.isr), true) + total("Salario neto", dinero(r.neto)) };
    },
    "nomina-tss": function (v) {
      var s = numero(v("gc-sal").value); if (!s) return null;
      var r = nominaTss(s), e = r.empleado, p = r.empleador;
      return { listo: true, html: '<div class="gc-head">Descuentos del empleado</div>' + fila("AFP (2.87 %)", "", "- " + dinero(e.afp)) + fila("SFS (3.04 %)", "", "- " + dinero(e.sfs)) + fila("Total descontado", "antes de ISR", "- " + dinero(e.total), true) +
        '<div class="gc-head">Aportes del empleador</div>' + fila("AFP (7.10 %)", "", "+ " + dinero(p.afp)) + fila("SFS (7.09 %)", "", "+ " + dinero(p.sfs)) + fila("SRL (1.10 %)", "", "+ " + dinero(p.srl)) + fila("INFOTEP (1 %)", "", "+ " + dinero(p.infotep)) + fila("Total empleador", "", "+ " + dinero(p.total), true) +
        fila("Recibe el empleado", "antes de ISR", dinero(r.neto)) + total("Costo total para la empresa", dinero(r.costo)) };
    },
    regalia: function (v) {
      var s = numero(v("gc-sal").value), m = Math.min(12, numero(v("gc-mes").value)); if (!s || !m) return null;
      return { listo: true, html: '<div class="gc-note">Salario × ' + d1(m) + " meses ÷ 12" + (m === 12 ? " (año completo: un mes de salario)" : " (proporcional)") + "</div>" + total("Regalía pascual", dinero(regalia(s, m))) };
    },
    itbis: function (v) {
      var m = numero(v("gc-sal").value); if (!m) return null;
      var r = itbis({ monto: m, incluido: v("gc-modo").value === "con", propina: v("gc-prop").checked });
      return { listo: true, html: fila("Consumo sin impuestos", "", dinero(r.base, 2)) + fila("ITBIS (18 %)", "", dinero(r.itbis, 2), true) + (r.propina ? fila("Propina legal (10 %)", "Sobre el consumo, no sobre el ITBIS", dinero(r.propina, 2)) : "") + total("Total a cobrar", dinero(r.total, 2)) };
    }
  };

  function iniciar(raiz) {
    var tipo = raiz.getAttribute("data-gdo-calc");
    if (!PINTAR[tipo] || raiz.getAttribute("data-gdo-listo")) return;
    raiz.setAttribute("data-gdo-listo", "1");
    var d = raiz.ownerDocument;
    if (!raiz.classList.contains("gdo-c")) raiz.classList.add("gdo-c");
    if (!d.getElementById("gdo-calc-css")) {
      var st = d.createElement("style"); st.id = "gdo-calc-css"; st.textContent = CSS; (d.head || d.documentElement).appendChild(st);
    }
    if (!raiz.querySelector(".gc-card")) raiz.innerHTML = marcado(tipo);
    var v = function (id) { return raiz.querySelector("#" + id); };
    var res = v("gc-res");
    if (tipo === "prestaciones" && !v("gc-out").value) {
      var hoy = new Date();
      v("gc-out").value = hoy.getFullYear() + "-" + ("0" + (hoy.getMonth() + 1)).slice(-2) + "-" + ("0" + hoy.getDate()).slice(-2);
    }
    function calcular() {
      var r = PINTAR[tipo](v);
      res.innerHTML = r ? r.html : '<div class="gc-note">' + VACIO[tipo] + "</div>";
    }
    raiz.querySelectorAll(".gc-card input,.gc-card select").forEach(function (el) {
      el.addEventListener("input", calcular); el.addEventListener("change", calcular);
    });
    calcular();
  }

  g.GDOCalc = { prestaciones: prestaciones, salarioNeto: salarioNeto, nominaTss: nominaTss, regalia: regalia, itbis: itbis, marcado: marcado, css: CSS, iniciar: iniciar };

  if (g.document) {
    var arrancar = function () { g.document.querySelectorAll("[data-gdo-calc]").forEach(iniciar); };
    if (g.document.readyState === "loading") g.document.addEventListener("DOMContentLoaded", arrancar);
    else arrancar();
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
