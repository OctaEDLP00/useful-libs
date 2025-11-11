# Build Structure

Cuando ejecutas `pnpm build` desde la raíz, los archivos compilados se organizan en la carpeta `/build/` siguiendo la estructura:

```
build/
├── dom/
│   ├── index.js
│   ├── index.d.ts
│   └── index.d.ts.map
├── intl/
│   ├── index.js
│   ├── index.d.ts
│   └── index.d.ts.map
├── magnifying-glass/
│   ├── index.js
│   ├── index.d.ts
│   └── index.d.ts.map
├── neocolors/
│   ├── index.js
│   ├── index.d.ts
│   └── index.d.ts.map
└── vanilla-react-hook/
│   ├── index.js
│   ├── index.d.ts
│   └── index.d.ts.map
```

## Comando de Build

```bash
# Desde la raíz
pnpm build
```

Esto ejecutará:
1. `pnpm -r --filter="./packages/*" run build` - Compila cada paquete con tsup a su carpeta en `/build/<package-name>/`
2. `pnpm run build:organize` - Script de organización (verifica y reporta el estado)

## Archivos Generados

Cada paquete genera:
- **index.js** - Código compilado en formato ESM
- **index.d.ts** - Tipos TypeScript
- **index.d.ts.map** - Source maps de tipos

## Estructura del Proyecto

```
packages/
├── dom/
├── intl/
├── magnifying-glass/
├── neocolors/
└── vanilla-react-hook/

build/                    ← Archivos compilados (generados al hacer build)
├── dom/
├── intl/
├── magnifying-glass/
├── neocolors/
└── vanilla-react-hook/
```

## Ventajas

✅ **Separación clara** entre código fuente y compilado
✅ **Fácil de ignorar en git** (carpeta build está en .gitignore)
✅ **Estructura consistente** para todos los paquetes
✅ **Fácil de limpiar** (eliminar /build/ no afecta fuentes)
