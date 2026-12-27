import type { Ref } from 'vue'
import type { Paginated, SelectOption, User, Veterinarian } from '~/types/api'

interface UseVeterinarianFormOptions {
  open: Ref<boolean>
  veterinarian: () => Veterinarian | null
  onSaved: (message: string) => void
}

export function useVeterinarianForm(options: UseVeterinarianFormOptions) {
  const { open, veterinarian, onSaved } = options
  const auth = useAuthStore()
  const api = useApi()
  const apiError = useApiError()

  const emptyForm = () => ({
    user_id: '',
    professional_card: '',
    specialty: '',
    is_active: true
  })

  const form = reactive(emptyForm())
  const saving = ref(false)
  const formError = ref('')

  const editing = computed(() => Boolean(veterinarian()))
  const canEditAll = computed(() => auth.isAdmin)

  const userOptions = ref<SelectOption<string>[]>([])
  const usersLoading = ref(false)

  async function fetchAll<T>(path: string): Promise<T[]> {
    const items: T[] = []
    let page = 1
    let lastPage: number
    do {
      const response = await api.get<Paginated<T>>(path, { page })
      items.push(...response.data)
      lastPage = response.last_page
      page++
    } while (page <= lastPage)
    return items
  }

  // Solo ofrece usuarios con rol veterinario que no tengan ya un perfil vinculado.
  async function loadUsers() {
    if (!auth.isAdmin) return
    usersLoading.value = true
    try {
      const [users, veterinarians] = await Promise.all([
        fetchAll<User>('/users'),
        fetchAll<Veterinarian>('/veterinarians')
      ])
      const linkedUserIds = new Set(veterinarians.map(vet => vet.user_id))
      userOptions.value = users
        .filter(user => user.role === 'veterinario' && !linkedUserIds.has(user.id))
        .map(user => ({
          label: `${user.name} · ${user.email}${user.is_active ? '' : ' (inactivo)'}`,
          value: user.id
        }))
    } catch {
      userOptions.value = []
    } finally {
      usersLoading.value = false
    }
  }

  watch(open, (isOpen) => {
    if (!isOpen) return
    formError.value = ''
    const current = veterinarian()
    Object.assign(form, current
      ? {
          user_id: current.user_id,
          professional_card: current.professional_card,
          specialty: current.specialty ?? '',
          is_active: current.is_active
        }
      : emptyForm())
    if (auth.isAdmin && !current) loadUsers()
  }, { immediate: true })

  async function save() {
    formError.value = ''
    const current = veterinarian()

    if (!current) {
      if (!form.user_id) {
        formError.value = 'Selecciona un usuario con rol veterinario.'
        return
      }
      if (!form.professional_card.trim()) {
        formError.value = 'La tarjeta profesional es obligatoria.'
        return
      }
    } else if (auth.isAdmin && !form.professional_card.trim()) {
      formError.value = 'La tarjeta profesional es obligatoria.'
      return
    }

    saving.value = true
    try {
      if (current) {
        // El veterinario no admin solo puede actualizar su especialidad.
        const payload = auth.isAdmin
          ? {
              professional_card: form.professional_card.trim(),
              specialty: form.specialty.trim() || null,
              is_active: form.is_active
            }
          : { specialty: form.specialty.trim() || null }
        await api.patch(`/veterinarians/${current.id}`, payload)
        onSaved('Veterinario actualizado')
      } else {
        await api.post('/veterinarians', {
          user_id: form.user_id,
          professional_card: form.professional_card.trim(),
          specialty: form.specialty.trim() || null
        })
        onSaved('Perfil veterinario creado')
      }
      open.value = false
    } catch (err) {
      formError.value = apiError.message(err, 'No pudimos guardar el veterinario.')
    } finally {
      saving.value = false
    }
  }

  return {
    form,
    saving,
    formError,
    editing,
    canEditAll,
    userOptions,
    usersLoading,
    save
  }
}
