import type { PreventiveTreatmentType } from '~/types/api'
import { todayInput } from '~/utils/format'

export const MAX_CONSULTATION_PRODUCTS = 50
export const MAX_CONSULTATION_PREVENTIVES = 20

const MAX_TEXT_LENGTH = 2000
const MAX_SHORT_TEXT_LENGTH = 255
const DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/
const INTEGER_PATTERN = /^\d+$/
const PREVENTIVE_TYPES: PreventiveTreatmentType[] = ['vacuna', 'desparasitacion', 'otro']

export interface ConsultationFormState {
  pet_id: string
  veterinarian_id: string
  weight_kg: string
  temperature_c: string
  heart_rate: string
  respiratory_rate: string
  reason: string
  symptoms: string
  diagnosis: string
  treatment: string
  observations: string
}

export interface ConsultationProductLine {
  product_id: string
  quantity: string
  administration_route: string
}

export interface ConsultationPreventiveLine {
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

interface ConsultationValidationOptions {
  requireVeterinarian: boolean
}

export function emptyConsultationForm(): ConsultationFormState {
  return {
    pet_id: '',
    veterinarian_id: '',
    weight_kg: '',
    temperature_c: '',
    heart_rate: '',
    respiratory_rate: '',
    reason: '',
    symptoms: '',
    diagnosis: '',
    treatment: '',
    observations: ''
  }
}

export function emptyConsultationProductLine(): ConsultationProductLine {
  return {
    product_id: '',
    quantity: '1',
    administration_route: ''
  }
}

export function emptyConsultationPreventiveLine(): ConsultationPreventiveLine {
  return {
    type: 'vacuna',
    product_id: '',
    biological_name: '',
    laboratory: '',
    lot: '',
    lot_expiration_date: '',
    application_date: '',
    next_dose_date: '',
    administered_dose: '',
    notes: ''
  }
}

export function normalizeConsultationText(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value).trim()
}

function validateVitalDecimal(value: unknown, label: string): string | null {
  const trimmed = normalizeConsultationText(value)
  if (!trimmed) return null
  if (!DECIMAL_PATTERN.test(trimmed) || Number(trimmed) < 0.01) {
    return `${label} debe ser mayor o igual a 0,01 y tener máximo 2 decimales.`
  }
  return null
}

function validateVitalInteger(value: unknown, label: string): string | null {
  const trimmed = normalizeConsultationText(value)
  if (!trimmed) return null
  if (!INTEGER_PATTERN.test(trimmed) || Number(trimmed) < 1) {
    return `${label} debe ser un número entero mayor o igual a 1.`
  }
  return null
}

function validateProductLines(lines: ConsultationProductLine[]): string | null {
  if (lines.length > MAX_CONSULTATION_PRODUCTS) {
    return `No puedes agregar más de ${MAX_CONSULTATION_PRODUCTS} productos.`
  }

  for (const [index, line] of lines.entries()) {
    const prefix = `Producto ${index + 1}: `
    if (!line.product_id.trim()) {
      if (line.administration_route.trim()) return `${prefix}selecciona un producto del inventario.`
      continue
    }

    const quantity = normalizeConsultationText(line.quantity)
    if (!quantity) return `${prefix}indica la cantidad.`
    if (!DECIMAL_PATTERN.test(quantity) || Number(quantity) < 0.01) {
      return `${prefix}la cantidad debe ser mayor a 0 con máximo 2 decimales.`
    }
    if (line.administration_route.trim().length > MAX_SHORT_TEXT_LENGTH) {
      return `${prefix}la vía de administración no puede superar los ${MAX_SHORT_TEXT_LENGTH} caracteres.`
    }
  }

  return null
}

function validatePreventiveLines(lines: ConsultationPreventiveLine[]): string | null {
  if (lines.length > MAX_CONSULTATION_PREVENTIVES) {
    return `No puedes agregar más de ${MAX_CONSULTATION_PREVENTIVES} tratamientos preventivos.`
  }

  const today = todayInput()
  const defaultApplicationDate = today

  for (const [index, line] of lines.entries()) {
    const prefix = `Preventivo ${index + 1}: `
    if (!PREVENTIVE_TYPES.includes(line.type)) {
      return `${prefix}selecciona un tipo válido.`
    }
    if (!line.product_id && !line.biological_name.trim()) {
      return `${prefix}indica el biológico o selecciona un producto del inventario.`
    }
    if (line.biological_name.trim().length > MAX_SHORT_TEXT_LENGTH) {
      return `${prefix}el biológico no puede superar los ${MAX_SHORT_TEXT_LENGTH} caracteres.`
    }
    if (line.type === 'vacuna') {
      if (!line.laboratory.trim()) {
        return `${prefix}para vacuna el laboratorio es obligatorio.`
      }
      if (!line.lot.trim()) {
        return `${prefix}para vacuna el lote es obligatorio.`
      }
    }
    if (line.laboratory.trim().length > MAX_SHORT_TEXT_LENGTH) {
      return `${prefix}el laboratorio no puede superar los ${MAX_SHORT_TEXT_LENGTH} caracteres.`
    }
    if (line.lot.trim().length > MAX_SHORT_TEXT_LENGTH) {
      return `${prefix}el lote no puede superar los ${MAX_SHORT_TEXT_LENGTH} caracteres.`
    }

    const applicationDate = line.application_date || defaultApplicationDate
    if (applicationDate > today) {
      return `${prefix}la fecha de aplicación no puede ser futura.`
    }
    if (line.lot_expiration_date && line.lot_expiration_date < applicationDate) {
      return `${prefix}el vencimiento del lote debe ser mayor o igual a la fecha de aplicación.`
    }
    if (line.next_dose_date && line.next_dose_date <= applicationDate) {
      return `${prefix}la próxima dosis debe ser posterior a la fecha de aplicación.`
    }
  }

  return null
}

export function validateConsultationForm(
  form: ConsultationFormState,
  lines: ConsultationProductLine[],
  preventiveLines: ConsultationPreventiveLine[],
  options: ConsultationValidationOptions
): string | null {
  if (!form.pet_id.trim()) return 'Selecciona una mascota.'
  if (options.requireVeterinarian && !form.veterinarian_id.trim()) {
    return 'Selecciona el veterinario que atendió la consulta.'
  }

  if (!form.reason.trim()) return 'El motivo es obligatorio.'
  if (form.reason.trim().length > MAX_TEXT_LENGTH) {
    return `El motivo no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }
  if (!form.diagnosis.trim()) return 'El diagnóstico es obligatorio.'
  if (form.diagnosis.trim().length > MAX_TEXT_LENGTH) {
    return `El diagnóstico no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }
  if (form.symptoms.trim().length > MAX_TEXT_LENGTH) {
    return `Los síntomas no pueden superar los ${MAX_TEXT_LENGTH} caracteres.`
  }
  if (form.treatment.trim().length > MAX_TEXT_LENGTH) {
    return `El tratamiento no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }
  if (form.observations.trim().length > MAX_TEXT_LENGTH) {
    return `Las observaciones no pueden superar los ${MAX_TEXT_LENGTH} caracteres.`
  }

  const vitalError = validateVitalDecimal(form.weight_kg, 'El peso')
    ?? validateVitalDecimal(form.temperature_c, 'La temperatura')
    ?? validateVitalInteger(form.heart_rate, 'La frecuencia cardíaca')
    ?? validateVitalInteger(form.respiratory_rate, 'La frecuencia respiratoria')
  if (vitalError) return vitalError

  return validateProductLines(lines) ?? validatePreventiveLines(preventiveLines)
}
