import type { Pet } from '~/types/api'

interface UsePetListActionsOptions {
  onChanged: () => Promise<void>
}

export function usePetListActions(options: UsePetListActionsOptions) {
  const { onChanged } = options
  const auth = useAuthStore()
  const api = useApi()
  const apiError = useApiError()
  const toast = useToast()

  function notifySuccess(title: string) {
    toast.add({ title, color: 'success', icon: 'i-lucide-circle-check' })
  }

  function notifyError(title: string, err: unknown) {
    toast.add({
      title,
      description: apiError.message(err),
      color: 'error',
      icon: 'i-lucide-circle-alert'
    })
  }

  // El propietario registra sus mascotas sin enviar owner_id y el admin elige el
  // propietario. El veterinario no tiene un endpoint de terceros para elegirlo,
  // por eso la interfaz no le muestra la creación aunque la API se lo permita.
  const canCreate = computed(() => auth.isAdmin || auth.isPropietario)

  const formOpen = ref(false)
  const editing = ref<Pet | null>(null)

  function openCreate() {
    if (!canCreate.value) return
    editing.value = null
    formOpen.value = true
  }

  function openEdit(pet: Pet) {
    if (pet.status === 'fallecida') return
    editing.value = pet
    formOpen.value = true
  }

  async function handleSaved(message: string) {
    notifySuccess(message)
    await onChanged()
  }

  const deleteOpen = ref(false)
  const deleteTarget = ref<Pet | null>(null)
  const deleting = ref(false)

  function askDelete(pet: Pet) {
    deleteTarget.value = pet
    deleteOpen.value = true
  }

  async function confirmDelete() {
    if (!deleteTarget.value) return
    deleting.value = true
    try {
      await api.delete(`/pets/${deleteTarget.value.id}`)
      notifySuccess('Mascota desactivada')
      deleteOpen.value = false
      await onChanged()
    } catch (err) {
      notifyError('No se pudo desactivar', err)
    } finally {
      deleting.value = false
    }
  }

  const activateOpen = ref(false)
  const activateTarget = ref<Pet | null>(null)
  const activating = ref(false)

  function askActivate(pet: Pet) {
    activateTarget.value = pet
    activateOpen.value = true
  }

  async function confirmActivate() {
    if (!activateTarget.value) return
    activating.value = true
    try {
      await api.patch(`/pets/${activateTarget.value.id}`, { status: 'activa' })
      notifySuccess('Mascota activada')
      activateOpen.value = false
      await onChanged()
    } catch (err) {
      notifyError('No se pudo activar', err)
    } finally {
      activating.value = false
    }
  }

  const deceasedOpen = ref(false)
  const deceasedTarget = ref<Pet | null>(null)
  const markingDeceased = ref(false)

  function askDeceased(pet: Pet) {
    deceasedTarget.value = pet
    deceasedOpen.value = true
  }

  async function confirmDeceased() {
    if (!deceasedTarget.value) return
    markingDeceased.value = true
    try {
      await api.patch(`/pets/${deceasedTarget.value.id}`, { status: 'fallecida' })
      notifySuccess('Mascota marcada como fallecida')
      deceasedOpen.value = false
      await onChanged()
    } catch (err) {
      notifyError('No se pudo actualizar el estado', err)
    } finally {
      markingDeceased.value = false
    }
  }

  const inactiveDescription = computed(() =>
    `${deleteTarget.value?.name ?? 'La mascota'} quedará inactiva. Su historia clínica se conserva.`)

  const activeDescription = computed(() =>
    `${activateTarget.value?.name ?? 'La mascota'} volverá a estar activa en la clínica.`)

  const deceasedDescription = computed(() =>
    `${deceasedTarget.value?.name ?? 'La mascota'} quedará como fallecida. `
    + 'No se podrá editar ni desactivar y su historia clínica se conserva.')

  return {
    canCreate,
    formOpen,
    editing,
    openCreate,
    openEdit,
    handleSaved,
    deleteOpen,
    deleting,
    askDelete,
    confirmDelete,
    activateOpen,
    activating,
    askActivate,
    confirmActivate,
    deceasedOpen,
    markingDeceased,
    askDeceased,
    confirmDeceased,
    inactiveDescription,
    activeDescription,
    deceasedDescription
  }
}
