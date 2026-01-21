interface Country {
  id: string;
  name: string;
  code: string;
  iso_code: string;
  region: string;
  currency: string;
  currency_code: string;
  official_language: string;
  phone_code: string;
  time_zone: string;
}

export interface Clinic {
  id: string;
  gp_identification: string;
  clinic_name: string;
  address_line_1: string;
  address_line_2: string | null;
  address_line_3: string | null;
  postcode: string;
  country_id: string;
  country_name: string;
  town: string;
  state: string;
  city: string;
  latitude: number;
  longitude: number;
  website: string;
  email: string;
  phone_no: string;
  fax_no: string;
  preferred_contact_method: string;
  is_manually_added: boolean;
  status: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  country: Country;
}
