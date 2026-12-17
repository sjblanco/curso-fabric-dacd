/* Vistas y ejemplos del laboratorio F4B-01 (mismo orden que LAB) */
(function(){
const term=(crumb,code,out,cap)=>({nav:'home',crumb,v:'nb',lh:'local',cells:[[code,out,1]],cap});
const az=(crumb,code,out,cap)=>({nav:'home',crumb,v:'nb',lh:'Azure (prueba personal)',cells:[[code,out,1]],cap});
const tile=(a)=>`<div class="fx-tiles" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">${a.map(x=>`<div class="fx-tile ${x[2]?'hi':''}" style="display:grid"><b>${x[0]}</b><small style="color:var(--soft)">${x[1]}</small>${x[2]?'<i class="fx-n">'+x[2]+'</i>':''}</div>`).join('')}</div>`;
const PSI=`import numpy as np
def psi(base, actual, bins=10):
    q = np.quantile(base, np.linspace(0, 1, bins + 1)); q[0], q[-1] = -np.inf, np.inf
    pb = np.clip(np.histogram(base, q)[0] / len(base), 1e-6, None)
    pa = np.clip(np.histogram(actual, q)[0] / len(actual), 1e-6, None)
    return ((pa - pb) * np.log(pa / pb)).sum()
for c in ["cuota_ingreso", "score_buro", "ingreso_mensual"]:
    print(c, round(psi(tr[c], te[c]), 3))
print("buró -40:", round(psi(tr.score_buro, te.score_buro - 40), 3))`;
const SETUP=`az login
az extension add -n ml
az group create -n rg-ai300-lab -l eastus2
az ml workspace create -n mlw-ai300-lab -g rg-ai300-lab
az configure --defaults group=rg-ai300-lab workspace=mlw-ai300-lab
az ml compute create -n cpu-lab --type AmlCompute --size Standard_DS3_v2 \\
   --min-instances 0 --max-instances 1`;
const TRAIN=`# src/train.py
import argparse, pandas as pd, mlflow
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

a = argparse.ArgumentParser(); a.add_argument("--datos"); a.add_argument("--C", type=float)
a = a.parse_args()
d = pd.read_csv(a.datos); d["anio"] = pd.to_datetime(d["fecha_formalizacion"]).dt.year
num = ["ingreso_mensual", "monto", "plazo_meses", "tasa", "cuota_ingreso",
       "antiguedad_laboral", "atrasos_12m", "score_buro"]; cat = ["producto", "sector"]
tr, te = d[d.anio == 2024], d[d.anio == 2025]
prep = ColumnTransformer([("n", StandardScaler(), num), ("c", OneHotEncoder(handle_unknown="ignore"), cat)])
pipe = Pipeline([("prep", prep), ("modelo", LogisticRegression(C=a.C, max_iter=2000,
                 class_weight="balanced"))]).fit(tr[num + cat], tr.mora_90)
mlflow.log_param("C", a.C)
mlflow.log_metric("test_auc", roc_auc_score(te.mora_90, pipe.predict_proba(te[num + cat])[:, 1]))
mlflow.sklearn.log_model(pipe, "modelo")

# job.yml
$schema: https://azuremlschemas.azureedge.net/latest/commandJob.schema.json
code: ./src
command: python train.py --datos \${{inputs.creditos}} --C \${{inputs.C}}
inputs:
  creditos: { type: uri_file, path: azureml:creditos_hist:1 }
  C: 0.1
environment: azureml://registries/azureml/environments/sklearn-1.5/labels/latest
compute: azureml:cpu-lab
experiment_name: exp_mora`;
const DEPLOY=`# endpoint.yml
name: ep-mora-SUSINICIALES
auth_mode: key

# blue.yml
name: blue
endpoint_name: ep-mora-SUSINICIALES
model: azureml:modelo_mora:1
instance_type: Standard_DS3_v2
instance_count: 1

# muestra.json (créditos 496 y 975)
{"input_data": {"columns": ["ingreso_mensual","monto","plazo_meses","tasa","cuota_ingreso",
   "antiguedad_laboral","atrasos_12m","score_buro","producto","sector"],
 "data": [[0.77, 5.55, 36, 15.83, 0.253, 3.7, 4, 515, "Personal", "Independiente"],
          [1.288, 8.0, 60, 17.47, 0.156, 15.9, 0, 781, "Personal", "Privado"]]}}

az ml online-endpoint create -f endpoint.yml
az ml online-deployment create -f blue.yml --all-traffic
az ml online-endpoint invoke -n ep-mora-SUSINICIALES --request-file muestra.json
az ml online-endpoint delete -n ep-mora-SUSINICIALES --yes`;
window.LABX=[
{s:{nav:'home',crumb:['azure.microsoft.com','Cuenta gratuita'],v:'raw',html:tile([['Correo personal','No use el institucional','1'],['Crédito de prueba','Vence en 30 días'],['Verificación','Tarjeta: retención temporal, sin cobro'],['Solo datos ficticios','Nada del Banco','2']]),cap:'<b>1</b> La cuenta gratuita se crea con su correo personal. <b>2</b> En esta suscripción solo se usan los datos ficticios del curso.'},
 ex:{t:'cuide el crédito',d:'Tres reglas.',out:'1. Cree todo en un solo grupo de recursos (rg-ai300-lab).\n2. Clusters con mínimo 0 nodos; endpoints encendidos solo mientras los prueba.\n3. Revise el saldo en Cost Management y elimine el grupo al terminar.'}},
{s:term(['Terminal','carpeta de práctica'],'python -m pip install mlflow scikit-learn pandas\npython -c "import mlflow; print(mlflow.__version__)"','3.x','<b>1</b> MLflow local guarda runs y registro en un archivo SQLite.'),
 ex:{t:'si no puede instalar paquetes',d:'Alternativa.',out:'Use un notebook de su workspace de prueba de Fabric o de su workspace de Azure ML (paso 6): MLflow ya viene instalado.'}},
{s:term(['Terminal','python lab_local.py'],'python lab_local.py','0.01 0.745\n0.1 0.748\n1 0.747\n10 0.746','<b>1</b> Cuatro runs en exp_mora_local; además queda creditos.csv para Azure ML.'),
 ex:{t:'¿qué haría un sweep job?',d:'El mismo barrido en Azure ML.',out:'search_space: C con choice [0.01, 0.1, 1, 10]; objective: maximize test_auc; early_termination: bandit.'}},
{s:[term(['Terminal'],'mlflow ui --backend-store-uri sqlite:///mlflow.db','Listening at: http://127.0.0.1:5000','<b>1</b> Abra la dirección en su navegador.'),
    {nav:'home',crumb:['MLflow','exp_mora_local'],v:'raw',html:'<div class="fx-scroll"><table><thead><tr><th>Run</th><th class="r">C</th><th class="r">test_auc</th></tr></thead><tbody><tr><td class="hi">logistica_C0.1 <i class="fx-n">2</i></td><td class="r">0.1</td><td class="r">0.748</td></tr><tr><td>logistica_C1</td><td class="r">1</td><td class="r">0.747</td></tr><tr><td>logistica_C10</td><td class="r">10</td><td class="r">0.746</td></tr><tr><td>logistica_C0.01</td><td class="r">0.01</td><td class="r">0.745</td></tr></tbody></table></div>',cap:'<b>2</b> Gana C = 0,1 por muy poco: el modelo es estable.'}],
 ex:{t:'compare en código',d:'Igual que en Fabric.',code:'mlflow.search_runs(experiment_names=["exp_mora_local"], order_by=["metrics.test_auc DESC"])',out:'logistica_C0.1 · 0.748 (primero)'}},
{s:[term(['Terminal','registro.py'],'from mlflow import MlflowClient\nmejor = runs.iloc[0]\nv = mlflow.register_model(f"runs:/{mejor.run_id}/modelo", "modelo_mora_local")\nMlflowClient().set_registered_model_alias("modelo_mora_local", "champion", v.version)',"Created version '1' of model 'modelo_mora_local'.",'<b>1</b> El alias champion apunta a la versión en uso.'),
    term(['Terminal','deriva.py'],PSI,'cuota_ingreso 0.02\nscore_buro 0.018\ningreso_mensual 0.028\nburó -40: 0.476','<b>1</b> 2024 y 2025 son estables (PSI &lt; 0,1); el escenario simulado dispararía una alerta.')],
 ex:{t:'convierta el PSI en regla',d:'Lo que configuraría en el monitoreo de Azure ML.',out:'PSI < 0,10 → sin acción · 0,10 – 0,25 → revisar · > 0,25 → alerta y evaluar reentrenamiento'}},
{s:az(['Azure CLI','rg-ai300-lab'],SETUP,'… "provisioning_state": "Succeeded" …','<b>1</b> Workspace y cluster en un solo grupo de recursos. El cluster no cobra mientras está en 0 nodos.'),
 ex:{t:'la misma infraestructura en Bicep',d:'Infraestructura como código (lectura).',code:"resource ws 'Microsoft.MachineLearningServices/workspaces@2024-04-01' = {\n  name: 'mlw-ai300-lab'\n  location: location\n  identity: { type: 'SystemAssigned' }\n  properties: { storageAccount: st.id, keyVault: kv.id, applicationInsights: appi.id }\n}",out:'Si da error de cuota de vCPU, use un tamaño menor (por ejemplo Standard_DS2_v2) o pida aumento de cuota en el portal.'}},
{s:[az(['Azure CLI','data asset'],'az ml data create -n creditos_hist -v 1 --type uri_file --path ./creditos.csv','… "version": "1" …','<b>1</b> creditos.csv queda como data asset versionado en el workspace.'),
    az(['Azure CLI','job.yml'],TRAIN+'\n\naz ml job create -f job.yml --stream','… test_auc: 0.748 · Status: Completed','<b>2</b> El job usa el data asset, un environment curado y el cluster; MLflow registra parámetro, métrica y modelo.')],
 ex:{t:'si el environment no existe',d:'Los environments curados cambian de versión.',out:'En el estudio, Assets › Environments › Curated: elija uno de scikit-learn reciente y cambie la línea environment del job.yml.'}},
{s:{nav:'home',crumb:['Azure ML studio','Jobs','exp_mora'],v:'settings',tabs:['Overview','Metrics','Outputs + logs|1'],on:'Outputs + logs',body:[['modelo/','MLmodel · model.pkl · conda.yaml|1'],['Register model','Tipo MLflow · nombre modelo_mora|2']],cap:'<b>1</b> La carpeta modelo es la salida del job. <b>2</b> <b>Register model</b>: queda la versión 1 enlazada al job.'},
 ex:{t:'compare con Fabric',d:'Mismo concepto.',out:'Fabric: Save as ML model desde el run.\nAzure ML: Register model desde el job. En ambos, la versión queda ligada a su ejecución.'}},
{s:az(['Azure CLI','online endpoint'],DEPLOY,'[1, 0]','<b>1</b> El crédito 496 (buró 515, 4 atrasos) sale en riesgo; el 975 no. Elimine el endpoint al terminar.'),
 ex:{t:'despliegue progresivo (lectura)',d:'Con una versión 2 en green.',code:'az ml online-endpoint update -n ep-mora-SUSINICIALES --traffic "blue=90 green=10"\n# reversión:\naz ml online-endpoint update -n ep-mora-SUSINICIALES --traffic "blue=100 green=0"',out:'Cada deployment cobra mientras existe: en la prueba basta con uno.'}},
{s:{nav:'home',crumb:['Limpieza y evidencia'],v:'raw',html:tile([['az group delete','rg-ai300-lab --yes','1'],['Cost Management','Revise el crédito restante'],['Evaluación de práctica','aka.ms/AI300-PA','2']]),cap:'<b>1</b> Eliminar el grupo borra workspace, cluster y almacenamiento. <b>2</b> Registre el resultado en la hoja Seguimiento.'},
 ex:{t:'antes de borrar',d:'Guarde la evidencia.',out:'Captura del job con test_auc 0,748, del modelo registrado y de la respuesta [1, 0] del endpoint.'}}
];
})();
