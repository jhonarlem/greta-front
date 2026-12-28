import type { ComputedRef } from 'vue'
import type { Consultation, Pet } from '~/types/api'

export function useConsultationDetail(consultationId: ComputedRef<string>) {
  const api = useApi()
  const apiError = useApiError()

  const { data, pending, error } = useLazyAsyncData(
    () => `consultation-${consultationId.value}`,
    () => api.get<{ data: Consultation }>(`/consultations/${consultationId.value}`)
  )

  const consultation = computed(() => data.value?.data ?? null)
  const pet = ref<Pet | null>(null)
  let petRequestId = 0

  // La ficha de la mascota se carga aparte para no retrasar el detalle de la consulta.
  watch(consultation, async (current) => {
    const requestId = ++petRequestId
    pet.value = null
    if (!current) return
    try {
      const response = await api.get<{ data: Pet }>(`/pets/${current.pet_id}`)
      if (requestId !== petRequestId) return
      pet.value = response.data
    } catch {
      // La consulta sigue disponible aunque no se pueda cargar la ficha de la mascota.
    }
  }, { immediate: true })

  const errorMessage = computed(() => error.value
    ? apiError.message(error.value, 'No pudimos cargar la consulta.')
    : '')

  return {
    consultation,
    pet,
    pending,
    errorMessage
  }
}
