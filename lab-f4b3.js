/* Vistas del laboratorio F4B-03 (mismo orden que LAB) */
(function(){
const tile=(a)=>`<div class="fx-tiles" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">${a.map(x=>`<div class="fx-tile ${x[2]?'hi':''}" style="display:grid"><b>${x[0]}</b><small style="color:var(--soft)">${x[1]}</small>${x[2]?'<i class="fx-n">'+x[2]+'</i>':''}</div>`).join('')}</div>`;
const R=(crumb,a,cap)=>({nav:'home',crumb,v:'raw',html:tile(a),cap});
window.LABX=[
{s:R(['F4B-03','Simulacro'],[['1 MLOps','7 preguntas'],['2 Ciclo de vida','11 preguntas','1'],['3 GenAIOps','9 preguntas'],['4 Calidad','6 preguntas'],['5 Optimización','7 preguntas']],'<b>1</b> Anote aciertos por dominio; el dominio 2 es el de mayor peso.'),
 ex:{t:'lea su resultado',d:'Ejemplo.',out:'29/40: aprobado en el simulacro.\nDominio 3: 4/9 → repasar F4B-02 (Foundry y prompts) antes que nada.'}},
{s:R(['F4B-03','Repaso de errores'],[['Error','Pregunta 22: PTU'],['Módulo','F4B-02, lección 2','1'],['Nota propia','“Capacidad reservada, latencia predecible”']],'<b>1</b> Cierre cada error volviendo a la lección exacta.'),
 ex:{t:'tarjeta de repaso',d:'Formato breve.',out:'Pregunta: ¿qué despliegue da latencia predecible con alto volumen?\nRespuesta: unidades de rendimiento aprovisionado (PTU).'}},
{s:R(['Microsoft Learn','Evaluación de práctica'],[['aka.ms/AI300-PA','Evaluación oficial','1'],['Resultado por dominio','Compárelo con el simulacro'],['Meta','Holgada, idealmente 80 % o más']],'<b>1</b> No repite preguntas reales, pero su estilo es cercano.'),
 ex:{t:'combine las dos pruebas',d:'Si difieren.',out:'Simulacro alto y práctica baja: repita la práctica.\nAmbos bajos en un dominio: vuelva a los módulos.'}},
{s:R(['Microsoft Learn','Sandbox del examen'],[['Interfaz','Navegación y temporizador'],['Microsoft Learn','Botón en el examen','1'],['Revisión','Marcar y volver']],'<b>1</b> Ubique el botón de Learn antes del día del examen.'),
 ex:{t:'qué observar',d:'En el recorrido.',out:'Cómo se ve un caso de estudio y cómo se revisan las preguntas marcadas.'}},
{s:R(['Microsoft Learn','Búsqueda'],[['Sweep job YAML','< 90 s'],['Reparto de tráfico','< 90 s'],['Registries','< 90 s'],['Evaluadores de Foundry','< 90 s'],['PTU','< 90 s','1']],'<b>1</b> Cronometre: el reloj del examen no se detiene.'),
 ex:{t:'atajos de búsqueda',d:'Términos en inglés.',out:'“azure ml sweep job yaml”, “online endpoint traffic split”, “foundry evaluation groundedness”.'}},
{s:R(['Microsoft Learn','Examen AI-300'],[['Programar examen','Desde la página del examen','1'],['Pearson VUE','Centro o en línea'],['Jefatura','Fecha y financiamiento']],'<b>1</b> El nombre del perfil debe coincidir con su identificación.'),
 ex:{t:'elija la fecha',d:'Criterio práctico.',out:'Dos o tres semanas después del primer simulacro aprobado, con la evaluación de práctica holgada.'}},
{s:R(['Pearson VUE','En línea'],[['Prueba del sistema','Cámara, micrófono, conexión','1'],['Espacio','Escritorio despejado'],['Identificación','Vigente, mismo nombre']],'<b>1</b> Hágala con días de anticipación y en la misma red.'),
 ex:{t:'si es en centro',d:'Diferencias.',out:'Llegue 30 minutos antes; los objetos personales quedan en un casillero.'}},
{s:R(['F4B-03','Simulacro'],[['Intento 1','registrado'],['Intento 2','una semana antes','1'],['Comparación','por dominio']],'<b>1</b> Use Reiniciar: el intento anterior queda registrado.'),
 ex:{t:'¿está listo?',d:'Regla simple.',out:'Simulacro ≥ 28/40 y práctica holgada en dos intentos seguidos.'}},
{s:R(['Día del examen'],[['Requisitos primero','En casos de estudio'],['Marcar y seguir','Si se atasca'],['Nada en blanco','Antes de terminar','1']],'<b>1</b> Revise que no queden preguntas sin responder.'),
 ex:{t:'control del tiempo',d:'Punto de control.',out:'A los 50 minutos debería ir por la mitad.'}},
{s:R(['Hoja Seguimiento'],[['Resultado','Puntaje y desglose'],['Credencial','Machine Learning Operations Engineer Associate','1'],['Renovación','Recordatorio anual']],'<b>1</b> Registre la credencial y el desglose.'),
 ex:{t:'si no aprueba',d:'Siguiente paso.',out:'Use el desglose, repase con el plan y revise la política de repetición antes de reprogramar.'}}
];
})();