import type { DateValue } from '@internationalized/date'
import type { Ref } from 'vue'
import type { Paginated, Pet, SelectOption, Sex, Species, ThirdParty } from '~/types/api'
import { filterSelectableThirdParties, isProtectedThirdParty } from '~/utils/third-party'

interface UsePetFormOptions {
  open: Ref<boolean>
  pet: () => Pet | null
  onSaved: (message: string) => void
}

export function usePetForm(options: UsePetFormOptions) {
  const { open, pet, onSaved } = options
  const auth = useAuthStore()
  const api = useApi()
  const apiError = useApiError()

  const emptyForm = () => ({
    name: '',
    species: 'perro' as Species,
    breed: '',
    sex: 'macho' as Sex,
    birth_date_approx: '',
    color: '',
    neutered: false,
    microchip_number: '',
    current_weight_kg: '',
    owner_id: ''
  })

  const form = reactive(emptyForm())
  const saving = ref(false)
  const formError = ref('')

  // UInputDate trabaja con CalendarDate y el formulario conserva el texto ISO.
  const birthDate = computed<DateValue | undefined>({
    get: () => toCalendarDate(form.birth_date_approx),
    set: (value) => {
      form.birth_date_approx = calendarDateToInput(value)
    }
  })
  const todayDate = computed<DateValue | undefined>(() => toCalendarDate(todayInput()))

  const editing = computed(() => Boolean(pet()))
  // Solo el administrador puede elegir o reasignar el propietario.
  const canAssignOwner = computed(() => auth.isAdmin)

  const ownerOptions = ref<SelectOption<string>[]>([])
  const ownerSearch = ref('')
  const ownerSearchDebounced = useDebouncedRef(ownerSearch, 300)
  const ownersLoading = ref(false)
  let ownerRequestId = 0
  let skipNextOwnerLoad = false

  function prependOption(options: SelectOption<string>[], option?: SelectOption<string>) {
    if (option && !options.some(existing => existing.value === option.value)) {
      options.unshift(option)
    }
  }

  function currentOwnerOption(): SelectOption<string> | undefined {
    const current = pet()
    if (!current) return undefined
    if (isProtectedThirdParty({
      document_number: current.owner_document_number,
      name: current.owner_name
    })) return undefined
    return {
      label: `${current.owner_name} · ${current.owner_document_number}`,
      value: current.owner_id
    }
  }

  function selectedOwnerOption(): SelectOption<string> | undefined {
    if (!form.owner_id) return undefined
    return ownerOptions.value.find(option => option.value === form.owner_id)
  }

  // El endpoint de terceros es solo para admin, por eso el veterinario no puede
  // elegir propietario desde la interfaz aunque el backend permita crear mascotas.
  async function loadOwners(searchTerm = '') {
    if (!auth.isAdmin) return
    const requestId = ++ownerRequestId
    const selected = selectedOwnerOption()
    ownersLoading.value = true
    try {
      const query: Record<string, unknown> = { role: 'owner', active: true, page: 1 }
      if (searchTerm) query.search = searchTerm
      const response = await api.get<Paginated<ThirdParty>>('/third-parties', query)
      if (requestId !== ownerRequestId) return
      const options: SelectOption<string>[] = filterSelectableThirdParties(response.data).map(owner => ({
        label: `${owner.name} · ${owner.document_number}`,
        value: owner.id
      }))
      prependOption(options, selected)
      prependOption(options, currentOwnerOption())
      ownerOptions.value = options
    } catch {
      if (requestId !== ownerRequestId) return
      const options: SelectOption<string>[] = []
      prependOption(options, selected)
      prependOption(options, currentOwnerOption())
      ownerOptions.value = options
    } finally {
      if (requestId === ownerRequestId) ownersLoading.value = false
    }
  }

  watch(ownerSearchDebounced, (value) => {
    if (!open.value) return
    if (skipNextOwnerLoad) {
      skipNextOwnerLoad = false
      return
    }
    loadOwners(value)
  })

  watch(open, (isOpen) => {
    if (!isOpen) return
    formError.value = ''
    if (ownerSearch.value) {
      skipNextOwnerLoad = true
      ownerSearch.value = ''
    }
    const current = pet()
    Object.assign(form, current
      ? {
          name: current.name,
          species: current.species,
          breed: current.breed ?? '',
          sex: current.sex,
          birth_date_approx: toDateInput(current.birth_date_approx),
          color: current.color ?? '',
          neutered: current.neutered,
          microchip_number: current.microchip_number ?? '',
          current_weight_kg: current.current_weight_kg ?? '',
          owner_id: current.owner_id
        }
      : emptyForm())
    if (auth.isAdmin) loadOwners()
  }, { immediate: true })

  async function save() {
    formError.value = ''
    const current = pet()
    if (current?.status === 'fallecida') {
      formError.value = 'Una mascota fallecida no se puede editar.'
      return
    }
    const name = form.name.trim()

    if (!name) {
      formError.value = 'El nombre es obligatorio.'
      return
    }
    if (auth.isAdmin && !form.owner_id) {
      formError.value = 'Selecciona un propietario.'
      return
    }
    const birthDate = form.birth_date_approx.trim()
    if (birthDate && birthDate > todayInput()) {
      formError.value = 'La fecha de nacimiento no puede ser futura.'
      return
    }
    const weight = String(form.current_weight_kg ?? '').trim()
    if (weight) {
      const weightValue = Number(weight)
      if (!Number.isFinite(weightValue) || weightValue < 0.1 || weightValue > 200) {
        formError.value = 'El peso debe estar entre 0.1 y 200 kg.'
        return
      }
      const [, decimals = ''] = weight.split('.')
      if (decimals.length > 2) {
        formError.value = 'El peso admite máximo 2 decimales.'
        return
      }
    }

    const payload: Record<string, unknown> = {
      name,
      species: form.species,
      sex: form.sex,
      neutered: form.neutered,
      breed: form.breed.trim() || null,
      birth_date_approx: birthDate || null,
      color: form.color.trim() || null,
      microchip_number: form.microchip_number.trim() || null,
      current_weight_kg: weight || null
    }
    if (auth.isAdmin) payload.owner_id = form.owner_id

    saving.value = true
    try {
      if (current) {
        await api.patch(`/pets/${current.id}`, payload)
        onSaved('Mascota actualizada')
      } else {
        await api.post('/pets', payload)
        onSaved('Mascota registrada')
      }
      open.value = false
    } catch (err) {
      formError.value = apiError.message(err, 'No pudimos guardar la mascota.')
    } finally {
      saving.value = false
    }
  }

  return {
    form,
    birthDate,
    todayDate,
    saving,
    formError,
    editing,
    canAssignOwner,
    ownerOptions,
    ownerSearch,
    ownersLoading,
    save
  }
}
