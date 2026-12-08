# Behind the Frame : Azur Promilia｜蓝色星原 PC 渲染管线深度帧分析（完整离线版）

- **目标版本与管线**：《蓝色星原：旅谣》PC 端（Unity 2022.3.62f3 `PcAzurRenderPipelineAsset` · Direct3D 11）
- **核心参数**：内部渲染 `1510×850` → AMD FSR3 升采样至 `2560×1440` · RTX 5080 实测全帧耗时 **11.878 ms**（18 阶段）
- **交互完整度**：**161 张高清插图**、**125 个原始 GPU 纹理数据集**（含 6 张完整 `192×192×192` 3D PRT GI 体积全量切片）、**5 张定制矢量架构图**、零外部 CDN 依赖

---

## 如何浏览（本地离线 / GitHub Pages）

本站点是 **100% 纯静态网站**（无任何后端服务或外部 CDN 依赖），同时支持以下两种访问方式：

### 方式一：本地离线一键预览
由于站点使用原生 ES Modules 与 `fetch()` 按需加载纹理切片及 Brotli WebAssembly 解码器，请勿直接用 `file://` 双击打开 `zh.html`：

1. **双击运行**目录内的 **`start-server.bat`**（或在终端执行 `python serve.py`）。
2. 脚本会在本地回环地址（默认 `http://127.0.0.1:8766/zh.html`）启动轻量静态服务并自动打开默认浏览器，全程无需联网。

### 方式二：直接部署至 GitHub Pages
将本目录内容直接推送至 GitHub Pages 仓库分支即可在线访问（已内置 `.nojekyll`，全相对路径，最大单文件 1.04 MB，总计约 122.7 MB，无需 Git LFS 或任何构建步骤）。

### 交互式 GPU 纹理查看器功能
点击正文任意插图（包括 2 列 / 3 列并排图组内的任意缩略图）均可打开 **在线 GPU 原始纹理查看器**，支持：
- **Before / After 源切换**（查看单个绘制步骤前后的像素变化）
- **Mip / Array Layer / 3D Z-Slice（0–191）** 切换（适用于 6 张 192³ PRT GI 体积、360 层 ASM 阴影样本、48 层反射探针、10 级 SSSR 与 Hi-Z 金字塔）
- **RGBA / D / S 通道分离、HDR EV 曝光滑块、黑白点调节、法线解码与逐像素原始数值读取**

---

## 目录结构说明

| 目录 / 文件 | 说明 |
| :--- | :--- |
| `zh.html` / `index.html` | 完整中文深度分析正文、高频速查导航与交互骨架 |
| `article.js` / `viewer.js` / `texture.js` / `codec.js` / `framegraph.js` / `style.css` | 交互式 FrameGraph、左侧手风琴定位目录、并排图组与在线 GPU 纹理像素解码器核心源码 |
| `figures.json` / `dependencies.json` | 全部 161 张插图元数据与切片依赖索引 |
| `img/` | 全部 161 张高清 `.webp` 预览插图 |
| `diagrams/` | 5 张定制 SVG 矢量架构图（全帧资源流、五 MRT & Stencil、角色混合前向与刘海投影、PRT GI & 三级反射、FSR3 & 后处理） |
| `datasets/` | 125 个 GPU 渲染资源的原始格式、Mip、Array 与 3D 切片描述 JSON |
| `data/` | 全部 Brotli 字节平面差分压缩的原始 GPU 纹理切片（`.txb`） |
| `vendor/` | 本地化 KaTeX 公式引擎/字体与 Brotli WebAssembly 解码器 |
| `serve.py` / `start-server.bat` / `.nojekyll` | 本地离线一键预览服务脚本与 GitHub Pages 静态部署标记 |
