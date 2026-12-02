/* Vistas del laboratorio F4-02 (mismo orden que LAB) */
(function(){
const tile=(a)=>`<div class="fx-tiles" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">${a.map(x=>`<div class="fx-tile ${x[2]?'hi':''}" style="display:grid"><b>${x[0]}</b><small style="color:var(--soft)">${x[1]}</small>${x[2]?'<i class="fx-n">'+x[2]+'</i>':''}</div>`).join('')}</div>`;
const R=(crumb,a,cap)=>({nav:'home',crumb,v:'raw',html:tile(a),cap});
window.LABX=[
{s:R(['F4-02','Simulacro'],[['Mantener','12 preguntas · meta 9','1'],['Preparar datos','17 preguntas · meta 12'],['Modelos semánticos','11 preguntas · meta 8']],'<b>1</b> Anote cuántas acertó en cada dominio; ese desglose guía el repaso.'),
 ex:{t:'lea su resultado',d:'Ejemplo de interpretación.',out:'30/40: aprobado en el simulacro.\nDominio 1: 7/12 → repasar F2A-04 y F2A-06 antes que nada.'}},
{s:R(['F4-02','Repaso de errores'],[['Error','Pregunta 6: OneLake security'],['Módulo','F2A-04, lección 7','1'],['Nota propia','“Aplica a todos los motores”']],'<b>1</b> Cada error se cierra volviendo a la lección exacta y escribiendo una nota propia.'),
 ex:{t:'tarjeta de repaso',d:'Formato breve.',out:'Pregunta: ¿qué limita carpetas para Spark, SQL y Power BI?\nRespuesta: rol de seguridad de OneLake.'}},
{s:R(['Microsoft Learn','Evaluación de práctica'],[['aka.ms/DP600-PA','Evaluación oficial gratuita','1'],['Resultado por dominio','Compárelo con el simulacro'],['Meta','Resultado holgado, idealmente 80 % o más']],'<b>1</b> La evaluación de práctica no repite preguntas reales, pero su estilo es cercano.'),
 ex:{t:'combine las dos pruebas',d:'Qué hacer si difieren.',out:'Simulacro alto y práctica baja: falta exposición al estilo de Microsoft → repita la práctica.\nAmbos bajos en un dominio: vuelva a los módulos.'}},
{s:R(['Microsoft Learn','Sandbox del examen'],[['Interfaz','Navegación y temporizador'],['Microsoft Learn','Botón en el examen','1'],['Revisión','Marcar y volver','2']],'<b>1</b> Ubique el botón de Learn. <b>2</b> Pruebe marcar una pregunta para revisión.'),
 ex:{t:'qué observar',d:'En el recorrido.',out:'Cómo se ve un caso de estudio, cómo se arrastran opciones y cómo se revisan las marcadas.'}},
{s:R(['Microsoft Learn','Búsqueda'],[['OFFSET (DAX)','meta < 90 s'],['bin() (KQL)','meta < 90 s'],['Permisos de elemento','meta < 90 s'],['Reglas de despliegue','meta < 90 s'],['Actualización incremental','meta < 90 s','1']],'<b>1</b> Cronometre cada búsqueda: en el examen el reloj no se detiene.'),
 ex:{t:'atajos de búsqueda',d:'Cómo encontrar rápido.',out:'Use términos en inglés del producto: “Fabric deployment pipelines rules”, “DAX OFFSET function”.\nVaya directo a la página de referencia, no a módulos de capacitación.'}},
{s:R(['Microsoft Learn','Fabric Analytics Engineer Associate'],[['Programar examen','Desde la página de la certificación','1'],['Pearson VUE','Centro o en línea'],['Jefatura','Fecha y financiamiento']],'<b>1</b> Programe con su perfil de Microsoft Learn: el nombre debe coincidir con su identificación.'),
 ex:{t:'elija la fecha',d:'Criterio práctico.',out:'Dos o tres semanas después del primer simulacro aprobado, fuera de cierres de mes y con la evaluación de práctica holgada.'}},
{s:R(['Pearson VUE','En línea'],[['Prueba del sistema','Cámara, micrófono, conexión','1'],['Espacio','Escritorio despejado, una pantalla'],['Identificación','Vigente, mismo nombre']],'<b>1</b> Haga la prueba del sistema con días de anticipación y en la misma red.'),
 ex:{t:'si es en centro',d:'Diferencias.',out:'Llegue 30 minutos antes con su identificación; los objetos personales quedan en un casillero.'}},
{s:R(['F4-02','Simulacro'],[['Intento 1','registrado'],['Intento 2','una semana antes','1'],['Comparación','¿mejoró cada dominio?']],'<b>1</b> Use Reiniciar: el intento anterior queda registrado para comparar.'),
 ex:{t:'decida si está listo',d:'Regla simple.',out:'Simulacro ≥ 28/40 y evaluación de práctica holgada en dos intentos seguidos → listo para el examen.'}},
{s:R(['Día del examen'],[['Requisitos primero','En casos de estudio'],['Marcar y seguir','Si se atasca'],['Nada en blanco','Antes de terminar','1']],'<b>1</b> Revise que no queden preguntas sin responder.'),
 ex:{t:'control del tiempo',d:'Puntos de control.',out:'A los 50 minutos debería ir por la mitad del examen. Si va atrasado, marque y avance.'}},
{s:R(['Hoja Seguimiento'],[['Resultado','Puntaje y desglose'],['Credencial','Fabric Analytics Engineer Associate','1'],['Renovación','Recordatorio anual']],'<b>1</b> Registre la credencial y el desglose por dominio.'),
 ex:{t:'si no aprueba',d:'Siguiente paso.',out:'Use el desglose por dominio, repase con el plan y revise la política de repetición de Microsoft antes de reprogramar.'}}
];
})();