export function formatFormDate(value: string) {
  return value.replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3.$2.$1")
}

export function parseFormDate(value: string) {
  const text = value.trim().replace(/^(\d{2})(\d{2})(\d{4})$/, "$1.$2.$3")
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(text)
  if (!match) return text
  const iso = `${match[3]}-${match[2]}-${match[1]}`
  return isFormDate(iso) ? iso : text
}

export function isFormDate(value: string) {
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) || value.startsWith("0000"))
    return false
  const date = new Date(value)
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  )
}
