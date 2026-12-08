export type AdmissionStatus = 'new' | 'contacted' | 'closed'
export type StudentStatus = 'pending_review' | 'active' | 'suspended'

export type AdminAdmission = {
  id: string
  guardian_name: string
  phone: string
  email: string | null
  class_level: number
  education_board: string
  message: string | null
  status: AdmissionStatus
  created_at: string
}

export type AdminStudent = {
  id: string
  display_name: string | null
  email: string | null
  class_level: number | null
  account_status: StudentStatus
  created_at: string
}
