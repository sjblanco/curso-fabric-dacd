/* Vistas y ejemplos del laboratorio F4B-01 (mismo orden que LAB) */
(function(){
const term=(crumb,code,out,cap)=>({nav:'home',crumb,v:'nb',lh:'local',cells:[[code,out,1]],cap});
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
const JOB=`# job.yml — command job (Azure ML CLI v2)
$schema: https://azuremlschemas.azureedge.net/latest/commandJob.schema.json
code: ./src
command: python train.py --datos \${{inputs.creditos}} --C \${{inputs.C}}
inputs:
  creditos:
    type: uri_file
    path: azureml:creditos_hist:1
  C: 0.1
environment: azureml:env-sklearn:1
compute: azureml:cpu-cluster
experiment_name: exp_mora

# Fragmento de un sweep job
type: sweep
sampling_algorithm: random
search_space:
  C: { type: choice, values: [0.01, 0.1, 1, 10] }
objective: { goal: maximize, primary_metric: test_auc }
early_termination: { type: bandit, slack_factor: 0.1, evaluation_interval: 1 }
limits: { max_total_trials: 20, max_concurrent_trials: 4 }`;
const CLI=`az ml online-endpoint create -n ep-mora -f endpoint.yml
az ml online-deployment create -n blue  -e ep-mora -f blue.yml --all-traffic
az ml online-deployment create -n green -e ep-mora -f green.yml
az ml online-endpoint update -n ep-mora --traffic "blue=90 green=10"
az ml online-endpoint invoke -n ep-mora --request-file muestra.json`;
const IAC=`// main.bicep (fragmento)
resource ws 'Microsoft.MachineLearningServices/workspaces@2024-04-01' = {
  name: 'mlw-dacd-dev'
  location: location
  identity: { type: 'SystemAssigned' }          // identidad administrada
  properties: {
    storageAccount: st.id
    keyVault: kv.id
    applicationInsights: appi.id
    publicNetworkAccess: 'Disabled'             // acceso solo por red privada
  }
}

# .github/workflows/entrenar.yml (fragmento)
permissions: { id-token: write, contents: read } # inicio de sesión OIDC, sin contraseñas
steps:
  - uses: actions/checkout@v4
  - uses: azure/login@v2
    with: { client-id: \${{ secrets.AZURE_CLIENT_ID }}, tenant-id: \${{ secrets.AZURE_TENANT_ID }}, subscription-id: \${{ secrets.AZURE_SUBSCRIPTION_ID }} }
  - run: az extension add -n ml
  - run: az ml job create -f job.yml -g rg-dacd -w mlw-dacd-dev`;
window.LABX=[
{s:{nav:'home',crumb:['Microsoft Learn','Guía AI-300'],v:'raw',html:tile([['Ya visto en Fabric','MLflow, registro, lotes, monitoreo','1'],['Nuevo: Azure ML','Workspace, cómputo, jobs, endpoints'],['Nuevo: Foundry','Modelos, prompts, evaluación, RAG (F4B-02)']]),cap:'<b>1</b> Marque lo que ya domina gracias a la ruta: le libera tiempo para lo nuevo.'},
 ex:{t:'priorice',d:'Pesos de la guía.',out:'Dominio 2 (25–30 %) y 3 (20–25 %) primero; luego 1 (15–20 %), 4 y 5 (10–15 % cada uno).'}},
{s:term(['Terminal','carpeta de práctica'],'python -m pip install mlflow scikit-learn pandas\npython -c "import mlflow; print(mlflow.__version__)"','3.x',"<b>1</b> MLflow local guarda runs y registro en un archivo SQLite: no necesita Azure."),
 ex:{t:'si el Banco restringe instalaciones',d:'Alternativa.',out:'Use un notebook de su workspace de prueba de Fabric: MLflow ya viene instalado. Omita set_tracking_uri y los runs quedan en un experimento de Fabric.'}},
{s:term(['Terminal','python lab_local.py'],'python lab_local.py','0.01 0.745\n0.1 0.748\n1 0.747\n10 0.746','<b>1</b> Cuatro runs en exp_mora_local; las diferencias son pequeñas: el modelo es estable frente a C.'),
 ex:{t:'¿qué haría Azure ML?',d:'El mismo barrido como sweep job.',out:'search_space: C con choice [0.01, 0.1, 1, 10]; objective: maximize test_auc.\nCada combinación sería un trial en el cómputo, con parada temprana.'}},
{s:[term(['Terminal'],'mlflow ui --backend-store-uri sqlite:///mlflow.db','Listening at: http://127.0.0.1:5000','<b>1</b> Abra la dirección en su navegador y entre al experimento exp_mora_local.'),
    {nav:'home',crumb:['MLflow','exp_mora_local'],v:'raw',html:'<div class="fx-scroll"><table><thead><tr><th>Run</th><th class="r">C</th><th class="r">test_auc</th></tr></thead><tbody><tr><td class="hi">logistica_C0.1 <i class="fx-n">2</i></td><td class="r">0.1</td><td class="r">0.748</td></tr><tr><td>logistica_C1</td><td class="r">1</td><td class="r">0.747</td></tr><tr><td>logistica_C10</td><td class="r">10</td><td class="r">0.746</td></tr><tr><td>logistica_C0.01</td><td class="r">0.01</td><td class="r">0.745</td></tr></tbody></table></div>',cap:'<b>2</b> Ordenado por test_auc: gana C = 0,1 por muy poco.'}],
 ex:{t:'compare en código',d:'Igual que en Fabric.',code:'runs = mlflow.search_runs(experiment_names=["exp_mora_local"],\n                          order_by=["metrics.test_auc DESC"])\nruns[["tags.mlflow.runName", "params.C", "metrics.test_auc"]]',out:'logistica_C0.1 · 0.1 · 0.748 (primero)'}},
{s:term(['Terminal','registro.py'],'from mlflow import MlflowClient\nmejor = runs.iloc[0]\nv = mlflow.register_model(f"runs:/{mejor.run_id}/modelo", "modelo_mora_local")\nMlflowClient().set_registered_model_alias("modelo_mora_local", "champion", v.version)\nm = mlflow.pyfunc.load_model("models:/modelo_mora_local@champion")\nv.version, m.metadata.get_input_schema().input_names()[:3]',"Created version '1' of model 'modelo_mora_local'.\n('1', ['ingreso_mensual', 'monto', 'plazo_meses'])",'<b>1</b> El alias <b>champion</b> apunta a la versión en uso: cambiar de versión es mover el alias, no el código.'),
 ex:{t:'archive la versión vieja',d:'Ciclo de vida del modelo.',out:'Cuando la versión 2 sea champion, la 1 queda registrada para auditoría y luego se archiva.\nEn Azure ML, el registro de modelos cumple el mismo papel.'}},
{s:term(['Terminal','deriva.py'],PSI,'cuota_ingreso 0.02\nscore_buro 0.018\ningreso_mensual 0.028\nburó -40: 0.476','<b>1</b> 2024 y 2025 son estables (PSI &lt; 0,1). Un buró 40 puntos más bajo dispararía una alerta.'),
 ex:{t:'convierta el PSI en regla',d:'Lo que configuraría en el monitoreo.',out:'PSI < 0,10 → sin acción\n0,10 – 0,25 → revisar en el comité mensual\n> 0,25 → alerta y evaluación de reentrenamiento'}},
{s:{nav:'home',crumb:['Azure ML','job.yml'],v:'nb',lh:'lectura',cells:[[JOB,'',1]],cap:'<b>1</b> Solo lectura: identifique script, entradas (data asset versionado), environment, cómputo, métrica objetivo y parada temprana.'},
 ex:{t:'respuestas',d:'Lo que debía encontrar.',out:'Script: src/train.py · Datos: creditos_hist versión 1 · Environment: env-sklearn:1\nCómputo: cpu-cluster · Objetivo: maximizar test_auc · Parada: política bandit'}},
{s:{nav:'home',crumb:['Azure ML','CLI v2'],v:'nb',lh:'lectura',cells:[[CLI,'',1]],cap:'<b>1</b> blue recibe el 90 % y green (versión nueva) el 10 %: despliegue progresivo.'},
 ex:{t:'la reversión',d:'Si green falla.',code:'az ml online-endpoint update -n ep-mora --traffic "blue=100 green=0"',out:'Todo el tráfico vuelve a blue sin volver a desplegar; luego se elimina o corrige green.'}},
{s:{nav:'home',crumb:['Repositorio','infra'],v:'nb',lh:'lectura',cells:[[IAC,'',1]],cap:'<b>1</b> El workspace usa identidad administrada y acceso público deshabilitado; GitHub inicia sesión con OIDC, sin contraseñas en el repositorio.'},
 ex:{t:'qué revisar en una auditoría',d:'Lista corta.',out:'□ identity: SystemAssigned o UserAssigned\n□ publicNetworkAccess: Disabled o red administrada\n□ Sin claves ni contraseñas en el repositorio\n□ Roles RBAC mínimos para quien despliega'}},
{s:{nav:'home',crumb:['Hoja Seguimiento'],v:'raw',html:tile([['Evaluación de práctica','aka.ms/AI300-PA','1'],['Captura','exp_mora_local ordenado'],['Plan','Dominios con brechas']]),cap:'<b>1</b> Registre su resultado por dominio; el F4B-02 cubre GenAIOps.'},
 ex:{t:'ejemplo de plan',d:'Tres semanas.',out:'Semana 1: Azure ML (jobs, endpoints, monitoreo).\nSemana 2: Foundry y evaluación (F4B-02).\nSemana 3: simulacro F4B-03 y evaluación de práctica.'}}
];
})();
