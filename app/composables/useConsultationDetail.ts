import type { ComputedRef } from 'vue'
import type { Consultation, Pet } from '~/types/api'

export async function useConsultationDetail(consultationId: ComputedRef<string>) {
  const api = useApi()
  const apiError = useApiError()

  const { data, pending, error } = await useAsyncData(
    () => `consultation-${consultationId.value}`,
    async () => {
      const response = await api.get<{ data: Consultation }>(`/consultations/${consultationId.value}`)
      let pet: Pet | null = null
      try {
        const petResponse = await api.get<{ data: Pet }>(`/pets/${response.data.pet_id}`)
        pet = petResponse.data
      } catch {
        // La consulta sigue disponible aunque no se pueda cargar la ficha de la mascota.
      }
      return { consultation: response.data, pet }
    }
  )

  const consultation = computed(() => data.value?.consultation ?? null)
  const pet = computed(() => data.value?.pet ?? null)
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
