# Standard: guía rápida (temporal)

Para diseñar la versión final. Borrar cuando exista.

**Qué es:** monitor local de un inversor solar. Lo lee cada pocos segundos y responde: ¿va todo bien?, ¿cuánto produce?, ¿cómo va el día, el mes y el año?
**Idea clave:** al calentarse, el inversor baja su potencia. Por eso potencia y temperatura se leen juntas.

## Respuestas para el diseño (25 nov)

**1. ¿Son datos de Mohana?** Sí, pero **solo medio día**: 30 oct, de 6:05 a 11:46. La demo arranca a las 10:45 y avanza en vivo. Sirve como mañana, no como día típico: faltan la tarde y la caída.

| Hora | Paneles | A la red | Temp. | Generado |
|---|---|---|---|---|
| 7:00 | 185 W | 180 W | 36 °C | 0.1 kWh |
| 9:00 | 1,934 W | 1,905 W | 40 °C | 1.4 kWh |
| 10:00 | 2,737 W | 2,697 W | 46 °C | 3.7 kWh |
| 11:30 | 3,084 W | 3,054 W | 53 °C | 8.0 kWh |
| Pico | 3,163 W | 3,111 W | 54 °C | 8.8 kWh al final |

- **Reales:** potencias, voltajes, corrientes, temperaturas, kWh de hoy y total histórico.
- **Simulados:** los demás días, Month, Year y proyección. "Sin fallas ni calor hoy" y "0 tiempo al límite" los fija la demo.
- **Sin confirmar:** que el límite de su equipo sea 3.3 kW (es el de la demo y el README); potencia nominal: 3.0 kW.
- **Dos notas engañosas:** "Illustrative" y "Synthetic demo value" acompañan datos que sí son suyos.
- **Pedir a Mohana:** un día completo soleado, uno nublado y uno con freno por calor.

**2. Lo no obvio**
- Colores: ver tabla abajo. Amarillo, naranja y rojo tienen doble significado.
- **El calor hoy es la excepción:** según su README, tras instalar enfriamiento pasó de 85 a 54 °C. Diseña lo normal primero.
- Límite ≠ falla: es buena producción, con los paneles dando más de lo que el inversor entrega.
- De noche está dormido: cero es normal.
- Paneles y red son casi iguales; por eso la red viene oculta en el gráfico.
- Las cifras cambian cada ~5 s: números tabulares y espacio para 4 dígitos.
- Al ver otro día, las cifras de arriba siguen siendo de ahora.
- Textos que crecen: códigos de falla, fechas y unidades según idioma.

**3. Qué funciona y qué no**
- ✅ Frase de estado, tres cifras, potencia y temperatura alineadas, alertas por prioridad.
- ❌ Teléfono: el gráfico queda abajo. Month/Year: muchas tarjetas iguales. Ahora e historia se mezclan. Colores con doble uso. Clic en barras sin pista visual y sin teclado.

**4. Decisiones más importantes:** colores de datos contra colores de estado; jerarquía de las 3 cifras; ahora contra historia; qué tarjetas mandan en Month/Year; primera pantalla en teléfono; tipografía y modo claro. Lista completa abajo.

**5. Pantallas:** 3 (Home, Month, Year) en escritorio y teléfono = **6 base**.
- **Estados de Home:** normal, límite, calor, falla, aviso, sin lecturas, dormido, conectando, sin producir, otro día.
- **Generales:** cargando, sin datos, error, reconectando, periodo vacío.
- **Detalles:** tooltip, calendario, selector de tema, Device details abierto.

**6. Tamaño en Figma: 1512 × 982** como principal. A 1400 px empieza el diseño de dos columnas; a 1280 las tarjetas bajan. Revisa también 1280 × 832 y teléfono 390 × 844. La barra del navegador quita alto: lo clave, en los primeros ~850 px.

**7. ¿Qué más navega?**
- **Cambia de pantalla:** Home/Month/Year; barra de Month → ese día en Home; barra de Year → ese mes.
- **Cambia de periodo:** flechas de mes/año y botón al periodo más cercano si está vacío.
- **No cambia de página:** flechas y calendario de día, Today, teclas ← →, leyendas, pestañas del segundo gráfico, zoom (arrastrar; doble clic reinicia), Device details, CSV, Theme.
- Las tarjetas de Month/Year y las cifras **no** son clicables ("Best day" podría llevar a ese día).

**8. ¿Páginas ocultas?** No. La antigua Details abre Home. Sí hay contenido oculto: Device details, número de serie, líneas apagadas, píldora de falla y leyenda de calor/límite.

**9. Grupos de Home**
| Grupo | Contiene | Responde |
|---|---|---|
| Barra superior | Marca, navegación, tema, conexión/falla | ¿Dónde estoy y hay conexión? |
| Resumen (una tarjeta) | Frase + hora; debajo, ahora / hoy / temperatura | ¿Va bien? |
| Gráficos (una tarjeta) | Día; potencia; temperatura, voltaje o corriente | ¿Cómo fue el día? |
| Detalle (tres tarjetas) | Solar, Grid, Inverter | ¿Qué dice cada parte? |
| Device details (plegado) | Datos del equipo | ¿Qué equipo es? |
| Pie | Historial y CSV | ¿Qué hay guardado? |

A 1400 px o más: resumen a todo el ancho, gráficos a la izquierda (~70 %) y detalle a la derecha (~30 %).

## Elementos

**En todas las pantallas**
| Elemento | Qué dice |
|---|---|
| Home / Month / Year | Navegación; en teléfono, barra inferior |
| Píldora de conexión | Live, Asleep, No reading for…, Reconnecting (en la demo, "Demo") |
| Píldora de falla | Solo aparece con una falla, aviso o código de error del inversor |
| Theme | Cambia de tema y recarga |
| Pie | Historial guardado, espacio en disco y descarga CSV del día |

**Home**
| Elemento | Qué dice |
|---|---|
| Frase de estado | Veredicto + detalle. La hora es la de la última lectura |
| Producing now | Potencia de los paneles (W) |
| Barra | Potencia **entregada a la red** contra el límite del inversor; no es la misma cifra de arriba |
| Generated today | Energía del día (kWh), proyección con rango y pico |
| Inverter temperature | Actual, máxima y veces/tiempo frenado por calor |
| Gráfico de potencia | Línea solar; red y energía generada, ocultas. Línea punteada = límite. Flechas y calendario cambian de día |
| Segundo gráfico | Temperatura, voltaje o corriente, con el mismo eje de tiempo |
| Solar / Grid / Inverter | Detalle técnico: ahora / pico de hoy |
| Device details | Serie (oculta), firmware, tipo de API y frecuencia de lectura |

Al ver otro día solo cambian los gráficos; las cifras siguen siendo de **ahora**.

**Month y Year**
| Elemento | Qué dice |
|---|---|
| Total | kWh del periodo. Month: promedio por día y comparación con el mes anterior. Year: días registrados |
| Barras | Por día o mes; al hacer clic se abre ese periodo. En Month: contorno = proyección de hoy; punto = falla |
| Tarjetas | Mejor y peor día, pico, tiempo al límite, calor, rendimiento (kWh/kWp), CO₂. Month: días registrados y fallas. Year: mejor mes y totales históricos |

## Estados de la frase (gana el primero)

| Estado | Marca |
|---|---|
| Falla | Rojo (también el texto) |
| Sin lecturas | Amarillo |
| Aviso del inversor | Amarillo |
| Dormido / conectando | Gris |
| Frenado por calor | Naranja |
| Al límite | Blanco |
| Sin producir | Gris |
| Normal | Verde |

## Colores

| Color | Hex | Significa |
|---|---|---|
| Amarillo | `#ffc24d` | Solar y energía. **También:** aviso / sin lecturas |
| Turquesa | `#4fd6c8` | Red eléctrica |
| Naranja | `#ff8f4c` | Inversor y su temperatura. **También:** frenado por calor |
| Lila | `#b8a6ff` | Segunda serie del mismo grupo |
| Rojo rosado | `#ff5f7e` | Falla. **También:** reconectando y hora de una lectura vieja |
| Verde | `#6fdc8c` | Todo bien / en vivo |
| Grises | `#f4f4f4` `#a3a3a3` `#8a8a8a` | Dato / apoyo, picos y límite / secundario |
| Fondos | `#000000` `#0e0e0e` `#262626` | Página / tarjeta / bordes |

## Decisiones pendientes

1. **Colores con doble significado:** amarillo, naranja y rojo. Recomiendo separar los colores de datos de los de estado.
2. **"Sin lecturas":** hoy mezcla amarillo y rojo. Recomiendo uno solo.
3. **Potencia y barra:** miden cosas distintas (paneles / red). ¿Aclararlo o usar una sola?
4. **Primera pantalla en teléfono:** el gráfico queda fuera. ¿Qué debe verse?
5. **Otro día:** ¿cómo separar lo que es "ahora" de lo que es historia?
6. **Jerarquía de las 3 cifras** y lugar para el instrumento de cada tema.
7. **Estado normal:** ¿frase igual de grande que en alerta, o más discreta?
8. **Month y Year:** sin rediseñar; demasiadas tarjetas iguales. ¿Cuáles 3 mandan?
9. **Detalle técnico:** ¿visible o plegado? ¿Dónde va el pie y el CSV, que sale también en Month y Year?
10. **Modo claro** y **tipografía** (con números tabulares).
11. **Estados por diseñar:** cargando, sin datos, error al cargar, dormido.
12. **Dato nuevo "energía perdida por calor":** hay que estimarlo y validarlo con Mohana.

**No romper:** alertas siempre legibles y nunca solo por color; toques de 44 px; debe admitir métricas nuevas (salen de configuración).

## Notas de Beto para el layout (26 nov)

- Tarjetas Solar y Grid: separar «Now» y «Peak today» en dos columnas. En Inverter no funciona igual, porque varias filas no tienen pico (run mode, rated power, running hours).
- Device details: pasa a un **modal** («System» / «Device details») que se abre desde el pie de página. Contiene Inverter (con el ojo para mostrar el número), Firmware, API type, Polling every, y repite los datos del historial (desde cuándo, lecturas, espacio en disco).
- Pie de página, izquierda: texto corto con la frecuencia visible, p. ej. «Updates every 5 s · Recording since 30 Oct · 4 MB», y el enlace al modal.
- Download as CSV: se queda en el pie de página, con un **icono minimalista de descarga** antes del texto.
