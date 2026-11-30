/* Vistas y ejemplos del laboratorio F2A-04 (mismo orden que LAB) */
(function(){
const T=['#Schemas','dbo','clientes','seg','usuario_oficina'];
const FN=`CREATE SCHEMA seg;
GO
CREATE TABLE seg.usuario_oficina (usuario VARCHAR(100), oficina VARCHAR(40));
INSERT INTO seg.usuario_oficina VALUES
 ('su.correo@bp.fi.cr', 'Heredia Centro'),
 ('companero@bp.fi.cr', 'Cartago Centro'),
 ('companero@bp.fi.cr', 'Alajuela Centro');
GO
CREATE FUNCTION seg.fn_oficina (@oficina VARCHAR(40))
RETURNS TABLE
WITH SCHEMABINDING
AS
RETURN SELECT 1 AS permitido
       FROM seg.usuario_oficina
       WHERE oficina = @oficina AND usuario = USER_NAME();`;
const POL=`CREATE SECURITY POLICY seg.pol_oficina
ADD FILTER PREDICATE seg.fn_oficina(oficina) ON dbo.clientes
WITH (STATE = ON);
GO
SELECT oficina, COUNT(*) AS clientes, SUM(saldo) AS saldo
FROM dbo.clientes GROUP BY oficina;`;
const MASK=`ALTER TABLE dbo.clientes ALTER COLUMN cedula
  ADD MASKED WITH (FUNCTION = 'partial(0,"X-XXXX-",4)');
ALTER TABLE dbo.clientes ALTER COLUMN correo
  ADD MASKED WITH (FUNCTION = 'email()');
ALTER TABLE dbo.clientes ALTER COLUMN telefono
  ADD MASKED WITH (FUNCTION = 'partial(0,"XXXX-",4)');`;
window.LABX=[
{s:{crumb:['DACD-Lab-SuNombre','Manage access'],rib:['Manage access|1'],v:'access',add:['companero@bp.fi.cr|2','Viewer ▾|2'],people:[['Usted','Admin'],['Compañero del curso','Viewer|2']],cap:'<b>1</b> <b>Manage access</b>. <b>2</b> Agregue al compañero como <b>Viewer</b>: lee, pero no crea ni comparte.'},
 ex:{t:'arme la matriz de acceso',d:'Antes de dar permisos, escriba el caso de uso.',out:'Persona / grupo     Necesita                  Acceso mínimo\nAnalistas DACD      Crear y editar            Contributor\nJefatura Heredia    Ver su cartera            Viewer + RLS (Heredia)\nAuditor externo     Consultar una vista       Share › Read + GRANT a la vista'}},
{s:{crumb:['DACD-Lab-SuNombre','wh_f2a4'],rib:['New SQL query|1','Run'],v:'sql',tree:['#Schemas','dbo','clientes'],code:'SELECT oficina, COUNT(*) AS clientes, SUM(saldo) AS saldo\nFROM dbo.clientes GROUP BY oficina ORDER BY oficina;',grid:{cols:['oficina','clientes','saldo'],rows:[['Alajuela Centro','3','4580000'],['Cartago Centro','3','7720000'],['Heredia Centro','3','11160000'],['Oficina Central','3','18050000']],num:[1,2]},msg:'(4 filas) · total 41 510 000',cap:'<b>1</b> Warehouse <b>wh_f2a4</b> con el script de práctica. Esta es la “vista completa” antes de proteger.'},
 ex:{t:'identifique los datos sensibles',d:'Clasifique cada columna antes de seguir.',out:'Identificación directa: nombre, cedula\nContacto: correo, telefono\nFinanciero: saldo\nOperativo: id_cliente, oficina'}},
{s:{crumb:['wh_f2a4','Share'],rib:['··· › Share|1'],v:'pane',lt:'Permisos adicionales',left:['Read all data using SQL (ReadData)|2','Read all OneLake data (ReadAll)|2','Build reports on the default semantic model|2'],right:'<div class="fx-modal"><div class="fx-f"><label>Personas o grupos</label><div class="fx-in"><span>grupo-auditoria@bp.fi.cr</span></div></div><div style="justify-self:end"><span class="fx-b pri">Grant</span></div></div>',cap:'<b>1</b> <b>Share</b> desde el warehouse. <b>2</b> Sin marcar nada se otorga solo <b>Read</b> (conectarse). Solo revise: no comparta fuera del curso.'},
 ex:{t:'acceso granular con Read',d:'Si comparte solo con Read, el usuario se conecta pero no ve tablas hasta que usted conceda objetos.',code:'GRANT SELECT ON dbo.vw_clientes_publico TO [grupo-auditoria@bp.fi.cr];',out:'El grupo ve solo la vista. Las tablas no aparecen en su explorador.'}},
{s:{crumb:['wh_f2a4','SQL query 2'],v:'sql',tree:['#Schemas','dbo','clientes','#Views','vw_clientes_publico|1'],code:'CREATE VIEW dbo.vw_clientes_publico AS\nSELECT id_cliente, nombre, oficina FROM dbo.clientes;\nGO\nDENY SELECT ON dbo.clientes (saldo) TO [companero@bp.fi.cr];',msg:'Comandos completados correctamente.',cap:'<b>1</b> La vista expone solo columnas no sensibles. El <b>DENY</b> retira saldo al compañero aunque sea Viewer.'},
 ex:{t:'revise los permisos concedidos',d:'Consulte el catálogo de permisos.',code:'SELECT pr.name, pe.permission_name, pe.state_desc,\n       OBJECT_NAME(pe.major_id) AS objeto, pe.minor_id AS columna\nFROM sys.database_permissions pe\nJOIN sys.database_principals pr ON pr.principal_id = pe.grantee_principal_id\nWHERE pe.major_id > 0;',out:'companero@bp.fi.cr · SELECT · DENY · clientes · 7 (saldo)'}},
{s:{crumb:['wh_f2a4','SQL query 3'],v:'sql',tree:['#Schemas','dbo','clientes','seg','usuario_oficina|1','#Functions','fn_oficina|2'],code:FN,msg:'Comandos completados correctamente.',cap:'<b>1</b> Tabla de seguridad: quién ve qué oficina. <b>2</b> Función de predicado: devuelve una fila si el usuario puede ver esa oficina. Use los correos reales de su cuenta y la del compañero.'},
 ex:{t:'pruebe la función sola',d:'Antes de crear la política, verifique qué devuelve.',code:"SELECT USER_NAME() AS yo;\nSELECT * FROM seg.fn_oficina('Heredia Centro');\nSELECT * FROM seg.fn_oficina('Cartago Centro');",out:'yo = su.correo@bp.fi.cr\nHeredia Centro → 1 fila (permitido = 1)\nCartago Centro → 0 filas'}},
{s:{crumb:['wh_f2a4','SQL query 4'],v:'sql',tree:['#Schemas','dbo','clientes','seg','#Security policies','pol_oficina|1'],code:POL,grid:{cols:['oficina','clientes','saldo'],rows:[['Heredia Centro','3','11160000']],num:[1,2]},msg:'(1 fila)',cap:'<b>1</b> Con la política activa, usted (Admin) ve solo Heredia Centro: RLS aplica a todos.'},
 ex:{t:'apague y encienda la política',d:'Útil para mantenimiento, pero queda registrado.',code:'ALTER SECURITY POLICY seg.pol_oficina WITH (STATE = OFF);\n-- … consultas de mantenimiento …\nALTER SECURITY POLICY seg.pol_oficina WITH (STATE = ON);',out:'OFF: 12 filas · ON: 3 filas.\nNunca deje la política apagada en producción.'}},
{s:{crumb:['wh_f2a4','SQL query 5'],v:'sql',tree:T,code:MASK+'\nGO\nSELECT nombre, cedula, correo, telefono FROM dbo.clientes;',grid:{cols:['nombre','cedula','correo','telefono'],rows:[['Carla Vargas','4-0211-0567','carla.vargas@correo.cr','8301-7722'],['Pedro Castro','4-0189-0344','pedro.castro@correo.cr','8412-6650'],['Andrés Quesada','4-0402-0298','andres.quesada@correo.cr','8325-8846']],num:[]},msg:'(3 filas) · como Admin ve los datos reales',cap:'Las máscaras están activas, pero usted es Admin: tiene permisos elevados y ve el dato real. La prueba la hace el compañero.'},
 ex:{t:'liste las columnas enmascaradas',d:'Documente qué está protegido.',code:'SELECT OBJECT_NAME(object_id) AS tabla, name, masking_function\nFROM sys.masked_columns;',out:'clientes · cedula   · partial(0, "X-XXXX-", 4)\nclientes · correo   · email()\nclientes · telefono · partial(0, "XXXX-", 4)'}},
{s:[{crumb:['wh_f2a4 (compañero, Viewer)','SQL query 1'],v:'sql',tree:['#Schemas','dbo','clientes'],code:'SELECT id_cliente, nombre, cedula, correo, telefono, oficina\nFROM dbo.clientes ORDER BY id_cliente;',grid:{cols:['id','nombre','cedula','correo','telefono','oficina'],rows:[['2','Luis Mora','X-XXXX-0912','lXXX@XXXX.com','XXXX-1188','Alajuela Centro'],['4','José Solís','X-XXXX-0123','jXXX@XXXX.com','XXXX-3091','Cartago Centro'],['7','Sofía Araya','X-XXXX-0455','sXXX@XXXX.com','XXXX-9031','Alajuela Centro'],['8','Diego Chaves','X-XXXX-0876','dXXX@XXXX.com','XXXX-1402','Cartago Centro'],['11','Valeria Brenes','X-XXXX-0733','vXXX@XXXX.com','XXXX-0379','Alajuela Centro'],['12','Jorge Calderón','X-XXXX-0154','jXXX@XXXX.com','XXXX-6215','Cartago Centro']],num:[0]},msg:'(6 filas)',cap:'El compañero ve solo sus dos oficinas y los datos enmascarados.'},
    {crumb:['wh_f2a4 (compañero, Viewer)','SQL query 2'],v:'sql',code:'SELECT * FROM dbo.clientes;',msg:"Error: se denegó el permiso SELECT en la columna 'saldo' del objeto 'clientes'.",err:1,cap:'SELECT * falla por la columna denegada. Sin saldo, la consulta funciona.'}],
 ex:{t:'dé UNMASK solo si se justifica',d:'Por ejemplo, para el área de cumplimiento.',code:'GRANT UNMASK TO [grupo-cumplimiento@bp.fi.cr];',out:'El grupo ve los datos reales; el resto de Viewer sigue viendo la máscara.\n(En el laboratorio, solo lea el ejemplo.)'}},
{s:[{crumb:['wh_f2a4','Settings'],v:'settings',tabs:['About','Sensitivity label|1','Endorsement|2'],on:'Endorsement',body:[['Etiqueta','Confidencial|1'],['Respaldo','Promoted|2'],['Certified','Requiere autorización del administrador']],cap:'<b>1</b> Etiqueta de sensibilidad, si su tenant la tiene. <b>2</b> Marque el warehouse como <b>Promoted</b>.'},
    {crumb:['lh_f2a2','Manage OneLake security'],rib:['Manage OneLake security|3'],v:'access',people:[['DefaultReader','Tables y Files · todos los usuarios con ReadAll|3']],ok:'New role',cap:'<b>3</b> En un lakehouse revise el rol <b>DefaultReader</b>. Un rol nuevo puede limitar carpetas o tablas para todos los motores. No lo modifique.'}],
 ex:{t:'diseñe un rol de OneLake',d:'Describa el rol para un ingeniero que solo debe leer captación.',out:'Rol: lectura_captacion\nCarpetas: Tables/gold_neto_oficina\nMiembros: grupo-ingenieria-captacion@bp.fi.cr\nEfecto: Spark, SQL y Power BI ven solo esa tabla.'}},
{s:{nav:'home',crumb:['Microsoft Learn','Logros'],v:'raw',html:'<div class="fx-tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fx-tile hi" style="display:grid">🏆 Trofeos de los módulos<small style="color:var(--soft)">Secure data access · Secure a data warehouse</small><i class="fx-n">1</i></div><div class="fx-tile" style="display:grid"><b>Hoja Seguimiento</b><small style="color:var(--soft)">F2A-04 · Estado: <span class="hi">Completado <i class="fx-n">2</i></span></small></div></div>',cap:'<b>1</b> Los dos trofeos en Learn. <b>2</b> Evidencia en la hoja Seguimiento.'},
 ex:{t:'limpie su laboratorio',d:'Retire lo que creó para el compañero.',code:'DROP SECURITY POLICY seg.pol_oficina;\nREVOKE SELECT ON dbo.clientes (saldo) TO [companero@bp.fi.cr];',out:'Y en Manage access, quite al compañero si ya no lo necesita.'}}
];
})();
