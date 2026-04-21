# Inventory Management

[简体中文](./README.md)

Desktop inventory app built with **Tauri 2** + **React** + **TypeScript** + **Vite**, with local persistence.

## Requirements

- **Node.js** (LTS recommended)
- **Rust toolchain** ([`rustup`](https://rustup.rs/)) for desktop packaging
- **OS note**: on Windows, install [Microsoft C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) if `tauri build` reports missing linker/toolchain

## Install Dependencies

```bash
npm install
```

## Run and Build

### Development

- Chinese mode (default):

```bash
npm run dev:zh
```

- English mode:

```bash
npm run dev:en
```

### Desktop Development (Tauri Dev)

- Chinese desktop mode:

```bash
npm run dev:app:zh
```

- English desktop mode:

```bash
npm run dev:app:en
```

### Build Frontend Assets Only

- Chinese assets (default):

```bash
npm run build:web:zh
```

- English assets:

```bash
npm run build:web:en
```

### Build Desktop App (Tauri)

- Chinese app bundle:

```bash
npm run build:app:zh
```

- English app bundle:

```bash
npm run build:app:en
```

- Build both Chinese and English bundles:

```bash
npm run build:all
```

Build outputs are typically under `src-tauri/target/release/bundle/` (check terminal output for exact paths).
