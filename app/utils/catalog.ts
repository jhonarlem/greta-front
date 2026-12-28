import type {
  AppointmentStatus,
  DocumentType,
  ElectronicStatus,
  FiscalResponsibilityCode,
  OrganizationType,
  PaymentMethod,
  PetStatus,
  PreventiveStatus,
  PreventiveTreatmentType,
  ProductCategory,
  ProductKind,
  ProductUnit,
  Role,
  SalePaymentType,
  SaleStatus,
  SelectOption,
  Sex,
  Species,
  TaxType
} from '~/types/api'

type Color = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'

export const roleOptions: SelectOption<Role>[] = [
  { label: 'Administrador', value: 'admin' },
  { label: 'Veterinario', value: 'veterinario' },
  { label: 'Propietario', value: 'propietario' }
]

export const documentTypeOptions: SelectOption<DocumentType>[] = [
  { label: 'Cédula de ciudadanía', value: 'CC' },
  { label: 'Cédula de extranjería', value: 'CE' },
  { label: 'Tarjeta de identidad', value: 'TI' },
  { label: 'Permiso por protección temporal', value: 'PPT' },
  { label: 'NIT', value: 'NIT' }
]

export const speciesOptions: SelectOption<Species>[] = [
  { label: 'Perro', value: 'perro' },
  { label: 'Gato', value: 'gato' },
  { label: 'Ave', value: 'ave' },
  { label: 'Conejo', value: 'conejo' },
  { label: 'Reptil', value: 'reptil' },
  { label: 'Hámster', value: 'hamster' },
  { label: 'Cobaya', value: 'cobaya' },
  { label: 'Hurón', value: 'huron' },
  { label: 'Tortuga', value: 'tortuga' },
  { label: 'Pez', value: 'pez' },
  { label: 'Cerdo', value: 'cerdo' },
  { label: 'Caballo', value: 'caballo' },
  { label: 'Oveja', value: 'oveja' },
  { label: 'Cabra', value: 'cabra' },
  { label: 'Erizo', value: 'erizo' },
  { label: 'Otro', value: 'otro' }
]

export const sexOptions: SelectOption<Sex>[] = [
  { label: 'Macho', value: 'macho' },
  { label: 'Hembra', value: 'hembra' }
]

export const petStatusOptions: SelectOption<PetStatus>[] = [
  { label: 'Activa', value: 'activa' },
  { label: 'Inactiva', value: 'inactiva' },
  { label: 'Fallecida', value: 'fallecida' }
]

export const appointmentStatusOptions: SelectOption<AppointmentStatus>[] = [
  { label: 'Programada', value: 'programada' },
  { label: 'En atención', value: 'en_atencion' },
  { label: 'Completada', value: 'completada' },
  { label: 'Cancelada', value: 'cancelada' },
  { label: 'No asistió', value: 'no_asistio' }
]

export const productKindOptions: SelectOption<ProductKind>[] = [
  { label: 'Producto', value: 'producto' },
  { label: 'Servicio', value: 'servicio' }
]

export const productCategoryOptions: SelectOption<ProductCategory>[] = [
  { label: 'Medicamento', value: 'medicamento' },
  { label: 'Alimento', value: 'alimento' },
  { label: 'Accesorio', value: 'accesorio' },
  { label: 'Higiene', value: 'higiene' },
  { label: 'Insumo', value: 'insumo' },
  { label: 'Otro producto', value: 'otro' },
  { label: 'Consulta', value: 'consulta' },
  { label: 'Examen', value: 'examen' },
  { label: 'Procedimiento', value: 'procedimiento' },
  { label: 'Otro servicio', value: 'otro_servicio' }
]

export const productUnitOptions: SelectOption<ProductUnit>[] = [
  { label: 'Unidad', value: 'unidad' },
  { label: 'Caja', value: 'caja' },
  { label: 'Frasco', value: 'frasco' },
  { label: 'Bolsa', value: 'bolsa' },
  { label: 'Kilo', value: 'kilo' },
  { label: 'Litro', value: 'litro' },
  { label: 'Dosis', value: 'dosis' },
  { label: 'Sesión', value: 'sesion' }
]

export const taxTypeOptions: SelectOption<TaxType>[] = [
  { label: 'Exento', value: 'exento' },
  { label: 'Excluido', value: 'excluido' },
  { label: 'Gravado', value: 'gravado' }
]

export const electronicStatusOptions: SelectOption<ElectronicStatus>[] = [
  { label: 'No aplica', value: 'no_aplica' },
  { label: 'Sin enviar', value: 'no_enviada' },
  { label: 'Pendiente', value: 'pendiente' },
  { label: 'Enviada', value: 'enviada' },
  { label: 'Aceptada', value: 'aceptada' },
  { label: 'Rechazada', value: 'rechazada' },
  { label: 'Anulada', value: 'anulada' }
]

export const paymentMethodOptions: SelectOption<PaymentMethod>[] = [
  { label: 'Efectivo', value: 'efectivo' },
  { label: 'Transferencia', value: 'transferencia' },
  { label: 'Tarjeta', value: 'tarjeta' },
  { label: 'Nequi', value: 'nequi' },
  { label: 'Daviplata', value: 'daviplata' },
  { label: 'Otro', value: 'otro' }
]

export const salePaymentTypeOptions: SelectOption<SalePaymentType>[] = [
  ...paymentMethodOptions,
  { label: 'Mixto', value: 'mixto' }
]

export const preventiveTypeOptions: SelectOption<PreventiveTreatmentType>[] = [
  { label: 'Vacuna', value: 'vacuna' },
  { label: 'Desparasitación', value: 'desparasitacion' },
  { label: 'Otro', value: 'otro' }
]

export const organizationTypeOptions: SelectOption<OrganizationType>[] = [
  { label: 'Persona natural', value: 'PERSONA NATURAL' },
  { label: 'Persona jurídica', value: 'PERSONA JURIDICA' }
]

export const fiscalResponsibilityOptions: SelectOption<FiscalResponsibilityCode>[] = [
  { label: 'O-13 · Gran contribuyente', value: 'O-13' },
  { label: 'O-15 · Autorretenedor', value: 'O-15' },
  { label: 'O-23 · Agente de retención de IVA', value: 'O-23' },
  { label: 'O-47 · Régimen simple de tributación', value: 'O-47' },
  { label: 'R-99-PN · No responsable', value: 'R-99-PN' }
]

// Codigos de tributos cliente de Factus (tabla de referencia de tributos)
export const tributeOptions: SelectOption<string>[] = [
  { label: '01 · IVA', value: '01' },
  { label: 'ZZ · No aplica', value: 'ZZ' }
]

function labelOf<T extends string>(options: SelectOption<T>[], value: T | null | undefined): string {
  if (!value) return '—'
  return options.find(option => option.value === value)?.label ?? value
}

export const roleLabel = (value: Role | null | undefined) => labelOf(roleOptions, value)
export const documentTypeLabel = (value: DocumentType | null | undefined) => labelOf(documentTypeOptions, value)
export const speciesLabel = (value: Species | null | undefined) => labelOf(speciesOptions, value)
export const sexLabel = (value: Sex | null | undefined) => labelOf(sexOptions, value)
export const petStatusLabel = (value: PetStatus | null | undefined) => labelOf(petStatusOptions, value)
export const appointmentStatusLabel = (value: AppointmentStatus | null | undefined) => labelOf(appointmentStatusOptions, value)
export const productKindLabel = (value: ProductKind | null | undefined) => labelOf(productKindOptions, value)
export const productCategoryLabel = (value: ProductCategory | null | undefined) => labelOf(productCategoryOptions, value)
export const productUnitLabel = (value: ProductUnit | null | undefined) => labelOf(productUnitOptions, value)

const productUnitPluralLabels: Record<ProductUnit, string> = {
  unidad: 'Unidades',
  caja: 'Cajas',
  frasco: 'Frascos',
  bolsa: 'Bolsas',
  kilo: 'Kilos',
  litro: 'Litros',
  dosis: 'Dosis',
  sesion: 'Sesiones'
}

// Singular para una unidad exacta y plural para el resto de cantidades.
export function productUnitQuantityLabel(
  unit: ProductUnit | null | undefined,
  quantity: string | number | null | undefined
): string {
  if (!unit) return '—'
  const value = Number(quantity)
  if (value === 1) return productUnitLabel(unit)
  return productUnitPluralLabels[unit] ?? productUnitLabel(unit)
}

export const taxTypeLabel = (value: TaxType | null | undefined) => labelOf(taxTypeOptions, value)
export const paymentMethodLabel = (value: PaymentMethod | null | undefined) => labelOf(paymentMethodOptions, value)
export const salePaymentTypeLabel = (value: SalePaymentType | null | undefined) => labelOf(salePaymentTypeOptions, value)
export const preventiveTypeLabel = (value: PreventiveTreatmentType | null | undefined) => labelOf(preventiveTypeOptions, value)

// Cada tipo de preventivo tiene un color distinto en tablas y modales.
export function preventiveTypeColor(value: PreventiveTreatmentType | null | undefined): Color {
  switch (value) {
    case 'vacuna': return 'primary'
    case 'desparasitacion': return 'success'
    case 'otro': return 'warning'
    default: return 'neutral'
  }
}

export const speciesIcon: Record<Species, string> = {
  perro: 'i-lucide-dog',
  gato: 'i-lucide-cat',
  ave: 'i-lucide-bird',
  conejo: 'i-lucide-rabbit',
  reptil: 'i-lucide-turtle',
  hamster: 'i-lucide-rat',
  cobaya: 'i-lucide-rat',
  huron: 'i-lucide-squirrel',
  tortuga: 'i-lucide-turtle',
  pez: 'i-lucide-fish',
  cerdo: 'i-lucide-piggy-bank',
  caballo: 'i-lucide-chess-knight',
  oveja: 'i-lucide-paw-print',
  cabra: 'i-lucide-paw-print',
  erizo: 'i-lucide-squirrel',
  otro: 'i-lucide-paw-print'
}

// Azul para macho y rosado para hembra en el circulo del icono de la mascota.
export const petSexIconClass: Record<Sex, string> = {
  macho: 'bg-primary/10 text-primary',
  hembra: 'bg-pet-female/10 text-pet-female'
}

export function roleColor(value: Role | null | undefined): Color {
  return value === 'admin' ? 'primary' : value === 'veterinario' ? 'info' : 'success'
}

export function petStatusColor(value: PetStatus | null | undefined): Color {
  if (value === 'activa') return 'success'
  if (value === 'inactiva' || value === 'fallecida') return 'error'
  return 'neutral'
}

export function appointmentStatusColor(value: AppointmentStatus | null | undefined): Color {
  switch (value) {
    case 'programada': return 'info'
    case 'en_atencion': return 'warning'
    case 'completada': return 'success'
    case 'cancelada': return 'error'
    case 'no_asistio': return 'error'
    default: return 'neutral'
  }
}

export function saleStatusColor(value: SaleStatus | null | undefined): Color {
  return value === 'pagado' ? 'success' : 'error'
}

export const saleStatusLabel = (value: SaleStatus | null | undefined) => {
  if (!value) return '—'
  return value === 'pagado' ? 'Pagada' : 'Anulada'
}

export const electronicStatusLabel = (value: ElectronicStatus | null | undefined) => labelOf(electronicStatusOptions, value)

export function electronicStatusColor(value: ElectronicStatus | null | undefined): Color {
  switch (value) {
    case 'no_aplica': return 'primary'
    case 'no_enviada': return 'warning'
    case 'pendiente': return 'warning'
    case 'enviada': return 'info'
    case 'aceptada': return 'success'
    case 'rechazada': return 'error'
    case 'anulada': return 'secondary'
    default: return 'primary'
  }
}

export function preventiveStatusLabel(value: PreventiveStatus | null | undefined): string {
  switch (value) {
    case 'vigente': return 'Vigente'
    case 'proxima': return 'Próxima'
    case 'vencida': return 'Vencida'
    case 'sin_programar': return 'Sin programar'
    default: return '—'
  }
}

export function preventiveStatusColor(value: PreventiveStatus | null | undefined): Color {
  switch (value) {
    case 'vigente': return 'success'
    case 'proxima': return 'warning'
    case 'vencida': return 'error'
    default: return 'neutral'
  }
}
