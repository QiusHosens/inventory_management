# 库存管理

基于 **Tauri 2** + **React** + **TypeScript** + **Vite** 的桌面端库存应用，数据本地持久化。

## 环境要求

- **Node.js**（建议 LTS）
- **Rust** 工具链（[`rustup`](https://rustup.rs/)），用于打包桌面应用
- **操作系统**：开发/打包 Windows 时建议安装 [Microsoft C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)（若 `tauri build` 提示缺少链接器）

## 安装依赖

```bash
npm install
```

## 构建说明

### 仅前端（网页资源）

生成 `dist/`，供 Tauri 引用或静态部署：

```bash
npm run build
```

本地预览构建结果：

```bash
npm run preview
```

### 桌面应用（Tauri）

开发模式（会启动 Vite 开发服务器并打开桌面窗口）：

```bash
npm run tauri dev
```

发布构建（安装包/可执行文件输出目录见终端提示，一般在 `src-tauri/target/release/bundle/`）：

```bash
npm run tauri build
```

> 首次执行会下载 Rust 依赖，耗时较长；`beforeBuildCommand` 会自动执行 `npm run build` 生成前端资源。

当前 `tauri.conf.json` 的打包目标**未包含 `msi`**（不使用 WiX），Windows 默认生成 **NSIS 安装包**（`.exe` 安装程序），可避免本机 `light.exe` 失败等问题。若在 **macOS / Linux** 上执行 `tauri build`，会为对应平台生成列表中的目标（如 `dmg`、`deb` 等）。

### Windows：`failed to run ... WixTools...\light.exe`

多为 **MSI（WiX）** 阶段失败。本项目已改为优先使用 **NSIS**，一般不再触发该步骤。

若你自行把 `bundle.targets` 改回包含 **`msi`** 后仍报错，可依次尝试：

1. 删除 Tauri 自带的 WiX 缓存目录后重新打包：  
   `%LOCALAPPDATA%\tauri\WixTools314`（或资源管理器地址栏粘贴上述路径）
2. 确认 `identifier` 为合法反向域名、**`productName` 尽量使用 ASCII**（WiX 对非英文产品名较敏感）；窗口标题仍可在应用内用中文。
3. 使用详细日志排查：`npm run tauri build -- --verbose`

仅需要可执行文件、不要安装包时，可使用：

```bash
npm run tauri build -- --no-bundle
```

## 推荐 IDE

- [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)
