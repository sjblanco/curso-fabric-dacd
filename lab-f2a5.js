/* Vistas y ejemplos del laboratorio F2A-05 (mismo orden que LAB) */
(function(){
const TR=['#Tablas','dim_fecha','dim_oficina','fact_captacion','#Medidas','Captación'];
const Q=(code,grid,cap,extra)=>Object.assign({crumb:['sm_captacion_f2a5','DAX query view'],rib:['Run'],v:'sql',tree:TR,code,grid,cap},extra||{});
const VAR=`Var vs mes anterior =
VAR actual = [Captación]
VAR anterior =
    CALCULATE ( [Captación], DATEADD ( dim_fecha[fecha], -1, MONTH ) )
RETURN
    DIVIDE ( actual - anterior, anterior )`;
const YTD=`Captación YTD = CALCULATE ( [Captación], DATESYTD ( dim_fecha[fecha] ) )
YTD año anterior = CALCULATE ( [Captación YTD], SAMEPERIODLASTYEAR ( dim_fecha[fecha] ) )
Crecimiento YTD = DIVIDE ( [Captación YTD] - [YTD año anterior], [YTD año anterior] )`;
const SC=`EVALUATE
SUMMARIZECOLUMNS (
    dim_oficina[oficina],
    TREATAS ( { 2026 }, dim_fecha[anio] ),
    "Captacion", [Captación],
    "Ranking", [Ranking oficina],
    "Promedio", [Promedio mensual]
)
ORDER BY [Captacion] DESC`;
const M10=(cols,rows)=>({cols:['oficina'].concat(cols),rows,num:cols.map((c,i)=>i+1)});
window.LABX=[
{s:{crumb:['DACD-Lab-SuNombre','nb_f2a5'],v:'nb',lh:'lh_f2a5',cells:[['# Pegue y ejecute el script de práctica','88 49370.0',1]],cap:'<b>1</b> Se crean <b>dim_oficina</b>, <b>dim_fecha</b> (730 días) y <b>fact_captacion</b> (4 oficinas × 22 meses).'},
 ex:{t:'revise la tabla de fechas',d:'Confirme que no tiene huecos.',code:'spark.sql("SELECT MIN(fecha), MAX(fecha), COUNT(*), COUNT(DISTINCT fecha) FROM dim_fecha").show()',out:'2025-01-01 · 2026-12-31 · 730 · 730\nContinua y sin duplicados: lista para marcarse como tabla de fechas.'}},
{s:[{crumb:['lh_f2a5','New semantic model'],rib:['New semantic model|1'],v:'pane',lt:'Seleccione las tablas',left:['*dim_fecha|1','*dim_oficina|1','*fact_captacion|1'],right:'<div class="fx-modal"><div class="fx-f"><label>Nombre</label><div class="fx-in hi"><span>sm_captacion_f2a5</span><i class="fx-n">1</i></div></div><div style="justify-self:end"><span class="fx-b pri">Confirmar</span></div></div>',cap:'<b>1</b> Modelo Direct Lake con las tres tablas.'},
    {crumb:['sm_captacion_f2a5','Model view'],rib:['Open data model','Mark as date table|3'],v:'diagram',link:'*—1',boxes:[['dim_oficina|2','oficina_id · uno'],['fact_captacion','varios · dirección única'],['dim_fecha|3','fecha · tabla de fechas']],cap:'<b>2</b> Relaciones de varios a uno, dirección única. <b>3</b> Marque <b>dim_fecha</b> como tabla de fechas con la columna fecha.'}],
 ex:{t:'¿por qué dirección única?',d:'Piense qué filtra a qué.',out:'Las dimensiones filtran los hechos. Una relación bidireccional haría que los hechos filtren las dimensiones: más costo y posibles ambigüedades.'}},
{s:Q('EVALUATE ROW ( "Total", [Captación] )',{cols:['[Total]'],rows:[['49370.0']],num:[0]},'Medida <b>Captación</b> creada en fact_captacion. Sin filtros devuelve el total de los 22 meses.'),
 ex:{t:'documente la medida',d:'Agregue descripción y carpeta de visualización.',out:'Descripción: “Suma de captación mensual en millones de colones.”\nCarpeta: Base\nLa descripción aparece al pasar el cursor y la usan Copilot y los agentes de datos.'}},
{s:Q(`EVALUATE
CALCULATETABLE (
    SUMMARIZECOLUMNS ( dim_oficina[oficina], "Captacion", [Captación], "Part", [Participación %] ),
    dim_fecha[anio_mes] = "2026-10" )
ORDER BY [Captacion] DESC`,M10(['Captacion','Part'],[['Oficina Central','1158.0','0.4583'],['Heredia Centro','533.0','0.2109'],['Alajuela Centro','466.3','0.1845'],['Cartago Centro','369.5','0.1462']]),'ALL quita el filtro de oficina pero conserva el de octubre: el denominador es 2 526,8.'),
 ex:{t:'compare ALL con ALLSELECTED',d:'Si el usuario filtra solo la región Central en un segmentador…',out:'ALL(dim_oficina): divide entre las 4 oficinas (2 526,8).\nALLSELECTED(dim_oficina): divide entre lo seleccionado (Central + Heredia = 1 691,0); Central sería 68,5 %.'}},
{s:Q(VAR+'\n\n-- prueba\nEVALUATE CALCULATETABLE ( SUMMARIZECOLUMNS ( dim_oficina[oficina], "Var", [Var vs mes anterior] ), dim_fecha[anio_mes] = "2026-10" )',M10(['Var'],[['Oficina Central','0.0760'],['Heredia Centro','0.1369'],['Alajuela Centro','-0.0730'],['Cartago Centro','0.0566']]),'Con variables, cada parte se calcula una vez y la fórmula se lee de arriba hacia abajo. Total: +5,38 %.'),
 ex:{t:'variación contra el año anterior',d:'Cambie una sola línea.',code:'VAR anterior = CALCULATE ( [Captación], SAMEPERIODLASTYEAR ( dim_fecha[fecha] ) )',out:'Oct 2026 vs oct 2025: Central +7,35 % · Heredia +14,43 % · Alajuela +17,19 % · Cartago +18,89 %'}},
{s:Q(YTD,{cols:['anio_mes','Captación YTD','YTD año anterior','Crecimiento YTD'],rows:[['2026-10','23739.8','20927.4','0.1344']],num:[1,2,3]},'Con el filtro en 2026-10 se comparan enero–octubre de ambos años.'),
 ex:{t:'vea el error de periodos distintos',d:'Filtre anio = 2026 en lugar de 2026-10.',out:'YTD 2026 = 23 739,8 (datos hasta octubre)\nYTD año anterior = 25 630,2 (¡todo 2025!)\nCrecimiento = −7,4 %: falso. Compare siempre periodos equivalentes.'}},
{s:Q(`Ranking oficina = RANKX ( ALL ( dim_oficina[oficina] ), [Captación] )
Promedio mensual = AVERAGEX ( VALUES ( dim_fecha[anio_mes] ), [Captación] )`,M10(['Captacion','Ranking','Promedio'],[['Oficina Central','10597.1','1','1059.7'],['Heredia Centro','4917.5','2','491.8'],['Alajuela Centro','4709.9','3','471.0'],['Cartago Centro','3515.3','4','351.5']]),'Resultados con anio = 2026. AVERAGEX ignora noviembre y diciembre porque no tienen datos (vacío).'),
 ex:{t:'evite rankings en el total',d:'En la fila de total, RANKX devuelve 1 y confunde.',code:'Ranking oficina =\nIF ( ISINSCOPE ( dim_oficina[oficina] ),\n     RANKX ( ALL ( dim_oficina[oficina] ), [Captación] ) )',out:'El total queda en blanco; cada oficina conserva su posición.'}},
{s:Q(SC,M10(['Captacion','Ranking','Promedio'],[['Oficina Central','10597.1','1','1059.7'],['Heredia Centro','4917.5','2','491.8'],['Alajuela Centro','4709.9','3','471.0'],['Cartago Centro','3515.3','4','351.5']]),'La consulta valida las tres medidas a la vez. Guárdela como prueba del modelo.'),
 ex:{t:'pruebe una medida sin crearla',d:'DEFINE MEASURE vive solo en la consulta.',code:'DEFINE MEASURE fact_captacion[Region Central] =\n    CALCULATE ( [Captación], dim_oficina[region] = "Central" )\nEVALUATE CALCULATETABLE ( ROW ( "Central", [Region Central] ), dim_fecha[anio] = 2026 )',out:'Central = 15 514,6 (Oficina Central + Heredia Centro)'}},
{s:[{crumb:['sm_captacion_f2a5','Reporte'],rib:['View › Performance analyzer|1','Start recording|1','Refresh visuals'],v:'report',title:'Captación por oficina (2026)',bars:[['Oficina Central',10597.1,'10 597,1'],['Heredia Centro',4917.5,'4 917,5'],['Alajuela Centro',4709.9,'4 709,9'],['Cartago Centro',3515.3,'3 515,3']],fields:['*oficina','*Captación','Ranking oficina','Promedio mensual'],cap:'<b>1</b> <b>Performance analyzer › Start recording › Refresh visuals</b>: cada visual muestra el tiempo de la consulta DAX y del dibujo.'},
    {crumb:['lh_f2a5','nb_f2a5'],v:'nb',lh:'lh_f2a5',cells:[['spark.createDataFrame([("2026-11-30", 1, 1200.0)], "fecha string, oficina_id int, monto_millones double") \\\n  .selectExpr("to_date(fecha) AS fecha", "oficina_id", "monto_millones") \\\n  .write.mode("append").saveAsTable("fact_captacion")','',2]],cap:'<b>2</b> Agregue noviembre para Oficina Central; actualice el modelo (o espere la actualización automática): el total pasa a 50 570,0 sin recargar datos (framing).'}],
 ex:{t:'interprete el Performance analyzer',d:'Ejemplo de lectura de tiempos.',out:'DAX query 35 ms · Visual display 120 ms · Other 400 ms\nEl cuello de botella no es DAX: hay demasiados visuales esperando en la página.\n(Sus tiempos reales variarán.)'}},
{s:{nav:'home',crumb:['Microsoft Learn','Logros'],v:'raw',html:'<div class="fx-tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fx-tile hi" style="display:grid">🏆 Trofeo del módulo<small style="color:var(--soft)">Optimize semantic model performance</small><i class="fx-n">1</i></div><div class="fx-tile" style="display:grid"><b>Hoja Seguimiento</b><small style="color:var(--soft)">F2A-05 · Estado: <span class="hi">Completado <i class="fx-n">2</i></span></small></div></div>',cap:'<b>1</b> Trofeo en Learn. <b>2</b> Evidencia en la hoja Seguimiento.'},
 ex:{t:'autoevalúese',d:'Antes de cerrar, explique con sus palabras:',out:'1. Qué hace CALCULATE con el contexto de filtro.\n2. Por qué la tabla de fechas debe ser continua y marcada.\n3. Qué es el framing de Direct Lake.'}}
];
})();
