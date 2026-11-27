# -*- coding: utf-8 -*-
{
    'name': 'Hospital Management System',
    'version': '1.12.0',
    'category': 'Hotel',
    'summary': 'Hospital front desk, portal patient registration, admissions, invoicing, pharmacy point of sale and barcode supply issues',
    'description': """
Data-only module (importable on Odoo Online / SaaS).

* Rooms, room types, services
* Bookings / stays with check-in / check-out and service lines
* Website patient registration form, available only to signed-in (portal) users
* "My Hotel Requests" page for portal users
* Backend tracking, pivot/graph/calendar reporting and PDF booking summary
* "Print Barcode" button on product forms (label layout wizard)
* "Print Product Labels" and "Print Delivery Barcodes" buttons on delivery transfers
* Examination types with fees, attending doctors (contacts tagged doctor), doctor working hours and time slots
* Double-booking protection, daily queue numbers and priority (today's queue)
* Confirmation, reminder (1 day before) and doctor notification emails
* Invoicing from registrations (exam fee + accommodation + services), payment method / insurance
* Patient medical file on contacts, medical report and patient card (barcode) PDFs, document uploads
* Portal: cancel own requests, doctor appointments page; staff dashboard

Changes in 19.0.1.12.0
----------------------
* Patient card: printed with the report layout (correct Arabic text), patient ID, dd/mm/yyyy dates, no blank page
* Inventory: Pharmacy and department locations (Emergency, ICU, Operating Rooms, Inpatient Wards, NICU);
  "Pharmacy Requests" and "Department Issues" internal transfers from the main store; the pharmacy point of sale
  sells from the Pharmacy location; Hospital > Store menu (department & OR issues, pharmacy requests, lots & expiry)
* Medicines tracked by lot with expiration / alert / removal dates (Expiration Dates app); Medicine Lots & Expiry
  screen with Expired / Expiring within 90 days / Alert filters; storage locations and lots enabled for users
* Insurance companies with phone, email, website and address
* Insurance policies: coverage limit hidden; claims are filed on the policy (Claims button and tab); invoicing an
  insured registration picks the patient's valid policy automatically (or asks to issue one); existing claims linked

Changes in 19.0.1.11.0
----------------------
* Doctor working hours: Specialty column, search, group by and a specialty side panel to see each specialty's hours
* Registrations: Specialty field (backend and website) that filters the examination types and doctors;
  set automatically from the examination type
* The patient is the contact only: the free-text patient name is no longer shown, the patient contact is required
  (type a name to create it)
* Patient data (date of birth, gender, ID / passport no., phone, email, address, emergency contact) is linked to the
  contact: new Patient Data tab on contacts, picking a contact fills the registration, editing a registration updates
  the contact and editing the contact updates its registrations; existing contacts are filled from their registrations
* Sections per examination type: "Emergency Examination" shows the Emergency section, "Needs Inpatient Booking" shows
  the inpatient booking fields, bookings and the Create Booking button (website form too); Emergency, Obstetrics and
  Neonatology are preset
* Arabic: "التنويم" renamed "الحجز الداخلي" everywhere

Changes in 19.0.1.10.0
----------------------
* Hospital pharmacy point of sale: "Hospital Pharmacy" shop limited to medicine categories, paid by Cash,
  InstaPay or Visa (each with its own journal), medicines VAT exempt, Hospital > Pharmacy menu
  (point of sale, orders, medicines, medicine categories, payment methods)
* Master data: 7 medicine POS categories (pain & fever, antibiotics, cold & allergy, digestive, chronic diseases,
  vitamins, kids), pharmacy cash / InstaPay / Visa journals and payment methods
* Demo data: 26 real medicines sold in Egypt (approximate retail prices in EGP) with barcodes and opening stock
* Arabic translation for the new menus, categories, journals and payment methods

Changes in 19.0.1.9.2
---------------------
* Arabic translation (i18n/ar.po): menus, actions, field labels, selection values, views, reports and help texts
* Demo data in Arabic (doctors, patients, departments, medical products, registrations, admissions, supply issues)

Changes in 19.0.1.9.1
---------------------
* Master data for the new features: 15 doctor specialties (linked to the examination types), Ophthalmology and
  Neonatology examination types, incubator care / phototherapy services, 6 insurance companies, 4 incubator (NICU)
  units, a Biomedical Engineering maintenance team, equipment categories and 14 core medical devices
* Missing doctor specialties are filled automatically on install / upgrade (from the doctor's examination types,
  otherwise from the job title)

Changes in 19.0.1.9.0
---------------------
* Doctors: specialty (bones, eyes, ...) shown on the Doctors kanban / list / form, group by specialty;
  a fixed "Specialist Extra Fee" per doctor is added to the examination fee (separate invoice line)
* Archiving a doctor hides their working hours (and frees the booking form / website slots)
* Medical insurance: insurance companies, issued policies (card no., coverage %, limit, validity);
  invoicing a registration paid by insurance bills the patient share and issues a claim invoice to the insurer
* Rooms show only the patients currently checked in (full history behind the "Admission History" button);
  Admissions open on current patients; wards / incubators accept patients up to their capacity
* Incubator (NICU) room type and Front Desk > Incubators menu
* Maintenance: equipment linked to a hospital room and to an accounting asset (and back), with
  Hospital > Maintenance menu (equipment, requests, fixed assets, categories)
* Supplies menu removed from the Hospital app; Reporting > Replenishment opens Inventory's replenishment

Changes in 19.0.1.8.0 (Upward Technologies)
-------------------------------------------
* App renamed to "Hospital" with a new icon; it opens on Today's Queue in the backend
  (the website KPI dashboard moved to Reporting and opens in a new tab)
* "Bookings" relabelled "Admissions"; bilingual English / Arabic labels for exam types and contact tags
* New Supplies menu: Supply Issues (delivery orders) and Medical Products
* Master data: medical product categories, hospital department tag, room types (ward / private / VIP),
  hospital services and examination types with fees
* Optional demo data: doctors with working hours, rooms, departments, barcoded medical products with stock,
  patients, registrations, admissions and barcode-ready delivery orders
""",
    'author': 'IBN Global',
    'license': 'LGPL-3',
    'depends': ['base', 'portal', 'mail', 'base_automation', 'website', 'stock', 'product', 'account', 'maintenance', 'account_asset', 'point_of_sale', 'product_expiry'],
    'data': [
        'data/hotel_patient_data.xml',
        'data/hospital_master_data.xml',
        'data/pharmacy_pos_data.xml',
    ],
    'demo': [
        'demo/hospital_demo.xml',
        'demo/pharmacy_demo.xml',
    ],
    'assets': {
        'web.assets_frontend': [
            'hotel_patient_saas/static/src/js/registration_form.js',
        ],
    },
    'application': True,
    'installable': True,
}
