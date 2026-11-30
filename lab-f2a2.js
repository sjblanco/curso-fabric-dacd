/* Vistas y ejemplos del laboratorio F2A-02 (mismo orden que LAB) */
(function(){
const BRZ=`from pyspark.sql import functions as F
archivo = "movimientos_20261128.csv"
b = (spark.read.option("header", True).csv(f"Files/aterrizaje/{archivo}")
       .withColumn("fecha_carga", F.current_timestamp())
       .withColumn("archivo_origen", F.lit(archivo)))
b.write.mode("append").format("delta").saveAsTable("bronze_movimientos")
spark.read.table("bronze_movimientos").count()`;
const PLATA=`def a_plata(df):
    d = (df.withColumn("oficina", F.initcap(F.trim("oficina")))
           .withColumn("id_mov", F.col("id_mov").cast("int"))
           .withColumn("fecha", F.to_date("fecha"))
           .withColumn("monto", F.col("monto").cast("decimal(18,2)"))
           .drop("fecha_carga", "archivo_origen")
           .dropDuplicates(["id_mov"]))
    validos = d.filter(F.col("monto") > 0)
    rechazos = d.filter(F.col("monto").isNull() | (F.col("monto") <= 0))
    return validos, rechazos

v, r = a_plata(spark.read.table("bronze_movimientos"))
v.write.mode("overwrite").format("delta").saveAsTable("silver_movimientos")
r.write.mode("append").format("delta").saveAsTable("silver_rechazos")
v.count(), r.count()`;
const MERGE=`from delta.tables import DeltaTable
nuevos = spark.read.table("bronze_movimientos") \\
    .filter(F.col("archivo_origen") == "movimientos_20261129.csv")
v2, r2 = a_plata(nuevos)
(DeltaTable.forName(spark, "silver_movimientos").alias("t")
   .merge(v2.alias("s"), "t.id_mov = s.id_mov")
   .whenMatchedUpdateAll()
   .whenNotMatchedInsertAll()
   .execute())
spark.read.table("silver_movimientos").count()`;
window.LABX=[
{s:{crumb:['DACD-Lab-SuNombre','lh_medallion'],rib:['Get data ▾ › Upload files|2','Open notebook › New notebook|3'],v:'lake',name:'lh_medallion',tables:[],files:['📁 aterrizaje|1','  movimientos_20261128.csv|2'],cap:'<b>1</b> Carpeta <b>aterrizaje</b>. <b>2</b> Suba el archivo del día 1. <b>3</b> Cree el notebook <b>nb_medallion</b>.'},
 ex:{t:'decida su convención de nombres',d:'En este laboratorio usará un solo lakehouse con prefijos. Escriba cómo lo haría con un lakehouse por capa y qué cambiaría en el código.',out:'Un solo lakehouse: bronze_movimientos, silver_movimientos, gold_neto_oficina.\nPor capa: lh_bronze.movimientos, lh_silver.movimientos, lh_gold.neto_oficina (los tres lakehouses adjuntos al notebook).\nVentaja de separar: permisos distintos por capa.'}},

{s:{crumb:['lh_medallion','nb_medallion'],v:'nb',lh:'lh_medallion',cells:[[BRZ,'10',1]],cap:'<b>1</b> Todo se lee como texto y se anexa con <b>fecha_carga</b> y <b>archivo_origen</b>. Bronce tiene 10 filas, errores incluidos.'},
 ex:{t:'vea los errores en bronce',d:'Muestre las filas problemáticas tal como quedaron en bronce.',code:"spark.read.table(\"bronze_movimientos\") \\\n  .filter(\"monto = 'N/D' OR monto LIKE '-%' OR oficina LIKE ' %' OR id_mov = '5'\") \\\n  .select(\"id_mov\", \"oficina\", \"monto\").show()",out:'id_mov 5 aparece dos veces\nid_mov 6 con oficina “ cartago centro ”\nid_mov 7 con monto N/D\nid_mov 8 con monto -50000\nBronce los conserva: son la evidencia de lo que llegó.'}},

{s:{crumb:['lh_medallion','nb_medallion'],v:'nb',lh:'lh_medallion',cells:[[PLATA,'(7, 2)',1]],cap:'<b>1</b> Plata estandariza, convierte tipos y quita duplicados: 7 movimientos válidos y 2 rechazos (7 por N/D y 8 por negativo).'},
 ex:{t:'revise los rechazos',d:'Consulte la tabla de rechazos y redacte el mensaje para el dueño de los datos.',code:'spark.read.table("silver_rechazos").select("id_mov", "oficina", "monto").show()',out:'id_mov 7 · Cartago Centro · null (llegó N/D)\nid_mov 8 · Oficina Central · -50000\nMensaje: “Dos movimientos del 28/11 no pasaron validación; favor confirmar los montos.”'}},

{s:{crumb:['lh_medallion','Files','aterrizaje'],rib:['Upload files|1','Run cell|2'],v:'lake',name:'lh_medallion',tables:['bronze_movimientos','silver_movimientos','silver_rechazos'],files:['📁 aterrizaje','  movimientos_20261128.csv','  movimientos_20261129.csv|1'],msg:'bronze_movimientos: 14 filas (10 + 4)',cap:'<b>1</b> Suba el archivo del día 2. <b>2</b> Ejecute la celda de bronce con archivo = "movimientos_20261129.csv".'},
 ex:{t:'¿por qué no sobrescribir bronce?',d:'Explique qué perdería si la carga de bronce usara mode("overwrite").',out:'Perdería el día 1: bronce quedaría solo con 4 filas.\nYa no podría reprocesar ni demostrar qué llegó el 28/11.\nBronce siempre se anexa.'}},

{s:{crumb:['lh_medallion','nb_medallion'],v:'nb',lh:'lh_medallion',cells:[[MERGE,'10',1],['spark.read.table("silver_movimientos").filter("id_mov IN (3, 7)").select("id_mov","monto").show()','+------+---------+\n|id_mov|    monto|\n+------+---------+\n|     3|175000.00|\n|     7| 60000.00|\n+------+---------+']],cap:'<b>1</b> MERGE actualiza el 3, inserta el 7 (antes rechazado) y los nuevos 10 y 11: plata queda con 10 movimientos, sin duplicados.'},
 ex:{t:'compruebe la idempotencia',d:'Ejecute la misma celda de MERGE una segunda vez y cuente de nuevo.',out:'Sigue en 10 filas: los 4 movimientos ya existen y solo se “actualizan” con los mismos valores.\nSi hubiera usado append, ahora tendría duplicados.'}},

{s:{crumb:['lh_medallion','nb_medallion'],v:'nb',lh:'lh_medallion',cells:[['s = spark.read.table("silver_movimientos")\ng = (s.withColumn("signo", F.when(F.col("tipo") == "Depósito", 1).otherwise(-1))\n      .groupBy("oficina")\n      .agg(F.sum(F.col("monto") * F.col("signo")).alias("saldo_neto"),\n           F.count("*").alias("movimientos")))\ng.write.mode("overwrite").format("delta").saveAsTable("gold_neto_oficina")\ng.orderBy(F.desc("saldo_neto")).show()','+---------------+----------+-----------+\n|        oficina|saldo_neto|movimientos|\n+---------------+----------+-----------+\n| Heredia Centro| 345000.00|          3|\n|Oficina Central| 200000.00|          3|\n|Alajuela Centro| 200000.00|          2|\n| Cartago Centro|  60000.00|          2|\n+---------------+----------+-----------+',1]],cap:'<b>1</b> Oro: saldo neto por oficina, recalculado completo (overwrite). Total: 805 000.'},
 ex:{t:'un oro por día',d:'Cree un segundo oro con el saldo neto por oficina y fecha.',code:'(s.withColumn("signo", F.when(F.col("tipo") == "Depósito", 1).otherwise(-1))\n  .groupBy("fecha", "oficina")\n  .agg(F.sum(F.col("monto") * F.col("signo")).alias("saldo_neto"))\n  .write.mode("overwrite").format("delta").saveAsTable("gold_neto_oficina_dia"))',out:'28/11: Oficina Central 300 000 · Heredia Centro 95 000 · Alajuela Centro 200 000 · Cartago Centro 60 000\n29/11: Oficina Central −100 000 · Heredia Centro 250 000\n(Las correcciones del 3 y el 7 cuentan en el 28/11, su fecha original.)'}},

{s:{crumb:['lh_medallion','nb_medallion'],v:'nb',lh:'lh_medallion',cells:[['spark.sql("DESCRIBE HISTORY silver_movimientos").select("version", "operation").show()','+-------+--------------------------------+\n|version|operation                       |\n+-------+--------------------------------+\n|      1|MERGE                           |\n|      0|CREATE OR REPLACE TABLE AS SELECT|\n+-------+--------------------------------+',1],['spark.read.option("versionAsOf", 0).table("silver_movimientos").filter("id_mov = 3").select("monto").show()','150000.00']],cap:'<b>1</b> Delta guarda cada versión: antes del MERGE, el movimiento 3 valía 150 000.'},
 ex:{t:'compare dos versiones',d:'Encuentre qué filas cambiaron o se agregaron entre la versión 0 y la 1.',code:'v0 = spark.read.option("versionAsOf", 0).table("silver_movimientos")\nv1 = spark.read.table("silver_movimientos")\nv1.exceptAll(v0).select("id_mov", "monto").orderBy("id_mov").show()',out:'id_mov 3 (175000), 7 (60000), 10 (100000), 11 (250000)\nEs una auditoría de cambios sin tablas adicionales.'}},

{s:[{crumb:['lh_medallion (SQL analytics endpoint)'],rib:['New SQL query|1','Run'],v:'sql',tree:['#dbo','bronze_movimientos','silver_movimientos','silver_rechazos','gold_neto_oficina|1'],code:'SELECT oficina, saldo_neto, movimientos\nFROM gold_neto_oficina\nORDER BY saldo_neto DESC;',grid:{cols:['oficina','saldo_neto','movimientos'],rows:[['Heredia Centro','345000.00','3'],['Oficina Central','200000.00','3'],['Alajuela Centro','200000.00','2'],['Cartago Centro','60000.00','2']],num:[1,2]},cap:'<b>1</b> El oro se consulta con T-SQL desde el endpoint.'},
    {crumb:['sm_medallion','Reporte'],rib:['New semantic model|2','Create report'],v:'report',title:'Saldo neto por oficina',bars:[['Heredia',345000,'345 mil'],['Central',200000,'200 mil'],['Alajuela',200000,'200 mil'],['Cartago',60000,'60 mil']],fields:['*oficina','*saldo_neto|2'],cap:'<b>2</b> El modelo <b>sm_medallion</b> solo incluye tablas gold_: el negocio no ve bronce ni plata.'}],
 ex:{t:'¿por qué no incluir plata en el modelo?',d:'Explique en dos líneas por qué el modelo semántico debe apuntar solo a oro.',out:'Oro tiene la lógica de negocio ya aplicada (signos, agregados) y es estable para los reportes.\nSi el reporte leyera plata, cada analista podría calcular el saldo neto de forma distinta.'}},

{s:{crumb:['DACD-Lab-SuNombre'],head:'DACD-Lab-SuNombre',rib:['List view','Lineage view|2'],v:'lineage',nodes:[['pl_medallion|1','Pipeline diario'],['nb_medallion','Notebook'],['lh_medallion','Lakehouse (3 capas)'],['sm_medallion','Modelo semántico · Promovido|3']],cap:'<b>1</b> Pipeline con la actividad Notebook, programado. <b>2</b> Vista de linaje. <b>3</b> Marque el modelo como Promovido.'},
 ex:{t:'matriz de acceso por capa',d:'Complete quién accede a cada capa en su propuesta para la DACD.',out:'Bronce: equipo de datos (Fábrica y DACD ingeniería) · lectura y escritura\nPlata: analistas y científicos DACD · lectura\nOro: analistas (lectura y modelado) · negocio solo vía reportes\nRechazos: equipo de datos y dueños de la fuente'}},

{s:{nav:'home',crumb:['Microsoft Learn','Logros'],v:'raw',html:'<div class="fx-tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fx-tile hi" style="display:grid">🏆 Trofeo del módulo<small style="color:var(--soft)">Organize a Fabric lakehouse using medallion architecture design</small><i class="fx-n">1</i></div><div class="fx-tile" style="display:grid"><b>Hoja Seguimiento</b><small style="color:var(--soft)">F2A-02 · Estado: <span class="hi">Completado <i class="fx-n">2</i></span></small></div></div>',cap:'<b>1</b> Trofeo en Learn. <b>2</b> Evidencia en la hoja Seguimiento. Desactive la programación del pipeline al terminar.'},
 ex:{t:'diseñe la medallion de Captación',d:'En media página, proponga bronce, plata y oro para los datos de captación de la DACD.',out:'Bronce: extracciones diarias del core (saldos, movimientos, clientes) tal cual, con auditoría.\nPlata: clientes únicos, cuentas vigentes, movimientos validados con MERGE; tabla de rechazos.\nOro: estrella de saldos (para sm_captacion), agregados gerenciales y tabla de variables para el modelo de fuga.'}}
];
})();
