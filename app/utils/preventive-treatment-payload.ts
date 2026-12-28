import type { PreventiveTreatmentType } from '~/types/api'
import type { PreventiveTreatmentFormState } from '~/utils/preventive-treatment'

export interface PreventiveTreatmentStorePayload {
  pet_id: string
  veterinarian_id?: string
  type: PreventiveTreatmentType
  product_id?: string
  biological_name?: string
  laboratory: string | null
  lot: string | null
  lot_expiration_date: string | null
  application_date: string
  next_dose_date: string | null
  administered_dose: string | null
  notes: string | null
}

interface PreventiveTreatmentPayloadOptions {
  includeVeterinarian: boolean
}

function optionalText(value: string): string | null {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

export function buildPreventiveTreatmentStorePayload(
  form: PreventiveTreatmentFormState,
  options: PreventiveTreatmentPayloadOptions
): PreventiveTreatmentStorePayload {
  const payload: PreventiveTreatmentStorePayload = {
    pet_id: form.pet_id.trim(),
    type: form.type,
    laboratory: optionalText(form.laboratory),
    lot: optionalText(form.lot),
    lot_expiration_date: optionalText(form.lot_expiration_date),
    application_date: form.application_date.trim(),
    next_dose_date: optionalText(form.next_dose_date),
    administered_dose: optionalText(form.administered_dose),
    notes: optionalText(form.notes)
  }

  if (form.product_id.trim()) payload.product_id = form.product_id.trim()
  else payload.biological_name = form.biological_name.trim()

  if (options.includeVeterinarian && form.veterinarian_id.trim()) {
    payload.veterinarian_id = form.veterinarian_id.trim()
  }

  return payload
}
