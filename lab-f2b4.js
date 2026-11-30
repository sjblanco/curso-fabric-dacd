/* Vistas y ejemplos del laboratorio F2B-04 (mismo orden que LAB) */
(function(){
const PREP=`from pyspark.sql import functions as F
df = (spark.read.table("clientes_nuevos")
        .withColumn("antiguedad_meses", F.col("antiguedad_meses").cast("double")))
features = ["antiguedad_meses", "productos", "reclamos", "saldo", "segmento", "canal"]
df.select(F.count("*").alias("filas"),
          F.sum(F.when(F.col("saldo").isNull() | F.isnan("saldo"), 1)
                .otherwise(0)).alias("saldo_vacio")).show()`;
const MFT=`from synapse.ml.predict import MLFlowTransformer
modelo = MLFlowTransformer(
    inputCols=features,
    outputCol="prediccion",
    modelName="modelo_fuga",
    modelVersion=1)
pred = modelo.transform(df)
pred.select("id_cliente", "segmento", "canal", "reclamos", "prediccion").show(5)
pred.groupBy("prediccion").count().show()`;
const SQLT=`from pyspark.ml.feature import SQLTransformer
sqlt = SQLTransformer().setStatement(
    f"SELECT id_cliente, PREDICT('modelo_fuga/1', {', '.join(features)}) AS prediccion FROM __THIS__")
sqlt.transform(df).groupBy("prediccion").count().show()`;
const SAVE=`salida = (pred.withColumn("fecha_puntuacion", F.current_date())
              .withColumn("version_modelo", F.lit(1))
              .select("id_cliente", "segmento", "canal", "prediccion",
                      "fecha_puntuacion", "version_modelo"))
salida.write.mode("append").format("delta").saveAsTable("predicciones_fuga")
spark.read.table("predicciones_fuga").count()`;
const RES=`p = spark.read.table("predicciones_fuga")
p.groupBy("segmento").agg(F.count("*").alias("clientes"),
                          F.sum("prediccion").alias("marcados")).show()`;
const MON=`from sklearn.metrics import confusion_matrix, recall_score, precision_score
m = (spark.read.table("predicciones_fuga")
       .join(spark.read.table("fuga_observada"), "id_cliente")
       .select("prediccion", "fuga_observada").toPandas())
print(confusion_matrix(m.fuga_observada, m.prediccion))
print(recall_score(m.fuga_observada, m.prediccion),
      round(precision_score(m.fuga_observada, m.prediccion), 3))`;
window.LABX=[
{s:{crumb:['DACD-Lab-SuNombre','modelo_fuga','Versión 1'],rib:['Apply this version|2'],v:'settings',tabs:['Versión 1|1','Métricas','Input schema|1','Output schema'],on:'Input schema',body:[['antiguedad_meses','double'],['productos','long'],['reclamos','long'],['saldo','double'],['segmento','string'],['canal','string']],cap:'<b>1</b> La versión 1 viene del run <b>logistica_balanceada</b>; su firma lista 6 columnas. <b>2</b> Desde aquí se genera el código de PREDICT.'},
 ex:{t:'lea la firma en código',d:'Útil para validar antes de cada ejecución.',code:'import mlflow\ninfo = mlflow.models.get_model_info("models:/modelo_fuga/1")\nprint(info.signature.inputs)',out:"['antiguedad_meses': double, 'productos': long, 'reclamos': long,\n 'saldo': double, 'segmento': string, 'canal': string]"}},
{s:{crumb:['DACD-Lab-SuNombre','nb_puntuacion'],rib:['New notebook|1','Run all'],v:'nb',lh:'lh_f2b1',cells:[['# Pegue y ejecute el script de clientes nuevos','(40, 7) 4',1]],cap:'<b>1</b> El script crea <b>clientes_nuevos</b> (sin la columna fuga) y <b>fuga_observada</b>, que usará al final.'},
 ex:{t:'compare con los datos de entrenamiento',d:'Revise si los clientes nuevos se parecen a los de entrenamiento (primer control de drift).',code:'spark.read.table("clientes_nuevos").groupBy("canal").count().show()',out:'App 19 · Oficina 16 · Web 5\nProporciones similares al entrenamiento (Oficina 45 %, App 40 %, Web 15 %).'}},
{s:{crumb:['nb_puntuacion'],v:'nb',lh:'lh_f2b1',cells:[[PREP,'+-----+-----------+\n|filas|saldo_vacio|\n+-----+-----------+\n|   40|          2|\n+-----+-----------+',1]],cap:'<b>1</b> antiguedad_meses pasa de long a double para coincidir con la firma. id_cliente no está en features, pero sigue en el DataFrame.'},
 ex:{t:'provoque el error a propósito',d:'Quite canal de features y vuelva a puntuar en el paso 5.',out:'Error de esquema: falta la columna requerida canal.\nLa firma protege contra datos incompletos: el fallo es visible, no silencioso.'}},
{s:{crumb:['modelo_fuga','Versión 1','Apply this version'],v:'dialog',title:'Apply ML model version',fields:[['Opción','Copy code to apply|1'],['Tabla de entrada','clientes_nuevos'],['Columna de salida','prediccion']],text:'El asistente genera una plantilla con MLFlowTransformer lista para pegar en un notebook.',btns:['Cancelar','Copy code'],cap:'<b>1</b> Copie el código y compárelo con el del paso 5: es la misma estructura.'},
 ex:{t:'revise la plantilla',d:'Identifique las cuatro piezas clave en el código generado.',out:'inputCols → variables · outputCol → nombre del resultado\nmodelName → modelo_fuga · modelVersion → 1'}},
{s:{crumb:['nb_puntuacion'],v:'nb',lh:'lh_f2b1',cells:[[MFT,'+----------+--------+-------+--------+----------+\n|id_cliente|segmento|  canal|reclamos|prediccion|\n+----------+--------+-------+--------+----------+\n|      1001|Personas|Oficina|       1|         1|\n|      1002|Personas|Oficina|       2|         1|\n|      1003|Personas|Oficina|       0|         1|\n|      1004|Personas|    App|       0|         0|\n|      1005|Personas|Oficina|       0|         0|\n+----------+--------+-------+--------+----------+\nprediccion 0: 21 · prediccion 1: 19',1]],cap:'<b>1</b> transform agrega la columna <b>prediccion</b>. El cliente 1005, con saldo vacío, se puntuó igual: el pipeline imputó la mediana.'},
 ex:{t:'¿y la probabilidad?',d:'El modelo de scikit-learn devuelve la clase (0 o 1). Para priorizar llamadas convendría la probabilidad.',out:'Opción: registrar un modelo pyfunc personalizado que devuelva predict_proba.\nCon el modelo del F2B-03, la mayor probabilidad es 0,970 (cliente 1015).'}},
{s:{crumb:['nb_puntuacion'],v:'nb',lh:'lh_f2b1',cells:[[SQLT,'prediccion 0: 21 · prediccion 1: 19',1]],cap:'<b>1</b> La misma predicción con PREDICT en Spark SQL. Ambas formas usan el mismo modelo registrado.'},
 ex:{t:'tercera forma: UDF',d:'Convierta el modelo en función de columna.',code:'udf_fuga = modelo.to_udf()\ndf.withColumn("prediccion", udf_fuga(*[F.col(c) for c in features])) \\\n  .groupBy("prediccion").count().show()',out:'prediccion 0: 21 · prediccion 1: 19'}},
{s:[{crumb:['nb_puntuacion'],v:'nb',lh:'lh_f2b1',cells:[[SAVE,'40',1]],cap:'<b>1</b> Cada fila lleva fecha y versión. Con append, la próxima semana se agregarán 40 filas más.'},
    {crumb:['lh_f2b1'],v:'lake',name:'lh_f2b1',tables:['clientes_eda','clientes_nuevos','fuga_observada','predicciones_fuga|2'],files:[],cap:'<b>2</b> La tabla <b>predicciones_fuga</b> aparece en Tables, lista para SQL y Power BI.'}],
 ex:{t:'evite duplicar si reprocesa',d:'Si ejecuta dos veces el mismo día, borre antes esa fecha.',code:'from delta.tables import DeltaTable\nDeltaTable.forName(spark, "predicciones_fuga") \\\n  .delete("fecha_puntuacion = current_date()")',out:'Así la ejecución es idempotente, como el procedimiento del F2A-03.'}},
{s:[{crumb:['nb_puntuacion'],v:'nb',lh:'lh_f2b1',cells:[[RES,'+-----------+--------+--------+\n|   segmento|clientes|marcados|\n+-----------+--------+--------+\n|   Personas|      27|      13|\n|      Pymes|      10|       4|\n|Corporativo|       3|       2|\n+-----------+--------+--------+',1]],cap:'<b>1</b> Resumen por segmento. Por canal: Oficina 10 de 16, App 9 de 19, Web 0 de 5.'},
    {crumb:['lh_f2b1 (SQL analytics endpoint)','SQL query 1'],v:'sql',tree:['#dbo','predicciones_fuga','#Views','vw_clientes_en_riesgo|2'],code:'CREATE VIEW dbo.vw_clientes_en_riesgo AS\nSELECT id_cliente, segmento, canal, fecha_puntuacion\nFROM dbo.predicciones_fuga\nWHERE prediccion = 1\n  AND fecha_puntuacion = (SELECT MAX(fecha_puntuacion) FROM dbo.predicciones_fuga);',msg:'Comandos completados correctamente.',cap:'<b>2</b> La vista es lo que ve Retención: solo los marcados de la última puntuación.'}],
 ex:{t:'automatice la ejecución',d:'Programe el notebook cada lunes.',out:'Pipeline: Copy data (clientes_nuevos) → Notebook nb_puntuacion → si falla, Outlook/Teams.\nProgramación: lunes 6:00 a. m.'}},
{s:{crumb:['nb_puntuacion'],v:'nb',lh:'lh_f2b1',cells:[[MON,'[[21 15]\n [ 0  4]]\n1.0 0.211',1]],cap:'<b>1</b> Las 4 fugas reales estaban marcadas (recall 1,0), pero de 19 marcados solo 4 se fueron (precisión 0,21).'},
 ex:{t:'registre el monitoreo en MLflow',d:'Guarde el desempeño observado junto al experimento.',code:'mlflow.set_experiment("exp_fuga")\nwith mlflow.start_run(run_name="monitoreo_v1"):\n    mlflow.log_metrics({"obs_recall": 1.0, "obs_precision": 0.211})\n    mlflow.set_tag("version_modelo", "1")',out:'Con 40 clientes y 4 fugas la muestra es pequeña: acumule varias semanas antes de decidir reentrenar.'}},
{s:{nav:'home',crumb:['Microsoft Learn','Logros'],v:'raw',html:'<div class="fx-tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fx-tile hi" style="display:grid">🏆 Trofeo del módulo<small style="color:var(--soft)">Generate batch predictions using a deployed model</small><i class="fx-n">1</i></div><div class="fx-tile" style="display:grid"><b>Hoja Seguimiento</b><small style="color:var(--soft)">F2B-04 · Estado: <span class="hi">Completado <i class="fx-n">2</i></span></small></div></div>',cap:'<b>1</b> Trofeo en Learn. <b>2</b> Evidencia en la hoja Seguimiento.'},
 ex:{t:'autoevalúese',d:'Antes de cerrar, explique con sus palabras:',out:'1. Por qué la firma protege la puntuación.\n2. Por qué guardar fecha y versión con cada predicción.\n3. Qué haría si el recall observado cae a la mitad.'}}
];
})();
