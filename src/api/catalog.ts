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

export type PackageDerivation = {
  operation:
    | "copy"
    | "dateWords"
    | "contractDate"
    | "singularUnit"
    | "elapsedDays"
    | "quantityUnit"
    | "numberWords"
    | "initials"
    | "personName"
    | "cityFromAddress"
    | "identityDetails"
  sources: string[]
}

export type PackageDatePreview = {
  documents: string[]
  format: "dottedYear" | "text"
  source?: string
  pattern?: string
  replacement?: string
  prefix?: string
  suffix?: string
}

export type PackageFormField = {
  label?: LocalizedLabel
  type: "text" | "date" | "decimal"
  required: boolean
  width?: "compact" | "full"
  defaultValue?: string
  options?: { value: string; label: LocalizedLabel }[]
  derive?: PackageDerivation
  datePreviews?: PackageDatePreview[]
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
  form: {
    sections: PackageFormSection[]
    workspaceTitle?: {
      field: string
      prefix?: LocalizedLabel
      format?: "date"
    }[]
  } | null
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
