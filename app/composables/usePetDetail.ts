import type { ComputedRef } from 'vue'
import type { HistoryEvent, Pet, PetCard, PetHistory } from '~/types/api'

export async function usePetDetail(petId: ComputedRef<string>) {
  const api = useApi()
  const apiError = useApiError()
  const toast = useToast()

  const historyType = ref<'consulta' | 'preventivo' | undefined>()
  const historyFrom = ref('')
  const historyTo = ref('')
  const historyPage = ref(1)

  // Al cambiar filtros se vuelve a la primera pagina antes de pedir la historia.
  watch([historyType, historyFrom, historyTo], () => {
    historyPage.value = 1
  }, { flush: 'sync' })

  const petRequest = useAsyncData(
    () => `pet-show-${petId.value}`,
    () => api.get<{ data: Pet }>(`/pets/${petId.value}`)
  )

  const cardRequest = useAsyncData(
    () => `pet-card-${petId.value}`,
    () => api.get<{ data: PetCard }>(`/pets/${petId.value}/card`)
  )

  const historyRequest = useAsyncData(
    () => `pet-history-${petId.value}`,
    () => {
      const query: Record<string, unknown> = { page: historyPage.value }
      if (historyType.value) query.type = historyType.value
      if (historyFrom.value) query.from = historyFrom.value
      if (historyTo.value) query.to = historyTo.value
      return api.get<{ data: PetHistory }>(`/pets/${petId.value}/history`, query)
    },
    { watch: [historyPage, historyType, historyFrom, historyTo] }
  )

  const [
    { data: petData, pending: petPending, error: petError, refresh: refreshPet },
    { data: cardData, pending: cardPending, error: cardError, refresh: refreshCard },
    { data: historyData, pending: historyPending, error: historyError, refresh: refreshHistory }
  ] = await Promise.all([petRequest, cardRequest, historyRequest])

  const pet = computed(() => petData.value?.data ?? null)
  const treatments = computed(() => cardData.value?.data.treatments ?? [])
  const summary = computed(() => historyData.value?.data.summary)
  const events = computed(() => historyData.value?.data.events ?? [])
  const historyTotal = computed(() => historyData.value?.data.total ?? 0)
  const historyPerPage = computed(() => historyData.value?.data.per_page ?? 20)

  const petErrorMessage = computed(() => petError.value
    ? apiError.message(petError.value, 'No pudimos cargar la ficha de la mascota.')
    : '')

  const cardErrorMessage = computed(() => cardError.value
    ? apiError.message(cardError.value, 'No pudimos cargar el carné de vacunación.')
    : '')

  const historyErrorMessage = computed(() => historyError.value
    ? apiError.message(historyError.value, 'No pudimos cargar la historia clínica.')
    : '')

  const tab = ref('card')
  const editOpen = ref(false)
  const eventModalOpen = ref(false)
  const selectedEvent = ref<HistoryEvent | null>(null)

  function openEvent(event: HistoryEvent) {
    selectedEvent.value = event
    eventModalOpen.value = true
  }

  async function handleSaved(message: string) {
    toast.add({ title: message, color: 'success', icon: 'i-lucide-circle-check' })
    await Promise.all([refreshPet(), refreshCard(), refreshHistory()])
  }

  return {
    pet,
    petPending,
    petErrorMessage,
    treatments,
    cardPending,
    cardErrorMessage,
    summary,
    events,
    historyPending,
    historyErrorMessage,
    historyTotal,
    historyPerPage,
    historyType,
    historyFrom,
    historyTo,
    historyPage,
    tab,
    editOpen,
    eventModalOpen,
    selectedEvent,
    openEvent,
    handleSaved
  }
}
