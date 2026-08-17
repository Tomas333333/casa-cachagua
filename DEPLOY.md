# Guía para desplegar en Vercel

Sigue esta guía cuando ya hayas probado la plataforma en local y quieras que
la familia la use desde internet. Tómate 15-20 minutos la primera vez.

## ⚠️ Paso 0 (importante, antes de invitar a la familia): arreglar el guardado de datos

Ahora mismo los datos se guardan en un archivo (`data/availability.json`) en
el disco del servidor. Eso funciona perfecto en tu computador, pero **en
Vercel no sirve**: cada vez que se despliega o se "duerme" una función, ese
archivo se resetea, y como puede haber varias instancias del servidor
corriendo al mismo tiempo, los cambios de una persona pueden no verse
reflejados para otra. Vas a terminar con datos que se pierden o que no
calzan entre personas.

La solución más simple y sin salir de Vercel es **Vercel Blob** (guardado de
archivos, gratis en el plan Hobby, no requiere crear cuenta en otro lado).

### Cómo activarlo

1. Sube el proyecto a Vercel siguiendo el Paso 1 y 2 más abajo (Vercel Blob
   se activa desde el dashboard de un proyecto ya creado).
2. En [vercel.com](https://vercel.com), entra a tu proyecto → pestaña
   **Storage** → **Create Database** → elige **Blob** → dale un nombre (ej.
   `casa-cachagua-data`) → **Create**.
3. Vercel va a ofrecerte conectarlo al proyecto automáticamente ("Connect
   Project"); acepta. Esto agrega solo la variable de entorno
   `BLOB_READ_WRITE_TOKEN` a tu proyecto en Vercel.
4. En tu computador, instala el paquete:

   ```bash
   npm install @vercel/blob
   ```

5. Reemplaza el contenido de `src/lib/store.ts` por esto:

   ```ts
   import { put, head } from "@vercel/blob";
   import type { AvailabilityData } from "@/types";

   const BLOB_PATH = "availability.json";

   export async function readAvailability(): Promise<AvailabilityData> {
     try {
       const info = await head(BLOB_PATH);
       const res = await fetch(info.url, { cache: "no-store" });
       return (await res.json()) as AvailabilityData;
     } catch {
       return {};
     }
   }

   export async function writeAvailability(data: AvailabilityData): Promise<void> {
     await put(BLOB_PATH, JSON.stringify(data, null, 2), {
       access: "public",
       addRandomSuffix: false,
       allowOverwrite: true,
       contentType: "application/json",
     });
   }

   export async function setEntry(
     weekendId: string,
     personId: string,
     going: boolean,
     note: string | undefined
   ): Promise<AvailabilityData> {
     const data = await readAvailability();
     if (!data[weekendId]) data[weekendId] = {};

     if (!going && !note) {
       delete data[weekendId][personId];
       if (Object.keys(data[weekendId]).length === 0) delete data[weekendId];
     } else {
       data[weekendId][personId] = {
         going,
         note: note || undefined,
         updatedAt: new Date().toISOString(),
       };
     }

     await writeAvailability(data);
     return data;
   }
   ```

6. Guarda, haz commit y push. Vercel vuelve a desplegar solo y desde ahí los
   datos quedan guardados de verdad, compartidos entre todos.

(Si en el futuro esto crece mucho y quieres algo más robusto que un archivo
JSON — por ejemplo historial de cambios, muchos usuarios, o consultas más
complejas — el siguiente paso natural es **Vercel Postgres**, pero para esta
familia Blob es más que suficiente.)

## Paso 1: Subir el proyecto a GitHub

1. Crea un repositorio nuevo y vacío en [github.com/new](https://github.com/new)
   (por ejemplo `casa-cachagua`). No lo inicialices con README.
2. En la terminal, dentro de la carpeta del proyecto:

   ```bash
   git add -A
   git commit -m "Casa Cachagua MVP"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/casa-cachagua.git
   git push -u origin main
   ```

## Paso 2: Importar el proyecto en Vercel

1. Entra a [vercel.com](https://vercel.com) con tu cuenta.
2. **Add New...** → **Project**.
3. Elige el repositorio `casa-cachagua` que acabas de subir (si es la
   primera vez, Vercel te pedirá autorizar acceso a tu cuenta de GitHub).
4. Vercel detecta que es un proyecto Next.js automáticamente — no cambies
   ninguna configuración de build.
5. Click en **Deploy** y espera 1-2 minutos.

Al terminar te da una URL tipo `casa-cachagua.vercel.app` — esa es la que
compartes con la familia.

## Paso 3: Activar Vercel Blob (si no lo hiciste en el Paso 0)

Repite los pasos de la sección **Paso 0** de arriba usando este proyecto ya
desplegado.

## Paso 4: Compartir el link

Manda el link de Vercel por WhatsApp al grupo familiar. Cada uno entra,
elige su nombre una vez (queda guardado en su navegador) y ya puede marcar
sus fines de semana.

## Actualizaciones futuras

Cada vez que quieras agregar algo nuevo (lo que mencionaste: "ya luego le
agregamos más cosas"), basta con hacer los cambios en local, probarlos con
`npm run dev`, y luego:

```bash
git add -A
git commit -m "descripción del cambio"
git push
```

Vercel despliega la nueva versión automáticamente en cuanto haces push.
