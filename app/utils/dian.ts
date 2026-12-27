// Pesos oficiales del algoritmo modulo 11 de la DIAN (Orden Administrativa 4 de 1989)
// Se aplican de derecha a izquierda sobre el numero de documento sin DV.
const DV_WEIGHTS = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71]

// Calcula el digito de verificacion de un NIT o cedula colombiana.
// Si el residuo es 0 o 1 se usa tal cual; si es mayor a 1 se resta de 11.
export function calculateCheckDigit(documentNumber: string): number | null {
  const digits = documentNumber.replace(/\D/g, '')
  if (!digits) return null

  let sum = 0
  const reversed = digits.slice(-DV_WEIGHTS.length).split('').reverse()
  reversed.forEach((digit, index) => {
    sum += Number(digit) * DV_WEIGHTS[index]!
  })

  const remainder = sum % 11
  return remainder > 1 ? 11 - remainder : remainder
}
