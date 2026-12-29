const onlyDigits = (value: string) => /^\d+$/.test(value)

function checkDigitValid(body: string, check: string) {
  const sum = [...body]
    .reverse()
    .reduce((total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 3 : 1), 0)
  return (10 - (sum % 10)) % 10 === Number(check)
}

export function isValidUpce(value: string): boolean {
  if (value.length !== 8 || !onlyDigits(value) || !'01'.includes(value[0])) return false
  const [ns, a, b, c, d, e, f, check] = value
  let upcaBody = ''
  if (Number(f) <= 2) upcaBody = `${ns}${a}${b}${f}0000${c}${d}${e}`
  else if (Number(f) === 3) upcaBody = `${ns}${a}${b}${c}00000${d}${e}`
  else if (Number(f) === 4) upcaBody = `${ns}${a}${b}${c}${d}00000${e}`
  else upcaBody = `${ns}${a}${b}${c}${d}${e}0000${f}`
  return checkDigitValid(upcaBody, check)
}

export function isValidBarcode(input: string): boolean {
  const value = input.trim().replace(/[\s-]/g, '')
  if (!onlyDigits(value)) return false
  if (
    (value.length === 8 || value.length === 12 || value.length === 13) &&
    checkDigitValid(value.slice(0, -1), value.at(-1)!)
  ) {
    return true
  }
  if (value.length === 8 && isValidUpce(value)) return true
  return false
}

export function normalizeScannedCode(raw: string): string | null {
  const value = raw.trim().replace(/\s/g, '')
  const candidate = value.match(/\d{13}|\d{12}|\d{8}/)?.[0]
  return candidate && isValidBarcode(candidate) ? candidate : null
}
