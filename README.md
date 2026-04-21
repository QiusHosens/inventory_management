# 库存管理

[English](./README.en.md)

基于 **Tauri 2** + **React** + **TypeScript** + **Vite** 的桌面端库存应用，数据本地持久化。

## 环境要求

- **Node.js**（建议 LTS）
- **Rust** 工具链（[`rustup`](https://rustup.rs/)），用于打包桌面应用
- **操作系统**：开发/打包 Windows 时建议安装 [Microsoft C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)（若 `tauri build` 提示缺少链接器）

## 安装依赖

```bash
npm install
```

## 运行与构建

### 开发模式

- 中文开发模式（默认）：

```bash
npm run dev:zh
```

- 英文开发模式：

```bash
npm run dev:en
```

### 桌面开发模式（Tauri Dev）

- 中文版桌面调试：

```bash
npm run dev:app:zh
```

- 英文版桌面调试：

```bash
npm run dev:app:en
```

### 仅构建前端

- 中文资源（默认）：

```bash
npm run build:web:zh
```

- 英文资源：

```bash
npm run build:web:en
```

### 构建桌面应用（Tauri）

- 中文版应用：

```bash
npm run build:app:zh
```

- 英文版应用：

```bash
npm run build:app:en
```

- 一次构建中英文两个版本：

```bash
npm run build:all
```

构建产物默认输出到 `src-tauri/target/release/bundle/`（具体以终端输出为准）。
