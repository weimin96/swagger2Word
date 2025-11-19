// ESLint 配置文件 - 使用新的 Flat Config 格式
// 导入所需的插件和解析器
import js from '@eslint/js'                    // ESLint 官方推荐的 JavaScript 规则
import vue from 'eslint-plugin-vue'            // Vue.js 代码检查插件
import vueParser from 'vue-eslint-parser'      // Vue 文件解析器
import tsParser from '@typescript-eslint/parser' // TypeScript 代码解析器
import typescript from '@typescript-eslint/eslint-plugin' // TypeScript 专用规则
import prettier from 'eslint-plugin-prettier'  // Prettier 代码格式化集成
import configPrettier from 'eslint-config-prettier' // 关闭与 Prettier 冲突的规则
import globals from 'globals'                  // 全局变量定义

// 导出一个数组，包含所有的 linting 配置
export default [
  // 基础配置：JavaScript 推荐规则
  js.configs.recommended,
  
  // Vue 推荐规则 - 使用 Flat Config 格式
  ...vue.configs['flat/recommended'],
  
  // Prettier 配置 - 关闭可能与 Prettier 冲突的规则
  configPrettier,
  
  // TypeScript 文件专用配置
  {
    // 只作用于 .ts 文件
    files: ['**/*.ts'],
    
    // 语言选项配置
    languageOptions: {
      // 使用 TypeScript 解析器
      parser: tsParser,
      
      // 使用最新的 ECMAScript 版本
      ecmaVersion: 'latest',
      
      // 使用 ES 模块语法
      sourceType: 'module',
      
      // 定义全局变量 - 包含浏览器和 Node.js 环境
      globals: {
        ...globals.browser,  // 浏览器环境：window, document 等
        ...globals.node,     // Node.js 环境：process, Buffer 等
      },
    },
    
    // 插件配置
    plugins: {
      '@typescript-eslint': typescript, // TypeScript 专用插件
      prettier,                          // Prettier 格式化插件
    },
    
    // 规则配置
    rules: {
      // 应用所有 TypeScript 推荐规则
      ...typescript.configs.recommended.rules,
      
      // Prettier 格式化警告 - 格式化问题显示为警告而非错误
      'prettier/prettier': 'warn',
      
      // 允许使用 any 类型 - 在开发过程中提供灵活性
      '@typescript-eslint/no-explicit-any': 'off',
      
      // 关闭未定义变量检查 - TypeScript 已经提供了类型检查
      'no-undef': 'off',
    },
  },
  
  // Vue 单文件组件专用配置
  {
    // 只作用于 .vue 文件
    files: ['**/*.vue'],
    
    // 语言选项配置
    languageOptions: {
      // 使用 Vue 解析器
      parser: vueParser,
      
      // 解析器选项 - 在 Vue 文件中使用 TypeScript 解析器处理脚本部分
      parserOptions: {
        parser: tsParser,      // 在 Vue 文件中使用 TypeScript 解析器
        ecmaVersion: 'latest', // 使用最新的 ECMAScript 版本
        sourceType: 'module',  // 使用 ES 模块语法
      },
      
      // 定义全局变量 - 包含浏览器和 Node.js 环境
      globals: {
        ...globals.browser,  // 浏览器环境
        ...globals.node,     // Node.js 环境
      },
    },
    
    // 插件配置
    plugins: {
      vue,      // Vue.js 专用插件
      prettier, // Prettier 格式化插件
    },
    
    // 规则配置
    rules: {
      // Prettier 格式化警告
      'prettier/prettier': 'warn',
      
      // 关闭未定义变量检查 - Vue 模板编译时会处理
      'no-undef': 'off',
      
      // 关闭 Vue 第一个属性换行规则 - 保持格式化灵活性
      'vue/first-attribute-linebreak': 'off',
    },
  },
  
  // 忽略的文件和目录
  {
    // 不检查构建输出和依赖包
    ignores: ['dist', 'node_modules'],
  },
]
