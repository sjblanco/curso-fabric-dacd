/* Vistas y ejemplos del laboratorio F3-01 (mismo orden que LAB) */
(function(){
const PERF=`from pyspark.sql import functions as F
b = spark.read.table("bronce_saldos")
print("filas", b.count(), "| cuentas", b.select("cuenta_id").distinct().count())
print("duplicados", b.count() - b.dropDuplicates().count())
validos = ["AHORRO_VISTA", "CTA_CORRIENTE", "CDP_06M", "CDP_12M"]
print("codigo raro", b.filter(~F.col("producto").isin(validos)).count())
print("negativos", b.filter("saldo_millones < 0").count())`;
const PLATA=`norm = (b.withColumn("producto", F.regexp_replace(F.upper("producto"), "-", "_"))
         .dropDuplicates())
rechazos = (norm.filter("saldo_millones < 0")
              .withColumn("motivo", F.lit("saldo negativo")))
plata = (norm.filter("saldo_millones >= 0")
            .withColumn("fecha_corte", F.to_date("fecha_corte")))
rechazos.write.mode("overwrite").saveAsTable("plata_rechazos")
plata.write.mode("overwrite").saveAsTable("plata_saldos")
plata.count(), rechazos.count()`;
const ORO=`dim_producto = spark.createDataFrame([
    (1, "AHORRO_VISTA", "Ahorro a la vista", "Vista"), (2, "CTA_CORRIENTE", "Cuenta corriente", "Vista"),
    (3, "CDP_06M", "CDP 6 meses", "Plazo"), (4, "CDP_12M", "CDP 12 meses", "Plazo")],
    "producto_id int, codigo string, producto string, tipo string")
dim_oficina = spark.createDataFrame([(1, "Oficina Central"), (2, "Heredia Centro"),
    (3, "Alajuela Centro"), (4, "Cartago Centro")], "oficina_id int, oficina string")
dim_fecha = (spark.sql("SELECT explode(sequence(to_date('2026-01-01'), to_date('2026-12-31'), interval 1 day)) AS fecha")
    .withColumn("anio", F.year("fecha")).withColumn("mes", F.month("fecha"))
    .withColumn("anio_mes", F.date_format("fecha", "yyyy-MM")))
dim_cliente = spark.read.table("bronce_clientes").select("cliente_id", "segmento")
fact_saldo = (plata.join(dim_producto.select("producto_id", F.col("codigo").alias("producto")), "producto")
                   .join(dim_oficina, "oficina")
                   .select("fecha_corte", "cuenta_id", "cliente_id", "producto_id", "oficina_id", "saldo_millones"))
for n, d in [("dim_producto", dim_producto), ("dim_oficina", dim_oficina), ("dim_fecha", dim_fecha),
             ("dim_cliente", dim_cliente), ("fact_saldo", fact_saldo)]:
    d.write.mode("overwrite").saveAsTable(n)
fact_saldo.count()`;
const SALDO=`Saldo cierre =
CALCULATE (
    SUM ( fact_saldo[saldo_millones] ),
    LASTNONBLANK ( dim_fecha[fecha], CALCULATE ( SUM ( fact_saldo[saldo_millones] ) ) )
)`;
const NEG=`Var vs mes anterior =
VAR anterior = CALCULATE ( [Saldo cierre], DATEADD ( dim_fecha[fecha], -1, MONTH ) )
RETURN DIVIDE ( [Saldo cierre] - anterior, anterior )
Participación % = DIVIDE ( [Saldo cierre], CALCULATE ( [Saldo cierre], ALL ( dim_producto ) ) )
Clientes = CALCULATE ( DISTINCTCOUNT ( fact_saldo[cliente_id] ),
    LASTNONBLANK ( dim_fecha[fecha], CALCULATE ( SUM ( fact_saldo[saldo_millones] ) ) ) )
Saldo promedio por cliente = DIVIDE ( [Saldo cierre], [Clientes] )
Concentración top 10 = DIVIDE (
    CALCULATE ( [Saldo cierre], TOPN ( 10, ALL ( dim_cliente[cliente_id] ), [Saldo cierre] ) ),
    [Saldo cierre] )`;
const TR=['#Tablas','dim_cliente','dim_fecha','dim_oficina','dim_producto','fact_saldo'];
window.LABX=[
{s:{crumb:['DACD-Lab-SuNombre','nb_f301_bronce'],v:'nb',lh:'lh_f301',cells:[['# Pegue y ejecute el script de ensayo','(3176, 6) 317',1]],cap:'<b>1</b> Se crean <b>bronce_saldos</b> y <b>bronce_clientes</b> tal como llegarían de la fuente, con errores incluidos.'},
 ex:{t:'escriba la ficha del modelo primero',d:'Antes de limpiar, defina qué va a construir.',out:'Propósito: saldos de captación al cierre por oficina, producto y segmento.\nGrano: una cuenta por cierre mensual.\nUsuarios: Gerencia de Captación y jefaturas de oficina (solo su oficina).\nValidación: saldo de cierre contra la cifra contable del mes.'}},
{s:{crumb:['lh_f301','nb_f301_plata'],v:'nb',lh:'lh_f301',cells:[[PERF,'filas 3176 | cuentas 317\nduplicados 6\ncodigo raro 8\nnegativos 2',1]],cap:'<b>1</b> Perfil de calidad: tres problemas que la capa plata debe resolver.'},
 ex:{t:'vea los códigos raros',d:'Cuente cada variante.',code:'b.groupBy("producto").count().orderBy("count").show()',out:'cdp-12m · ahorro-vista · cta-corriente · cdp-06m (8 filas en total)\n+ los cuatro códigos válidos con el resto de filas'}},
{s:{crumb:['lh_f301','nb_f301_plata'],v:'nb',lh:'lh_f301',cells:[[PLATA,'(3168, 2)',1]],cap:'<b>1</b> Primero normalizar y luego quitar duplicados: al normalizar podrían aparecer duplicados nuevos. Los 2 negativos quedan en <b>plata_rechazos</b>.'},
 ex:{t:'reporte los rechazos',d:'Lo que enviaría al dueño del dato.',code:'spark.read.table("plata_rechazos").select("fecha_corte", "cuenta_id", "saldo_millones", "motivo").show()',out:'2026-01-31 · cuenta 2  · −1,0 · saldo negativo\n2026-01-31 · cuenta 26 · −1,0 · saldo negativo'}},
{s:[{crumb:['lh_f301','nb_f301_oro'],v:'nb',lh:'lh_f301',cells:[[ORO,'3168',1]],cap:'<b>1</b> Dimensiones con atributos de negocio y la tabla de hechos con claves enteras.'},
    {crumb:['lh_f301'],v:'lake',name:'lh_f301',tables:['bronce_clientes','bronce_saldos','plata_rechazos','plata_saldos','dim_cliente|2','dim_fecha|2','dim_oficina|2','dim_producto|2','fact_saldo|2'],files:[],cap:'<b>2</b> La capa oro: cinco tablas listas para el modelo.'}],
 ex:{t:'verifique la integridad',d:'Todo hecho debe encontrar su dimensión.',code:'fact_saldo.join(dim_producto, "producto_id", "left_anti").count()',out:'0 filas huérfanas. Si fueran más de 0, faltaría normalizar un código o agregar un producto.'}},
{s:{crumb:['sm_captacion_f301','Model view'],rib:['Mark as date table|2','Hide|3'],v:'diagram',link:'*—1',boxes:[['dim_producto · dim_oficina · dim_cliente|1','uno'],['fact_saldo','varios · dirección única'],['dim_fecha|2','tabla de fechas']],cap:'<b>1</b> Relaciones de varios a uno. <b>2</b> Marque dim_fecha. <b>3</b> Oculte cuenta_id, producto_id, oficina_id y saldo_millones.'},
 ex:{t:'agregue una jerarquía',d:'Tipo › producto en dim_producto.',out:'Jerarquía “Producto”: tipo (Vista, Plazo) › producto.\nOctubre: Vista 1 623,0 (23,41 %) · Plazo 5 309,8 (76,59 %).'}},
{s:{crumb:['sm_captacion_f301','DAX query view'],v:'sql',tree:TR,code:SALDO+'\n\nEVALUATE ROW ( "Cierre", [Saldo cierre],\n  "Suma ingenua", SUM ( fact_saldo[saldo_millones] ) )',grid:{cols:['[Cierre]','[Suma ingenua]'],rows:[['6932.8','66854.7']],num:[0,1]},cap:'La medida correcta toma octubre, el último cierre. La suma ingenua acumula los 10 cierres.'},
 ex:{t:'vea la tendencia de cierres',d:'Por mes, la medida da el cierre de cada mes.',out:'2026-01: 6 351,6 … 2026-09: 6 945,6 · 2026-10: 6 932,8\nCrecimiento enero–octubre: +9,15 %'}},
{s:{crumb:['sm_captacion_f301','DAX query view'],v:'sql',tree:TR,code:NEG,grid:{cols:['Medida (octubre)','Valor'],rows:[['Var vs mes anterior','-0.0018'],['Participación % CDP_12M','0.4943'],['Clientes','200'],['Saldo promedio por cliente','34.66'],['Concentración top 10','0.4987']],num:[1]},cap:'Casi la mitad del saldo está en 10 clientes: un dato que la gerencia querrá ver.'},
 ex:{t:'lea por segmento',d:'Saldo de cierre en octubre por segmento.',out:'Corporativo 3 538,7 (13 clientes) · Pymes 2 255,7 · Personas 1 138,3\nLos 13 clientes corporativos tienen más de la mitad del saldo.'}},
{s:{crumb:['sm_captacion_f301','Manage roles'],rib:['Manage roles|1','View as|2'],v:'settings',tabs:['Oficina Heredia|1'],on:'Oficina Heredia',body:[['Tabla','dim_oficina'],['Filtro DAX','[oficina] = "Heredia Centro"|1'],['View as','Saldo 1 760,3 · 41 clientes|2']],cap:'<b>1</b> Rol con filtro sobre dim_oficina. <b>2</b> <b>View as</b> confirma lo que vería la jefatura de Heredia.'},
 ex:{t:'rol dinámico para todas las oficinas',d:'Un solo rol con una tabla de seguridad.',code:'-- Tabla seg_usuario_oficina (correo, oficina) relacionada con dim_oficina\n[correo] = USERPRINCIPALNAME ()',out:'Cada jefatura ve su oficina con un solo rol; se mantiene la tabla, no los roles.'}},
{s:{crumb:['sm_captacion_f301','Reporte'],v:'report',title:'Saldo de cierre por oficina (octubre 2026)',bars:[['Oficina Central',3389.8,'3 389,8'],['Heredia Centro',1760.3,'1 760,3'],['Alajuela Centro',1085.4,'1 085,4'],['Cartago Centro',697.3,'697,3']],fields:['*oficina','*Saldo cierre','Var vs mes anterior','Concentración top 10'],cap:'Reporte de una página. Agregue tarjetas con Saldo cierre, Clientes y Concentración top 10.'},
 ex:{t:'prepare el modelo para Copilot',d:'Descripción y sinónimos de una medida.',out:'Saldo cierre — “Saldo de captación al último cierre mensual disponible, en millones de colones.”\nSinónimos de CDP: depósitos a plazo, certificados.\nPrueba: “¿cuál es el saldo de CDP en Heredia?”'}},
{s:{nav:'home',crumb:['DACD-Captacion-DEV'],v:'raw',html:'<div class="fx-tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fx-tile hi" style="display:grid">Caso real<small style="color:var(--soft)">Workspace de desarrollo autorizado · datos aprobados</small><i class="fx-n">1</i></div><div class="fx-tile" style="display:grid"><b>Ficha del modelo</b><small style="color:var(--soft)">Validación contra la cifra oficial</small><i class="fx-n">2</i></div><div class="fx-tile" style="display:grid"><b>Hoja Seguimiento</b><small style="color:var(--soft)">F3-01 · Estado: <span class="hi">Completado <i class="fx-n">3</i></span></small></div></div>',cap:'<b>1</b> Repita el diseño con datos reales autorizados. <b>2</b> Valide y documente. <b>3</b> Registre la evidencia.'},
 ex:{t:'registre la validación',d:'Así se ve una línea de validación en la ficha.',out:'Saldo de cierre oct-2026 · Modelo: X · Oficial contable: Y · Diferencia: Z (debe explicarse si no es 0)\nRevisado por: jefatura DACD · Fecha: …'}}
];
})();
