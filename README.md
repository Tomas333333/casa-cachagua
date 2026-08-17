# Casa Cachagua 🏖️

Calendario simple para que la familia (Mamá, Papá, Lucas, Tomás y María Gracia)
marque los fines de semana en que van a poder ir a la playa, entre **agosto
2026 y diciembre 2027**.

Este es el MVP: cada persona elige su nombre (sin contraseña), ve todos los
fines de semana agrupados por mes, y puede marcar "voy" / "no voy" en cada
uno, con una nota opcional (ej: "llego el sábado en la tarde").

## Cómo correrlo en tu computador (VS Code)

Requisitos: tener instalado [Node.js](https://nodejs.org/) versión 18 o
superior. Para revisar tu versión:

```bash
node -v
```

Pasos:

1. Abre esta carpeta (`casa-cachagua`) en VS Code.
2. Abre una terminal en VS Code (`Terminal > New Terminal`).
3. Instala las dependencias (solo la primera vez):

   ```bash
   npm install
   ```

4. Levanta el servidor de desarrollo:

   ```bash
   npm run dev
   ```

5. Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

Cualquier cambio que hagas en el código se refleja al instante (hot reload).
Para probar cómo se ve con otra persona, hay un botón "cambiar" arriba a la
derecha que te deja volver a elegir el nombre.

## Cómo están guardados los datos (por ahora)

Mientras trabajas localmente, cada vez que alguien marca un fin de semana se
guarda en el archivo `data/availability.json` (se crea solo, no está en git).
Eso es perfecto para probar en tu computador, pero **no funciona así en
producción** — ver `DEPLOY.md` para el paso que hay que hacer antes de
desplegar en Vercel.

## Estructura del proyecto

```
src/
  app/
    page.tsx              -> página principal
    api/availability/     -> endpoint que lee/guarda la disponibilidad
    layout.tsx, globals.css
  components/
    App.tsx                -> lógica principal (estado, fetch, etc.)
    NamePicker.tsx          -> pantalla para elegir quién eres
    WeekendCard.tsx         -> tarjeta de cada fin de semana
  lib/
    people.ts               -> lista de personas y sus colores
    weekends.ts              -> genera los fines de semana ago-2026 a dic-2027
    store.ts                 -> lee/escribe data/availability.json
  types.ts
data/
  availability.json          -> "base de datos" local (se crea sola)
```

## Cosas fáciles de personalizar

- **Cambiar el rango de fechas**: editar `RANGE_START` / `RANGE_END` en
  `src/lib/weekends.ts`.
- **Cambiar nombres o colores**: editar `src/lib/people.ts`.
- **Textos / título**: `src/components/NamePicker.tsx` y
  `src/app/layout.tsx`.

## Siguientes pasos (fuera del MVP)

Ideas para después: notificaciones cuando alguien marca un finde,
vista de "quién más va" resumida arriba, exportar a Google Calendar,
autenticación simple por PIN, historial de cambios.

Cuando quieras subir esto a internet para que toda la familia lo use desde
sus celulares, sigue la guía en **`DEPLOY.md`**.
