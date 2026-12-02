/* Vistas y ejemplos del laboratorio F4-01 (mismo orden que LAB) */
(function(){
const KT=['#Consultas','cap_oct','cap_mes'];
const KQ=(code,grid,cap)=>({crumb:['eh_f401','KQL queryset'],rib:['Run'],v:'sql',tree:KT,code,grid,cap});
const MD=(code,grid,cap)=>({crumb:['sm_captacion_f2a5','DAX query view'],v:'sql',tree:['#Tablas','dim_fecha','dim_oficina','fact_captacion'],code,grid,cap});
window.LABX=[
{s:{nav:'home',crumb:['Microsoft Learn','Guía de estudio DP-600'],v:'raw',html:'<div class="fx-scroll"><table><thead><tr><th>Dominio</th><th class="r">Peso</th><th>Su nivel (1–3)</th></tr></thead><tbody><tr><td>Mantener una solución de analítica</td><td class="r">25–30 %</td><td class="hi">… <i class="fx-n">1</i></td></tr><tr><td>Preparar datos</td><td class="r">45–50 %</td><td>…</td></tr><tr><td>Implementar y gestionar modelos semánticos</td><td class="r">25–30 %</td><td>…</td></tr></tbody></table></div>',cap:'<b>1</b> Califique cada habilidad de la guía (no solo cada dominio): ahí aparecen sus brechas reales.'},
 ex:{t:'priorice por peso',d:'Cómo ordenar su repaso.',out:'Habilidad en 1 dentro de “Preparar datos” (45–50 %) → primero.\nHabilidad en 2 en dominios de 25–30 % → después.\nHabilidades en 3 → solo repaso rápido.'}},
{s:KQ(`let cap_oct = datatable(oficina:string, monto:real) [ … ];
cap_oct
| summarize total = sum(monto), oficinas = count()`,{cols:['total','oficinas'],rows:[['2526.8','4']],num:[0,1]},'datatable crea la tabla dentro de la consulta; summarize agrega.'),
 ex:{t:'las dos mayores',d:'Cambie la última línea.',code:'cap_oct\n| top 2 by monto',out:'Oficina Central  1158.0\nHeredia Centro    533.0'}},
{s:KQ(`cap_mes
| order by mes asc
| serialize
| extend anterior = prev(total)
| extend var_pct = round((total - anterior) / anterior * 100, 2)`,{cols:['mes','total','anterior','var_pct'],rows:[['2026-07','2390.3','',''],['2026-08','2457.1','2390.3','2.79'],['2026-09','2397.7','2457.1','-2.42'],['2026-10','2526.8','2397.7','5.38']],num:[1,2,3]},'serialize fija el orden para que prev() traiga la fila anterior.'),
 ex:{t:'compárelo con DAX y SQL',d:'El mismo cálculo en los tres lenguajes del examen.',out:'KQL: serialize | extend prev(total)\nSQL: LAG(total) OVER (ORDER BY mes)\nDAX: OFFSET ( -1, … ) o DATEADD'}},
{s:MD(`Mes anterior (OFFSET) =
CALCULATE ( [Captación],
    OFFSET ( -1, ALL ( dim_fecha[anio_mes] ), ORDERBY ( dim_fecha[anio_mes] ) ) )`,{cols:['anio_mes','Captación','Mes anterior (OFFSET)'],rows:[['2026-08','2457.1','2390.3'],['2026-09','2397.7','2457.1'],['2026-10','2526.8','2397.7']],num:[1,2]},'Mismo resultado que DATEADD, pero sobre cualquier columna ordenada.'),
 ex:{t:'INDEX para el primer mes',d:'Traer siempre el primer mes del año.',code:'Primer mes = CALCULATE ( [Captación],\n    INDEX ( 1, ALLSELECTED ( dim_fecha[anio_mes] ), ORDERBY ( dim_fecha[anio_mes] ) ) )',out:'Con anio = 2026 seleccionado: 2 261,6 (enero 2026) en todas las filas.'}},
{s:MD(`Captación 3M =
CALCULATE ( [Captación],
    WINDOW ( -2, REL, 0, REL, ALL ( dim_fecha[anio_mes] ), ORDERBY ( dim_fecha[anio_mes] ) ) )`,{cols:['anio_mes','Captación','Captación 3M'],rows:[['2026-08','2457.1','7164.5'],['2026-09','2397.7','7245.1'],['2026-10','2526.8','7381.6']],num:[1,2]},'La ventana suma el mes actual y los dos anteriores.'),
 ex:{t:'promedio móvil',d:'Divida entre la cantidad de meses de la ventana.',code:'Promedio 3M = DIVIDE ( [Captación 3M], 3 )',out:'2026-10: 2 460,5'}},
{s:MD(`Captación 3M =
IF ( ISINSCOPE ( dim_fecha[anio_mes] ),
    CALCULATE ( [Captación],
        WINDOW ( -2, REL, 0, REL, ALL ( dim_fecha[anio_mes] ), ORDERBY ( dim_fecha[anio_mes] ) ) ) )`,{cols:['anio_mes','Captación 3M'],rows:[['2026-09','7245.1'],['2026-10','7381.6'],['Total','']],num:[1]},'En el total ya no aparece una cifra engañosa.'),
 ex:{t:'HASONEVALUE en un título',d:'Título dinámico para una tarjeta.',code:'Título = IF ( HASONEVALUE ( dim_oficina[oficina] ),\n    "Captación de " & VALUES ( dim_oficina[oficina] ), "Captación de todas las oficinas" )',out:'Con Heredia seleccionada: “Captación de Heredia Centro”.'}},
{s:{crumb:['sm_captacion_f2a5','Reporte'],rib:['Modeling › New parameter › Fields|1','Format › Dynamic|2'],v:'pane',lt:'Parámetro de campo',left:['*Captación|1','*Captación 3M|1','*Participación %|1'],right:'<div class="fx-modal"><div class="fx-f"><label>Formato dinámico de Captación</label><div class="fx-in hi"><span>IF ( [Captación] &gt;= 1000, "#,0.0,\' mil M\'", "#,0.0\' M\'" )</span><i class="fx-n">2</i></div></div></div>',cap:'<b>1</b> El parámetro de campo crea un segmentador para elegir la medida. <b>2</b> La cadena de formato dinámica cambia la presentación, no el valor.'},
 ex:{t:'lea el resultado',d:'Con el formato dinámico.',out:'Octubre 2026 total: 2,5 mil M · Cartago: 369,5 M\nEl valor sigue siendo numérico: se puede ordenar y sumar.'}},
{s:{crumb:['DACD-Lab-SuNombre'],rib:['Lineage view','Impact analysis|1'],v:'lineage',nodes:[['lh_f2a5|1','Lakehouse'],['SQL analytics endpoint','lh_f2a5'],['sm_captacion_f2a5|2','Modelo semántico'],['Reporte captación|2','Reporte']],cap:'<b>1</b> Abra <b>Impact analysis</b> del lakehouse. <b>2</b> Aparecen el modelo y el reporte que dependen de él.'},
 ex:{t:'notifique antes de cambiar',d:'Desde el panel de análisis de impacto.',out:'“Notify contacts”: mensaje a los dueños de los elementos dependientes.\nEjemplo: “El jueves cambia el tipo de la columna monto_millones en fact_captacion.”'}},
{s:[{crumb:['Power BI Desktop','Guardar como'],v:'lake',name:'captacion_f401/',tables:[],files:['📁 captacion.Report|1','   definition.pbir','📁 captacion.SemanticModel|1','   definition/ (TMDL)','captacion.pbip'],cap:'<b>1</b> El proyecto .pbip separa reporte y modelo en carpetas de texto, listas para Git.'},
    {crumb:['DACD-Lab-SuNombre','Workspace settings'],v:'settings',tabs:['General','License info|2'],on:'License info',body:[['Connection link (XMLA)','powerbi://api.powerbi.com/v1.0/myorg/DACD-Lab-SuNombre|2'],['Uso','SSMS, Tabular Editor, scripts de despliegue']],cap:'<b>2</b> La cadena XMLA se pega como servidor en SSMS (modo lectura en el laboratorio).'}],
 ex:{t:'.pbit y .pbids',d:'Dos archivos reutilizables más.',out:'.pbit: Archivo › Exportar › Plantilla de Power BI (sin datos).\n.pbids: en la página del warehouse o lakehouse, opción para descargar un archivo de conexión para Power BI Desktop.'}},
{s:{nav:'home',crumb:['Evaluación de práctica DP-600'],v:'raw',html:'<div class="fx-tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fx-tile hi" style="display:grid">Evaluación de práctica<small style="color:var(--soft)">aka.ms/DP600-PA · resultado por dominio</small><i class="fx-n">1</i></div><div class="fx-tile" style="display:grid"><b>Plan de estudio</b><small style="color:var(--soft)">2 o 3 semanas · brechas primero</small></div><div class="fx-tile" style="display:grid"><b>Hoja Seguimiento</b><small style="color:var(--soft)">F4-01 · Estado: <span class="hi">Completado <i class="fx-n">2</i></span></small></div></div>',cap:'<b>1</b> Haga la evaluación de práctica oficial. <b>2</b> Registre el resultado y el plan.'},
 ex:{t:'ejemplo de plan',d:'Tres semanas.',out:'Semana 1: KQL y DAX de ventana (brechas en 1).\nSemana 2: ciclo de vida (.pbip, XMLA, pipelines) y seguridad.\nSemana 3: simulacro del F4-02 y repaso de errores.'}}
];
})();
