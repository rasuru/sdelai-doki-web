import { requestEmpty, requestJson } from "@/api/client"

export type RecordType = {
  key: string
  label: string
  fields: Record<
    string,
    {
      label: string
      type: "TEXT" | "DATE"
      required: boolean
      optionalOverride?: boolean
    }
  >
}

export type SaveRecordRequest = {
  name: string
  values: Record<string, string>
}

export type SavedRecord = SaveRecordRequest & {
  id: string
  typeKey: string
  createdAt: string
}

export function listRecordTypes(token: string) {
  return requestJson<RecordType[]>("/api/records/types", { token })
}

export function listRecords(token: string) {
  return requestJson<SavedRecord[]>("/api/records", { token })
}

export function getRecord(token: string, id: string) {
  return requestJson<SavedRecord>(`/api/records/${encodeURIComponent(id)}`, {
    token,
  })
}

export function createRecord(
  token: string,
  typeKey: string,
  json: SaveRecordRequest
) {
  return requestJson<SavedRecord>(
    `/api/records/types/${encodeURIComponent(typeKey)}`,
    { token, method: "POST", json }
  )
}

export function updateRecord(
  token: string,
  id: string,
  json: SaveRecordRequest
) {
  return requestJson<SavedRecord>(`/api/records/${encodeURIComponent(id)}`, {
    token,
    method: "PUT",
    json,
  })
}

export function deleteRecord(token: string, id: string) {
  return requestEmpty(`/api/records/${encodeURIComponent(id)}`, {
    token,
    method: "DELETE",
  })
}
