<template>
  <div class="max-w-7xl mx-auto my-6 px-4">
    <h1 class="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Swagger → DOCX 导出</h1>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div>
        <div
          class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md p-3 mb-3"
        >
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >Swagger API 地址</label
          >
          <div class="flex gap-2">
            <input
              v-model="apiUrl"
              placeholder="例如：https://your-host/v3/api-docs 或 /v2/api-docs"
              class="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              :disabled="loading || !apiUrl"
              class="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-600/80 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              @click="loadSwagger"
            >
              加载
            </button>
          </div>
          <div v-pre class="text-xs text-gray-500 dark:text-gray-400 mt-2">
            若接口禁止跨域，可改用本地上传 swagger.json 文件
          </div>
        </div>

        <div
          class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md p-3 mb-3"
        >
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >上传 swagger.json</label
          >
          <input
            type="file"
            accept="application/json"
            class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            @change="onSwaggerFileChange"
          />
        </div>

        <div
          class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md p-3 mb-3"
        >
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >DOCX 模板</label
          >
          <div class="flex gap-2">
            <input
              type="file"
              accept=".docx"
              class="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              @change="onTemplateFileChange"
            />
            <button
              class="px-3 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-900/80 transition-colors"
              @click="downloadTemplate"
            >
              下载模板
            </button>
          </div>
          <div class="text-xs text-gray-500 dark:text-gray-400 mt-2">
            已自动加载默认模板（docs/模板.docx），无需手动选择。如需自定义可上传。
          </div>
        </div>

        <div
          class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md p-3 mb-3 flex justify-end"
        >
          <button
            :disabled="!canExport || loading"
            class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-600/80 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            @click="exportDoc"
          >
            导出 DOCX
          </button>
        </div>
      </div>

      <div>
        <div
          v-if="swaggerInfo"
          class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md p-4"
        >
          <h2 class="text-lg font-semibold mb-3 text-gray-900 dark:text-white">预览</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >标题</label
              >
              <input
                v-model="editableTitle"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >版本</label
              >
              <input
                v-model="editableVersion"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >描述</label
              >
              <textarea
                v-model="editableDescription"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              ></textarea>
            </div>
          </div>

          <div class="flex items-center justify-between mb-2">
            <div class="text-gray-700 dark:text-gray-300">接口数：{{ endpointCount }}</div>
            <div class="flex items-center gap-3">
              <label
                class="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
              >
                <input type="checkbox" :checked="allSelected" @change="toggleSelectAll" />
                全选
              </label>
              <div class="text-sm text-gray-500 dark:text-gray-400">
                已选 {{ selectedCount }} 项
              </div>
            </div>
          </div>

          <div
            class="border border-gray-200 dark:border-gray-700 rounded-md h-[600px] overflow-y-auto"
          >
            <div
              v-for="group in groupList"
              :key="group.tag"
              class="border-b border-gray-200 dark:border-gray-700"
            >
              <div
                class="px-3 py-2 bg-gray-50 dark:bg-gray-900/40 flex items-center justify-between"
              >
                <div>
                  <div class="text-sm font-medium text-gray-800 dark:text-gray-200">
                    {{ group.tag }}
                  </div>
                  <div class="text-xs text-gray-500 dark:text-gray-400">
                    {{ group.description }}
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <label
                    class="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300"
                  >
                    <input
                      type="checkbox"
                      :checked="isGroupAllSelected(group)"
                      @change="toggleSelectGroup(group)"
                    />
                    本组全选
                  </label>
                  <div class="text-xs text-gray-500 dark:text-gray-400">
                    本组已选 {{ groupSelectedCount(group) }} / {{ group.items.length }}
                  </div>
                </div>
              </div>
              <div
                v-for="api in group.items"
                :key="apiKey(api)"
                class="px-3 py-2 border-t border-gray-100 dark:border-gray-800"
              >
                <div class="flex items-start gap-3">
                  <input type="checkbox" :checked="isSelected(api)" @change="toggleSelect(api)" />
                  <div class="flex-1">
                    <div class="flex items-center gap-2">
                      <span
                        class="inline-block text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                        >{{ api.method }}</span
                      >
                      <span class="font-mono text-sm text-blue-700 dark:text-blue-300">{{
                        api.path
                      }}</span>
                    </div>
                    <div class="flex items-start justify-between gap-3">
                      <div class="text-sm text-gray-800 dark:text-gray-200">{{ api.summary }}</div>
                      <button
                        class="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                        @click="toggleExpand(api)"
                      >
                        {{ isExpanded(api) ? '收起' : '展开' }}
                      </button>
                    </div>
                    <div
                      v-if="isExpanded(api)"
                      class="mt-2 rounded-md bg-gray-50 dark:bg-gray-900/30 p-2"
                    >
                      <div
                        v-if="api.description"
                        class="text-xs text-gray-700 dark:text-gray-300 mb-2"
                      >
                        {{ api.description }}
                      </div>
                      <div class="text-xs text-gray-700 dark:text-gray-300 font-medium mb-1">
                        参数
                      </div>
                      <div v-if="api.parameters && api.parameters.length" class="overflow-x-auto">
                        <table
                          class="min-w-full text-xs text-left border border-gray-200 dark:border-gray-700 rounded-md"
                        >
                          <thead
                            class="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                          >
                            <tr>
                              <th class="px-2 py-1 border-b border-gray-200 dark:border-gray-700">
                                参数名
                              </th>
                              <th class="px-2 py-1 border-b border-gray-200 dark:border-gray-700">
                                类型
                              </th>
                              <th class="px-2 py-1 border-b border-gray-200 dark:border-gray-700">
                                是否必填
                              </th>
                              <th class="px-2 py-1 border-b border-gray-200 dark:border-gray-700">
                                描述
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="p in api.parameters"
                              :key="p.name + ':' + p.in"
                              class="border-b border-gray-100 dark:border-gray-800"
                            >
                              <td class="px-2 py-1 font-mono text-gray-900 dark:text-gray-100">
                                {{ p.name }}
                              </td>
                              <td class="px-2 py-1 text-gray-700 dark:text-gray-300">
                                {{ p.type }}
                              </td>
                              <td class="px-2 py-1">
                                <span
                                  :class="
                                    p.required
                                      ? 'text-red-600 dark:text-red-400'
                                      : 'text-gray-600 dark:text-gray-400'
                                  "
                                  >{{ p.required ? '是' : '否' }}</span
                                >
                              </td>
                              <td class="px-2 py-1 text-gray-700 dark:text-gray-300">
                                {{ p.desc }}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <div v-else class="text-xs text-gray-500 dark:text-gray-400">无参数</div>
                      <div class="text-xs text-gray-700 dark:text-gray-300 font-medium mt-3 mb-1">
                        响应
                      </div>
                      <div
                        v-if="api.responseContents && api.responseContents.length"
                        class="overflow-x-auto"
                      >
                        <table
                          class="min-w-full text-xs text-left border border-gray-200 dark:border-gray-700 rounded-md"
                        >
                          <thead
                            class="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                          >
                            <tr>
                              <th class="px-2 py-1 border-b border-gray-200 dark:border-gray-700">
                                状态码
                              </th>
                              <th class="px-2 py-1 border-b border-gray-200 dark:border-gray-700">
                                Content-Type
                              </th>
                              <th class="px-2 py-1 border-b border-gray-200 dark:border-gray-700">
                                类型/Schema
                              </th>
                              <th class="px-2 py-1 border-b border-gray-200 dark:border-gray-700">
                                描述
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="r in api.responseContents"
                              :key="r.code + ':' + (r.contentType || 'any')"
                              class="border-b border-gray-100 dark:border-gray-800"
                            >
                              <td class="px-2 py-1 font-mono text-gray-900 dark:text-gray-100">
                                {{ r.code }}
                              </td>
                              <td class="px-2 py-1 text-gray-700 dark:text-gray-300">
                                {{ r.contentType || '-' }}
                              </td>
                              <td class="px-2 py-1 text-gray-700 dark:text-gray-300">
                                {{ r.schema || '-' }}
                              </td>
                              <td class="px-2 py-1 text-gray-700 dark:text-gray-300">
                                {{ r.description }}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <div v-else class="text-xs text-gray-500 dark:text-gray-400">无响应信息</div>

                      <div v-if="api.responseContents && api.responseContents.length" class="mt-2">
                        <div class="text-xs text-gray-700 dark:text-gray-300 font-medium mb-1">
                          200 示例
                        </div>
                        <div
                          v-for="r in api.responseContents"
                          :key="'ex-' + r.code + ':' + (r.contentType || 'any')"
                        >
                          <div
                            v-if="r.hasExample"
                            class="rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-2"
                          >
                            <div class="text-[11px] text-gray-600 dark:text-gray-400 mb-1">
                              {{ r.code }} {{ r.contentType || '' }}
                            </div>
                            <pre
                              class="text-[11px] whitespace-pre-wrap break-all text-gray-800 dark:text-gray-200"
                              >{{ r.example }}</pre
                            >
                          </div>
                        </div>
                      </div>

                      <div v-if="api.hasResponseEntities" class="mt-3">
                        <div class="text-xs text-gray-700 dark:text-gray-300 font-medium mb-1">
                          响应实体
                        </div>
                        <div
                          v-for="e in api.responseEntities"
                          :key="e.code + ':' + (e.contentType || 'any')"
                          class="mb-2"
                        >
                          <div class="text-[11px] text-gray-600 dark:text-gray-400 mb-1">
                            {{ e.code }} {{ e.contentType || '' }}
                          </div>
                          <div v-if="e.hasFields" class="overflow-x-auto">
                            <table
                              class="min-w-full text-xs text-left border border-gray-200 dark:border-gray-700 rounded-md"
                            >
                              <thead
                                class="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                              >
                                <tr>
                                  <th
                                    class="px-2 py-1 border-b border-gray-200 dark:border-gray-700"
                                  >
                                    字段名
                                  </th>
                                  <th
                                    class="px-2 py-1 border-b border-gray-200 dark:border-gray-700"
                                  >
                                    类型
                                  </th>
                                  <th
                                    class="px-2 py-1 border-b border-gray-200 dark:border-gray-700"
                                  >
                                    是否必填
                                  </th>
                                  <th
                                    class="px-2 py-1 border-b border-gray-200 dark:border-gray-700"
                                  >
                                    描述
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr
                                  v-for="f in e.fields"
                                  :key="f.name"
                                  class="border-b border-gray-100 dark:border-gray-800"
                                >
                                  <td class="px-2 py-1 font-mono text-gray-900 dark:text-gray-100">
                                    {{ f.name }}
                                  </td>
                                  <td class="px-2 py-1 text-gray-700 dark:text-gray-300">
                                    {{ f.type }}
                                  </td>
                                  <td class="px-2 py-1">
                                    <span
                                      :class="
                                        f.required
                                          ? 'text-red-600 dark:text-red-400'
                                          : 'text-gray-600 dark:text-gray-400'
                                      "
                                      >{{ f.required ? '是' : '否' }}</span
                                    >
                                  </td>
                                  <td class="px-2 py-1 text-gray-700 dark:text-gray-300">
                                    {{ f.desc }}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                          <div v-else class="text-xs text-gray-500 dark:text-gray-400">
                            无实体字段
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="text-sm text-gray-500 dark:text-gray-400">
          加载或上传 Swagger 后显示接口预览
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import {
  buildDocData,
  summarizeSwagger,
  buildTagGroups,
  getTagsMeta,
  groupApisByTag,
} from '../utils/openapi'
import PizZip from 'pizzip'
import Docxtemplater from 'docxtemplater'
import { saveAs } from 'file-saver'

const apiUrl = ref('')
const swaggerRaw = ref<any | null>(null)
const templateFile = ref<File | null>(null)
const loading = ref(false)

const DEFAULT_TEMPLATE_PATH = '/docs/模板.docx'

const swaggerInfo = computed(() => (swaggerRaw.value ? summarizeSwagger(swaggerRaw.value) : null))
const endpointCount = computed(() => swaggerInfo.value?.endpointCount ?? 0)

const canExport = computed(() => !!swaggerRaw.value && !!templateFile.value)

const editableTitle = ref('')
const editableVersion = ref('')
const editableDescription = ref('')

watch(
  swaggerInfo,
  (info) => {
    editableTitle.value = info?.title || ''
    editableVersion.value = info?.version || ''
    editableDescription.value = info?.description || ''
  },
  { immediate: true }
)

const groupList = computed(() => {
  if (!swaggerRaw.value) return []
  return buildTagGroups(swaggerRaw.value)
})
const allApisFlat = computed(() => groupList.value.flatMap((g: any) => g.items))

const selectedKeys = ref<Set<string>>(new Set())
function apiKey(api: any) {
  return `${api.method} ${api.path}`
}
function isSelected(api: any) {
  return selectedKeys.value.has(apiKey(api))
}
function toggleSelect(api: any) {
  const key = apiKey(api)
  if (selectedKeys.value.has(key)) {
    selectedKeys.value.delete(key)
  } else {
    selectedKeys.value.add(key)
  }
}
const expandedKeys = ref<Set<string>>(new Set())
function isExpanded(api: any) {
  return expandedKeys.value.has(apiKey(api))
}
function toggleExpand(api: any) {
  const key = apiKey(api)
  if (expandedKeys.value.has(key)) {
    expandedKeys.value.delete(key)
  } else {
    expandedKeys.value.add(key)
  }
}
const allSelected = computed(
  () => allApisFlat.value.length > 0 && selectedKeys.value.size === allApisFlat.value.length
)
const selectedCount = computed(() => selectedKeys.value.size)
function toggleSelectAll() {
  if (allSelected.value) {
    selectedKeys.value.clear()
  } else {
    const s = new Set<string>()
    allApisFlat.value.forEach((api: any) => s.add(apiKey(api)))
    selectedKeys.value = s
  }
}

function isGroupAllSelected(group: any) {
  return (
    group.items.length > 0 && group.items.every((api: any) => selectedKeys.value.has(apiKey(api)))
  )
}
function groupSelectedCount(group: any) {
  let c = 0
  group.items.forEach((api: any) => {
    if (selectedKeys.value.has(apiKey(api))) c++
  })
  return c
}
function toggleSelectGroup(group: any) {
  if (isGroupAllSelected(group)) {
    group.items.forEach((api: any) => selectedKeys.value.delete(apiKey(api)))
  } else {
    group.items.forEach((api: any) => selectedKeys.value.add(apiKey(api)))
  }
}

async function loadSwagger() {
  if (!apiUrl.value) return
  loading.value = true
  try {
    const res = await fetch(apiUrl.value)
    if (!res.ok) throw new Error(`请求失败：${res.status}`)
    const data = await res.json()
    swaggerRaw.value = data
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    alert(`加载失败：${msg}`)
  } finally {
    loading.value = false
  }
}

function onSwaggerFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const text = reader.result as string
      swaggerRaw.value = JSON.parse(text)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      alert('解析本地 swagger.json 失败：' + msg)
    }
  }
  reader.readAsText(file)
}

function onTemplateFileChange(e: Event) {
  templateFile.value = (e.target as HTMLInputElement).files?.[0] || null
}

async function loadDefaultTemplate() {
  try {
    const res = await fetch(DEFAULT_TEMPLATE_PATH)
    if (!res.ok) throw new Error(`默认模板加载失败：${res.status}`)
    const blob = await res.blob()
    const file = new File([blob], '模板.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    })
    templateFile.value = file
  } catch (e: unknown) {
    console.warn(e)
  }
}

async function downloadTemplate() {
  try {
    const res = await fetch(DEFAULT_TEMPLATE_PATH)
    if (!res.ok) throw new Error(`模板下载失败：${res.status}`)
    const blob = await res.blob()
    saveAs(blob, '模板.docx')
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    alert('下载失败：' + msg)
  }
}

onMounted(() => {
  loadDefaultTemplate()
})

async function exportDoc() {
  if (!canExport.value) return
  loading.value = true
  try {
    const arrayBuffer = await templateFile.value!.arrayBuffer()
    const zip = new PizZip(arrayBuffer)
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    })

    const data = buildDocData(swaggerRaw.value!)
    data.title = editableTitle.value || data.title
    data.version = editableVersion.value || data.version
    data.description = editableDescription.value || data.description
    if (selectedKeys.value.size > 0) {
      const keySet = selectedKeys.value
      data.apis = (Array.isArray(data.apis) ? data.apis : []).filter((api: any) =>
        keySet.has(`${api.method} ${api.path}`)
      )
    }
    const tagsMeta = getTagsMeta(swaggerRaw.value!)
    data.groups = groupApisByTag(Array.isArray(data.apis) ? data.apis : [], tagsMeta)
    doc.setData(data)
    doc.render()
    const out = doc.getZip().generate({ type: 'blob' })
    const name = `${data.title || 'api'}_${data.version || ''}.docx`
    saveAs(out, name)
  } catch (err: unknown) {
    console.error(err)
    const anyErr = err as any
    const msg =
      anyErr?.properties?.errors?.[0]?.properties?.explanation ||
      (err instanceof Error ? err.message : String(err))
    alert('导出失败：' + msg)
  } finally {
    loading.value = false
  }
}
</script>
