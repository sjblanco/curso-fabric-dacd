/* Vistas y ejemplos del laboratorio F3-02 (mismo orden que LAB) */
(function(){
const EDA=`import pandas as pd
d = spark.read.table("creditos_hist").toPandas()
d["anio"] = pd.to_datetime(d["fecha_formalizacion"]).dt.year
print(d.groupby("anio")["mora_90"].agg(["size", "sum"]))
print(d.groupby("sector")["mora_90"].mean().round(3))`;
const BASE=`import mlflow, numpy as np
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, roc_curve, recall_score, precision_score

num = ["ingreso_mensual", "monto", "plazo_meses", "tasa", "cuota_ingreso",
       "antiguedad_laboral", "atrasos_12m", "score_buro"]
cat = ["producto", "sector"]
tr, te = d[d.anio == 2024], d[d.anio == 2025]
ks = lambda y, p: max(t - f for f, t in zip(*roc_curve(y, p)[:2]))
mlflow.set_experiment("exp_mora")

def entrenar(nombre, modelo, cols_num=num):
    with mlflow.start_run(run_name=nombre):
        prep = ColumnTransformer([("n", StandardScaler(), cols_num),
                                  ("c", OneHotEncoder(handle_unknown="ignore"), cat)])
        pipe = Pipeline([("prep", prep), ("modelo", modelo)]).fit(tr[cols_num + cat], tr.mora_90)
        p = pipe.predict_proba(te[cols_num + cat])[:, 1]
        pred = (p >= 0.5).astype(int)
        m = {"test_auc": roc_auc_score(te.mora_90, p), "test_ks": ks(te.mora_90, p),
             "test_recall": recall_score(te.mora_90, pred),
             "test_precision": precision_score(te.mora_90, pred),
             "train_auc": roc_auc_score(tr.mora_90, pipe.predict_proba(tr[cols_num + cat])[:, 1])}
        mlflow.log_metrics(m)
        return pipe, p, {k: round(v, 3) for k, v in m.items()}`;
const TR=['#Experimentos','exp_mora'];
window.LABX=[
{s:{crumb:['DACD-Lab-SuNombre','nb_mora'],v:'nb',lh:'lh_f302',cells:[['# Pegue y ejecute el script de ensayo','(1200, 15) 0.126',1],['%%md\n**Decisión:** priorizar la revisión de solicitudes de crédito.\n**Objetivo:** mora > 90 días en 12 meses (mora_90).\n**Momento de decisión:** al aprobar la solicitud.','',2]],cap:'<b>1</b> Datos de ensayo. <b>2</b> La definición del problema queda escrita en el notebook, antes de cualquier modelo.'},
 ex:{t:'liste las columnas por origen',d:'Clasifique cada columna según cuándo nace.',out:'Al solicitar: producto, sector, ingreso_mensual, monto, plazo_meses, tasa, cuota_ingreso,\n  antiguedad_laboral, atrasos_12m, score_buro\nDespués: dias_atraso_actual (¡fuga!)\nProtegido: sexo · Objetivo: mora_90'}},
{s:{crumb:['nb_mora'],v:'nb',lh:'lh_f302',cells:[[EDA,'      size  sum\nanio\n2024   609   77\n2025   591   74\n\nsector\nIndependiente    0.212\nPrivado          0.104\nPúblico          0.105',1]],cap:'<b>1</b> La tasa de mora es estable entre años (12,6 % y 12,5 %); Independiente duplica a los demás sectores.'},
 ex:{t:'revise por producto',d:'Otra vista rápida.',code:'d.groupby("producto")["mora_90"].mean().round(3)',out:'Personal 0,118 · Vehicular 0,106 · Vivienda 0,188\nVivienda tiene la mayor carga de cuota sobre ingreso en estos datos de ensayo.'}},
{s:{crumb:['nb_mora'],v:'nb',lh:'lh_f302',cells:[[BASE+'\n\nentrenar("fuga_info", LogisticRegression(max_iter=2000, class_weight="balanced"),\n         num + ["dias_atraso_actual"])[2]',"{'test_auc': 1.0, 'test_ks': 1.0, 'test_recall': 1.0, 'test_precision': 1.0, 'train_auc': 1.0}",1]],cap:'<b>1</b> Métricas perfectas: señal de fuga de información. dias_atraso_actual se excluye; sexo nunca entra en num ni cat.'},
 ex:{t:'documente la exclusión',d:'Línea para la ficha del modelo.',out:'Excluida: dias_atraso_actual — se mide después de la formalización (fuga de información).\nExcluida: sexo — atributo protegido; se conserva solo para la revisión de equidad.'}},
{s:{crumb:['nb_mora'],v:'nb',lh:'lh_f302',cells:[['tr.shape[0], int(tr.mora_90.sum()), te.shape[0], int(te.mora_90.sum())','(609, 77, 591, 74)',1]],cap:'<b>1</b> Entrenamiento con 2024 y prueba con 2025: simula usar el modelo con solicitudes futuras.'},
 ex:{t:'compare con una partición al azar',d:'¿Qué ocultaría?',out:'Una partición al azar mezcla 2024 y 2025: si el comportamiento cambiara en 2025, la métrica sería optimista. Con estos datos el cambio es pequeño, pero en datos reales suele no serlo.'}},
{s:{crumb:['nb_mora'],v:'nb',lh:'lh_f302',cells:[['pipe, p, m = entrenar("logistica_balanceada",\n    LogisticRegression(max_iter=2000, class_weight="balanced"))\nm',"{'test_auc': 0.747, 'test_ks': 0.391, 'test_recall': 0.622,\n 'test_precision': 0.246, 'train_auc': 0.844}",1]],cap:'<b>1</b> Run de referencia en <b>exp_mora</b>.'},
 ex:{t:'lea el KS',d:'Cómo explicarlo al comité.',out:'KS 0,391: en el mejor punto de corte, la proporción acumulada de malos supera a la de buenos en 39 puntos.\nEn crédito de consumo, valores entre 0,3 y 0,5 suelen considerarse aceptables.'}},
{s:[{crumb:['nb_mora'],v:'nb',lh:'lh_f302',cells:[['from sklearn.ensemble import HistGradientBoostingClassifier\nentrenar("hgb_balanceado", HistGradientBoostingClassifier(max_depth=3,\n    learning_rate=0.05, max_iter=200, random_state=32, class_weight="balanced"))[2]',"{'test_auc': 0.702, 'test_ks': 0.393, 'test_recall': 0.486,\n 'test_precision': 0.293, 'train_auc': 0.989}",1]],cap:'<b>1</b> Casi perfecto en entrenamiento y peor en prueba: sobreajuste.'},
    {crumb:['DACD-Lab-SuNombre','exp_mora'],v:'raw',html:'<div class="fx-scroll"><table><thead><tr><th>Run</th><th class="r">test_auc</th><th class="r">test_ks</th><th class="r">test_recall</th><th class="r">train_auc</th></tr></thead><tbody><tr><td class="hi">logistica_balanceada <i class="fx-n">2</i></td><td class="r">0.747</td><td class="r">0.391</td><td class="r">0.622</td><td class="r">0.844</td></tr><tr><td>hgb_balanceado</td><td class="r">0.702</td><td class="r">0.393</td><td class="r">0.486</td><td class="r">0.989</td></tr><tr><td>fuga_info</td><td class="r">1.000</td><td class="r">1.000</td><td class="r">1.000</td><td class="r">1.000</td></tr></tbody></table></div>',cap:'<b>2</b> En el experimento, la logística balanceada es la elegida: mejor AUC, estable y explicable.'}],
 ex:{t:'¿y si sube la complejidad?',d:'Pruebe max_depth=2 y menos iteraciones en otro run.',out:'Reducir la complejidad acerca entrenamiento y prueba. Registre el run aunque no gane: es evidencia de lo que se probó.'}},
{s:{crumb:['nb_mora'],v:'nb',lh:'lh_f302',cells:[['corte = np.quantile(p, 0.85)\nmarca = (p >= corte).astype(int)\nint(marca.sum()), int((marca & te.mora_90.values).sum()), \\\n  round(recall_score(te.mora_90, marca), 3), round(precision_score(te.mora_90, marca), 3)','(89, 31, 0.419, 0.348)',1]],cap:'<b>1</b> Revisar el 15 % más riesgoso: 89 solicitudes que contienen 31 de las 74 moras.'},
 ex:{t:'arme la tabla para el negocio',d:'Varias opciones de corte.',out:'Revisar   Marcados   Moras detectadas   Precisión\n15 %         89          31 (42 %)          35 %\numbral 0,5  187          46 (62 %)          25 %\nEl negocio elige según su capacidad.'}},
{s:{crumb:['nb_mora'],v:'nb',lh:'lh_f302',cells:[['from sklearn.inspection import permutation_importance\nr = permutation_importance(pipe, te[num + cat], te.mora_90, scoring="roc_auc",\n                           n_repeats=10, random_state=0)\nsorted(zip(r.importances_mean.round(3), num + cat), reverse=True)[:3]',"[(0.082, 'score_buro'), (0.063, 'cuota_ingreso'), (0.029, 'atrasos_12m')]",1]],cap:'<b>1</b> Las tres variables que más aportan, todas con sentido de negocio.'},
 ex:{t:'lea los coeficientes',d:'Signo y tamaño (variables escaladas).',out:'cuota_ingreso +0,855 · atrasos_12m +0,432 · score_buro −0,832 · antigüedad −0,447\nMás carga y más atrasos suben el riesgo; mejor buró y más antigüedad lo bajan.'}},
{s:[{crumb:['nb_mora'],v:'nb',lh:'lh_f302',cells:[['te2 = te.assign(pred=(p >= 0.5).astype(int))\nte2.groupby("sexo").apply(lambda g: pd.Series({\n    "tasa_real": g.mora_90.mean(), "marcados": g.pred.mean(),\n    "recall": recall_score(g.mora_90, g.pred)})).round(3)','      tasa_real  marcados  recall\nsexo\nF         0.111     0.280   0.677\nM         0.138     0.349   0.581',1]],cap:'<b>1</b> El modelo marca más a hombres, en línea con su mayor tasa real; el recall difiere. Documente y analice con cumplimiento.'},
    {crumb:['DACD-Lab-SuNombre','modelo_mora','Versión 1'],v:'settings',tabs:['Versión 1|2','Tags'],on:'Tags',body:[['datos','creditos_hist 2024-2025 (ensayo)'],['umbral','15 % más riesgoso'],['autor','Iniciales'],['ficha','enlace a la ficha del modelo|2']],cap:'<b>2</b> Registre <b>modelo_mora</b> con etiquetas que apunten a la ficha.'}],
 ex:{t:'escriba las limitaciones',d:'Parte de la ficha del modelo.',out:'• Datos de 2024-2025: no cubre un ciclo económico completo.\n• Recall distinto por sexo: requiere seguimiento.\n• No usar para rechazar automáticamente: solo para priorizar revisión.'}},
{s:{nav:'home',crumb:['DACD-Credito-DEV'],v:'raw',html:'<div class="fx-tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fx-tile hi" style="display:grid">Caso real<small style="color:var(--soft)">Workspace de desarrollo autorizado · datos anonimizados</small><i class="fx-n">1</i></div><div class="fx-tile" style="display:grid"><b>Validación independiente</b><small style="color:var(--soft)">Pareja o segundo científico</small><i class="fx-n">2</i></div><div class="fx-tile" style="display:grid"><b>Hoja Seguimiento</b><small style="color:var(--soft)">F3-02 · Estado: <span class="hi">Completado <i class="fx-n">3</i></span></small></div></div>',cap:'<b>1</b> Repita con datos reales autorizados. <b>2</b> Validación por otra persona. <b>3</b> Registre la evidencia.'},
 ex:{t:'lista del validador',d:'Lo que revisa la segunda persona.',out:'□ Variables disponibles al decidir (sin fuga)\n□ Partición fuera del tiempo\n□ Métricas reproducibles desde el experimento\n□ Umbral justificado con el negocio\n□ Revisión de equidad y limitaciones documentadas'}}
];
})();
