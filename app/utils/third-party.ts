import type { ThirdParty } from '~/types/api'

// Documento y nombre fijos del tercero CONSUMIDOR FINAL creado por el seeder.
// Este tercero se usa como cliente por defecto y no debe editarse ni desactivarse.
export const CONSUMIDOR_FINAL_DOCUMENT = '222222222222'
export const CONSUMIDOR_FINAL_NAME = 'CONSUMIDOR FINAL'

// Identifica al tercero protegido CONSUMIDOR FINAL por documento o por nombre.
// Se usa tanto para ocultar acciones como para bloquear apertura de modales.
export function isProtectedThirdParty(thirdParty: Pick<ThirdParty, 'document_number' | 'name'>): boolean {
  return thirdParty.document_number === CONSUMIDOR_FINAL_DOCUMENT
    || thirdParty.name.trim().toUpperCase() === CONSUMIDOR_FINAL_NAME
}

// Excluye a CONSUMIDOR FINAL de los selectores de terceros: las ventas sin
// cliente ya lo resuelven en el backend y no debe elegirse manualmente.
export function filterSelectableThirdParties<T extends Pick<ThirdParty, 'document_number' | 'name'>>(
  thirdParties: T[]
): T[] {
  return thirdParties.filter(thirdParty => !isProtectedThirdParty(thirdParty))
}
