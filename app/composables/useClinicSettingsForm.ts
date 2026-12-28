import type { Ref } from 'vue'
import type { ClinicSettings } from '~/types/api'
import {
  buildClinicSettingsChanges,
  clinicSettingsToForm,
  emptyClinicSettingsForm,
  validateClinicSettingsForm
} from '~/utils/clinic-settings'
import { calculateCheckDigit } from '~/utils/dian'

interface UseClinicSettingsFormOptions {
  canEdit: Ref<boolean>
}

export function useClinicSettingsForm(options: UseClinicSettingsFormOptions) {
  const { canEdit } = options
  const clinic = useClinicSettings()
  const api = useApi()
  const apiError = useApiError()
  const toast = useToast()

  const form = reactive(emptyClinicSettingsForm())
  const original = ref<ClinicSettings | null>(null)
  const saving = ref(false)
  const formError = ref('')

  function syncCheckDigit() {
    const dv = calculateCheckDigit(form.nit)
    form.dv = dv === null ? '' : String(dv)
  }

  function fillForm(settings: ClinicSettings) {
    original.value = settings
    Object.assign(form, clinicSettingsToForm(settings))
    syncCheckDigit()
  }

  if (clinic.settings.value) fillForm(clinic.settings.value)

  watch(() => clinic.settings.value, (settings) => {
    if (settings) fillForm(settings)
  })

  watch(() => form.nit, syncCheckDigit)

  async function save() {
    formError.value = ''
    if (!canEdit.value || !original.value) return

    const validationError = validateClinicSettingsForm(form)
    if (validationError) {
      formError.value = validationError
      return
    }

    const payload = buildClinicSettingsChanges(form, original.value)
    if (!Object.keys(payload).length) {
      toast.add({
        title: 'Sin cambios',
        description: 'No hay campos modificados por guardar.',
        color: 'neutral',
        icon: 'i-lucide-info'
      })
      return
    }

    saving.value = true
    try {
      const response = await api.patch<{ data: ClinicSettings }>('/settings', payload)
      clinic.set(response.data)
      fillForm(response.data)
      toast.add({
        title: 'Configuración actualizada',
        color: 'success',
        icon: 'i-lucide-circle-check'
      })
    } catch (err) {
      formError.value = apiError.message(err, 'No pudimos guardar la configuración.')
    } finally {
      saving.value = false
    }
  }

  return {
    form,
    saving,
    formError,
    save
  }
}
