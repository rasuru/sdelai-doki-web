import type {
  PackageDerivation,
  PackageFormField,
  PackageFormSection,
} from "@/api/catalog"

const months =
  "января февраля марта апреля мая июня июля августа сентября октября ноября декабря".split(
    " "
  )
const tens =
  "ноль десять двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто".split(
    " "
  )
const teens =
  "десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать".split(
    " "
  )
const hundreds =
  "ноль сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот".split(
    " "
  )
const units = "ноль один два три четыре пять шесть семь восемь девять".split(
  " "
)
const scales = [
  ["", "", ""],
  ["тысяча", "тысячи", "тысяч"],
  ["миллион", "миллиона", "миллионов"],
  ["миллиард", "миллиарда", "миллиардов"],
  ["триллион", "триллиона", "триллионов"],
]

function plural(n: number) {
  return n % 100 >= 11 && n % 100 <= 14
    ? 2
    : n % 10 === 1
      ? 0
      : n % 10 >= 2 && n % 10 <= 4
        ? 1
        : 2
}

function words(value: bigint, feminine = false) {
  if (value < 0n || value >= 1000n ** BigInt(scales.length)) return ""
  if (value === 0n) return units[0]
  const chunks: string[] = []
  for (let scale = 0; value > 0n; scale++, value /= 1000n) {
    const n = Number(value % 1000n)
    if (!n) continue
    const parts: string[] = []
    if (n >= 100) parts.push(hundreds[Math.floor(n / 100)])
    if (n % 100 >= 10 && n % 100 < 20) parts.push(teens[n % 10])
    else {
      if (n % 100 >= 20) parts.push(tens[Math.floor((n % 100) / 10)])
      const unit = n % 10
      if (unit)
        parts.push(
          (scale === 1 || (scale === 0 && feminine)) && unit <= 2
            ? ["", "одна", "две"][unit]
            : units[unit]
        )
    }
    if (scale) parts.push(scales[scale][plural(n)])
    chunks.unshift(parts.join(" "))
  }
  return chunks.join(" ")
}

function amountWords(values: string[]) {
  let n = 1n
  let scale = 1n
  for (const value of values) {
    if (!/^\+?\d{1,15}(\.\d{1,9})?$/.test(value)) return ""
    const [whole, fraction = ""] = value.split(".")
    n *= BigInt(whole + fraction)
    scale *= 10n ** BigInt(fraction.length)
  }
  const whole = n / scale
  const remainder = n % scale
  if (!remainder) return words(whole)
  const fraction = (remainder * 100n + scale / 2n) / scale
  if (fraction === 100n) return words(whole + 1n)
  if (fraction === 0n) return words(whole)
  const spoken = words(whole, true)
  return spoken
    ? `${spoken} ${whole % 100n !== 11n && whole % 10n === 1n ? "целая" : "целых"} ${words(fraction, true)} ${fraction !== 11n && fraction % 10n === 1n ? "сотая" : "сотых"}`
    : ""
}

function derive(
  operation: PackageDerivation["operation"],
  values: string[]
): string {
  const [a, b, c] = values
  if (values.some((value) => !value.trim())) return ""
  switch (operation) {
    case "copy":
      return a
    case "dateWords":
    case "contractDate": {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(a)
      if (!match || !months[Number(match[2]) - 1]) return ""
      return operation === "dateWords"
        ? `${Number(match[3])} ${months[Number(match[2]) - 1]} ${match[1]} года`
        : `от ${match[3]}.${match[2]}.${match[1]}`
    }
    case "elapsedDays": {
      if (c !== "сутки") return ""
      const days = (Date.parse(b) - Date.parse(a)) / 86_400_000
      return Number.isInteger(days) && days > 0 ? String(days) : ""
    }
    case "singularUnit":
      return a === "месяцы" ? "месяц" : a
    case "quantityUnit":
      return `${a} ${b === "сутки" ? "суток" : b === "месяцы" ? ["месяц", "месяца", "месяцев"][Number.isInteger(Number(a)) ? plural(Number(a)) : 1] : b}`
    case "cityFromAddress":
      return /^(?:г\.\s*|город\s+)[^,]+(?=,)/iu.exec(a.trim())?.[0].trim() ?? ""
    case "identityDetails": {
      const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(b)
      return date ? `№${a} выдано ${date[3]}.${date[2]}.${date[1]}, ${c}` : ""
    }
    case "personName": {
      const name = a
        .trim()
        .replace(/^(?:ИП|индивидуальный предприниматель)\s+/iu, "")
        .replace(/\s+/g, " ")
      return /^(?!(?:ТОО|ООО|АО|НАО|ОАО|ЗАО|ЧП|КХ)\s)\p{Lu}\p{L}*(?:[-’']\p{L}+)*(?: \p{Lu}\p{L}+(?:[-’']\p{L}+)*){1,3}$/u.test(
        name
      )
        ? name
        : ""
    }
    case "initials": {
      const [surname, ...given] = a.trim().split(/\s+/)
      return given.length
        ? `${surname} ${given.map((name) => `${Array.from(name)[0]}.`).join("")}`
        : surname
    }
    case "numberWords":
      return amountWords(values)
  }
}

export function resolvePackageValues(
  sections: PackageFormSection[],
  inputs: Record<string, string>
) {
  const fields = new Map<string, PackageFormField>(
    sections.flatMap((section) =>
      Object.entries(section.fields).map(
        ([key, field]) => [`${section.key}.${key}`, field] as const
      )
    )
  )
  const resolved = new Map<string, string>()
  const resolving = new Set<string>()
  function resolve(key: string): string {
    const known = resolved.get(key)
    if (known !== undefined) return known
    if (resolving.has(key)) return ""
    resolving.add(key)
    const field = fields.get(key)
    const value = Object.hasOwn(inputs, key)
      ? inputs[key]
      : field?.derive
        ? derive(field.derive.operation, field.derive.sources.map(resolve))
        : (field?.defaultValue ?? "")
    resolved.set(key, value)
    resolving.delete(key)
    return value
  }
  for (const key of fields.keys()) resolve(key)
  return Object.fromEntries(resolved)
}
