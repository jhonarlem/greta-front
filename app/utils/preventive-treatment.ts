import type { PreventiveTreatmentType } from '~/types/api'
import { todayInput } from '~/utils/format'

const MAX_TEXT_LENGTH = 255
const MAX_NOTES_LENGTH = 2000
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const PREVENTIVE_TYPES: PreventiveTreatmentType[] = ['vacuna', 'desparasitacion', 'otro']

export interface PreventiveTreatmentFormState {
  pet_id: string
  veterinarian_id: string
  type: PreventiveTreatmentType
  product_id: string
  biological_name: string
  laboratory: string
  lot: string
  lot_expiration_date: string
  application_date: string
  next_dose_date: string
  administered_dose: string
  notes: string
}

interface PreventiveTreatmentValidationOptions {
  requireVeterinarian: boolean
}

export function emptyPreventiveTreatmentForm(): PreventiveTreatmentFormState {
  return {
    pet_id: '',
    veterinarian_id: '',
    type: 'vacuna',
    product_id: '',
    biological_name: '',
    laboratory: '',
    lot: '',
    lot_expiration_date: '',
    application_date: todayInput(),
    next_dose_date: '',
    administered_dose: '',
    notes: ''
  }
}

export function validatePreventiveTreatmentForm(
  form: PreventiveTreatmentFormState,
  options: PreventiveTreatmentValidationOptions
): string | null {
  if (!form.pet_id.trim()) return 'Selecciona una mascota.'
  if (options.requireVeterinarian && !form.veterinarian_id.trim()) {
    return 'Selecciona el veterinario que aplicó el tratamiento.'
  }
  if (!PREVENTIVE_TYPES.includes(form.type)) {
    return 'Selecciona un tipo de tratamiento válido.'
  }

  if (!form.product_id.trim() && !form.biological_name.trim()) {
    return 'Indica el biológico o selecciona un producto del inventario.'
  }
  if (form.biological_name.trim().length > MAX_TEXT_LENGTH) {
    return `El biológico no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }
  if (form.type === 'vacuna') {
    if (!form.laboratory.trim()) return 'Para vacuna el laboratorio es obligatorio.'
    if (!form.lot.trim()) return 'Para vacuna el lote es obligatorio.'
  }
  if (form.laboratory.trim().length > MAX_TEXT_LENGTH) {
    return `El laboratorio no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }
  if (form.lot.trim().length > MAX_TEXT_LENGTH) {
    return `El lote no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }

  const applicationDate = form.application_date.trim()
  if (!applicationDate) return 'La fecha de aplicación es obligatoria.'
  if (!DATE_PATTERN.test(applicationDate)) return 'La fecha de aplicación no es válida.'
  if (applicationDate > todayInput()) return 'La fecha de aplicación no puede ser futura.'

  const lotExpirationDate = form.lot_expiration_date.trim()
  if (lotExpirationDate) {
    if (!DATE_PATTERN.test(lotExpirationDate)) return 'El vencimiento del lote no es válido.'
    if (lotExpirationDate < applicationDate) {
      return 'El vencimiento del lote debe ser mayor o igual a la fecha de aplicación.'
    }
  }

  const nextDoseDate = form.next_dose_date.trim()
  if (nextDoseDate) {
    if (!DATE_PATTERN.test(nextDoseDate)) return 'La próxima dosis no es válida.'
    if (nextDoseDate <= applicationDate) {
      return 'La próxima dosis debe ser posterior a la fecha de aplicación.'
    }
  }

  if (form.administered_dose.trim().length > MAX_TEXT_LENGTH) {
    return `La dosis administrada no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }
  if (form.notes.trim().length > MAX_NOTES_LENGTH) {
    return `Las notas no pueden superar los ${MAX_NOTES_LENGTH} caracteres.`
  }

  return null
}

export function preventiveNextDoseHint(days: number | null | undefined): string {
  if (days === null || days === undefined) return ''
  if (days === 0) return 'Vence hoy'
  if (days < 0) {
    const elapsed = Math.abs(days)
    return `Vencida hace ${elapsed} ${elapsed === 1 ? 'día' : 'días'}`
  }
  return `Faltan ${days} ${days === 1 ? 'día' : 'días'}`
}
