/* Vistas y ejemplos del laboratorio F2B-03 (mismo orden que LAB) */
(function(){
const CARGA=`import numpy as np, pandas as pd
df = spark.read.table("clientes_eda").toPandas().drop_duplicates()
df.loc[df["antiguedad_meses"] < 0, "antiguedad_meses"] = np.nan
df.loc[df["saldo"] == 999999999, "saldo"] = np.nan
df.shape, round(df["fuga"].mean(), 3)`;
const SPLIT=`from sklearn.model_selection import train_test_split
num = ["antiguedad_meses", "productos", "reclamos"]
X = df[num + ["saldo", "segmento", "canal"]]
y = df["fuga"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, stratify=y, random_state=42)
len(X_train), int(y_train.sum()), len(X_test), int(y_test.sum())`;
const PIPE=`from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import FunctionTransformer, StandardScaler, OneHotEncoder

prep = ColumnTransformer([
  ("num", Pipeline([("imp", SimpleImputer(strategy="median")),
                    ("esc", StandardScaler())]), num),
  ("saldo", Pipeline([("imp", SimpleImputer(strategy="median")),
                      ("log", FunctionTransformer(np.log1p)),
                      ("esc", StandardScaler())]), ["saldo"]),
  ("cat", OneHotEncoder(handle_unknown="ignore"), ["segmento", "canal"])])

def armar(modelo):
    return Pipeline([("prep", prep), ("modelo", modelo)])`;
const RUN=`import mlflow
from mlflow.models import infer_signature
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, recall_score, precision_score, accuracy_score

mlflow.set_experiment("exp_fuga")

def entrenar(nombre, modelo):
    with mlflow.start_run(run_name=nombre) as run:
        pipe = armar(modelo).fit(X_train, y_train)
        pred = pipe.predict(X_test)
        prob = pipe.predict_proba(X_test)[:, 1]
        m = {"test_auc": roc_auc_score(y_test, prob),
             "test_recall": recall_score(y_test, pred),
             "test_precision": precision_score(y_test, pred, zero_division=0),
             "test_accuracy": accuracy_score(y_test, pred),
             "train_accuracy": accuracy_score(y_train, pipe.predict(X_train))}
        mlflow.log_metrics(m)
        mlflow.set_tag("autor", "SB")
        mlflow.sklearn.log_model(pipe, "modelo",
            signature=infer_signature(X_train, pipe.predict(X_train)))
        return run.info.run_id, {k: round(v, 3) for k, v in m.items()}

entrenar("logistica", LogisticRegression(max_iter=1000))`;
const RF=`from sklearn.ensemble import RandomForestClassifier
rf = dict(n_estimators=200, max_depth=5, random_state=42)
entrenar("bosque", RandomForestClassifier(**rf))
entrenar("bosque_balanceado", RandomForestClassifier(**rf, class_weight="balanced"))`;
const SEARCH=`runs = mlflow.search_runs(experiment_names=["exp_fuga"])
cols = ["tags.mlflow.runName", "metrics.test_auc", "metrics.test_recall",
        "metrics.test_precision", "metrics.test_accuracy", "metrics.train_accuracy"]
runs[cols].sort_values("metrics.test_recall", ascending=False).round(3)`;
const RUNS=[['logistica_balanceada','0.747','0.636','0.226','0.689','0.752'],['bosque_balanceado','0.639','0.364','0.190','0.733','0.905'],['logistica','0.756','0.182','0.500','0.878','0.890'],['bosque','0.614','0.000','0.000','0.844','0.924']];
const tbl=(cols,rows,hi)=>`<div class="fx-scroll"><table><thead><tr>${cols.map((c,i)=>`<th class="${i?'r':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r,j)=>`<tr>${r.map((c,i)=>`<td class="${i?'r':''} ${j===hi&&i===0?'hi':''}">${c}${j===hi&&i===0?' <i class="fx-n">1</i>':''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
window.LABX=[
{s:{crumb:['DACD-Lab-SuNombre','nb_fuga_mlflow'],rib:['New notebook|1','Run all'],v:'nb',lh:'lh_f2b1',cells:[[CARGA,'((300, 8), 0.127)',1]],cap:'<b>1</b> Notebook <b>nb_fuga_mlflow</b> con el lakehouse adjunto. Los valores imposibles quedan como faltantes: el Pipeline los imputará.'},
 ex:{t:'cuente los faltantes',d:'Sepa cuántos valores imputará el Pipeline.',code:'df.isna().sum()[["antiguedad_meses", "saldo"]]',out:'antiguedad_meses    2\nsaldo              18   (15 vacíos + 3 de 999999999)'}},
{s:{crumb:['nb_fuga_mlflow'],v:'nb',lh:'lh_f2b1',cells:[[SPLIT,'(210, 27, 90, 11)',1]],cap:'<b>1</b> Con <b>stratify=y</b> ambos conjuntos conservan cerca del 13 % de fugas.'},
 ex:{t:'compare sin estratificar',d:'Quite stratify=y y vuelva a contar las fugas de prueba.',out:'La cantidad de fugas en prueba cambia con la semilla. Con solo 11 casos positivos, uno o dos de diferencia mueven mucho el recall.'}},
{s:{crumb:['nb_fuga_mlflow'],v:'nb',lh:'lh_f2b1',cells:[[PIPE,'',1]],cap:'<b>1</b> Cada grupo de columnas tiene su preparación. La mediana y el escalado se aprenden solo con X_train.'},
 ex:{t:'vea el pipeline',d:'En un notebook, el objeto se dibuja como diagrama.',code:'from sklearn import set_config\nset_config(display="diagram")\narmar(LogisticRegression())',out:'Pipeline\n ├─ prep: ColumnTransformer (num · saldo · cat)\n └─ modelo: LogisticRegression'}},
{s:[{crumb:['nb_fuga_mlflow'],v:'nb',lh:'lh_f2b1',cells:[[RUN,"('3f9c…', {'test_auc': 0.756, 'test_recall': 0.182,\n  'test_precision': 0.5, 'test_accuracy': 0.878, 'train_accuracy': 0.89})",1]],cap:'<b>1</b> El run queda en el experimento <b>exp_fuga</b>. Exactitud alta, pero detecta solo 2 de 11 fugas.'},
    {crumb:['DACD-Lab-SuNombre'],v:'items',rows:[['nb_fuga_mlflow','Notebook','Usted'],['exp_fuga|2','Experiment','Usted'],['lh_f2b1','Lakehouse','Usted']],cap:'<b>2</b> MLflow creó el elemento <b>exp_fuga</b> en el workspace.'}],
 ex:{t:'compruebe con un modelo trivial',d:'¿Qué exactitud tendría decir “nadie se va”?',code:'from sklearn.dummy import DummyClassifier\nentrenar("trivial", DummyClassifier(strategy="most_frequent"))',out:'test_accuracy 0.878 · test_recall 0.0\nLa misma exactitud que la logística simple sin detectar ninguna fuga.\n(Puede borrar este run del experimento después.)'}},
{s:{crumb:['nb_fuga_mlflow'],v:'nb',lh:'lh_f2b1',cells:[['entrenar("logistica_balanceada",\n         LogisticRegression(max_iter=1000, class_weight="balanced"))',"('8a21…', {'test_auc': 0.747, 'test_recall': 0.636,\n  'test_precision': 0.226, 'test_accuracy': 0.689, 'train_accuracy': 0.752})",1]],cap:'<b>1</b> Detecta 7 de 11 fugas, a cambio de 24 falsas alarmas: la exactitud baja, pero el modelo sí sirve a Retención.'},
 ex:{t:'vea la matriz de confusión',d:'Regístrela como artefacto del run.',code:'from sklearn.metrics import ConfusionMatrixDisplay\nfig = ConfusionMatrixDisplay.from_predictions(y_test, pred).figure_\nmlflow.log_figure(fig, "matriz_confusion.png")',out:'            pred 0   pred 1\nreal 0        55       24\nreal 1         4        7'}},
{s:{crumb:['nb_fuga_mlflow'],v:'nb',lh:'lh_f2b1',cells:[[RF,"('bosque', test_recall 0.0, train_accuracy 0.924, test_accuracy 0.844)\n('bosque_balanceado', test_recall 0.364, test_auc 0.639)",1]],cap:'<b>1</b> El bosque memoriza el entrenamiento (0,924) y no detecta ninguna fuga en prueba.'},
 ex:{t:'reduzca la complejidad',d:'Pruebe max_depth=3 en un run nuevo y compare train_accuracy con test_accuracy.',out:'La brecha entre entrenamiento y prueba se achica. Registre el resultado: un run descartado también es evidencia.'}},
{s:[{crumb:['DACD-Lab-SuNombre','exp_fuga'],rib:['Customize columns|1','Compare runs|2'],v:'raw',html:tbl(['Run','test_auc','test_recall','test_precision','test_accuracy','train_accuracy'],RUNS,0),cap:'<b>1</b> Agregue las columnas de métricas y ordene por recall. <b>2</b> Marque varios runs para compararlos en gráfico.'},
    {crumb:['nb_fuga_mlflow'],v:'nb',lh:'lh_f2b1',cells:[[SEARCH,'4 filas: logistica_balanceada primero (recall 0.636, AUC 0.747)',3]],cap:'<b>3</b> La misma comparación en código con <b>search_runs</b>.'}],
 ex:{t:'escriba el criterio',d:'Ejemplo de justificación en Markdown:',out:'Elegimos logistica_balanceada: mayor recall (0,636) con AUC 0,747, casi igual al mejor (0,756).\nLa exactitud no se usa por el desbalance (13 % de fuga).\nEl bosque se descarta por sobreajuste.'}},
{s:[{crumb:['exp_fuga','logistica_balanceada'],rib:['Save as ML model|1'],v:'settings',tabs:['Parámetros','Métricas','Etiquetas','Artefactos|1'],on:'Artefactos',body:[['modelo/','MLmodel · model.pkl · requirements.txt'],['matriz_confusion.png','imagen']],cap:'<b>1</b> Desde el run: <b>Save as ML model</b> › nuevo modelo <b>modelo_fuga</b>.'},
    {crumb:['DACD-Lab-SuNombre','modelo_fuga'],v:'items',rows:[['Versión 1 · run logistica_balanceada|2','ML model','Usted']],cap:'<b>2</b> El ML model guarda la versión 1 ligada a su run.'}],
 ex:{t:'regístrelo en código',d:'Alternativa a la interfaz.',code:'run_id = runs.loc[runs["tags.mlflow.runName"] == "logistica_balanceada", "run_id"].iloc[0]\nmlflow.register_model(f"runs:/{run_id}/modelo", "modelo_fuga")',out:"Successfully registered model 'modelo_fuga'.\nCreated version '1' of model 'modelo_fuga'."}},
{s:{crumb:['nb_fuga_mlflow'],v:'nb',lh:'lh_f2b1',cells:[['modelo = mlflow.pyfunc.load_model("models:/modelo_fuga/1")\npred = modelo.predict(X_test)\nint(pred.sum()), len(pred)','(31, 90)',1]],cap:'<b>1</b> El modelo registrado recibe datos crudos: la preparación viaja dentro del Pipeline.'},
 ex:{t:'revise la firma',d:'Vea qué columnas espera el modelo.',code:'modelo.metadata.get_input_schema()',out:"['antiguedad_meses': double, 'productos': long, 'reclamos': long,\n 'saldo': double, 'segmento': string, 'canal': string]"}},
{s:{nav:'home',crumb:['Microsoft Learn','Logros'],v:'raw',html:'<div class="fx-tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fx-tile hi" style="display:grid">🏆 Trofeo del módulo<small style="color:var(--soft)">Train and track machine learning models with MLflow</small><i class="fx-n">1</i></div><div class="fx-tile" style="display:grid"><b>Hoja Seguimiento</b><small style="color:var(--soft)">F2B-03 · Estado: <span class="hi">Completado <i class="fx-n">2</i></span></small></div></div>',cap:'<b>1</b> Trofeo en Learn. <b>2</b> Evidencia en la hoja Seguimiento.'},
 ex:{t:'autoevalúese',d:'Antes de cerrar, explique con sus palabras:',out:'1. Por qué la exactitud no sirve para elegir el modelo de fuga.\n2. Qué registra autolog y qué registra usted.\n3. Por qué la preparación va dentro del Pipeline registrado.'}}
];
})();
