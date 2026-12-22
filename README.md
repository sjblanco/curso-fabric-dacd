# Ruta de conocimiento Microsoft Fabric · DACD

Material de estudio interactivo para el equipo de analistas y científicos de datos de la DACD. Cada módulo trae lecciones guiadas, simuladores, una autoevaluación de 10 preguntas y un laboratorio paso a paso.

| Módulo | Página |
|---|---|
| Portada: registro, ingreso, Mis módulos, Mi ruta y Administración | `index.html` |
| F1-01 · Introducción a la analítica de punta a punta | `f1-01.html` |
| F1-02 · Lakehouses en Fabric | `f1-02.html` |
| F1-03 · Data warehouses en Fabric | `f1-03.html` |
| F1-04 · Ciencia de datos en Fabric | `f1-04.html` |
| F1-05 · Modelos semánticos a escala | `f1-05.html` |
| F1-06 · Fundamentos de Fabric IQ | `f1-06.html` |
| F1-07 · Real-Time Intelligence | `f1-07.html` |
| F1-08 · SQL Database en Fabric | `f1-08.html` |
| F1-INT · Examen y laboratorio integrador de Fundamentos | `f1-int.html` (datos en mods.f109) |
| F2A-01 · Ingesta con Dataflows Gen2 y pipelines (analistas) | `f2a-01.html` (mods.f2a1) |
| F2B-01 · Exploración de datos con notebooks (científicos) | `f2b-01.html` (mods.f2b1) |
| F2A-02 · Arquitectura medallion en el lakehouse (analistas) | `f2a-02.html` (mods.f2a2) |
| F2B-02 · Preprocesamiento con Data Wrangler (científicos) | `f2b-02.html` (mods.f2b2) |
| F2A-03 · Consultas T-SQL en el warehouse (analistas) | `f2a-03.html` (mods.f2a3) |
| F2B-03 · Entrenamiento y seguimiento con MLflow (científicos) | `f2b-03.html` (mods.f2b3) |
| F2A-04 · Seguridad: permisos, RLS y etiquetas (analistas) | `f2a-04.html` (mods.f2a4) |
| F2B-04 · Predicciones por lotes con un modelo desplegado (científicos) | `f2b-04.html` (mods.f2b4) |
| F2A-05 · Modelos semánticos: DAX y Direct Lake | `f2a-05.html` (mods.f2a5) |
| F2A-06 · Git y deployment pipelines | `f2a-06.html` (mods.f2a6) |
| F3-01 · Modelo semántico de Captación | `f3-01.html` (mods.f301) |
| F3-02 · Modelo de clasificación con MLflow sobre Crédito | `f3-02.html` (mods.f302) |
| F3-03 · Demo interna al equipo | `f3-03.html` (mods.f303) |
| F4-01 · Repaso con la guía de estudio DP-600 | `f4-01.html` (mods.f401) |
| F4-02 · Examen DP-600 | `f4-02.html` (mods.f402) |
| F4B-01 · Repaso con la guía de estudio AI-300 | `f4b-01.html` (mods.f4b1) |
| F4B-02 · GenAIOps: evaluación y RAG | `f4b-02.html` (mods.f4b2) |
| F4B-03 · Examen AI-300 | `f4b-03.html` (mods.f4b3) |
| F5-01 · Copilot en Fabric y Power BI | `f5-01.html` (mods.f501) |
| F5-02 · Agentes de datos | `f5-02.html` (mods.f502) |
| F5-03 · Fabric IQ aplicada: ontologías | `f5-03.html` (mods.f503) |
| F5-04 · Gobierno y uso responsable de la IA | `f5-04.html` (mods.f504) |

Cada página de módulo se navega por pestañas (Inicio, Lecciones, Simuladores, Autoevaluación, Laboratorio, Insumos). Las pestañas se controlan con el atributo `data-tab` de cada sección; los simuladores usan `data-sub`.

- **Página:** GitHub Pages, en https://sjblanco.github.io/curso-fabric-dacd/
- **Registro, inicio de sesión y avance:** Firebase (proyecto `curso-fabric-dacd`, plan gratuito Spark). Firebase solo guarda los datos; no aloja la página.

## Cómo funciona

1. La persona se registra con nombre, perfil, área, correo y contraseña. Su solicitud queda **Pendiente**.
2. La administración la aprueba o la rechaza desde el panel **Administración** de la página.
3. Al aprobarla, la persona entra al curso y ve la ruta de su perfil. Su avance se guarda solo.
4. **Salir** cierra la sesión. **Olvidé mi contraseña** envía un correo para restablecerla.

## Administradores

Un administrador es una cuenta registrada cuyo UID está en la colección `admins` de Firestore:

1. La persona se registra en la página.
2. En la consola de Firebase, en **Authentication > Usuarios**, copie su UID.
3. En **Firestore > Datos**, cree el documento `admins/{UID}` con un campo `nombre`.

## Archivos

| Archivo | Para qué |
|---|---|
| `index.html` | La página completa, con el `firebaseConfig` del proyecto |
| `firestore.rules` | Reglas de seguridad publicadas en Firestore |

La configuración de Firebase en `index.html` no es secreta: la seguridad la dan las reglas de `firestore.rules`.

Si cambia `firestore.rules`, publíquelas en la consola: **Firestore > Reglas**.

## Agregar módulos sin perder el avance

- El avance del F1-01 está en la raíz del documento `progress/{uid}`; cada módulo nuevo guarda el suyo en `mods.<id>` (por ejemplo, `mods.f102`).
- Cada página guarda solo sus propios campos (`mergeFields`), así que una página nunca borra el avance de otro módulo.
- Dentro de un módulo, el avance se guarda por posición: no reordene ni borre lecciones, pasos ni preguntas; agregue al final.
