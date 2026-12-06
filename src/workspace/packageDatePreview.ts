import type { PackageFormField } from "@/api/catalog"

export function packageDatePreviews(
  field: PackageFormField,
  id: string,
  values: Record<string, string>
) {
  return (field.datePreviews ?? []).flatMap((preview) => {
    const value = values[preview.source ?? id]?.trim()
    if (!value) return []
    let text = value
    if (preview.format === "dottedYear") {
      const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
      if (!date) return []
      text = `${date[3]}.${date[2]}.${date[1]}г`
    } else if (preview.pattern && preview.replacement !== undefined) {
      text = value.replace(
        new RegExp(preview.pattern, "u"),
        preview.replacement
      )
    }
    return [
      {
        documents: preview.documents.join(", "),
        text: (preview.prefix ?? "") + text + (preview.suffix ?? ""),
      },
    ]
  })
}
