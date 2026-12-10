// Password policy tester: check one password against a site's rules.
export const DEFAULT_RULES = {
  minLength: 12,
  maxLength: 64,
  requireUpper: true,
  requireLower: true,
  requireDigit: true,
  requireSymbol: true,
  noSpaces: true,
  noRepeat: false,
  noSequence: false,
}

export function checkPolicy(pwd, rules = DEFAULT_RULES) {
  const r = { ...DEFAULT_RULES, ...rules }
  const checks = []
  if (r.minLength) checks.push({ label: `At least ${r.minLength} characters`, pass: pwd.length >= r.minLength })
  if (r.maxLength) checks.push({ label: `At most ${r.maxLength} characters`, pass: pwd.length <= r.maxLength })
  if (r.requireUpper) checks.push({ label: 'One uppercase letter', pass: /[A-Z]/.test(pwd) })
  if (r.requireLower) checks.push({ label: 'One lowercase letter', pass: /[a-z]/.test(pwd) })
  if (r.requireDigit) checks.push({ label: 'One number', pass: /\d/.test(pwd) })
  if (r.requireSymbol) checks.push({ label: 'One special character', pass: /[^A-Za-z0-9]/.test(pwd) })
  if (r.noSpaces) checks.push({ label: 'No spaces', pass: !/\s/.test(pwd) })
  if (r.noRepeat) checks.push({ label: 'No 3 repeated characters', pass: !/(.)\1{2,}/.test(pwd) })
  if (r.noSequence) checks.push({ label: 'No 3-character sequence', pass: !/(012|123|234|345|456|567|678|789|890|abc|bcd|cde|def)/i.test(pwd) })
  return checks
}
