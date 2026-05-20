# @getmate/mate

Paquete de distribucion de Mate con instalador estilo bootstrap.

## Instalacion

```bash
npm install -D @getmate/mate
```

Durante `install`, el paquete descarga el artefacto precompilado para tu plataforma.

## Uso

```bash
npx mate --version
```

## Targets soportados (v1)

- `darwin-arm64` (Apple Silicon)
- `darwin-x64`
- `linux-x64-gnu`
- `win32-x64-msvc`

## Variables opcionales

- `MATE_DIST_BASE_URL`: URL base para descargar releases.
- `MATE_DIST_TAG`: tag de release a usar (por defecto `v<version del paquete>`).
- `MATE_GITHUB_TOKEN` (o `GITHUB_TOKEN`): token para descargar assets desde releases privadas.

## Flujo de release

- `semantic-release` calcula la version desde commits convencionales.
- CI compila binarios por target y los combina con `mate.wasm` y `tree-sitter-mate.wasm`.
- Se publican assets en GitHub Release con formato `mate-v<version>-<target>.<ext>` y `checksums.txt`.
- Luego se publica `@getmate/mate` en npm con la misma version.
