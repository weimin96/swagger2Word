# Swagger to Word

<div align="center">

![Vue.js](https://img.shields.io/badge/Vue.js-3.x-4FC08D?style=flat&logo=vue.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=flat&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?style=flat&logo=tailwindcss&logoColor=white)

![License](https://img.shields.io/badge/license-MIT-green?style=flat)
![Version](https://img.shields.io/badge/version-1.0.0-blue?style=flat)

</div>

## 项目介绍

**Swagger to Word** 是一个现代化的 Web 应用程序，能够将 Swagger/OpenAPI 文档转换为专业的 Word 文档。支持 Swagger 2.0 和 OpenAPI 3.0 规范，让您的 API 文档生成变得更加简单高效。

### 核心功能

- **文档转换** - 将 Swagger JSON 转换为专业 Word 文档
- **模板支持** - 支持自定义 Word 模板，灵活配置  
- **多规范支持** - 支持 Swagger 2.0 和 OpenAPI 3.0
- **接口预览** - 实时预览 API 接口详情
- **选择性导出** - 可选择性导出需要的接口
- **响应式设计** - 支持各种设备访问

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- pnpm >= 8.0.0

### 安装依赖

```bash
# 克隆项目
git clone https://github.com/your-username/swagger-to-word.git
cd swagger-to-word

# 安装依赖
pnpm install
```

### 开发环境

```bash
# 启动开发服务器
pnpm dev
```

访问 `http://localhost:5173` 查看应用

### 生产构建

```bash
# 构建项目
pnpm build

# 预览构建结果
pnpm preview
```

## 使用说明

### 1. 加载 Swagger 文档

- **在线加载**: 输入 Swagger API 地址，点击加载按钮
- **本地上传**: 上传本地的 `swagger.json` 文件

### 2. 配置模板

- 系统提供默认 Word 模板
- 支持上传自定义 Word 模板
- 可下载默认模板作为参考

### 3. 预览和编辑

- 实时预览 API 接口信息
- 可编辑文档标题、版本号、描述
- 支持接口分组显示和筛选

### 4. 导出文档

- 选择需要导出的接口
- 支持全选/反选功能
- 一键导出为 Word 文档

## 🛠️ 技术栈

| 技术 | 说明 | 版本 |
|------|------|------|
| ![Vue.js](https://img.shields.io/badge/-Vue.js-4FC08D?style=flat&logo=vue.js&logoColor=white) | 前端框架 | 3.5+ |
| ![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white) | 编程语言 | 5.9+ |
| ![Vite](https://img.shields.io/badge/-Vite-646CFF?style=flat&logo=vite&logoColor=white) | 构建工具 | 6.0+ |
| ![Tailwind CSS](https://img.shields.io/badge/-Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white) | CSS 框架 | 4.1+ |
| ![Docxtemplater](https://img.shields.io/badge/-Docxtemplater-4479A1?style=flat&logo=microsoft-word&logoColor=white) | Word 模板引擎 | 3.67+ |

## 部署指南

### 静态部署

```bash
# 构建项目
pnpm build

# 将 dist 目录部署到静态服务器
```

## 许可证

本项目基于 [MIT](LICENSE) 许可证开源。

---

<div align="center">

### ⭐ 如果这个项目对你有帮助，请给个 Star！

Made with ❤️ by [weimin96](https://github.com/weimin96)

</div>
