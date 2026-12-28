export type Role = 'admin' | 'veterinario' | 'propietario'
export type DocumentType = 'CC' | 'CE' | 'TI' | 'PPT' | 'NIT'
export type Species = 'perro' | 'gato' | 'ave' | 'conejo' | 'reptil' | 'hamster' | 'cobaya' | 'huron' | 'tortuga' | 'pez' | 'cerdo' | 'caballo' | 'oveja' | 'cabra' | 'erizo' | 'otro'
export type Sex = 'macho' | 'hembra'
export type PetStatus = 'activa' | 'inactiva' | 'fallecida'
export type AppointmentStatus = 'programada' | 'en_atencion' | 'completada' | 'cancelada' | 'no_asistio'
export type ProductKind = 'producto' | 'servicio'
export type ProductCategory = 'medicamento' | 'alimento' | 'accesorio' | 'higiene' | 'insumo' | 'otro' | 'consulta' | 'examen' | 'procedimiento' | 'otro_servicio'
export type ProductUnit = 'unidad' | 'caja' | 'frasco' | 'bolsa' | 'kilo' | 'litro' | 'dosis' | 'sesion'
export type TaxType = 'exento' | 'excluido' | 'gravado'
export type PaymentMethod = 'efectivo' | 'transferencia' | 'tarjeta' | 'nequi' | 'daviplata' | 'otro'
export type SalePaymentType = 'efectivo' | 'transferencia' | 'tarjeta' | 'nequi' | 'daviplata' | 'mixto' | 'otro'
export type SaleStatus = 'pagado' | 'anulado'
export type ElectronicStatus = 'no_aplica' | 'no_enviada' | 'pendiente' | 'enviada' | 'aceptada' | 'rechazada' | 'anulada'
export type PreventiveTreatmentType = 'vacuna' | 'desparasitacion' | 'otro'
export type PreventiveStatus = 'vigente' | 'proxima' | 'vencida' | 'sin_programar'
export type OrganizationType = 'PERSONA NATURAL' | 'PERSONA JURIDICA'
export type FiscalResponsibilityCode = 'O-13' | 'O-15' | 'O-23' | 'O-47' | 'R-99-PN'

export interface ApiErrorBody {
  message: string
  errors?: Record<string, string[]>
}

export interface PaginationLink {
  url: string | null
  label: string
  page: number | null
  active: boolean
}

export interface Paginated<T> {
  current_page: number
  data: T[]
  first_page_url: string | null
  from: number | null
  last_page: number
  last_page_url: string | null
  links: PaginationLink[]
  next_page_url: string | null
  path: string
  per_page: number
  prev_page_url: string | null
  to: number | null
  total: number
}

export interface User {
  id: string
  name: string
  email: string
  email_verified_at: string | null
  role: Role
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface LoginResponse {
  token: string
  token_type: string
  expires_at: string
  user: User
}

export interface Municipality {
  id: string
  api_id: number
  code: string
  name: string
  department: string
  label: string
}

export interface ThirdParty {
  id: string
  user_id: string | null
  is_owner: boolean
  is_supplier: boolean
  is_employee: boolean
  is_active: boolean
  document_type: DocumentType
  document_number: string
  dv: number | null
  company: string | null
  name: string
  email: string | null
  cellphone: string
  municipality_id: string
  municipality_label: string
  street: string
  organization_type: string
  tribute: string
  fiscal_responsibilities: string
  created_at: string
  updated_at: string
}

export interface Pet {
  id: string
  owner_id: string
  owner_name: string
  owner_document_number: string
  name: string
  species: Species
  breed: string | null
  sex: Sex
  birth_date_approx: string | null
  color: string | null
  neutered: boolean
  microchip_number: string | null
  current_weight_kg: string | null
  status: PetStatus
  created_at: string
  updated_at: string
}

export interface Veterinarian {
  id: string
  user_id: string
  user_name: string
  user_email: string
  user_active: boolean
  professional_card: string
  specialty: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Appointment {
  id: string
  pet_id: string
  pet_name: string
  owner_id: string
  owner_name: string
  veterinarian_id: string
  veterinarian_name: string
  start_at: string
  end_at: string
  reason: string
  status: AppointmentStatus
  created_at: string
  updated_at: string
}

export interface AppointmentAvailability {
  date: string
  veterinarian_id: string
  available_times: string[]
}

export interface Product {
  id: string
  sku: string
  name: string
  description: string | null
  kind: ProductKind
  category: ProductCategory
  unit: ProductUnit
  purchase_price: number | null
  sale_price: number | null
  tax_type: TaxType
  tax_rate: number
  track_stock: boolean
  current_stock: string
  minimum_stock: string
  is_low_stock: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ProductStore {
  sku: string
  name: string
  description: string | null
  kind: ProductKind
  category: ProductCategory
  unit: ProductUnit
  purchase_price: number | null
  sale_price: number | null
  tax_type: TaxType
  tax_rate: number
  track_stock: boolean
  current_stock: string
  minimum_stock: string
}

export interface ProductUpdate {
  sku?: string
  name?: string
  description?: string | null
  kind?: ProductKind
  category?: ProductCategory
  unit?: ProductUnit
  purchase_price?: number | null
  sale_price?: number | null
  tax_type?: TaxType
  tax_rate?: number
  track_stock?: boolean
  current_stock?: string
  minimum_stock?: string
  is_active?: boolean
}

export interface ConsultationProduct {
  id: string
  product_id: string
  product_name: string
  quantity: string
  unit_price: number
  subtotal: number
  administration_route: string | null
}

export interface ConsultationPreventiveTreatment {
  id: string
  product_id: string | null
  product_name: string
  type: PreventiveTreatmentType
  biological_name: string
  laboratory: string | null
  lot: string | null
  lot_expiration_date: string | null
  application_date: string
  next_dose_date: string | null
}

export interface Consultation {
  id: string
  appointment_id: string | null
  pet_id: string
  pet_name: string
  owner_id: string
  owner_name: string
  veterinarian_id: string
  veterinarian_name: string
  consulted_at: string
  weight_kg: string | null
  temperature_c: string | null
  heart_rate: number | null
  respiratory_rate: number | null
  reason: string
  symptoms: string | null
  diagnosis: string
  treatment: string | null
  observations: string | null
  products: ConsultationProduct[]
  preventive_treatments: ConsultationPreventiveTreatment[]
  total: number
  created_at: string
  updated_at: string
}

export interface PreventiveTreatment {
  id: string
  pet_id: string
  pet_name: string
  owner_id: string
  owner_name: string
  consultation_id: string | null
  veterinarian_id: string
  veterinarian_name: string
  product_id: string | null
  product_name: string
  type: PreventiveTreatmentType
  biological_name: string
  laboratory: string | null
  lot: string | null
  lot_expiration_date: string | null
  application_date: string
  next_dose_date: string | null
  administered_dose: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface PreventiveAlert extends Omit<PreventiveTreatment, 'product_id' | 'product_name' | 'lot_expiration_date'> {
  status: PreventiveStatus
  days_until_next_dose: number | null
}

export interface PetCardTreatment {
  id: string
  consultation_id: string | null
  veterinarian_id: string
  veterinarian_name: string
  type: PreventiveTreatmentType
  biological_name: string
  laboratory: string | null
  lot: string | null
  application_date: string
  next_dose_date: string | null
  administered_dose: string | null
  notes: string | null
  status: PreventiveStatus
  days_until_next_dose: number | null
}

export interface PetCard {
  pet: Pet
  treatments: PetCardTreatment[]
}

export interface HistorySummary {
  consultations: number
  preventive_treatments: number
  last_consultation_at: string | null
  last_treatment_date: string | null
  next_dose_date: string | null
  next_dose_status: PreventiveStatus | null
}

export interface HistoryEvent {
  type: 'consulta' | 'preventivo'
  id: string
  date: string
  title: string
  diagnosis: string | null
  treatment: string | null
  next_dose_date: string | null
  status: PreventiveStatus | null
  veterinarian_name: string
  weight_kg: string | null
  temperature_c: string | null
}

export interface PetHistory {
  pet: Pet
  summary: HistorySummary
  events: HistoryEvent[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface SaleItem {
  id: string
  product_id: string
  product_name: string
  sku: string
  description: string
  quantity: string
  unit_price: number
  unit_cost: number | null
  discount: number
  discount_rate: string
  tax_type: TaxType
  tax_rate: number
  base_total: number
  tax_total: number
  total: number
  returned_quantity: string
  returnable_quantity: string
}

export interface SaleOwner {
  id: string
  document_type: DocumentType
  document_number: string
  name: string
  email: string | null
  phone: string
  address: string
}

export interface SalePayment {
  id: string
  method: PaymentMethod
  amount: number
  received: number | null
  change: number | null
  reference: string | null
}

export interface SaleReturnSummary {
  id: string
  consecutive_number: string
  refund_total: number
  created_at: string
}

export interface Sale {
  id: string
  consecutive_number: string
  consultation_id: string | null
  pet_id: string | null
  pet_name: string
  owner_id: string
  owner: SaleOwner | null
  issued_by_user_id: string
  issued_by_name: string
  status: SaleStatus
  payment_type: SalePaymentType
  is_electronic: boolean
  subtotal: number
  discount_total: number
  tax_total: number
  total: number
  refunded_total: number
  electronic_status: ElectronicStatus
  electronic_number: string | null
  reference_code: string | null
  cufe: string | null
  qr_code_value: string | null
  public_url: string | null
  electronic_error: string | null
  electronic_attempts: number
  electronic_sent_at: string | null
  electronic_accepted_at: string | null
  due_date: string | null
  voided_by_user_id: string | null
  voided_by_name: string
  void_reason: string | null
  voided_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
  items: SaleItem[]
  payments: SalePayment[]
  returns: SaleReturnSummary[]
}

export interface SaleReturnItem {
  id: string
  sale_item_id: string
  product_id: string
  sku: string
  description: string
  quantity: string
  unit_price: number
  discount: number
  tax_type: TaxType
  tax_rate: number
  base_total: number
  tax_total: number
  total: number
}

export interface SaleReturn {
  id: string
  consecutive_number: string
  reference_code: string | null
  is_electronic: boolean
  sale_id: string
  sale_consecutive_number: string
  reason: string
  refund_method: string
  refund_subtotal: number
  refund_discount_total: number
  refund_tax_total: number
  refund_total: number
  correction_concept_code: 1 | 2
  correction_concept_name: string
  customization_id: number
  bill_number: string | null
  electronic_status: ElectronicStatus
  electronic_number: string | null
  cufe: string | null
  qr_code_value: string | null
  public_url: string | null
  electronic_error: string | null
  electronic_attempts: number
  electronic_sent_at: string | null
  electronic_accepted_at: string | null
  processed_by_user_id: string
  processed_by_name: string
  created_at: string
  updated_at: string
  items: SaleReturnItem[]
}

export interface ClinicSettings {
  business_name: string
  trade_name: string | null
  nit: string
  dv: number | null
  economic_activity: string | null
  organization_type: OrganizationType
  is_vat_responsible: boolean
  registration_code: string | null
  fiscal_responsibilities: FiscalResponsibilityCode[]
  address: string
  phone: string
  email: string
  municipality_id: string
  municipality_label: string
  logo_url: string | null
  is_electronic_invoicing_enabled: boolean
}

export interface ClinicSettingsUpdate {
  business_name?: string
  trade_name?: string | null
  nit?: string
  dv?: number | null
  economic_activity?: string | null
  organization_type?: OrganizationType
  is_vat_responsible?: boolean
  registration_code?: string | null
  fiscal_responsibilities?: FiscalResponsibilityCode[]
  address?: string
  phone?: string
  email?: string
  municipality_id?: string
  logo_url?: string | null
  is_electronic_invoicing_enabled?: boolean
}

export interface Version {
  status: string
  app_name: string
  version: string
  environment: string
  timestamp: string
}

export interface SelectOption<T = string> {
  label: string
  value: T
}
