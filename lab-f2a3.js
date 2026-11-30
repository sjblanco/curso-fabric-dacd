/* Vistas y ejemplos del laboratorio F2A-03 (mismo orden que LAB) */
(function(){
const NETO=`SELECT o.oficina,
       SUM(CASE WHEN f.tipo = 'Depósito' THEN f.monto ELSE -f.monto END) AS saldo_neto,
       COUNT(*) AS movimientos
FROM dbo.fact_movimientos AS f
JOIN dbo.dim_oficina AS o ON o.oficina_id = f.oficina_id
GROUP BY o.oficina
ORDER BY saldo_neto DESC;`;
const CTE=`WITH neto_dia AS (
  SELECT fecha,
         SUM(CASE WHEN tipo = 'Depósito' THEN monto ELSE -monto END) AS neto
  FROM dbo.fact_movimientos
  GROUP BY fecha
)
SELECT fecha, neto,
       SUM(neto) OVER (ORDER BY fecha) AS acumulado,
       neto - LAG(neto) OVER (ORDER BY fecha) AS vs_dia_anterior
FROM neto_dia
ORDER BY fecha;`;
const TOP=`WITH dep AS (
  SELECT o.oficina, f.mov_id, f.monto,
         ROW_NUMBER() OVER (PARTITION BY o.oficina
                            ORDER BY f.monto DESC, f.mov_id) AS n
  FROM dbo.fact_movimientos AS f
  JOIN dbo.dim_oficina AS o ON o.oficina_id = f.oficina_id
  WHERE f.tipo = 'Depósito'
)
SELECT oficina, mov_id, monto FROM dep WHERE n = 1 ORDER BY oficina;`;
const VISTA=`CREATE VIEW dbo.vw_neto_oficina_dia AS
SELECT f.fecha, o.oficina,
       SUM(CASE WHEN f.tipo = 'Depósito' THEN f.monto ELSE -f.monto END) AS saldo_neto
FROM dbo.fact_movimientos AS f
JOIN dbo.dim_oficina AS o ON o.oficina_id = f.oficina_id
GROUP BY f.fecha, o.oficina;
GO
SELECT oficina, saldo_neto FROM dbo.vw_neto_oficina_dia
WHERE fecha = '2026-11-29' ORDER BY saldo_neto DESC;`;
const PROC=`CREATE TABLE dbo.resumen_diario AS
SELECT * FROM dbo.vw_neto_oficina_dia WHERE 1 = 0;
GO
CREATE PROCEDURE dbo.usp_cargar_resumen @fecha DATE
AS
BEGIN
  DELETE FROM dbo.resumen_diario WHERE fecha = @fecha;
  INSERT INTO dbo.resumen_diario
  SELECT * FROM dbo.vw_neto_oficina_dia WHERE fecha = @fecha;
END;
GO
EXEC dbo.usp_cargar_resumen '2026-11-29';
EXEC dbo.usp_cargar_resumen '2026-11-29';
SELECT COUNT(*) AS filas FROM dbo.resumen_diario;`;
const T=['#Schemas','dbo','dim_oficina','fact_movimientos'];
window.LABX=[
{s:{crumb:['DACD-Lab-SuNombre','wh_f2a3'],rib:['New SQL query|1','Run|2'],v:'sql',tree:T,code:'-- Pegue aquí el script de práctica\nSELECT COUNT(*) AS filas FROM dbo.fact_movimientos;',grid:{cols:['filas'],rows:[['36']],num:[0]},cap:'<b>1</b> Consulta nueva en el warehouse <b>wh_f2a3</b>. <b>2</b> Ejecute el script y verifique las 36 filas.'},
 ex:{t:'revise los tipos de datos',d:'Antes de analizar, confirme cómo quedaron las columnas.',code:"SELECT COLUMN_NAME, DATA_TYPE\nFROM INFORMATION_SCHEMA.COLUMNS\nWHERE TABLE_NAME = 'fact_movimientos';",out:'mov_id int · fecha date · oficina_id int · tipo varchar · monto decimal\nSi monto quedara como texto, SUM fallaría: los tipos se definen al crear la tabla.'}},
{s:{crumb:['wh_f2a3','SQL query 1'],rib:['Run|1','Save as view'],v:'sql',tree:T,code:NETO,grid:{cols:['oficina','saldo_neto','movimientos'],rows:[['Oficina Central','1140000','12'],['Alajuela Centro','990000','8'],['Heredia Centro','270000','8'],['Cartago Centro','-460000','8']],num:[1,2]},msg:'(4 filas)',cap:'<b>1</b> CASE resta los retiros. Cartago Centro queda en negativo.'},
 ex:{t:'agregue depósitos y retiros por separado',d:'Muestre las dos columnas además del neto, con agregación condicional.',code:"SUM(CASE WHEN f.tipo = 'Depósito' THEN f.monto ELSE 0 END) AS depositos,\nSUM(CASE WHEN f.tipo = 'Retiro'   THEN f.monto ELSE 0 END) AS retiros",out:'Cartago Centro: depósitos 260 000 · retiros 720 000 → neto −460 000.'}},
{s:{crumb:['wh_f2a3','SQL query 1'],v:'sql',tree:T,code:NETO.replace('ORDER BY','HAVING SUM(CASE WHEN f.tipo = \'Depósito\' THEN f.monto ELSE -f.monto END) < 0\nORDER BY'),grid:{cols:['oficina','saldo_neto','movimientos'],rows:[['Cartago Centro','-460000','8']],num:[1,2]},msg:'(1 fila)',cap:'HAVING filtra el grupo después de agregar. En HAVING se repite la expresión: el alias saldo_neto todavía no existe.'},
 ex:{t:'compare con WHERE',d:'¿Qué pasa si intenta WHERE saldo_neto < 0?',out:'Error: nombre de columna no válido “saldo_neto”.\nWHERE se evalúa antes del SELECT y del GROUP BY: no conoce el alias ni los totales.'}},
{s:{crumb:['wh_f2a3','SQL query 2'],v:'sql',tree:T,code:CTE,grid:{cols:['fecha','neto','acumulado','vs_dia_anterior'],rows:[['2026-11-26','920000','920000','NULL'],['2026-11-27','40000','960000','-880000'],['2026-11-28','20000','980000','-20000'],['2026-11-29','960000','1940000','940000']],num:[1,2,3]},msg:'(4 filas)',cap:'La CTE <b>neto_dia</b> se lee como una tabla. El primer día no tiene anterior: LAG devuelve NULL.'},
 ex:{t:'promedio móvil de 3 días',d:'Agregue una columna que suavice la serie.',code:'AVG(neto) OVER (ORDER BY fecha\n               ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS prom_3d',out:'26: 920 000 · 27: 480 000 · 28: 326 667 · 29: 340 000'}},
{s:{crumb:['wh_f2a3','SQL query 3'],v:'sql',tree:T,code:TOP,grid:{cols:['oficina','mov_id','monto'],rows:[['Alajuela Centro','33','300000'],['Cartago Centro','9','100000'],['Heredia Centro','5','300000'],['Oficina Central','1','300000']],num:[1,2]},msg:'(4 filas)',cap:'ROW_NUMBER numera dentro de cada oficina; el desempate por mov_id hace el resultado estable.'},
 ex:{t:'¿y si quiere todos los empates?',d:'La Oficina Central tiene dos depósitos de 300 000 (mov 1 y 3). Cambie la función.',code:'RANK() OVER (PARTITION BY o.oficina ORDER BY f.monto DESC) AS n',out:'Con RANK, los movimientos 1 y 3 reciben n = 1: la Oficina Central devuelve dos filas.'}},
{s:{crumb:['wh_f2a3','Views','vw_neto_oficina_dia'],rib:['Save as view|1'],v:'sql',tree:['#Schemas','dbo','fact_movimientos','#Views','vw_neto_oficina_dia|1'],code:VISTA,grid:{cols:['oficina','saldo_neto'],rows:[['Alajuela Centro','550000'],['Oficina Central','380000'],['Heredia Centro','70000'],['Cartago Centro','-40000']],num:[1]},msg:'(4 filas)',cap:'<b>1</b> La vista aparece en <b>Views</b>. Quien la consulta no necesita conocer el CASE.'},
 ex:{t:'dé acceso solo a la vista',d:'Un usuario de negocio debe ver el neto, no los movimientos individuales.',code:'GRANT SELECT ON dbo.vw_neto_oficina_dia TO [usuario@bp.fi.cr];',out:'El usuario consulta la vista sin permiso sobre fact_movimientos.\n(En el laboratorio, solo lea el ejemplo: no otorgue permisos reales.)'}},
{s:{crumb:['wh_f2a3','Stored procedures','usp_cargar_resumen'],v:'sql',tree:['#Schemas','dbo','resumen_diario','#Stored procedures','usp_cargar_resumen|1'],code:PROC,grid:{cols:['filas'],rows:[['4']],num:[0]},msg:'Ejecutado dos veces: siguen 4 filas (proceso idempotente).',cap:'<b>1</b> El procedimiento borra la fecha y la vuelve a cargar: ejecutarlo dos veces no duplica.'},
 ex:{t:'llámelo desde un pipeline',d:'Así se automatiza el cierre diario.',out:'Pipeline › actividad Stored procedure › warehouse wh_f2a3 › usp_cargar_resumen\nParámetro @fecha = @formatDateTime(adddays(utcNow(),-1),\'yyyy-MM-dd\')'}},
{s:{crumb:['wh_f2a3','Visual query 1'],rib:['New visual query|1','View SQL|3'],v:'diagram',link:'⟗',boxes:[['fact_movimientos|1','tabla'],['dim_oficina|1','Merge por oficina_id'],['Group by|2','provincia · Sum de monto']],grid:{cols:['provincia','monto'],rows:[['San José','1560000'],['Alajuela','1290000'],['Cartago','980000'],['Heredia','970000']],num:[1]},cap:'<b>1</b> Arrastre y combine. <b>2</b> Agrupe por provincia. <b>3</b> <b>View SQL</b> muestra la consulta generada.'},
 ex:{t:'note la diferencia',d:'El editor visual sumó el monto sin distinguir el tipo.',out:'Es volumen bruto (depósitos + retiros = 4 800 000 en total), no saldo neto.\nPara lógica condicional como el CASE, el editor SQL es más claro.'}},
{s:[{crumb:['wh_f2a3','Settings'],v:'settings',tabs:['About','SQL endpoint|1','Sensitivity label'],on:'SQL endpoint',body:[['SQL connection string','xxxxxxxx.datawarehouse.fabric.microsoft.com|1'],['Autenticación','Microsoft Entra MFA']],cap:'<b>1</b> Copie la cadena de conexión y úsela como <b>Server name</b> en SSMS.'},
    {crumb:['wh_f2a3','SQL query 4'],v:'sql',tree:['#Schemas','dbo','queryinsights','exec_requests_history'],code:'SELECT TOP 5 start_time, total_elapsed_time_ms, command\nFROM queryinsights.exec_requests_history\nORDER BY start_time DESC;',grid:{cols:['start_time','total_elapsed_time_ms','command'],rows:[['2026-11-30 10:42','412','EXEC dbo.usp_cargar_resumen…'],['2026-11-30 10:40','655','WITH dep AS (…'],['2026-11-30 10:37','388','WITH neto_dia AS (…']],num:[1]},cap:'queryinsights guarda las consultas recientes con su duración. Los valores reales variarán.'}],
 ex:{t:'busque las consultas más lentas',d:'Ordene por duración en lugar de fecha.',code:'SELECT TOP 3 total_elapsed_time_ms, command\nFROM queryinsights.exec_requests_history\nORDER BY total_elapsed_time_ms DESC;',out:'Con datos tan pequeños todas tardan menos de un segundo; en producción, esta consulta señala qué optimizar.'}},
{s:{nav:'home',crumb:['Microsoft Learn','Logros'],v:'raw',html:'<div class="fx-tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fx-tile hi" style="display:grid">🏆 Trofeos de los módulos<small style="color:var(--soft)">Query a data warehouse · Transform data using T-SQL</small><i class="fx-n">1</i></div><div class="fx-tile" style="display:grid"><b>Hoja Seguimiento</b><small style="color:var(--soft)">F2A-03 · Estado: <span class="hi">Completado <i class="fx-n">2</i></span></small></div></div>',cap:'<b>1</b> Los dos trofeos en Learn. <b>2</b> Evidencia en la hoja Seguimiento.'},
 ex:{t:'autoevalúese',d:'Antes de cerrar, explique con sus palabras:',out:'1. Por qué HAVING y no WHERE para filtrar totales.\n2. Cuándo una vista y cuándo un procedimiento.\n3. Qué hace ROW_NUMBER con PARTITION BY.'}}
];
})();
