import type { PreventiveTreatmentType } from '~/types/api'
import type {
  ConsultationFormState,
  ConsultationPreventiveLine,
  ConsultationProductLine
} from '~/utils/consultation'
import { normalizeConsultationText } from '~/utils/consultation'

export interface ConsultationProductPayload {
  product_id: string
  quantity: string
  administration_route: string | null
}

export interface ConsultationPreventivePayload {
  type: PreventiveTreatmentType
  product_id?: string
  biological_name?: string
  laboratory: string | null
  lot: string | null
  lot_expiration_date: string | null
  application_date?: string
  next_dose_date: string | null
  administered_dose: string | null
  notes: string | null
}

export interface ConsultationStorePayload {
  pet_id: string
  veterinarian_id?: string
  weight_kg: string | null
  temperature_c: string | null
  heart_rate: number | null
  respiratory_rate: number | null
  reason: string
  symptoms: string | null
  diagnosis: string
  treatment: string | null
  observations: string | null
  products: ConsultationProductPayload[]
  preventive_treatments?: ConsultationPreventivePayload[]
}

interface ConsultationPayloadOptions {
  includeVeterinarian: boolean
}

function optionalText(value: unknown): string | null {
  const trimmed = normalizeConsultationText(value)
  return trimmed ? trimmed : null
}

function buildProductPayload(lines: ConsultationProductLine[]): ConsultationProductPayload[] {
  return lines
    .filter(line => line.product_id.trim())
    .map(line => ({
      product_id: line.product_id.trim(),
      quantity: normalizeConsultationText(line.quantity),
      administration_route: optionalText(line.administration_route)
    }))
}

function buildPreventivePayload(lines: ConsultationPreventiveLine[]): ConsultationPreventivePayload[] {
  return lines.map((line) => {
    const item: ConsultationPreventivePayload = {
      type: line.type,
      laboratory: optionalText(line.laboratory),
      lot: optionalText(line.lot),
      lot_expiration_date: line.lot_expiration_date || null,
      next_dose_date: line.next_dose_date || null,
      administered_dose: optionalText(line.administered_dose),
      notes: optionalText(line.notes)
    }
    if (line.application_date) item.application_date = line.application_date
    if (line.product_id.trim()) item.product_id = line.product_id.trim()
    else item.biological_name = line.biological_name.trim()
    return item
  })
}

export function buildConsultationStorePayload(
  form: ConsultationFormState,
  lines: ConsultationProductLine[],
  preventiveLines: ConsultationPreventiveLine[],
  options: ConsultationPayloadOptions
): ConsultationStorePayload {
  const heartRate = normalizeConsultationText(form.heart_rate)
  const respiratoryRate = normalizeConsultationText(form.respiratory_rate)

  const payload: ConsultationStorePayload = {
    pet_id: form.pet_id.trim(),
    reason: form.reason.trim(),
    diagnosis: form.diagnosis.trim(),
    weight_kg: optionalText(form.weight_kg),
    temperature_c: optionalText(form.temperature_c),
    heart_rate: heartRate ? Number(heartRate) : null,
    respiratory_rate: respiratoryRate ? Number(respiratoryRate) : null,
    symptoms: optionalText(form.symptoms),
    treatment: optionalText(form.treatment),
    observations: optionalText(form.observations),
    products: buildProductPayload(lines)
  }

  if (options.includeVeterinarian && form.veterinarian_id.trim()) {
    payload.veterinarian_id = form.veterinarian_id.trim()
  }
  if (preventiveLines.length) {
    payload.preventive_treatments = buildPreventivePayload(preventiveLines)
  }

  return payload
}
