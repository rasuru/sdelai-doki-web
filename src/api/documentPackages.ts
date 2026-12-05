import { requestFile } from "@/api/client"

export function generateDocumentPackage(
  token: string,
  schemaKey: string,
  inputs: Record<string, string>
) {
  return requestFile(
    `/api/document-packages/${encodeURIComponent(schemaKey)}`,
    {
      token,
      method: "POST",
      json: { inputs },
    }
  )
}
