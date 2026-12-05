import { apiUrl, requestFile, requestJson } from "@/api/client"

export type CatalogAsset = {
  key: string
  path: string
  createdAt: string
  creationSource: "CATALOG_METADATA" | "FILESYSTEM"
}

export type Catalog = {
  templates: CatalogAsset[]
  definitions: CatalogAsset[]
  packageSchemas: PackageFamily[]
}

type LocalizedLabel = Record<string, string>

export type PackageFamily = {
  key: string
  title: LocalizedLabel
  selectedVersion: CatalogAsset
}

export type PackageFormField = {
  label?: LocalizedLabel
  type: "text" | "date" | "decimal"
  required: boolean
}

export type PackageFormSection = {
  key: string
  label?: LocalizedLabel
  fields: Record<string, PackageFormField>
  record?: {
    type: string
    bindings: Record<string, string>
  }
}

export type PackageSchema = {
  asset: CatalogAsset
  title: LocalizedLabel
  definitions: CatalogAsset[]
  form: { sections: PackageFormSection[] } | null
}

export function getCatalog(token: string) {
  return requestJson<Catalog>("/api/catalog", { token })
}

export function getPackageSchema(token: string, key: string) {
  return requestJson<PackageSchema>(
    `/api/catalog/package-schemas/${encodeURIComponent(key)}`,
    { token }
  )
}

function samplePath(key: string) {
  return `/api/catalog/samples/${encodeURIComponent(key)}` as const
}

export function catalogSampleUrl(key: string) {
  return apiUrl(samplePath(key))
}

export function downloadCatalogSample(key: string) {
  return requestFile(samplePath(key))
}
