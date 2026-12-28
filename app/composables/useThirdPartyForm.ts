import type { Ref } from 'vue'
import type { DocumentType, Municipality, OrganizationType, Paginated, SelectOption, ThirdParty, User } from '~/types/api'
import { calculateCheckDigit } from '~/utils/dian'
import { MIN_PASSWORD_LENGTH } from '~/utils/validation'

// Valor interno del selector para representar "sin cuenta de acceso".
// No se envia al backend: se traduce a null o se omite cuando se crea cuenta.
const NO_USER_ID = 'none'

interface UseThirdPartyFormOptions {
  open: Ref<boolean>
  thirdParty: () => ThirdParty | null
  initialUserId?: () => string | undefined
  onSaved: (message: string, description?: string) => void
}

export function useThirdPartyForm(options: UseThirdPartyFormOptions) {
  const { open, thirdParty, initialUserId, onSaved } = options
  const api = useApi()
  const apiError = useApiError()
  const toast = useToast()

  const emptyForm = () => ({
    user_id: NO_USER_ID,
    document_type: 'CC' as DocumentType,
    document_number: '',
    dv: '',
    company: '',
    name: '',
    email: '',
    cellphone: '',
    municipality_id: '',
    street: '',
    organization_type: 'PERSONA NATURAL' as OrganizationType,
    tribute: 'ZZ',
    fiscal_responsibilities: 'R-99-PN',
    is_owner: true,
    is_supplier: false,
    is_employee: false,
    is_active: true
  })

  const form = reactive(emptyForm())
  const saving = ref(false)
  const formError = ref('')
  const emailError = ref<string | undefined>()
  const createAccount = ref(false)

  const editing = computed(() => Boolean(thirdParty()))
  // Si el tercero ya tiene una cuenta vinculada no se permite cambiarla ni quitarla al editar
  const accountLocked = computed(() => Boolean(thirdParty()?.user_id))
  // Aviso cuando se cambia el correo de un tercero con cuenta: ese sera su nuevo login
  const linkedEmailChanged = computed(() => {
    const current = thirdParty()
    if (!current?.user_id) return false
    return form.email.trim().toLowerCase() !== (current.email ?? '').trim().toLowerCase()
  })
  const isNit = computed(() => form.document_type === 'NIT')
  const nameLabel = computed(() => isNit.value ? 'Nombre comercial' : 'Nombres y apellidos')
  const documentDigits = computed(() => form.document_number.replace(/\D/g, ''))
  const canCreateAccount = computed(() => Boolean(form.email.trim()) && documentDigits.value.length >= MIN_PASSWORD_LENGTH)
  const accountHint = computed(() => {
    if (canCreateAccount.value) return 'La contraseña inicial será el número de documento.'
    if (!form.email.trim()) return 'Completa el correo para crear la cuenta.'
    return `El documento debe tener al menos ${MIN_PASSWORD_LENGTH} dígitos.`
  })

  const municipalityOptions = ref<SelectOption<string>[]>([])
  const municipalitySearch = ref('')
  const municipalitySearchDebounced = useDebouncedRef(municipalitySearch, 300)
  const municipalitiesLoading = ref(false)
  let municipalityRequestId = 0
  let skipNextMunicipalityLoad = false

  const userOptions = ref<SelectOption<string>[]>([])
  const userMap = ref<Map<string, User>>(new Map())
  const usersLoading = ref(false)
  const userSelectOptions = computed<SelectOption<string>[]>(() => [
    { label: 'Sin cuenta de acceso', value: NO_USER_ID },
    ...userOptions.value
  ])

  // Si el backend trae un tributo anterior que no esta en los codigos Factus,
  // se agrega como opcion para no perder el dato al editar.
  const tributeSelectOptions = computed<SelectOption<string>[]>(() => {
    const options = [...tributeOptions]
    if (form.tribute && !options.some(option => option.value === form.tribute)) {
      options.unshift({ label: form.tribute, value: form.tribute })
    }
    return options
  })

  // El backend guarda las responsabilidades fiscales como texto separado por comas.
  const fiscalCodes = computed<string[]>({
    get: () => form.fiscal_responsibilities
      ? form.fiscal_responsibilities.split(',').map(code => code.trim().toUpperCase()).filter(Boolean)
      : [],
    set: (values) => {
      form.fiscal_responsibilities = values.join(',')
    }
  })

  const fiscalSelectOptions = computed<SelectOption<string>[]>(() => {
    const options: SelectOption<string>[] = fiscalResponsibilityOptions.map(option => ({
      label: option.label,
      value: option.value
    }))
    for (const code of fiscalCodes.value) {
      if (!options.some(option => option.value === code)) {
        options.push({ label: code, value: code })
      }
    }
    return options
  })

  function prependOption(options: SelectOption<string>[], option?: SelectOption<string>) {
    if (option && !options.some(existing => existing.value === option.value)) {
      options.unshift(option)
    }
  }

  function currentMunicipalityOption(): SelectOption<string> | undefined {
    const current = thirdParty()
    if (!current) return undefined
    return { label: current.municipality_label, value: current.municipality_id }
  }

  // Carga municipios con busqueda remota y conserva el seleccionado aunque no
  // venga en la pagina actual evitando respuestas viejas de busquedas previas.
  async function loadMunicipalities(searchTerm = '') {
    const requestId = ++municipalityRequestId
    municipalitiesLoading.value = true
    const selectedOption = municipalityOptions.value.find(option => option.value === form.municipality_id)
    try {
      const response = await api.get<Paginated<Municipality>>('/municipalities', {
        page: 1,
        ...(searchTerm ? { search: searchTerm } : {})
      })
      if (requestId !== municipalityRequestId) return
      const options: SelectOption<string>[] = response.data.map(municipality => ({
        label: municipality.label,
        value: municipality.id
      }))
      prependOption(options, selectedOption)
      prependOption(options, currentMunicipalityOption())
      municipalityOptions.value = options
    } catch {
      if (requestId !== municipalityRequestId) return
      const options: SelectOption<string>[] = []
      prependOption(options, selectedOption)
      prependOption(options, currentMunicipalityOption())
      municipalityOptions.value = options
    } finally {
      if (requestId === municipalityRequestId) municipalitiesLoading.value = false
    }
  }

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

  // Solo ofrece cuentas sin otro tercero vinculado y conserva la cuenta actual
  // al editar para que no desaparezca de la seleccion.
  async function loadUsers() {
    usersLoading.value = true
    try {
      const [users, thirdParties] = await Promise.all([
        fetchAll<User>('/users'),
        fetchAll<ThirdParty>('/third-parties')
      ])
      const linkedUserIds = new Set(
        thirdParties
          .filter(party => party.id !== thirdParty()?.id && party.user_id)
          .map(party => party.user_id)
      )

      const availableUsers = users.filter(user => !linkedUserIds.has(user.id))
      userMap.value = new Map(availableUsers.map(user => [user.id, user]))
      const options: SelectOption<string>[] = availableUsers
        .map(user => ({
          label: `${user.name} · ${roleLabel(user.role)}${user.is_active ? '' : ' (inactivo)'}`,
          value: user.id
        }))

      const currentUserId = thirdParty()?.user_id || initialUserId?.()
      if (currentUserId && !options.some(option => option.value === currentUserId)) {
        options.unshift({ label: thirdParty() ? 'Cuenta vinculada' : 'Cuenta seleccionada', value: currentUserId })
      }
      userOptions.value = options
    } catch {
      userOptions.value = []
      userMap.value = new Map()
      const currentUserId = thirdParty()?.user_id || initialUserId?.()
      if (currentUserId) {
        userOptions.value.push({ label: thirdParty() ? 'Cuenta vinculada' : 'Cuenta seleccionada', value: currentUserId })
      }
    } finally {
      usersLoading.value = false
    }
  }

  watch(municipalitySearchDebounced, (value) => {
    if (skipNextMunicipalityLoad) {
      skipNextMunicipalityLoad = false
      return
    }
    loadMunicipalities(value)
  })

  // Mantiene siempre al menos un rol de tercero seleccionado en el formulario.
  function updateRole(role: 'is_owner' | 'is_supplier' | 'is_employee', value: boolean) {
    if (!value) {
      const activeRoles = Number(form.is_owner) + Number(form.is_supplier) + Number(form.is_employee)
      if (activeRoles <= 1) return
    }
    form[role] = value
  }

  watch(createAccount, (value) => {
    if (value) form.user_id = NO_USER_ID
  })

  watch(canCreateAccount, (valid) => {
    if (!valid) createAccount.value = false
  })

  // Al elegir una cuenta ya registrada se completan nombre y correo del tercero.
  function handleUserSelected(userId: string) {
    if (!userId || userId === NO_USER_ID) return
    const user = userMap.value.get(userId)
    if (!user) return
    createAccount.value = false
    form.name = user.name
    form.email = user.email
  }

  watch(() => form.email, () => {
    emailError.value = undefined
  })

  watch(open, (isOpen) => {
    if (!isOpen) return
    formError.value = ''
    emailError.value = undefined
    createAccount.value = false
    if (municipalitySearch.value) {
      skipNextMunicipalityLoad = true
      municipalitySearch.value = ''
    }
    const current = thirdParty()
    Object.assign(form, current
      ? {
          user_id: current.user_id ?? NO_USER_ID,
          document_type: current.document_type,
          document_number: current.document_number,
          dv: current.dv ?? '',
          company: current.company ?? '',
          name: current.name,
          email: current.email ?? '',
          cellphone: current.cellphone,
          municipality_id: current.municipality_id,
          street: current.street,
          organization_type: (current.organization_type || 'PERSONA NATURAL') as OrganizationType,
          tribute: current.tribute || 'ZZ',
          fiscal_responsibilities: current.fiscal_responsibilities || 'R-99-PN',
          is_owner: current.is_owner,
          is_supplier: current.is_supplier,
          is_employee: current.is_employee,
          is_active: current.is_active
        }
      : {
          ...emptyForm(),
          user_id: initialUserId?.() || NO_USER_ID
        })
    loadMunicipalities()
    loadUsers()
  }, { immediate: true })

  // El DV se recalcula automaticamente para NIT segun el numero de documento.
  watch(
    [() => form.document_type, () => form.document_number],
    () => {
      if (form.document_type !== 'NIT') {
        form.dv = ''
        return
      }
      const dv = calculateCheckDigit(form.document_number)
      form.dv = dv === null ? '' : String(dv)
    },
    { immediate: true }
  )

  function consultarDian() {
    toast.add({
      title: 'Consulta en DIAN',
      description: 'La consulta automática en DIAN estará disponible cuando se integre Factus.',
      color: 'info',
      icon: 'i-lucide-info'
    })
  }

  async function save() {
    formError.value = ''
    emailError.value = undefined
    if (!form.document_number.trim() || !form.name.trim() || !form.email.trim() || !form.cellphone.trim() || !form.municipality_id || !form.street.trim()) {
      formError.value = 'Completa documento, nombre, correo, celular, municipio y dirección.'
      return
    }
    if (!form.is_owner && !form.is_supplier && !form.is_employee) {
      formError.value = 'El tercero debe tener al menos un rol.'
      return
    }
    if (form.document_type === 'NIT' && (!form.company || form.dv === '')) {
      formError.value = 'Para NIT la empresa y el dígito de verificación son obligatorios.'
      return
    }
    if (!thirdParty() && createAccount.value) {
      if (documentDigits.value.length < MIN_PASSWORD_LENGTH) {
        formError.value = 'El número de documento debe tener al menos 8 dígitos para usar la contraseña automática.'
        return
      }
    }

    saving.value = true
    try {
      const payload: Record<string, unknown> = {
        document_type: form.document_type,
        document_number: form.document_number,
        dv: form.document_type === 'NIT' && form.dv !== '' ? Number(form.dv) : null,
        company: form.document_type === 'NIT' ? form.company : null,
        name: form.name,
        email: form.email || null,
        cellphone: form.cellphone,
        municipality_id: form.municipality_id,
        street: form.street,
        is_owner: form.is_owner,
        is_supplier: form.is_supplier,
        is_employee: form.is_employee
      }

      if (form.organization_type) payload.organization_type = form.organization_type
      if (form.tribute) payload.tribute = form.tribute
      if (form.fiscal_responsibilities) payload.fiscal_responsibilities = form.fiscal_responsibilities

      const current = thirdParty()
      if (current) {
        const nameChanged = form.name.trim() !== current.name.trim()
        const emailChanged = form.email.trim().toLowerCase() !== (current.email ?? '').trim().toLowerCase()
        // Si ya tiene cuenta vinculada se omite user_id: el backend no permite cambiarlo
        if (!current.user_id) {
          payload.user_id = form.user_id === NO_USER_ID ? null : form.user_id
        }
        payload.is_active = form.is_active
        await api.patch(`/third-parties/${current.id}`, payload)
        if (current.user_id && (nameChanged || emailChanged)) {
          onSaved('Tercero actualizado', 'Se sincronizó la cuenta de acceso. La contraseña no cambió.')
        } else {
          onSaved('Tercero actualizado')
        }
      } else if (createAccount.value) {
        // El backend crea usuario y tercero en una sola transaccion.
        // No se envia user_id porque es excluyente con account.
        payload.account = { role: 'propietario' }
        await api.post('/third-parties', payload)
        onSaved('Tercero creado con cuenta de acceso')
      } else {
        const userId = form.user_id === NO_USER_ID ? null : form.user_id
        payload.user_id = userId
        const response = await api.post<{ data: ThirdParty }>('/third-parties', payload)
        // Si el alta no deja vinculada la cuenta existente, se completa con el PATCH del tercero.
        if (userId && response.data.user_id !== userId) {
          await api.patch(`/third-parties/${response.data.id}`, { user_id: userId })
        }
        onSaved('Tercero creado')
      }
      open.value = false
    } catch (err) {
      const fieldErrors = apiError.errors(err)
      const emailMessage = fieldErrors.email?.[0]
      emailError.value = emailMessage || undefined
      formError.value = emailMessage ? '' : apiError.message(err, 'No pudimos guardar el tercero.')
    } finally {
      saving.value = false
    }
  }

  return {
    form,
    saving,
    formError,
    emailError,
    createAccount,
    editing,
    accountLocked,
    linkedEmailChanged,
    isNit,
    nameLabel,
    canCreateAccount,
    accountHint,
    municipalityOptions,
    municipalitySearch,
    municipalitiesLoading,
    userSelectOptions,
    usersLoading,
    tributeSelectOptions,
    fiscalCodes,
    fiscalSelectOptions,
    handleUserSelected,
    updateRole,
    consultarDian,
    save
  }
}
