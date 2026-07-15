const menuBtn = document.querySelector(".menu-btn");
const navLinks = document.querySelector(".nav-links");

const STORAGE_KEY = "jardimFrancaBookings";
const AVAILABILITY_KEY = "jardimFrancaAvailability";
const LANG_KEY = "jardimFrancaLanguage";
const CURRENCY_KEY = "jardimFrancaCurrency";
const USERS_KEY = "jardimFrancaUsers";
const CURRENT_USER_KEY = "jardimFrancaCurrentUser";
const AUTH_TOKEN_KEY = "jardimFrancaAuthToken";
const API_BASE_URL = localStorage.getItem("jardimFrancaApiUrl")
  || (window.location.protocol === "http:" || window.location.protocol === "https:"
    ? `${window.location.origin}/api`
    : "http://localhost:3000/api");

let remoteBookingsCache = null;
let remoteAvailabilityCache = null;
let remoteContactMessagesCache = null;

const currencyConfig = {
  AOA: { rate: 1, locale: "pt-AO", currency: "AOA" },
  EUR: { rate: 1 / 1068, locale: "pt-PT", currency: "EUR" },
  GBP: { rate: 1 / 1250, locale: "en-GB", currency: "GBP" },
};

const packagePrices = [1275000, 1700000, 2125000, 2550000, 3400000, 4250000];
const packageOptions = [
  { pt: "150 pessoas + 20 oferta", en: "150 guests + 20 free", price: 1275000 },
  { pt: "200 pessoas + 25 oferta", en: "200 guests + 25 free", price: 1700000 },
  { pt: "250 pessoas + 30 oferta", en: "250 guests + 30 free", price: 2125000 },
  { pt: "300 pessoas + 35 oferta", en: "300 guests + 35 free", price: 2550000 },
  { pt: "400 pessoas + 40 oferta", en: "400 guests + 40 free", price: 3400000 },
  { pt: "500 pessoas", en: "500 guests", price: 4250000 },
];

const validationLimits = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 160,
  phoneDigitsMax: 15,
  phoneMax: 16,
  guestsMin: 150,
  guestsMax: 600,
  shortTextMax: 80,
  subjectMin: 3,
  subjectMax: 100,
  messageMin: 10,
  messageMax: 1000,
  adminNotesMax: 800,
  passwordMin: 6,
  passwordMax: 72,
};

const demoBookings = [];

const pageName = window.location.pathname.split("/").pop() || "index.html";

const titleTranslations = {
  "index.html": "Jardim Fran\u00e7a Events",
  "about.html": "About | Jardim Fran\u00e7a",
  "spaces.html": "Spaces | Jardim Fran\u00e7a",
  "services.html": "Services | Jardim Fran\u00e7a",
  "gallery.html": "Gallery | Jardim Fran\u00e7a",
  "booking.html": "Bookings | Jardim Fran\u00e7a",
  "contact.html": "Contact | Jardim Fran\u00e7a",
  "admin.html": "Admin | Jardim Fran\u00e7a",
  "auth.html": "Login | Jardim Fran\u00e7a",
  "register.html": "Register | Jardim Fran\u00e7a",
  "dashboard.html": "Dashboard | Jardim Fran\u00e7a",
};

const globalTranslations = [
  ["nav a[href='index.html']", "Home"],
  ["nav a[href='about.html']", "About"],
  ["nav a[href='spaces.html']", "Spaces"],
  ["nav a[href='services.html']", "Services"],
  ["nav a[href='gallery.html']", "Gallery"],
  ["nav a[href='booking.html']", "Bookings"],
  ["nav a[href='dashboard.html']", "Dashboard"],
  ["nav a[href='contact.html']", "Contact"],
  ["nav a[href='admin.html']", "Admin"],
  ["nav a[href='auth.html']", "Login"],
  ["nav a[href='register.html']", "Register"],
  [".logout-btn", "Logout"],
  [".footer-grid > div:nth-child(2) h4", "Pages"],
  [".footer-grid > div:nth-child(3) h4", "Contact"],
  [".footer-grid a[href='spaces.html']", "Spaces"],
  [".footer-grid a[href='services.html']", "Services"],
  [".footer-grid a[href='booking.html']", "Bookings"],
  [".footer-grid > div:first-child p", "Event venue in Cacuaco, Luanda, with garden, hall, lake, support rooms and services for special celebrations."],
];

const pageTranslations = {
  "index.html": [
    [".home-hero .eyebrow", "Hall, garden, lake and accommodation"],
    [".home-hero h1", "Jardim Fran\u00e7a"],
    [".home-hero .hero-content > p:not(.eyebrow)", "An event venue in Cacuaco, Luanda, for weddings, birthdays, baptisms, corporate events and private celebrations."],
    [".home-hero .hero-actions a[href='booking.html']", "Request quote"],
    [".home-hero .hero-actions a[href='gallery.html']", "View gallery"],
    [".features article:nth-child(1) span", "guests"],
    [".features article:nth-child(2) span", "main areas"],
    [".features article:nth-child(3) span", "support rooms"],
    [".features article:nth-child(4) span", "online request"],
    ["main > .section:nth-of-type(3) .eyebrow", "The venue"],
    ["main > .section:nth-of-type(3) h2", "A property designed for memorable events"],
    ["main > .section:nth-of-type(3) .lead", "Jardim Fran\u00e7a brings together an event hall, garden, ceremony room, small lake and guest rooms. The website presents the venue clearly and lets visitors request bookings in an organized way."],
    [".check-list span:nth-child(1)", "Natural setting for ceremonies and photography"],
    [".check-list span:nth-child(2)", "Hall prepared for meals, music and celebration"],
    [".check-list span:nth-child(3)", "Support rooms for longer events"],
    [".band .section-title .eyebrow", "Areas"],
    [".band .section-title h2", "Discover the main spaces"],
    [".band .section-title p:not(.eyebrow)", "Each area supports a different moment of the event: welcoming, celebrating, photographing and resting."],
    [".card:nth-child(1) .tag", "Indoor"],
    [".card:nth-child(1) h3", "Main hall"],
    [".card:nth-child(1) p:last-child", "Large space for dinners, receptions, dance floor and private celebrations."],
    [".card:nth-child(2) .tag", "Outdoor"],
    [".card:nth-child(2) h3", "Decorated garden"],
    [".card:nth-child(2) p:last-child", "Natural area for ceremonies, cocktail moments, photography and social time."],
    [".card:nth-child(3) .tag", "Accommodation"],
    [".card:nth-child(3) h3", "Mini hotel"],
    [".card:nth-child(3) p:last-child", "Support rooms for couples, close family or selected guests."],
    ["main > .section:nth-of-type(5) .section-title .eyebrow", "How it works"],
    ["main > .section:nth-of-type(5) .section-title h2", "Simple booking request"],
    [".steps article:nth-child(1) h3", "Choose a date"],
    [".steps article:nth-child(1) p", "The client enters the day, event type and approximate number of guests."],
    [".steps article:nth-child(2) h3", "Select services"],
    [".steps article:nth-child(2) p", "Services such as decoration, catering, music, rooms or cleaning can be selected."],
    [".steps article:nth-child(3) h3", "Receive a reply"],
    [".steps article:nth-child(3) p", "The team reviews the request and replies with availability and quote details."],
    ["main > .section:nth-of-type(6) .eyebrow", "Trust"],
    ["main > .section:nth-of-type(6) h2", "Ready to welcome special events"],
    ["main > .section:nth-of-type(6) .lead", "The website brings together venue information, gallery, booking requests, request tracking and administrative management in one place."],
    ["main > .section:nth-of-type(6) .btn", "Make booking"],
    [".quote-box p", "\"A venue designed for celebrations with comfort, organization and attention to detail.\""],
    [".quote-box span", "Jardim Fran\u00e7a"],
  ],
  "about.html": [
    [".page-header .eyebrow", "About the venue"],
    [".page-header h1", "A family place created to welcome people"],
    [".page-header p:not(.eyebrow)", "Institutional presentation of the property, the hall and the client experience."],
    [".split h2", "From nature to celebration"],
    [".split .lead", "Jardim Fran\u00e7a is an event venue in Cacuaco, Luanda. The property combines green areas, a decorative lake, a party hall, a ceremony room and support rooms."],
    [".split p:not(.lead)", "The project was designed to communicate elegance, organization and trust. Its structure presents real venue information, receives quote requests and shows bookings to the administrator."],
    [".section-title .eyebrow", "Identity"],
    [".section-title h2", "Service values"],
    [".grid.four article:nth-child(1) h3", "Elegance"],
    [".grid.four article:nth-child(1) p", "Careful visuals, large photos and simple communication create a strong first impression."],
    [".grid.four article:nth-child(2) h3", "Organization"],
    [".grid.four article:nth-child(2) p", "Clear pages for spaces, services, bookings, contact and administrative management."],
    [".grid.four article:nth-child(3) h3", "Trust"],
    [".grid.four article:nth-child(3) p", "Information about capacity, rules, location and direct contact with the team."],
    [".grid.four article:nth-child(4) h3", "Flexibility"],
    [".grid.four article:nth-child(4) p", "Prepared for different event types and service package combinations."],
    [".timeline article:nth-child(1) h3", "Client visits the website"],
    [".timeline article:nth-child(1) p", "They discover the venue, view photos and compare services."],
    [".timeline article:nth-child(2) h3", "Quote request"],
    [".timeline article:nth-child(2) p", "They send event details with date, guests and preferences."],
    [".timeline article:nth-child(3) h3", "Internal management"],
    [".timeline article:nth-child(3) p", "The administrator follows requests and booking statuses."],
  ],
  "spaces.html": [
    [".page-header .eyebrow", "Available spaces"],
    [".page-header h1", "Areas to celebrate, photograph and rest"],
    [".page-header p:not(.eyebrow)", "Main hall, decorated garden, small lake and support rooms on the same property."],
    [".space-row:nth-child(1) .tag", "Up to 300 guests"],
    [".space-row:nth-child(1) h2", "Main hall"],
    [".space-row:nth-child(1) p", "Covered area for receptions, meals, dance floor, music and indoor ceremonies. Ideal for weddings, birthdays, baptisms and corporate events."],
    [".space-row:nth-child(1) li:nth-child(1)", "Tables, chairs and dining area"],
    [".space-row:nth-child(1) li:nth-child(2)", "Space for sound, lighting and decoration"],
    [".space-row:nth-child(1) li:nth-child(3)", "Direct access to the garden"],
    [".space-row:nth-child(2) .tag", "Ceremonies and cocktail"],
    [".space-row:nth-child(2) h2", "Decorated garden"],
    [".space-row:nth-child(2) p", "Green and bright setting for outdoor ceremonies, photos, guest reception and quieter moments before the party."],
    [".space-row:nth-child(2) li:nth-child(1)", "Areas for personalized decoration"],
    [".space-row:nth-child(2) li:nth-child(2)", "Outdoor paths for photography"],
    [".space-row:nth-child(2) li:nth-child(3)", "Good connection with the hall"],
    [".space-row:nth-child(3) .tag", "Photo spot"],
    [".space-row:nth-child(3) h2", "Small lake"],
    [".space-row:nth-child(3) p", "Decorative area designed for photos and visual details, enhancing the natural character of the property."],
    [".space-row:nth-child(3) li:nth-child(1)", "Scenario for couple and guest photos"],
    [".space-row:nth-child(3) li:nth-child(2)", "Possibility of decorative lighting"],
    [".space-row:nth-child(3) li:nth-child(3)", "Visual complement for outdoor events"],
    [".space-row:nth-child(4) .tag", "Mini hotel"],
    [".space-row:nth-child(4) h2", "Support rooms"],
    [".space-row:nth-child(4) p", "Small accommodation area normally used by couples or main guests in events such as weddings."],
    [".space-row:nth-child(4) li:nth-child(1)", "Rooms for preparation and rest"],
    [".space-row:nth-child(4) li:nth-child(2)", "Support for longer events"],
    [".space-row:nth-child(4) li:nth-child(3)", "Additional comfort in the same venue"],
  ],
  "services.html": [
    [".page-header .eyebrow", "Services and packages"],
    [".page-header h1", "Everything needed to organize the event in one place"],
    [".page-header p:not(.eyebrow)", "The client can request venue rental only or combine extra services according to the event type."],
    [".service-card:nth-child(1) h3", "Venue rental"],
    [".service-card:nth-child(1) p", "Use of the main hall, outdoor support areas and common areas during the contracted period."],
    [".service-card:nth-child(2) h3", "External decoration"],
    [".service-card:nth-child(2) p", "Service contracted by the client. The venue does not allow decoration in the garden."],
    [".service-card:nth-child(3) h3", "Catering"],
    [".service-card:nth-child(3) p", "Service contracted by the client."],
    [".service-card:nth-child(4) h3", "Sound and lighting"],
    [".service-card:nth-child(4) p", "DJ and sound are contracted by the client."],
    [".service-card:nth-child(5) h3", "Rooms"],
    [".service-card:nth-child(5) p", "Accommodation support for up to 15 people across 6 rooms."],
    [".service-card:nth-child(6) h3", "Cleaning and support"],
    [".service-card:nth-child(6) p", "Preparation before the event and cleaning after the celebration."],
    [".band .section-title .eyebrow", "Example packages"],
    [".band .section-title h2", "Simple comparison for the client"],
    [".band .section-title p:not(.eyebrow)", "Base prices are in Angolan kwanzas, with automatic conversion to EUR and GBP in the currency selector."],
    [".pricing-grid .price-card:nth-child(1) h3", "150 guests + 20 free"],
    [".pricing-grid .price-card:nth-child(1) li:nth-child(1)", "Hall rental"],
    [".pricing-grid .price-card:nth-child(1) li:nth-child(2)", "Ceremony room included"],
    [".pricing-grid .price-card:nth-child(1) li:nth-child(3)", "Acrylic chairs and round tables"],
    [".pricing-grid .price-card:nth-child(2) h3", "200 guests + 25 free"],
    [".pricing-grid .price-card:nth-child(2) li:nth-child(1)", "Includes one room"],
    [".pricing-grid .price-card:nth-child(2) li:nth-child(2)", "Parking and generator included"],
    [".pricing-grid .price-card:nth-child(2) li:nth-child(3)", "Kitchen gas included"],
    [".pricing-grid .price-card:nth-child(3) h3", "250 guests + 30 free"],
    [".pricing-grid .price-card:nth-child(3) li:nth-child(1)", "Includes two rooms"],
    [".pricing-grid .price-card:nth-child(3) li:nth-child(2)", "Ceremony room included"],
    [".pricing-grid .price-card:nth-child(3) li:nth-child(3)", "Base of 8,500 Kz per person"],
    [".pricing-grid .price-card:nth-child(4) h3", "300 guests + 35 free"],
    [".pricing-grid .price-card:nth-child(4) li:nth-child(1)", "Includes three rooms"],
    [".pricing-grid .price-card:nth-child(4) li:nth-child(2)", "Ideal for medium events"],
    [".pricing-grid .price-card:nth-child(4) li:nth-child(3)", "50% payment required to book"],
    [".pricing-grid .price-card:nth-child(5) h3", "400 guests + 40 free"],
    [".pricing-grid .price-card:nth-child(5) li:nth-child(1)", "Includes four rooms"],
    [".pricing-grid .price-card:nth-child(5) li:nth-child(2)", "Extended capacity"],
    [".pricing-grid .price-card:nth-child(5) li:nth-child(3)", "External services paid by the client"],
    [".pricing-grid .price-card:nth-child(6) h3", "500 guests"],
    [".pricing-grid .price-card:nth-child(6) li:nth-child(1)", "Includes five rooms"],
    [".pricing-grid .price-card:nth-child(6) li:nth-child(2)", "Package for large events"],
    [".pricing-grid .price-card:nth-child(6) li:nth-child(3)", "Maximum venue capacity: 600"],
    [".pricing-grid .btn", "Request details"],
    [".pricing-grid .featured .btn", "Request quote"],
    [".faq .section-title .eyebrow", "FAQ"],
    [".faq .section-title h2", "Frequently asked questions"],
    [".faq-item:nth-of-type(1) summary span", "Can clients bring external catering?"],
    [".faq-item:nth-of-type(1) p", "Yes, it can be arranged according to the venue rules and event type."],
    [".faq-item:nth-of-type(2) summary span", "Does the venue have parking?"],
    [".faq-item:nth-of-type(2) p", "The venue includes parking support for guests and service teams."],
    [".faq-item:nth-of-type(3) summary span", "Are the rooms included?"],
    [".faq-item:nth-of-type(3) p", "They can be included in specific packages or requested as an extra service."],
  ],
  "gallery.html": [
    [".page-header .eyebrow", "Gallery"],
    [".page-header h1", "Images that highlight the venue"],
    [".page-header p:not(.eyebrow)", "Photos organized by category to show the venue atmosphere, event areas and support spaces."],
    [".filter-btn[data-filter='all']", "All"],
    [".filter-btn[data-filter='salao']", "Hall"],
    [".filter-btn[data-filter='jardim']", "Garden"],
    [".filter-btn[data-filter='quartos']", "Rooms"],
    [".filter-btn[data-filter='eventos']", "Events"],
  ],
  "booking.html": [
    [".page-header .eyebrow", "Booking and quote"],
    [".page-header h1", "Send the event details"],
    [".page-header p:not(.eyebrow)", "Fill in the main event details so the team can confirm availability and quote information."],
    ["#bookingForm label:nth-child(1)", "Full name", "lead"],
    ["#bookingForm label:nth-child(2)", "Email", "lead"],
    ["#bookingForm label:nth-child(3)", "Phone", "lead"],
    ["#bookingForm label:nth-child(4)", "Event date", "lead"],
    ["#bookingForm label:nth-child(5)", "Event type", "lead"],
    ["#bookingForm label:nth-child(6)", "Number of guests", "lead"],
    ["#bookingForm label:nth-child(7)", "Preferred package", "lead"],
    [".service-options legend", "Extra services"],
    ["#bookingForm label:nth-child(9)", "Message", "lead"],
    ["#bookingForm button[type='submit']", "Send request"],
    [".booking-aside h2", "Booking summary"],
    [".booking-aside > p", "The booking is only valid after payment of 50% of the selected package."],
    [".summary-line:nth-of-type(1) span", "Required deposit"],
    [".summary-line:nth-of-type(1) strong", "50% of the value"],
    [".summary-line:nth-of-type(2) span", "Final payment"],
    [".summary-line:nth-of-type(2) strong", "Up to 30 days before the event"],
    [".summary-line:nth-of-type(3) span", "Date change"],
    [".summary-line:nth-of-type(3) strong", "20% increase"],
    [".summary-line:nth-of-type(4) span", "Cancellation"],
    [".summary-line:nth-of-type(4) strong", "Deposit is non-refundable"],
    [".summary-line:nth-of-type(5) span", "Event hours"],
    [".summary-line:nth-of-type(5) strong", "08:00 to 05:00 next day"],
    [".text-link", "View admin panel"],
    ["#eventType option:nth-child(1)", "Select"],
    ["#eventType option:nth-child(2)", "Wedding"],
    ["#eventType option:nth-child(3)", "Birthday"],
    ["#eventType option:nth-child(4)", "Baptism"],
    ["#eventType option:nth-child(5)", "Corporate event"],
    ["#eventType option:nth-child(6)", "Engagement"],
    ["#eventType option:nth-child(7)", "Other"],
    ["#package option:nth-child(1)", "Select"],
    ["#package option:nth-child(2)", "150 guests + 20 free - 1,275,000 Kz"],
    ["#package option:nth-child(3)", "200 guests + 25 free - 1,700,000 Kz"],
    ["#package option:nth-child(4)", "250 guests + 30 free - 2,125,000 Kz"],
    ["#package option:nth-child(5)", "300 guests + 35 free - 2,550,000 Kz"],
    ["#package option:nth-child(6)", "400 guests + 40 free - 3,400,000 Kz"],
    ["#package option:nth-child(7)", "500 guests - 4,250,000 Kz"],
    ["#package option:nth-child(8)", "Custom quote"],
    [".service-options label:nth-of-type(1)", "Decoration", "lead"],
    [".service-options label:nth-of-type(2)", "Catering", "lead"],
    [".service-options label:nth-of-type(3)", "Sound and lighting", "lead"],
    [".service-options label:nth-of-type(4)", "Rooms", "lead"],
    [".rules-check span", "I have read and accept the rules: 50% deposit, final payment up to 30 days before, date changes add 20%, and the deposit is non-refundable in case of cancellation."],
  ],
  "contact.html": [
    [".page-header .eyebrow", "Contact"],
    [".page-header h1", "Talk to us"],
    [".page-header p:not(.eyebrow)", "Contact the team to ask questions, confirm availability or schedule a venue visit."],
    [".contact-panel h2", "Information"],
    [".contact-item:nth-child(2) span", "Phone"],
    [".contact-item:nth-child(4) span", "Address"],
    [".contact-item:nth-child(4) strong", "Rua 17 de Setembro, Bairro da Nova Urbaniza\u00e7\u00e3o, Cacuaco, Luanda, Angola"],
    [".contact-item:nth-child(5) span", "Opening hours"],
    [".contact-item:nth-child(5) strong", "Monday to Saturday, 08:30 - 15:30"],
    [".whatsapp", "Contact by WhatsApp"],
    ["#contactForm label:nth-child(1)", "Name", "lead"],
    ["#contactForm label:nth-child(3)", "Subject", "lead"],
    ["#contactForm label:nth-child(4)", "Message", "lead"],
    ["#contactForm button[type='submit']", "Send message"],
    [".map-placeholder p", "Map/location"],
    [".map-placeholder strong", "Rua 17 de Setembro, Bairro da Nova Urbaniza\u00e7\u00e3o, Cacuaco, Luanda, Angola."],
    [".map-inline-link", "View on Google Maps"],
    [".map-link", "Open location in Google Maps"],
  ],
  "admin.html": [
    [".page-header .eyebrow", "Admin panel"],
    [".page-header h1", "Simple request management"],
    [".page-header p:not(.eyebrow)", "Track requests, booking statuses, statistics and calendar availability."],
    [".admin-stats article:nth-child(1) span", "requests"],
    [".admin-stats article:nth-child(2) span", "pending review"],
    [".admin-stats article:nth-child(3) span", "confirmed"],
    [".admin-stats article:nth-child(4) span", "avg. guests"],
    ["#bookingsHeading", "Recent requests"],
    ["#calendarHeading", "Availability calendar"],
    ["#messagesHeading", "Contact messages"],
    ["#exportBookings", "Export CSV"],
    ["#clearDemoData", "Clear requests"],
    ["#refreshMessages", "Refresh"],
    [".admin-filters label:nth-child(1)", "Search", "lead"],
    [".admin-filters label:nth-child(2)", "Status", "lead"],
    [".admin-filters label:nth-child(3)", "Event type", "lead"],
    [".admin-filters label:nth-child(4)", "Month", "lead"],
    [".admin-table th:nth-child(1)", "Client"],
    [".admin-table th:nth-child(2)", "Event"],
    [".admin-table th:nth-child(3)", "Date"],
    [".admin-table th:nth-child(4)", "Guests"],
    [".admin-table th:nth-child(5)", "Package"],
    [".admin-table th:nth-child(6)", "Status"],
    [".admin-table th:nth-child(7)", "Actions"],
    ["#bookingEditorTitle", "Edit booking"],
    ["#closeBookingEditor", "Close"],
    ["#bookingEditForm label:nth-of-type(1)", "Full name", "lead"],
    ["#bookingEditForm label:nth-of-type(2)", "Email", "lead"],
    ["#bookingEditForm label:nth-of-type(3)", "Phone", "lead"],
    ["#bookingEditForm label:nth-of-type(4)", "Event date", "lead"],
    ["#bookingEditForm label:nth-of-type(5)", "Event type", "lead"],
    ["#bookingEditForm label:nth-of-type(6)", "Number of guests", "lead"],
    ["#bookingEditForm label:nth-of-type(7)", "Package", "lead"],
    ["#bookingEditForm label:nth-of-type(8)", "Status", "lead"],
    ["#bookingEditForm label:nth-of-type(9)", "Client message", "lead"],
    ["#bookingEditForm label:nth-of-type(10)", "Internal notes", "lead"],
    ["#bookingEditForm button[type='submit']", "Save changes"],
  ],
  "dashboard.html": [
    [".page-header .eyebrow", "Client area"],
    [".page-header h1", "My bookings"],
    [".page-header p:not(.eyebrow)", "Follow your booking request status and download the booking summary."],
    [".admin-toolbar h2", "Client requests"],
    [".admin-toolbar .btn", "New booking"],
  ],
  "auth.html": [
    [".page-header .eyebrow", "Account"],
    [".page-header h1", "Login"],
    [".page-header p:not(.eyebrow)", "Log in to make bookings. If you do not have an account yet, create a client account first."],
    [".auth-demo h2", "Administrative access"],
    [".auth-demo p", "Reserved area for the Jardim Fran\u00e7a team to track requests, booking statuses and availability."],
    [".auth-demo .summary-line:nth-child(3) span", "Clients"],
    [".auth-demo .summary-line:nth-child(4) span", "Team"],
    [".auth-demo .summary-line:nth-child(3) strong", "Bookings and request status"],
    [".auth-demo .summary-line:nth-child(4) strong", "Calendar and availability management"],
    ["#accountPanel h2", "Active session"],
    ["#accountPanel .summary-line:nth-child(2) span", "Name"],
    ["#accountPanel .summary-line:nth-child(3) span", "Email"],
    ["#accountPanel .summary-line:nth-child(4) span", "Role"],
    ["#accountPanel .account-logout", "Logout"],
    ["#loginPanel h2", "Login"],
    ["#loginPanel .lead", "Access an existing account."],
    ["#loginForm label:nth-child(1)", "Email", "lead"],
    ["#loginForm label:nth-child(2)", "Password", "lead"],
    ["#loginForm button[type='submit']", "Login"],
    [".auth-switch p", "Do not have an account on our site yet?"],
    [".auth-switch a", "Register here"],
  ],
  "register.html": [
    [".page-header .eyebrow", "Register"],
    [".page-header h1", "Create client account"],
    [".page-header p:not(.eyebrow)", "Create an account so you can log in and submit booking requests for Jardim Fran\u00e7a."],
    ["#registerPanel h2", "Register"],
    ["#registerPanel .lead", "Save your details so you can log in and then make a booking."],
    ["#registerForm label:nth-child(1)", "Full name", "lead"],
    ["#registerForm label:nth-child(2)", "Email", "lead"],
    ["#registerForm label:nth-child(3)", "Phone", "lead"],
    ["#registerForm label:nth-child(4)", "Password", "lead"],
    ["#registerForm button[type='submit']", "Create account"],
    [".auth-switch p", "Already have an account?"],
    [".auth-switch a", "Login here"],
  ],
};

const placeholderTranslations = {
  pt: {
    "#name": "Ex: Pedro Silva",
    "#email": "email@exemplo.com",
    "#phone": "+244959005236",
    "#guests": "Ex: 150",
    "#message": "Escreve detalhes importantes sobre o evento...",
    "input[name='contactName']": "O teu nome",
    "input[name='contactEmail']": "O teu email",
    "input[name='subject']": "Ex: Pedido de informa\u00e7\u00e3o",
    "input[name='loginEmail']": "email@exemplo.com",
    "input[name='loginPassword']": "A tua password",
    "input[name='registerName']": "Ex: Pedro Silva",
    "input[name='registerEmail']": "nome@gmail.com",
    "input[name='registerPhone']": "+244959005236",
    "input[name='registerPassword']": "M\u00ednimo 6 caracteres",
  },
  en: {
    "#name": "Ex: Peter Smith",
    "#email": "email@example.com",
    "#phone": "+244959005236",
    "#guests": "Ex: 150",
    "#message": "Write important details about the event...",
    "input[name='contactName']": "Your name",
    "input[name='contactEmail']": "Your email",
    "input[name='subject']": "Ex: Information request",
    "input[name='loginEmail']": "email@example.com",
    "input[name='loginPassword']": "Your password",
    "input[name='registerName']": "Ex: Peter Smith",
    "input[name='registerEmail']": "name@gmail.com",
    "input[name='registerPhone']": "+244959005236",
    "input[name='registerPassword']": "Minimum 6 characters",
  },
};

function getUsers() {
  const stored = localStorage.getItem(USERS_KEY);
  let users = [];

  try {
    users = stored ? JSON.parse(stored) : [];
  } catch {
    users = [];
  }

  const adminIndex = users.findIndex((user) => String(user.email).toLowerCase() === ADMIN_USER.email);
  if (adminIndex >= 0) {
    users[adminIndex] = { ...users[adminIndex], ...ADMIN_USER };
  } else {
    users = [ADMIN_USER, ...users];
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  return users;
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  const stored = localStorage.getItem(CURRENT_USER_KEY);
  if (!stored) return null;

  try {
    return JSON.parse(stored);
  } catch {
    localStorage.removeItem(CURRENT_USER_KEY);
    return null;
  }
}

function clearSession() {
  localStorage.removeItem(CURRENT_USER_KEY);
  setAuthToken(null);
  remoteBookingsCache = null;
  remoteContactMessagesCache = null;
}

function clearLocalOnlySession() {
  if (getCurrentUser() && !authToken()) clearSession();
}

function setCurrentUser(user, token = null) {
  const safeUser = {
    id: user.id || null,
    name: user.name || user.full_name,
    email: user.email,
    phone: user.phone || "",
    role: user.role,
  };
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
  if (token) setAuthToken(token);
}

function isAdminUser() {
  return getCurrentUser()?.role === "admin" && Boolean(authToken());
}

function authText(key) {
  const lang = currentLanguage();
  const labels = {
    login: { pt: "Login", en: "Login" },
    logout: { pt: "Sair", en: "Logout" },
    account: { pt: "Conta", en: "Account" },
    deniedTitle: { pt: "Acesso restrito", en: "Restricted access" },
    deniedBody: {
      pt: "O painel administrativo s\u00f3 aparece quando o administrador inicia sess\u00e3o.",
      en: "The admin panel only appears when the administrator is logged in.",
    },
    loginAsAdmin: { pt: "Entrar como admin", en: "Login as admin" },
    invalidLogin: { pt: "Email ou password incorretos.", en: "Incorrect email or password." },
    registered: { pt: "Conta criada com sucesso. J\u00e1 podes iniciar sess\u00e3o.", en: "Account created successfully. You can now log in." },
    exists: { pt: "Este email j\u00e1 est\u00e1 registado.", en: "This email is already registered." },
    loggedIn: { pt: "Sess\u00e3o iniciada com sucesso.", en: "Logged in successfully." },
    invalidEmail: { pt: "Escreve um email v\u00e1lido, como nome@gmail.com ou nome@hotmail.com.", en: "Enter a valid email, such as name@gmail.com or name@hotmail.com." },
    invalidPhone: { pt: "Escreve um telefone v\u00e1lido com indicativo do pa\u00eds, por exemplo +244959005236.", en: "Enter a valid phone number with country code, for example +244959005236." },
    invalidName: { pt: "Escreve um nome v\u00e1lido, apenas com letras e espaços.", en: "Enter a valid name using letters and spaces only." },
    invalidGuests: { pt: "O número de convidados deve estar entre 150 e 600.", en: "The number of guests must be between 150 and 600." },
    invalidPassword: { pt: "A password deve ter entre 6 e 72 caracteres.", en: "Password must be between 6 and 72 characters." },
    invalidMessage: { pt: "A mensagem deve ter entre 10 e 1000 caracteres.", en: "Message must be between 10 and 1000 characters." },
  };

  return labels[key][lang];
}

function uiText(key) {
  const labels = {
    pt: {
      all: "Todos",
      previous: "Anterior",
      next: "Seguinte",
      free: "Livre",
      administrator: "Administrador",
      adminRole: "admin",
      searchPlaceholder: "Nome, email ou evento",
      eventPlaceholder: "Ex: Casamento",
      internalNotesPlaceholder: "Notas visíveis apenas no painel administrativo",
      calendarLead: "Clique numa data livre para bloquear manualmente, ou numa data bloqueada para libertar em caso de cancelamento/alteração.",
      pending: "Em análise",
      confirmed: "Confirmado",
      depositPaid: "Sinal pago",
      cancelled: "Cancelado",
      csvClient: "Cliente",
      csvEmail: "Email",
      csvPhone: "Telefone",
      csvEvent: "Evento",
      csvDate: "Data",
      csvGuests: "Convidados",
      csvPackage: "Pacote",
      csvStatus: "Estado",
      csvMessage: "Mensagem",
      csvAdminNotes: "Notas internas",
      loginRequiredTitle: "Login obrigatório",
      loginRequiredBody: "Inicia sessão para veres as tuas reservas.",
      loginButton: "Entrar",
      noBookingsTitle: "Sem reservas",
      noBookingsBody: "Ainda não tens pedidos de reserva registados.",
      makeBooking: "Fazer reserva",
      guestsSuffix: "convidados",
      customQuote: "Orçamento personalizado",
    },
    en: {
      all: "All",
      previous: "Previous",
      next: "Next",
      free: "Free",
      administrator: "Administrator",
      adminRole: "admin",
      searchPlaceholder: "Name, email or event",
      eventPlaceholder: "Ex: Wedding",
      internalNotesPlaceholder: "Notes visible only in the admin panel",
      calendarLead: "Click a free date to block it manually, or a blocked date to release it after a cancellation/change.",
      pending: "Pending review",
      confirmed: "Confirmed",
      depositPaid: "Deposit paid",
      cancelled: "Cancelled",
      csvClient: "Client",
      csvEmail: "Email",
      csvPhone: "Phone",
      csvEvent: "Event",
      csvDate: "Date",
      csvGuests: "Guests",
      csvPackage: "Package",
      csvStatus: "Status",
      csvMessage: "Message",
      csvAdminNotes: "Internal notes",
      loginRequiredTitle: "Login required",
      loginRequiredBody: "Log in to view your bookings.",
      loginButton: "Login",
      noBookingsTitle: "No bookings",
      noBookingsBody: "You do not have booking requests yet.",
      makeBooking: "Make booking",
      guestsSuffix: "guests",
      customQuote: "Custom quote",
    },
  };
  return labels[currentLanguage()]?.[key] || labels.pt[key] || key;
}

function navigationText(key) {
  const labels = {
    pt: {
      home: "Home",
      about: "Sobre",
      spaces: "Espaços",
      services: "Serviços",
      gallery: "Galeria",
      bookings: "Reservas",
      contact: "Contactos",
      admin: "Admin",
      dashboard: "Dashboard",
      login: "Login",
      account: "Conta",
      logout: "Sair",
      menu: "Abrir menu",
      closeMenu: "Fechar menu",
    },
    en: {
      home: "Home",
      about: "About",
      spaces: "Spaces",
      services: "Services",
      gallery: "Gallery",
      bookings: "Bookings",
      contact: "Contact",
      admin: "Admin",
      dashboard: "Dashboard",
      login: "Login",
      account: "Account",
      logout: "Logout",
      menu: "Open menu",
      closeMenu: "Close menu",
    },
  };
  return labels[currentLanguage()]?.[key] || labels.pt[key] || key;
}

function applyNavigationLanguage() {
  const links = {
    "index.html": "home",
    "about.html": "about",
    "spaces.html": "spaces",
    "services.html": "services",
    "gallery.html": "gallery",
    "booking.html": "bookings",
    "contact.html": "contact",
    "admin.html": "admin",
  };

  Object.entries(links).forEach(([href, key]) => {
    document.querySelectorAll(`.nav-links a[href='${href}']`).forEach((link) => {
      link.textContent = navigationText(key);
    });
  });

  document.querySelectorAll(".dashboard-nav-link").forEach((link) => {
    link.textContent = navigationText("dashboard");
  });

  document.querySelectorAll(".auth-nav-link").forEach((link) => {
    link.textContent = getCurrentUser() ? navigationText("account") : navigationText("login");
  });

  document.querySelectorAll(".logout-btn").forEach((button) => {
    button.textContent = navigationText("logout");
  });

  document.querySelectorAll(".menu-btn").forEach((button) => {
    button.setAttribute("aria-label", navigationText("menu"));
  });

  document.querySelectorAll(".mobile-menu-close").forEach((button) => {
    button.setAttribute("aria-label", navigationText("closeMenu"));
  });
}

function currentLanguage() {
  return localStorage.getItem(LANG_KEY) || "pt";
}

function currentCurrency() {
  return localStorage.getItem(CURRENCY_KEY) || "AOA";
}

function normalizePhone(value) {
  const raw = String(value || "").replace(/[^\d+]/g, "");
  const digits = raw.replace(/\+/g, "").slice(0, validationLimits.phoneDigitsMax);
  return raw.startsWith("+") ? `+${digits}` : digits;
}

function isValidInternationalPhone(value) {
  const phone = normalizePhone(value);
  if (!/^\+?[1-9]\d{6,14}$/.test(phone)) return false;
  return !/^(\+?)(\d)\2+$/.test(phone);
}

function isValidPersonName(value) {
  const name = String(value || "").trim().replace(/\s+/g, " ");
  return new RegExp(`^[A-Za-z\\u00C0-\\u017F\\s'.-]{${validationLimits.nameMin},${validationLimits.nameMax}}$`).test(name);
}

function isValidGuestCount(value) {
  const guests = Number(value);
  return Number.isInteger(guests) && guests >= validationLimits.guestsMin && guests <= validationLimits.guestsMax;
}

function hasTextLength(value, min, max) {
  const text = String(value || "").trim();
  return text.length >= min && text.length <= max;
}

function isValidEmailAddress(value) {
  const email = String(value || "").trim().toLowerCase();
  const blockedDomains = new Set(["example.com", "example.org", "example.net", "test.com", "mailinator.com"]);
  if (email.length > 160) return false;
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)) return false;
  if (email.includes("..")) return false;

  const domain = email.split("@")[1];
  const labels = domain.split(".");
  const tld = labels.at(-1);
  if (blockedDomains.has(domain)) return false;
  if (!/^[a-z]{2,24}$/i.test(tld)) return false;
  return labels.every((label) => label.length >= 2 && label.length <= 63 && !label.startsWith("-") && !label.endsWith("-"));
}

function authToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

function setAuthToken(token) {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }
}

async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  const token = authToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Backend request failed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

function availabilityArrayToObject(blocks = [], bookingDates = []) {
  const result = blocks.reduce((items, block) => {
    items[block.date] = { reason: block.reason || "Bloqueado pelo admin" };
    return items;
  }, {});

  bookingDates.forEach((block) => {
    if (!block.date) return;
    result[block.date] = {
      reason: block.name || (currentLanguage() === "en" ? "Booked" : "Reservado"),
      booked: true,
    };
  });

  return result;
}

function manualAvailabilityArrayToObject(blocks = []) {
  return blocks.reduce((result, block) => {
    result[block.date] = { reason: block.reason || "Bloqueado pelo admin" };
    return result;
  }, {});
}

async function refreshRemoteAvailability() {
  const data = await apiRequest("/availability", { method: "GET" });
  remoteAvailabilityCache = availabilityArrayToObject(data.blocks || [], data.bookingDates || []);
  return data;
}

async function refreshRemoteBookings() {
  if (!authToken()) return;
  try {
    const data = await apiRequest("/bookings", { method: "GET" });
    remoteBookingsCache = Array.isArray(data.bookings) ? data.bookings.map(normalizeBooking) : [];
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      clearSession();
      updateAuthNavigation();
      protectAdminPage();
    }
    throw error;
  }
}

async function refreshRemoteContactMessages() {
  if (!authToken() || !isAdminUser()) return;
  try {
    const data = await apiRequest("/contact-messages", { method: "GET" });
    remoteContactMessagesCache = Array.isArray(data.messages) ? data.messages : [];
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      clearSession();
      updateAuthNavigation();
      protectAdminPage();
    }
    throw error;
  }
}

async function refreshRemoteData() {
  try {
    await refreshRemoteAvailability();
    if (authToken()) await refreshRemoteBookings();
  } catch {
    remoteBookingsCache = null;
    remoteAvailabilityCache = null;
  }

  if (isAdminUser()) {
    try {
      await refreshRemoteContactMessages();
    } catch {
      remoteContactMessagesCache = null;
    }
  }

  renderAdmin();
  renderContactMessages();
  renderClientDashboard();
  renderAvailabilityCalendar();
  setupBookingPage();
}

function storeOriginal(element, type) {
  if (type === "lead") {
    const textNode = Array.from(element.childNodes).find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    if (textNode && !element.dataset.ptLead) element.dataset.ptLead = textNode.textContent.trim();
    return;
  }

  if (!element.dataset.ptText) element.dataset.ptText = element.textContent.trim();
}

function setElementText(selector, englishText, type = "text") {
  document.querySelectorAll(selector).forEach((element) => {
    storeOriginal(element, type);

    if (type === "lead") {
      const textNode = Array.from(element.childNodes).find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      if (!textNode) return;
      textNode.textContent = currentLanguage() === "en" ? `${englishText} ` : `${element.dataset.ptLead} `;
      return;
    }

    element.textContent = currentLanguage() === "en" ? englishText : element.dataset.ptText;
  });
}

function applyPlaceholders() {
  const dictionary = placeholderTranslations[currentLanguage()] || placeholderTranslations.pt;
  Object.entries(dictionary).forEach(([selector, placeholder]) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.setAttribute("placeholder", placeholder);
    });
  });
}

function setSelectOptionText(selector, value, text) {
  const option = document.querySelector(`${selector} option[value="${value}"]`);
  if (option) option.textContent = text;
}

function applyDynamicLanguage() {
  const adminSearch = document.querySelector("#adminSearch");
  if (adminSearch) adminSearch.placeholder = uiText("searchPlaceholder");

  const adminEventFilter = document.querySelector("#adminEventFilter");
  if (adminEventFilter) adminEventFilter.placeholder = uiText("eventPlaceholder");

  setSelectOptionText("#adminStatusFilter", "", uiText("all"));
  setSelectOptionText("#adminStatusFilter", "pending", uiText("pending"));
  setSelectOptionText("#adminStatusFilter", "confirmed", uiText("confirmed"));
  setSelectOptionText("#adminStatusFilter", "deposit_paid", uiText("depositPaid"));
  setSelectOptionText("#adminStatusFilter", "cancelled", uiText("cancelled"));

  setSelectOptionText("select[name='editStatus']", "pending", uiText("pending"));
  setSelectOptionText("select[name='editStatus']", "confirmed", uiText("confirmed"));
  setSelectOptionText("select[name='editStatus']", "deposit_paid", uiText("depositPaid"));
  setSelectOptionText("select[name='editStatus']", "cancelled", uiText("cancelled"));

  const prevMonth = document.querySelector("#prevMonth");
  if (prevMonth) prevMonth.textContent = uiText("previous");
  const nextMonth = document.querySelector("#nextMonth");
  if (nextMonth) nextMonth.textContent = uiText("next");

  const calendarLead = document.querySelector(".admin-calendar-panel .lead");
  if (calendarLead) calendarLead.textContent = uiText("calendarLead");

  const internalNotes = document.querySelector("textarea[name='editAdminNotes']");
  if (internalNotes) internalNotes.placeholder = uiText("internalNotesPlaceholder");
}

function insertPreferenceControls() {
  const navWrap = document.querySelector(".nav-wrap");
  if (!navWrap || document.querySelector(".preference-controls")) return;

  const controls = document.createElement("div");
  controls.className = "preference-controls";
  controls.innerHTML = `
    <label><span class="language-label">Idioma</span>
      <select id="languageSelect" aria-label="Idioma">
        <option value="pt">PT</option>
        <option value="en">EN</option>
      </select>
    </label>
    <label><span class="currency-label">Moeda</span>
      <select id="currencySelect" aria-label="Moeda">
        <option value="EUR">EUR</option>
        <option value="AOA">AOA</option>
        <option value="GBP">GBP</option>
      </select>
    </label>
  `;
  navWrap.appendChild(controls);

  const languageSelect = controls.querySelector("#languageSelect");
  const currencySelect = controls.querySelector("#currencySelect");

  languageSelect.value = currentLanguage();
  currencySelect.value = currentCurrency();

  languageSelect.addEventListener("change", () => {
    localStorage.setItem(LANG_KEY, languageSelect.value);
    applyLanguage();
  });

  currencySelect.addEventListener("change", () => {
    localStorage.setItem(CURRENCY_KEY, currencySelect.value);
    updatePrices();
  });
}

function insertAuthNavigation() {
  if (!navLinks || document.querySelector(".auth-nav-link")) return;
  const navWrap = document.querySelector(".nav-wrap");

  const dashboardLink = document.createElement("a");
  dashboardLink.href = "dashboard.html";
  dashboardLink.className = "dashboard-nav-link";
  dashboardLink.textContent = navigationText("dashboard");
  navLinks.appendChild(dashboardLink);

  const navActions = document.createElement("div");
  navActions.className = "nav-actions";
  if (navWrap) navWrap.appendChild(navActions);

  const authLink = document.createElement("a");
  authLink.href = "auth.html";
  authLink.className = "auth-nav-link";
  authLink.textContent = navigationText("login");
  navActions.appendChild(authLink);

  const userPill = document.createElement("span");
  userPill.className = "user-pill";
  navActions.appendChild(userPill);

  const logoutButton = document.createElement("button");
  logoutButton.className = "logout-btn";
  logoutButton.type = "button";
  logoutButton.textContent = navigationText("logout");
  logoutButton.addEventListener("click", () => {
    clearSession();
    updateAuthNavigation();
    if (pageName === "admin.html") {
      protectAdminPage();
    } else if (pageName === "auth.html") {
      window.location.reload();
    }
  });
  navActions.appendChild(logoutButton);
}

function updateAuthNavigation() {
  const currentUser = getCurrentUser();
  const adminLink = document.querySelector("nav a[href='admin.html']");
  const dashboardLink = document.querySelector(".dashboard-nav-link");
  const authLink = document.querySelector(".auth-nav-link");
  const userPill = document.querySelector(".user-pill");
  const logoutButton = document.querySelector(".logout-btn");

  if (adminLink) {
    adminLink.classList.toggle("admin-visible", currentUser?.role === "admin");
  }

  if (dashboardLink) {
    dashboardLink.textContent = navigationText("dashboard");
    dashboardLink.classList.toggle("show", Boolean(currentUser));
    dashboardLink.classList.toggle("active", pageName === "dashboard.html");
  }

  if (authLink) {
    authLink.textContent = currentUser ? navigationText("account") : navigationText("login");
    authLink.href = currentUser ? "auth.html" : "auth.html";
    authLink.classList.toggle("active", pageName === "auth.html" || pageName === "register.html");
  }

  if (userPill) {
    const isAdmin = currentUser?.role === "admin";
    const displayName = isAdmin ? uiText("administrator") : (currentUser ? String(currentUser.name).trim().split(/\s+/)[0] : "");
    const roleName = isAdmin ? uiText("adminRole") : currentUser?.role;
    userPill.textContent = currentUser ? `${displayName} (${roleName})` : "";
    userPill.title = currentUser ? `${isAdmin ? uiText("administrator") : currentUser.name} (${roleName})` : "";
    userPill.classList.toggle("show", Boolean(currentUser));
  }

  if (logoutButton) {
    logoutButton.textContent = navigationText("logout");
    logoutButton.classList.toggle("show", Boolean(currentUser));
  }

  applyNavigationLanguage();
}

function protectAdminPage() {
  if (pageName !== "admin.html") return;

  const main = document.querySelector("main");
  if (!main) return;

  if (isAdminUser()) {
    document.body.classList.add("admin-authorized");
    document.body.classList.remove("admin-denied");
    return;
  }

  document.body.classList.remove("admin-authorized");
  document.body.classList.add("admin-denied");
  main.innerHTML = `
    <section class="section">
      <div class="container access-denied">
        <h1>${authText("deniedTitle")}</h1>
        <p>${authText("deniedBody")}</p>
        <a class="btn" href="auth.html?next=admin.html">${authText("loginAsAdmin")}</a>
      </div>
    </section>
  `;
}

function protectBookingPage() {
  if (pageName !== "booking.html" || getCurrentUser()) return;

  const main = document.querySelector("main");
  if (!main) return;

  const isEnglish = currentLanguage() === "en";
  main.innerHTML = `
    <section class="section">
      <div class="container access-denied">
        <h1>${isEnglish ? "Login required" : "Login obrigatório"}</h1>
        <p>${isEnglish
          ? "To make a booking, create an account or log in first. After login, you can return to the booking form."
          : "Para fazer uma reserva, cria uma conta ou inicia sessão primeiro. Depois do login, podes voltar ao formulário de reserva."}</p>
        <div class="hero-actions">
          <a class="btn" href="auth.html?next=booking.html">${isEnglish ? "Login" : "Entrar"}</a>
          <a class="btn secondary" href="register.html?next=booking.html">${isEnglish ? "Create account" : "Criar conta"}</a>
        </div>
      </div>
    </section>
  `;
}

function applyLanguage() {
  const lang = currentLanguage();
  document.documentElement.lang = lang;
  document.querySelectorAll(".language-label").forEach((label) => {
    label.textContent = lang === "en" ? "Language" : "Idioma";
  });
  document.querySelectorAll(".currency-label").forEach((label) => {
    label.textContent = lang === "en" ? "Currency" : "Moeda";
  });

  [...globalTranslations, ...(pageTranslations[pageName] || [])].forEach(([selector, englishText, type]) => {
    setElementText(selector, englishText, type);
  });

  if (lang === "en" && titleTranslations[pageName]) {
    document.title = titleTranslations[pageName];
  } else if (document.documentElement.dataset.ptTitle) {
    document.title = document.documentElement.dataset.ptTitle;
  }

  updateAuthNavigation();
  applyNavigationLanguage();
  protectAdminPage();
  protectBookingPage();
  applyPlaceholders();
  applyDynamicLanguage();
  updatePrices();
  renderAdmin();
  renderContactMessages();
  renderClientDashboard();
  renderAvailabilityCalendar();
}

function updatePrices() {
  const config = currencyConfig[currentCurrency()] || currencyConfig.EUR;
  const priceElements = document.querySelectorAll(".price-card .price");

  priceElements.forEach((element, index) => {
    const basePrice = Number(element.dataset.priceAoa || packagePrices[index]);
    if (!basePrice) return;
    element.dataset.priceAoa = String(basePrice);

    const convertedPrice = basePrice * config.rate;
    element.textContent = new Intl.NumberFormat(config.locale, {
      style: "currency",
      currency: config.currency,
      maximumFractionDigits: config.currency === "AOA" ? 0 : 0,
    }).format(convertedPrice);
  });

  updatePackageSelectOptions();
}

function formatMoney(baseAoa) {
  const config = currencyConfig[currentCurrency()] || currencyConfig.AOA;
  return new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: config.currency,
    maximumFractionDigits: config.currency === "AOA" ? 0 : 0,
  }).format(baseAoa * config.rate);
}

function updatePackageSelectOptions() {
  const packageSelect = document.querySelector("#package");
  if (!packageSelect) return;

  const previousValue = packageSelect.value;
  const lang = currentLanguage();
  const selectLabel = lang === "en" ? "Select" : "Selecionar";
  const customLabel = lang === "en" ? "Custom quote" : "Or\u00e7amento personalizado";

  packageSelect.innerHTML = "";
  packageSelect.add(new Option(selectLabel, ""));

  packageOptions.forEach((item, index) => {
    const option = new Option(`${item[lang]} - ${formatMoney(item.price)}`, `package-${index}`);
    option.dataset.priceAoa = String(item.price);
    packageSelect.add(option);
  });

  packageSelect.add(new Option(customLabel, "custom"));

  if (previousValue && Array.from(packageSelect.options).some((option) => option.value === previousValue)) {
    packageSelect.value = previousValue;
  }
}

function getBookings() {
  if (remoteBookingsCache) return remoteBookingsCache.map(normalizeBooking);
  if (authToken()) return [];

  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return demoBookings.map(normalizeBooking);

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.map(normalizeBooking) : demoBookings.map(normalizeBooking);
  } catch {
    return demoBookings.map(normalizeBooking);
  }
}

function saveBookings(bookings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function normalizeBooking(booking, index = 0) {
  const id = booking.id || `booking-${booking.createdAt || booking.eventDate || Date.now()}-${index}`;
  return {
    id,
    name: booking.name || "-",
    email: booking.email || "",
    phone: booking.phone || "",
    eventDate: booking.eventDate || "",
    eventType: booking.eventType || "-",
    guests: booking.guests || "",
    packageValue: booking.packageValue || booking.package_key || "",
    packageName: booking.packageName || "-",
    packagePriceAoa: Number(booking.packagePriceAoa || booking.priceAoa || 0),
    extras: Array.isArray(booking.extras) ? booking.extras : [],
    message: booking.message || "",
    adminNotes: booking.adminNotes || booking.admin_notes || "",
    status: normalizeStatus(booking.status),
    createdAt: booking.createdAt || new Date().toISOString(),
    updatedAt: booking.updatedAt || booking.createdAt || new Date().toISOString(),
  };
}

function getAvailability() {
  if (remoteAvailabilityCache) return remoteAvailabilityCache;

  const stored = localStorage.getItem(AVAILABILITY_KEY);
  try {
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function saveAvailability(availability) {
  localStorage.setItem(AVAILABILITY_KEY, JSON.stringify(availability));
}

function isDateUnavailable(dateValue) {
  if (!dateValue) return false;
  const manual = getAvailability()[dateValue];
  const confirmedBooking = getBookings().some((booking) => booking.eventDate === dateValue && ["confirmed", "deposit_paid"].includes(normalizeStatus(booking.status)));
  return Boolean(manual) || confirmedBooking;
}

function unavailableDates() {
  const manualDates = Object.keys(getAvailability());
  const bookingDates = getBookings()
    .filter((booking) => ["confirmed", "deposit_paid"].includes(normalizeStatus(booking.status)))
    .map((booking) => booking.eventDate)
    .filter(Boolean);
  return [...new Set([...manualDates, ...bookingDates])].sort();
}

function formatDate(dateValue) {
  if (!dateValue) return "-";
  const date = new Date(`${dateValue}T00:00:00`);
  return new Intl.DateTimeFormat(currentLanguage() === "en" ? "en-GB" : "pt-PT").format(date);
}

function escapeHtml(value) {
  return String(value ?? "-")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeStatus(status) {
  const value = String(status || "").toLowerCase();
  if (value.includes("deposit") || value.includes("sinal")) return "deposit_paid";
  if (value.includes("confirm") || value === "confirmed") return "confirmed";
  if (value.includes("cancel") || value === "cancelled") return "cancelled";
  return "pending";
}

function statusLabel(status) {
  const labels = {
    pt: { pending: "Em an\u00e1lise", confirmed: "Confirmado", deposit_paid: "Sinal pago", cancelled: "Cancelado" },
    en: { pending: "Pending review", confirmed: "Confirmed", deposit_paid: "Deposit paid", cancelled: "Cancelled" },
  };
  return labels[currentLanguage()][normalizeStatus(status)];
}

function adminActionText(key) {
  const labels = {
    pt: {
      edit: "Editar",
      delete: "Apagar",
      emptyBookings: "Sem pedidos para os filtros selecionados.",
      emptyMessagesTitle: "Sem mensagens",
      emptyMessagesBody: "Ainda não existem mensagens de contacto registadas.",
    },
    en: {
      edit: "Edit",
      delete: "Delete",
      emptyBookings: "No requests for the selected filters.",
      emptyMessagesTitle: "No messages",
      emptyMessagesBody: "There are no contact messages yet.",
    },
  };
  return labels[currentLanguage()][key];
}

function renderAdmin() {
  const bookingRows = document.querySelector("#bookingRows");
  if (!bookingRows) return;

  const bookings = filteredAdminBookings();
  bookingRows.innerHTML = bookings.length ? bookings.map((booking) => `
    <tr>
      <td>${escapeHtml(booking.name)}</td>
      <td>${escapeHtml(translateEventType(booking.eventType))}</td>
      <td>${formatDate(booking.eventDate)}</td>
      <td>${escapeHtml(booking.guests || "-")}</td>
      <td>
        ${escapeHtml(pdfPackageName(booking))}
        ${booking.adminNotes ? `<span class="admin-notes-preview">${escapeHtml(booking.adminNotes)}</span>` : ""}
      </td>
      <td>
        <select class="status-select" data-booking-id="${escapeHtml(booking.id)}">
          ${statusOptions(booking.status)}
        </select>
      </td>
      <td>
        <div class="row-actions">
          <button class="mini-action" type="button" data-edit-id="${escapeHtml(booking.id)}">${adminActionText("edit")}</button>
          <button class="mini-action" type="button" data-summary-id="${escapeHtml(booking.id)}">PDF</button>
          <button class="mini-action" type="button" data-email-id="${escapeHtml(booking.id)}">Email</button>
          <button class="mini-action danger" type="button" data-delete-id="${escapeHtml(booking.id)}">${adminActionText("delete")}</button>
        </div>
      </td>
    </tr>
  `).join("") : `<tr><td colspan="7">${adminActionText("emptyBookings")}</td></tr>`;

  const allBookings = getBookings();
  const total = allBookings.length;
  const pending = allBookings.filter((booking) => normalizeStatus(booking.status) === "pending").length;
  const confirmed = allBookings.filter((booking) => ["confirmed", "deposit_paid"].includes(normalizeStatus(booking.status))).length;
  const guestTotal = allBookings.reduce((sum, booking) => sum + Number(booking.guests || 0), 0);
  const averageGuests = total ? Math.round(guestTotal / total) : 0;

  const totalBookings = document.querySelector("#totalBookings");
  const pendingBookings = document.querySelector("#pendingBookings");
  const confirmedBookings = document.querySelector("#confirmedBookings");
  const guestAverage = document.querySelector("#guestAverage");

  if (totalBookings) totalBookings.textContent = total;
  if (pendingBookings) pendingBookings.textContent = pending;
  if (confirmedBookings) confirmedBookings.textContent = confirmed;
  if (guestAverage) guestAverage.textContent = averageGuests;

  attachBookingActionHandlers();
}

function filteredAdminBookings() {
  const search = String(document.querySelector("#adminSearch")?.value || "").toLowerCase();
  const status = String(document.querySelector("#adminStatusFilter")?.value || "");
  const eventType = String(document.querySelector("#adminEventFilter")?.value || "").toLowerCase();
  const month = String(document.querySelector("#adminMonthFilter")?.value || "");

  return getBookings().filter((booking) => {
    const matchesSearch = !search || [booking.name, booking.email, booking.eventType, booking.packageName].some((value) => String(value).toLowerCase().includes(search));
    const matchesStatus = !status || normalizeStatus(booking.status) === status;
    const matchesEvent = !eventType || String(booking.eventType).toLowerCase().includes(eventType);
    const matchesMonth = !month || String(booking.eventDate || "").startsWith(month);
    return matchesSearch && matchesStatus && matchesEvent && matchesMonth;
  });
}

function statusOptions(currentStatus) {
  const statuses = ["pending", "confirmed", "deposit_paid", "cancelled"];
  return statuses.map((status) => `<option value="${status}" ${normalizeStatus(currentStatus) === status ? "selected" : ""}>${statusLabel(status)}</option>`).join("");
}

function attachBookingActionHandlers() {
  document.querySelectorAll(".status-select").forEach((select) => {
    select.addEventListener("change", () => {
      updateBookingStatus(select.dataset.bookingId, select.value);
    });
  });

  document.querySelectorAll("[data-summary-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const booking = getBookings().find((item) => item.id === button.dataset.summaryId);
      if (booking) downloadBookingPdf(booking);
    });
  });

  document.querySelectorAll("[data-email-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const booking = getBookings().find((item) => item.id === button.dataset.emailId);
      if (booking) openBookingEmail(booking);
    });
  });

  document.querySelectorAll("[data-edit-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const booking = getBookings().find((item) => item.id === button.dataset.editId);
      if (booking) openBookingEditor(booking);
    });
  });

  document.querySelectorAll("[data-delete-id]").forEach((button) => {
    button.addEventListener("click", () => {
      deleteBooking(button.dataset.deleteId);
    });
  });
}

async function updateBookingStatus(bookingId, status) {
  const booking = getBookings().find((item) => item.id === bookingId);
  if (booking && ["confirmed", "deposit_paid"].includes(status) && hasConfirmedBookingOnDate(booking.eventDate, bookingId)) {
    alert(currentLanguage() === "en"
      ? "Another booking is already confirmed for this date."
      : "Já existe outra reserva confirmada para esta data.");
    renderAdmin();
    return;
  }

  if (authToken()) {
    try {
      await apiRequest(`/bookings/${encodeURIComponent(bookingId)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await refreshRemoteBookings();
      await refreshRemoteAvailability();
      renderAdmin();
      renderAvailabilityCalendar();
      return;
    } catch (error) {
      alert(error.message);
    }
  }

  const bookings = getBookings().map((booking) => booking.id === bookingId
    ? { ...booking, status, updatedAt: new Date().toISOString() }
    : booking);
  saveBookings(bookings);
  renderAdmin();
  renderAvailabilityCalendar();
}

function hasConfirmedBookingOnDate(dateValue, excludedBookingId = null) {
  return getBookings().some((booking) => (
    booking.eventDate === dateValue
    && booking.id !== excludedBookingId
    && ["confirmed", "deposit_paid"].includes(normalizeStatus(booking.status))
  ));
}

async function deleteBooking(bookingId) {
  const booking = getBookings().find((item) => item.id === bookingId);
  const message = currentLanguage() === "en"
    ? `Delete booking for ${booking?.name || "this client"}?`
    : `Apagar a reserva de ${booking?.name || "este cliente"}?`;
  if (!window.confirm(message)) return;

  if (authToken()) {
    try {
      await apiRequest(`/bookings/${encodeURIComponent(bookingId)}`, { method: "DELETE" });
      await refreshRemoteBookings();
      await refreshRemoteAvailability();
      renderAdmin();
      renderClientDashboard();
      renderAvailabilityCalendar();
      return;
    } catch (error) {
      alert(error.message);
      return;
    }
  }

  saveBookings(getBookings().filter((item) => item.id !== bookingId));
  renderAdmin();
  renderAvailabilityCalendar();
}

function populateAdminPackageSelect(select, booking) {
  if (!select) return;
  select.innerHTML = "";
  packageOptions.forEach((item, index) => {
    const option = new Option(`${item[currentLanguage()]} - ${formatMoney(item.price)}`, `package-${index}`);
    option.dataset.priceAoa = String(item.price);
    select.add(option);
  });
  const custom = new Option(uiText("customQuote"), "custom");
  custom.dataset.priceAoa = "0";
  select.add(custom);

  const packageIndex = String(booking.packageValue || "").match(/^package-(\d+)$/)?.[1];
  if (packageIndex !== undefined && select.options[Number(packageIndex)]) {
    select.value = `package-${packageIndex}`;
    return;
  }

  const matchingIndex = packageOptions.findIndex((item) => Number(item.price) === Number(booking.packagePriceAoa));
  select.value = matchingIndex >= 0 ? `package-${matchingIndex}` : "custom";
}

function openBookingEditor(booking) {
  const shell = document.querySelector("#bookingEditor");
  const form = document.querySelector("#bookingEditForm");
  if (!shell || !form) return;

  applyDynamicLanguage();
  populateAdminPackageSelect(form.elements.editPackage, booking);
  form.elements.bookingId.value = booking.id;
  form.elements.editName.value = booking.name || "";
  form.elements.editEmail.value = booking.email || "";
  form.elements.editPhone.value = booking.phone || "";
  form.elements.editEventDate.value = booking.eventDate || "";
  form.elements.editEventType.value = translateEventType(booking.eventType) || "";
  form.elements.editGuests.value = booking.guests || "";
  form.elements.editStatus.value = normalizeStatus(booking.status);
  form.elements.editMessage.value = booking.message || "";
  form.elements.editAdminNotes.value = booking.adminNotes || "";

  const feedback = document.querySelector("#bookingEditFeedback");
  if (feedback) feedback.textContent = "";
  shell.classList.add("open");
  shell.setAttribute("aria-hidden", "false");
}

function closeBookingEditor() {
  const shell = document.querySelector("#bookingEditor");
  if (!shell) return;
  shell.classList.remove("open");
  shell.setAttribute("aria-hidden", "true");
}

function bookingPayloadFromEditor(form) {
  const selectedPackage = form.elements.editPackage.selectedOptions[0];
  return {
    name: form.elements.editName.value.trim(),
    email: form.elements.editEmail.value.trim().toLowerCase(),
    phone: normalizePhone(form.elements.editPhone.value),
    eventDate: form.elements.editEventDate.value,
    eventType: form.elements.editEventType.value.trim(),
    guests: Number(form.elements.editGuests.value),
    packageValue: form.elements.editPackage.value,
    packageName: selectedPackage?.textContent || "",
    packagePriceAoa: Number(selectedPackage?.dataset.priceAoa || 0),
    status: form.elements.editStatus.value,
    message: form.elements.editMessage.value.trim(),
    adminNotes: form.elements.editAdminNotes.value.trim(),
  };
}

async function saveEditedBooking(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const feedback = document.querySelector("#bookingEditFeedback");
  const bookingId = form.elements.bookingId.value;

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const payload = bookingPayloadFromEditor(form);

  if (!isValidPersonName(payload.name)) {
    if (feedback) feedback.textContent = authText("invalidName");
    return;
  }
  if (!isValidEmailAddress(payload.email)) {
    if (feedback) feedback.textContent = authText("invalidEmail");
    return;
  }
  if (!isValidInternationalPhone(payload.phone)) {
    if (feedback) feedback.textContent = authText("invalidPhone");
    return;
  }
  if (!isValidGuestCount(payload.guests)) {
    if (feedback) feedback.textContent = authText("invalidGuests");
    return;
  }
  if (["confirmed", "deposit_paid"].includes(payload.status) && hasConfirmedBookingOnDate(payload.eventDate, bookingId)) {
    if (feedback) {
      feedback.textContent = currentLanguage() === "en"
        ? "Another booking is already confirmed for this date."
        : "Já existe outra reserva confirmada para esta data.";
    }
    return;
  }

  if (authToken()) {
    try {
      await apiRequest(`/bookings/${encodeURIComponent(bookingId)}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      await refreshRemoteBookings();
      await refreshRemoteAvailability();
      closeBookingEditor();
      renderAdmin();
      renderClientDashboard();
      renderAvailabilityCalendar();
      return;
    } catch (error) {
      if (feedback) feedback.textContent = error.message;
      return;
    }
  }

  const bookings = getBookings().map((booking) => booking.id === bookingId
    ? { ...booking, ...payload, updatedAt: new Date().toISOString() }
    : booking);
  saveBookings(bookings);
  closeBookingEditor();
  renderAdmin();
  renderAvailabilityCalendar();
}

function renderClientDashboard() {
  const container = document.querySelector("#clientBookings");
  if (!container) return;

  const user = getCurrentUser();
  if (!user) {
    container.innerHTML = `<div class="access-denied"><h1>${uiText("loginRequiredTitle")}</h1><p>${uiText("loginRequiredBody")}</p><a class="btn" href="auth.html?next=dashboard.html">${uiText("loginButton")}</a></div>`;
    return;
  }

  const bookings = getBookings().filter((booking) => String(booking.email).toLowerCase() === String(user.email).toLowerCase());

  if (!bookings.length) {
    container.innerHTML = `<div class="access-denied"><h1>${uiText("noBookingsTitle")}</h1><p>${uiText("noBookingsBody")}</p><a class="btn" href="booking.html">${uiText("makeBooking")}</a></div>`;
    return;
  }

  container.innerHTML = bookings.map((booking) => `
    <article class="dashboard-card">
      <div>
        <p class="tag">${escapeHtml(translateEventType(booking.eventType))}</p>
        <h3>${escapeHtml(pdfPackageName(booking))}</h3>
        <p>${formatDate(booking.eventDate)} · ${escapeHtml(booking.guests)} ${uiText("guestsSuffix")}</p>
      </div>
      <span class="status ${normalizeStatus(booking.status)}">${escapeHtml(statusLabel(booking.status))}</span>
      <div class="row-actions">
        <button class="mini-action" type="button" data-summary-id="${escapeHtml(booking.id)}">PDF</button>
        <button class="mini-action" type="button" data-email-id="${escapeHtml(booking.id)}">Email</button>
      </div>
    </article>
  `).join("");

  attachBookingActionHandlers();
}

function setupMenu() {
  if (!menuBtn || !navLinks) return;

  let overlay = document.querySelector(".nav-overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.className = "nav-overlay";
    document.body.appendChild(overlay);
  }

  if (!navLinks.querySelector(".mobile-menu-close")) {
    const closeButton = document.createElement("button");
    closeButton.className = "mobile-menu-close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", navigationText("closeMenu"));
    closeButton.textContent = "\u00d7";
    navLinks.prepend(closeButton);
  }

  const setMenuState = (isOpen) => {
    navLinks.classList.toggle("open", isOpen);
    overlay.classList.toggle("open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  };

  menuBtn.addEventListener("click", () => {
    setMenuState(!navLinks.classList.contains("open"));
  });

  navLinks.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    const closeButton = event.target.closest(".mobile-menu-close");
    if (link || closeButton) {
      setMenuState(false);
      if (link?.href) window.location.href = link.href;
    }
  });

  overlay.addEventListener("click", () => setMenuState(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenuState(false);
  });
}

function setupForms() {
  const bookingForm = document.querySelector("#bookingForm");
  const formFeedback = document.querySelector("#formFeedback");

  if (bookingForm) {
    bookingForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!getCurrentUser()) {
        window.location.href = "auth.html?next=booking.html";
        return;
      }

      if (!bookingForm.checkValidity()) {
        bookingForm.reportValidity();
        return;
      }

      const formData = new FormData(bookingForm);
      const currentUser = getCurrentUser();
      const selectedPackage = document.querySelector("#package")?.selectedOptions[0];
      const eventDate = String(formData.get("eventDate"));

      if (isDateUnavailable(eventDate)) {
        if (formFeedback) {
          formFeedback.textContent = currentLanguage() === "en"
            ? "This date is unavailable. Please choose another date."
            : "Esta data estÃ¡ indisponÃ­vel. Escolhe outra data.";
        }
        return;
      }

      const selectedExtras = formData.getAll("extras");
      const newBooking = {
        id: `booking-${Date.now()}`,
        name: String(formData.get("name") || "").trim().replace(/\s+/g, " "),
        email: currentUser?.email || formData.get("email"),
        phone: normalizePhone(formData.get("phone")),
        eventDate,
        eventType: formData.get("eventType"),
        guests: Number(formData.get("guests")),
        packageName: selectedPackage?.textContent || formData.get("package"),
        packageValue: formData.get("package"),
        packagePriceAoa: Number(selectedPackage?.dataset.priceAoa || 0),
        extras: selectedExtras,
        message: formData.get("message"),
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      if (!isValidPersonName(newBooking.name)) {
        if (formFeedback) formFeedback.textContent = authText("invalidName");
        return;
      }
      if (!isValidInternationalPhone(newBooking.phone)) {
        if (formFeedback) formFeedback.textContent = authText("invalidPhone");
        return;
      }
      if (!isValidGuestCount(newBooking.guests)) {
        if (formFeedback) formFeedback.textContent = authText("invalidGuests");
        return;
      }

      if (authToken()) {
        try {
          await apiRequest("/bookings", {
            method: "POST",
            body: JSON.stringify(newBooking),
          });
          await refreshRemoteBookings();
          await refreshRemoteAvailability();
          if (formFeedback) {
            formFeedback.textContent = currentLanguage() === "en"
              ? `Thank you, ${newBooking.name}. The request was saved in the database.`
              : `Obrigado, ${newBooking.name}. O pedido foi registado na base de dados.`;
          }
          bookingForm.reset();
          setupBookingPage();
          renderClientDashboard();
          return;
        } catch (error) {
          if (formFeedback) formFeedback.textContent = error.message;
          return;
        }
      }

      if (formFeedback) {
        formFeedback.textContent = currentLanguage() === "en"
          ? "Please log in again before sending a booking request."
          : "Inicia sessão novamente antes de enviares um pedido de reserva.";
      }
    });
  }

  const contactForm = document.querySelector("#contactForm");
  const contactFeedback = document.querySelector("#contactFeedback");

  if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const formData = new FormData(contactForm);
      const contactName = String(formData.get("contactName") || "").trim().replace(/\s+/g, " ");
      const contactEmail = String(formData.get("contactEmail")).trim().toLowerCase();
      const subject = String(formData.get("subject") || "").trim();
      const message = String(formData.get("contactMessage") || "").trim();

      if (!isValidPersonName(contactName)) {
        if (contactFeedback) contactFeedback.textContent = authText("invalidName");
        return;
      }
      if (!isValidEmailAddress(contactEmail)) {
        if (contactFeedback) contactFeedback.textContent = authText("invalidEmail");
        return;
      }
      if (!hasTextLength(subject, validationLimits.subjectMin, validationLimits.subjectMax)
        || !hasTextLength(message, validationLimits.messageMin, validationLimits.messageMax)) {
        if (contactFeedback) contactFeedback.textContent = authText("invalidMessage");
        return;
      }

      try {
        await apiRequest("/contact", {
          method: "POST",
          body: JSON.stringify({
            name: contactName,
            email: contactEmail,
            subject,
            message,
          }),
        });

        if (contactFeedback) {
          contactFeedback.textContent = currentLanguage() === "en"
            ? "Message saved in the database. The team can review it later."
            : "Mensagem registada na base de dados. A equipa pode consultar depois.";
        }

        contactForm.reset();
        return;
      } catch {}

      if (contactFeedback) {
        contactFeedback.textContent = currentLanguage() === "en"
          ? "Message received. The team will review your request."
          : "Mensagem recebida. A equipa vai analisar o teu pedido.";
      }

      contactForm.reset();
    });
  }
}

function setupInputRestrictions() {
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split("T")[0];
  const nameSelector = "#name, input[name='contactName'], input[name='registerName'], input[name='editName']";
  const emailSelector = "input[type='email'], input[name='registerEmail'], input[name='contactEmail'], input[name='editEmail'], #email";
  const phoneSelector = "input[type='tel'], input[name='phone'], input[name='registerPhone'], input[name='editPhone'], #phone";
  const guestSelector = "#guests, input[name='editGuests']";

  const trimField = (input, maxLength) => {
    if (input.value.length > maxLength) input.value = input.value.slice(0, maxLength);
  };

  document.querySelectorAll("input[type='date']").forEach((input) => {
    input.min = localToday;
    input.addEventListener("change", () => {
      if (input.value && input.value < localToday) {
        input.value = localToday;
      }
      if (input.value && isDateUnavailable(input.value)) {
        const message = currentLanguage() === "en"
          ? "This date is already unavailable. Please choose another date."
          : "Esta data já está indisponível. Escolhe outra data.";
        input.setCustomValidity(message);
        input.reportValidity();
        input.value = "";
      } else {
        input.setCustomValidity("");
      }
    });
  });

  document.querySelectorAll(phoneSelector).forEach((input) => {
    input.inputMode = "tel";
    input.pattern = "\\+?[1-9][0-9]{6,14}";
    input.maxLength = validationLimits.phoneMax;
    input.addEventListener("input", () => {
      input.value = normalizePhone(input.value);
      input.setCustomValidity(input.value && !isValidInternationalPhone(input.value) ? authText("invalidPhone") : "");
    });
  });

  document.querySelectorAll(emailSelector).forEach((input) => {
    input.maxLength = validationLimits.emailMax;
    input.addEventListener("input", () => {
      trimField(input, validationLimits.emailMax);
      input.setCustomValidity(input.value && !isValidEmailAddress(input.value) ? authText("invalidEmail") : "");
    });
  });

  document.querySelectorAll(nameSelector).forEach((input) => {
    input.minLength = validationLimits.nameMin;
    input.maxLength = validationLimits.nameMax;
    input.pattern = `[A-Za-z\\u00C0-\\u017F\\s'.-]{${validationLimits.nameMin},${validationLimits.nameMax}}`;
    input.addEventListener("input", () => {
      input.value = input.value.replace(/[^A-Za-z\u00C0-\u017F\s'.-]/g, "").replace(/\s{2,}/g, " ");
      trimField(input, validationLimits.nameMax);
      input.setCustomValidity(input.value && !isValidPersonName(input.value) ? authText("invalidName") : "");
    });
  });

  document.querySelectorAll(guestSelector).forEach((input) => {
    input.min = String(validationLimits.guestsMin);
    input.max = String(validationLimits.guestsMax);
    input.step = "1";
    input.inputMode = "numeric";
    input.addEventListener("input", () => {
      const digits = String(input.value || "").replace(/\D/g, "").slice(0, 3);
      const capped = digits && Number(digits) > validationLimits.guestsMax ? String(validationLimits.guestsMax) : digits;
      input.value = capped;
      input.setCustomValidity(input.value && !isValidGuestCount(Number(input.value)) ? authText("invalidGuests") : "");
    });
  });

  document.querySelectorAll("input[name='subject']").forEach((input) => {
    input.minLength = validationLimits.subjectMin;
    input.maxLength = validationLimits.subjectMax;
    input.addEventListener("input", () => trimField(input, validationLimits.subjectMax));
  });

  document.querySelectorAll("#adminSearch, #adminEventFilter, input[name='editEventType']").forEach((input) => {
    input.maxLength = validationLimits.shortTextMax;
    input.addEventListener("input", () => trimField(input, validationLimits.shortTextMax));
  });

  document.querySelectorAll("#message, textarea[name='contactMessage'], textarea[name='editMessage']").forEach((textarea) => {
    textarea.maxLength = validationLimits.messageMax;
    textarea.addEventListener("input", () => trimField(textarea, validationLimits.messageMax));
  });

  document.querySelectorAll("textarea[name='editAdminNotes']").forEach((textarea) => {
    textarea.maxLength = validationLimits.adminNotesMax;
    textarea.addEventListener("input", () => trimField(textarea, validationLimits.adminNotesMax));
  });

  document.querySelectorAll("input[type='password']").forEach((input) => {
    input.minLength = validationLimits.passwordMin;
    input.maxLength = validationLimits.passwordMax;
    input.addEventListener("input", () => trimField(input, validationLimits.passwordMax));
  });
}
function setupBookingPage() {
  if (pageName !== "booking.html" || !getCurrentUser()) return;

  const user = getCurrentUser();
  const nameInput = document.querySelector("#name");
  const emailInput = document.querySelector("#email");
  const phoneInput = document.querySelector("#phone");

  if (nameInput && !nameInput.value) nameInput.value = user.name || "";
  if (phoneInput && !phoneInput.value) phoneInput.value = user.phone || "";
  if (emailInput) {
    emailInput.value = user.email || "";
    emailInput.readOnly = true;
  }
}

function setupAuthForms() {
  getUsers();

  const loginForm = document.querySelector("#loginForm");
  const registerForm = document.querySelector("#registerForm");
  const loginFeedback = document.querySelector("#loginFeedback");
  const registerFeedback = document.querySelector("#registerFeedback");
  const accountPanel = document.querySelector("#accountPanel");
  const currentUser = getCurrentUser();

  if (accountPanel && currentUser) {
    accountPanel.classList.add("show");
    accountPanel.querySelector(".account-name").textContent = currentUser.name;
    accountPanel.querySelector(".account-email").textContent = currentUser.email;
    accountPanel.querySelector(".account-role").textContent = currentUser.role;
  }

  if (loginForm) {
    const nextPage = new URLSearchParams(window.location.search).get("next");
    const registered = new URLSearchParams(window.location.search).get("registered");

    if (registered && loginFeedback) {
      loginFeedback.textContent = authText("registered");
    }

    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!loginForm.checkValidity()) {
        loginForm.reportValidity();
        return;
      }

      const formData = new FormData(loginForm);
      const email = String(formData.get("loginEmail")).trim().toLowerCase();
      const password = String(formData.get("loginPassword"));

      try {
        const data = await apiRequest("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        setCurrentUser(data.user, data.token);
        updateAuthNavigation();
        await refreshRemoteData();

        if (loginFeedback) loginFeedback.textContent = authText("loggedIn");
        if (nextPage && nextPage === "admin.html" && data.user.role === "admin") {
          window.location.href = nextPage;
        } else if (nextPage && nextPage !== "admin.html") {
          window.location.href = nextPage;
        } else if (data.user.role === "admin") {
          window.location.href = "admin.html";
        } else {
          window.location.href = "index.html";
        }
        return;
      } catch (error) {
        if (loginFeedback) {
          loginFeedback.textContent = error.message || authText("invalidLogin");
        }
        return;
      }
    });
  }

  if (registerForm) {
    const nextPage = new URLSearchParams(window.location.search).get("next");

    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!registerForm.checkValidity()) {
        registerForm.reportValidity();
        return;
      }

      const formData = new FormData(registerForm);
      const name = String(formData.get("registerName")).trim().replace(/\s+/g, " ");
      const email = String(formData.get("registerEmail")).trim().toLowerCase();
      const phone = normalizePhone(formData.get("registerPhone"));
      const password = String(formData.get("registerPassword"));

      if (!isValidPersonName(name)) {
        if (registerFeedback) registerFeedback.textContent = authText("invalidName");
        return;
      }
      if (!isValidEmailAddress(email)) {
        if (registerFeedback) registerFeedback.textContent = authText("invalidEmail");
        return;
      }

      if (!isValidInternationalPhone(phone)) {
        if (registerFeedback) registerFeedback.textContent = authText("invalidPhone");
        return;
      }

      if (password.length < validationLimits.passwordMin || password.length > validationLimits.passwordMax) {
        if (registerFeedback) registerFeedback.textContent = authText("invalidPassword");
        return;
      }

      try {
        await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, phone, password }),
        });
        registerForm.reset();
        if (registerFeedback) registerFeedback.textContent = authText("registered");
        window.location.href = `auth.html?registered=1${nextPage ? `&next=${encodeURIComponent(nextPage)}` : ""}`;
        return;
      } catch (error) {
        if (error.message.toLowerCase().includes("registered")) {
          if (registerFeedback) registerFeedback.textContent = authText("exists");
          return;
        }
        if (registerFeedback) registerFeedback.textContent = error.message;
        return;
      }
    });
  }

  document.querySelectorAll(".account-logout").forEach((button) => {
    button.addEventListener("click", () => {
      clearSession();
      window.location.href = "index.html";
    });
  });
}

function setupFaq() {
  document.querySelectorAll(".faq-item").forEach((item) => {
    if (item.tagName.toLowerCase() === "details") {
      item.addEventListener("toggle", () => {
        const symbol = item.querySelector("strong");
        if (symbol) symbol.textContent = item.open ? "-" : "+";
      });
      return;
    }

    item.addEventListener("click", () => {
      const isOpen = item.classList.toggle("open");
      const symbol = item.querySelector("strong");
      if (symbol) symbol.textContent = isOpen ? "-" : "+";
    });
  });
}

function setupGallery() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const galleryImages = document.querySelectorAll(".gallery-grid img");
  const lightbox = document.querySelector(".lightbox");
  const lightboxImage = document.querySelector(".lightbox img");
  const lightboxClose = document.querySelector(".lightbox-close");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");

      galleryImages.forEach((image) => {
        const shouldShow = filter === "all" || image.dataset.category === filter;
        image.classList.toggle("hidden", !shouldShow);
      });
    });
  });

  if (lightbox && lightboxImage) {
    galleryImages.forEach((image) => {
      image.addEventListener("click", () => {
        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;
        lightbox.classList.add("open");
        lightbox.setAttribute("aria-hidden", "false");
      });
    });
  }

  function closeLightbox() {
    if (!lightbox || !lightboxImage) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImage.src = "";
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });
}

function csvEscape(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

function exportAdminBookingsCsv() {
  const bookings = filteredAdminBookings();
  const headers = [
    uiText("csvClient"),
    uiText("csvEmail"),
    uiText("csvPhone"),
    uiText("csvEvent"),
    uiText("csvDate"),
    uiText("csvGuests"),
    uiText("csvPackage"),
    uiText("csvStatus"),
    uiText("csvMessage"),
    uiText("csvAdminNotes"),
  ];
  const rows = bookings.map((booking) => [
    booking.name,
    booking.email,
    booking.phone,
    translateEventType(booking.eventType),
    booking.eventDate,
    booking.guests,
    pdfPackageName(booking),
    statusLabel(booking.status),
    booking.message,
    booking.adminNotes,
  ]);
  const csv = [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `reservas-jardim-franca-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function renderContactMessages() {
  const container = document.querySelector("#contactMessages");
  if (!container) return;

  const messages = remoteContactMessagesCache || [];
  if (!messages.length) {
    container.innerHTML = `<div class="access-denied"><h1>${adminActionText("emptyMessagesTitle")}</h1><p>${adminActionText("emptyMessagesBody")}</p></div>`;
    return;
  }

  container.innerHTML = messages.map((message) => `
    <article class="message-card">
      <header>
        <div>
          <h3>${escapeHtml(message.subject)}</h3>
          <p>${escapeHtml(message.name)} · ${escapeHtml(message.email)}</p>
        </div>
        <span class="message-meta">${formatDate(String(message.createdAt || "").slice(0, 10))}</span>
      </header>
      <p>${escapeHtml(message.message)}</p>
    </article>
  `).join("");
}

function setupAdminActions() {
  const clearDemoData = document.querySelector("#clearDemoData");
  if (clearDemoData) {
    clearDemoData.addEventListener("click", async () => {
      const message = currentLanguage() === "en"
        ? "Delete all booking requests?"
        : "Apagar todos os pedidos de reserva?";
      if (!window.confirm(message)) return;

      if (authToken()) {
        try {
          await apiRequest("/bookings", { method: "DELETE" });
          await refreshRemoteBookings();
          await refreshRemoteAvailability();
          renderAdmin();
          renderAvailabilityCalendar();
          return;
        } catch (error) {
          alert(error.message);
          return;
        }
      }

      saveBookings([]);
      renderAdmin();
      renderAvailabilityCalendar();
    });
  }

  const exportBookings = document.querySelector("#exportBookings");
  if (exportBookings) exportBookings.addEventListener("click", exportAdminBookingsCsv);

  const refreshMessages = document.querySelector("#refreshMessages");
  if (refreshMessages) {
    refreshMessages.addEventListener("click", async () => {
      try {
        await refreshRemoteContactMessages();
        renderContactMessages();
      } catch (error) {
        alert(error.message);
      }
    });
  }

  const bookingEditForm = document.querySelector("#bookingEditForm");
  if (bookingEditForm) bookingEditForm.addEventListener("submit", saveEditedBooking);

  const closeBookingEditorButton = document.querySelector("#closeBookingEditor");
  if (closeBookingEditorButton) closeBookingEditorButton.addEventListener("click", closeBookingEditor);

  const bookingEditor = document.querySelector("#bookingEditor");
  if (bookingEditor) {
    bookingEditor.addEventListener("click", (event) => {
      if (event.target === bookingEditor) closeBookingEditor();
    });
  }

  ["adminSearch", "adminStatusFilter", "adminEventFilter", "adminMonthFilter"].forEach((id) => {
    const element = document.querySelector(`#${id}`);
    if (element) element.addEventListener("input", renderAdmin);
  });

  const prevMonth = document.querySelector("#prevMonth");
  const nextMonth = document.querySelector("#nextMonth");
  if (prevMonth) prevMonth.addEventListener("click", () => changeCalendarMonth(-1));
  if (nextMonth) nextMonth.addEventListener("click", () => changeCalendarMonth(1));
}

let calendarDate = new Date();

function changeCalendarMonth(offset) {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + offset, 1);
  renderAvailabilityCalendar();
}

function renderAvailabilityCalendar() {
  const calendar = document.querySelector("#availabilityCalendar");
  const title = document.querySelector("#calendarTitle");
  if (!calendar || !title) return;

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;
  const availability = getAvailability();

  title.textContent = new Intl.DateTimeFormat(currentLanguage() === "en" ? "en-GB" : "pt-PT", {
    month: "long",
    year: "numeric",
  }).format(firstDay);

  const weekdayLabels = currentLanguage() === "en"
    ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    : ["Seg", "Ter", "Qua", "Qui", "Sex", "SÃ¡b", "Dom"];

  const cells = weekdayLabels.map((day) => `<span class="calendar-weekday">${day}</span>`);
  for (let i = 0; i < startOffset; i++) cells.push("<span></span>");

  for (let day = 1; day <= daysInMonth; day++) {
    const dateValue = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const booking = getBookings().find((item) => item.eventDate === dateValue && ["confirmed", "deposit_paid"].includes(normalizeStatus(item.status)));
    const manualBlocked = Boolean(availability[dateValue]);
    const blocked = manualBlocked || Boolean(booking);
    const label = booking ? booking.name : (manualBlocked ? (availability[dateValue].reason || (currentLanguage() === "en" ? "Blocked" : "Bloqueado")) : "");

    cells.push(`
      <button class="calendar-day ${blocked ? "blocked" : "available"}" type="button" data-date="${dateValue}">
        <strong>${day}</strong>
        <span>${blocked ? escapeHtml(label) : uiText("free")}</span>
      </button>
    `);
  }

  calendar.innerHTML = cells.join("");
  calendar.querySelectorAll(".calendar-day").forEach((button) => {
    button.addEventListener("click", () => toggleManualAvailability(button.dataset.date));
  });
}

async function toggleManualAvailability(dateValue) {
  if (authToken()) {
      try {
        const data = await apiRequest("/availability/toggle", {
          method: "POST",
          body: JSON.stringify({ date: dateValue }),
        });
      remoteAvailabilityCache = manualAvailabilityArrayToObject(data.blocks || []);
      await refreshRemoteAvailability();
      renderAvailabilityCalendar();
      setupBookingPage();
      return;
    } catch (error) {
      alert(error.message);
      return;
    }
  }

  const availability = getAvailability();
  const hasConfirmedBooking = getBookings().some((booking) => booking.eventDate === dateValue && ["confirmed", "deposit_paid"].includes(normalizeStatus(booking.status)));
  if (hasConfirmedBooking) return;

  if (availability[dateValue]) {
    delete availability[dateValue];
  } else {
    availability[dateValue] = { reason: currentLanguage() === "en" ? "Blocked by admin" : "Bloqueado pelo admin" };
  }

  saveAvailability(availability);
  renderAvailabilityCalendar();
  setupBookingPage();
}

function bookingSummaryLines(booking) {
  const labels = pdfLabels();
  const deposit = booking.packagePriceAoa ? booking.packagePriceAoa * 0.5 : 0;
  return [
    `Jardim Franca - ${labels.summaryTitle}`,
    `${labels.booking}: ${booking.id}`,
    `${labels.client}: ${booking.name}`,
    `Email: ${booking.email}`,
    `${labels.phone}: ${booking.phone || "-"}`,
    `${labels.event}: ${translateEventType(booking.eventType)}`,
    `${labels.date}: ${formatDate(booking.eventDate)}`,
    `${labels.guests}: ${booking.guests}`,
    `${labels.package}: ${pdfPackageName(booking)}`,
    `${labels.status}: ${statusLabel(booking.status)}`,
    booking.packagePriceAoa ? `${labels.total}: ${formatMoney(booking.packagePriceAoa)}` : `${labels.total}: ${labels.customQuote}`,
    booking.packagePriceAoa ? `${labels.deposit}: ${formatMoney(deposit)}` : `${labels.deposit}: ${labels.toConfirm}`,
    `${labels.rules}: ${labels.rulesLine}`,
  ];
}

function pdfLabels() {
  if (currentLanguage() === "en") {
    return {
      summaryTitle: "Booking summary",
      professionalTitle: "Professional booking summary",
      booking: "Booking",
      issuedOn: "Issued on",
      bookingStatus: "Booking status",
      paymentNotice: "Payment: booking valid after 50% deposit",
      clientSection: "Client details",
      eventSection: "Event details",
      financeSection: "Financial summary",
      rulesSection: "Main rules",
      client: "Client",
      name: "Name",
      phone: "Phone",
      event: "Event",
      eventType: "Event type",
      date: "Date",
      guests: "Guests",
      package: "Package",
      status: "Status",
      total: "Total value",
      deposit: "50% deposit",
      finalPayment: "Final payment",
      thirtyDays: "30 days before",
      customQuote: "Custom quote",
      toConfirm: "To be confirmed",
      rules: "Rules",
      rulesLine: "50% deposit, final payment up to 30 days before the event, date changes add 20%, deposit is non-refundable.",
      ruleItems: [
        "The booking is only valid after payment of 50% of the selected package.",
        "The final payment must be made up to 30 days before the event.",
        "Date changes add 20%. In case of cancellation, the deposit is non-refundable.",
        "Event hours: 08:00 to 05:00 the next day.",
      ],
      address: "Jardim Franca - 17 de Setembro Street, Nova Urbanizacao, Cacuaco, Luanda, Angola",
      contacts: "Phone: +244 921 789 560 / +244 959 005 236  |  Email: salaodefestasjardinfranca@gmail.com",
      filePrefix: "booking-summary",
      emailSubject: "Booking summary",
    };
  }

  return {
    summaryTitle: "Resumo da reserva",
    professionalTitle: "Resumo profissional da reserva",
    booking: "Reserva",
    issuedOn: "Emitido em",
    bookingStatus: "Estado da reserva",
    paymentNotice: "Pagamento: reserva valida apos sinal de 50%",
    clientSection: "Dados do cliente",
    eventSection: "Dados do evento",
    financeSection: "Resumo financeiro",
    rulesSection: "Regras principais",
    client: "Cliente",
    name: "Nome",
    phone: "Telefone",
    event: "Evento",
    eventType: "Tipo de evento",
    date: "Data",
    guests: "Convidados",
    package: "Pacote",
    status: "Estado",
    total: "Valor total",
    deposit: "Sinal de 50%",
    finalPayment: "Pagamento final",
    thirtyDays: "30 dias antes",
    customQuote: "Orcamento personalizado",
    toConfirm: "A confirmar",
    rules: "Regras",
    rulesLine: "sinal de 50%, pagamento final ate 30 dias antes do evento, alteracao de data com acrescimo de 20% e sinal sem reembolso.",
    ruleItems: [
      "A reserva so fica valida apos pagamento de 50% do pacote escolhido.",
      "O pagamento final deve ser realizado ate 30 dias antes do evento.",
      "Alteracao de data tem acrescimo de 20%. Em caso de cancelamento, o sinal nao e reembolsavel.",
      "Horario do evento: 08:00 as 05:00 do dia seguinte.",
    ],
    address: "Jardim Franca - Rua 17 de Setembro, Nova Urbanizacao, Cacuaco, Luanda, Angola",
    contacts: "Telefone: +244 921 789 560 / +244 959 005 236  |  Email: salaodefestasjardinfranca@gmail.com",
    filePrefix: "resumo-reserva",
    emailSubject: "Resumo da reserva",
  };
}

function translateEventType(eventType) {
  const value = String(eventType || "-").trim();
  const lang = currentLanguage();
  const dictionary = {
    "Casamento": { en: "Wedding", pt: "Casamento" },
    "Wedding": { en: "Wedding", pt: "Casamento" },
    "Aniversario": { en: "Birthday", pt: "Aniversario" },
    "AniversÃ¡rio": { en: "Birthday", pt: "Aniversario" },
    "Birthday": { en: "Birthday", pt: "Aniversario" },
    "Batizado": { en: "Baptism", pt: "Batizado" },
    "Baptism": { en: "Baptism", pt: "Batizado" },
    "Evento empresarial": { en: "Corporate event", pt: "Evento empresarial" },
    "Corporate event": { en: "Corporate event", pt: "Evento empresarial" },
    "Pedido de noivado": { en: "Engagement proposal", pt: "Pedido de noivado" },
    "Engagement proposal": { en: "Engagement proposal", pt: "Pedido de noivado" },
    "Outro": { en: "Other", pt: "Outro" },
    "Other": { en: "Other", pt: "Outro" },
  };
  return dictionary[value]?.[lang] || value;
}

function pdfClean(value) {
  return String(value ?? "-")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/[()\\]/g, "\\$&");
}

function pdfMoney(baseAoa) {
  const currency = currentCurrency();
  const config = currencyConfig[currency] || currencyConfig.AOA;
  const amount = Number(baseAoa || 0) * config.rate;
  const formatted = new Intl.NumberFormat(config.locale, {
    maximumFractionDigits: currency === "AOA" ? 0 : 0,
  }).format(amount);
  return `${currency} ${String(formatted).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\d.,\s]/g, "").trim()}`;
}

function pdfPackageName(booking) {
  const lang = currentLanguage();
  const packageIndex = String(booking.packageValue || "").match(/^package-(\d+)$/)?.[1];
  const option = packageIndex !== undefined
    ? packageOptions[Number(packageIndex)]
    : packageOptions.find((item) => Number(item.price) === Number(booking.packagePriceAoa));

  if (option) return `${option[lang]} - ${pdfMoney(option.price)}`;
  if (String(booking.packageValue || "").toLowerCase() === "custom") return pdfLabels().customQuote;
  return booking.packageName || pdfLabels().customQuote;
}

function splitPdfText(value, maxChars = 72) {
  const words = String(value || "").split(/\s+/);
  const lines = [];
  let line = "";

  words.forEach((word) => {
    if ((line + " " + word).trim().length > maxChars) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = `${line} ${word}`.trim();
    }
  });

  if (line) lines.push(line);
  return lines;
}

function makeProfessionalPdfBytes(booking) {
  const labels = pdfLabels();
  const deposit = booking.packagePriceAoa ? booking.packagePriceAoa * 0.5 : 0;
  const total = booking.packagePriceAoa ? pdfMoney(booking.packagePriceAoa) : labels.toConfirm;
  const depositText = booking.packagePriceAoa ? pdfMoney(deposit) : labels.toConfirm;
  const bookingNumber = String(booking.id || "").replace(/^booking-/, "#");
  const generatedAt = new Intl.DateTimeFormat(currentLanguage() === "en" ? "en-GB" : "pt-PT").format(new Date());
  const ops = [];

  const color = {
    forest: "0.125 0.219 0.176",
    gold: "0.741 0.596 0.376",
    ivory: "0.984 0.980 0.965",
    line: "0.875 0.898 0.863",
    muted: "0.412 0.439 0.420",
    white: "1 1 1",
    dark: "0.145 0.157 0.149",
  };

  function fillRect(x, y, w, h, rgb) {
    ops.push(`${rgb} rg ${x} ${y} ${w} ${h} re f`);
  }

  function strokeRect(x, y, w, h, rgb) {
    ops.push(`${rgb} RG ${x} ${y} ${w} ${h} re S`);
  }

  function line(x1, y1, x2, y2, rgb = color.line) {
    ops.push(`${rgb} RG 1 w ${x1} ${y1} m ${x2} ${y2} l S`);
  }

  function text(value, x, y, size = 11, font = "F1", rgb = color.dark) {
    ops.push(`${rgb} rg BT /${font} ${size} Tf ${x} ${y} Td (${pdfClean(value)}) Tj ET`);
  }

  function field(label, value, x, y, width = 225) {
    text(label.toUpperCase(), x, y, 8, "F2", color.muted);
    splitPdfText(value, width > 230 ? 44 : 30).slice(0, 3).forEach((part, index) => {
      text(part, x, y - 17 - index * 14, 11, "F1", color.dark);
    });
  }

  fillRect(0, 0, 612, 792, color.white);
  fillRect(0, 710, 612, 82, color.forest);
  fillRect(0, 706, 612, 4, color.gold);
  text("Jardim Franca", 42, 750, 24, "F2", color.white);
  text(labels.professionalTitle, 42, 728, 11, "F1", color.white);
  text(`${labels.booking} ${bookingNumber || "-"}`, 430, 750, 13, "F2", color.white);
  text(`${labels.issuedOn} ${generatedAt}`, 430, 730, 9, "F1", color.white);

  fillRect(42, 654, 528, 34, color.ivory);
  strokeRect(42, 654, 528, 34, color.line);
  text(labels.bookingStatus, 58, 674, 9, "F2", color.muted);
  text(statusLabel(booking.status), 190, 674, 13, "F2", color.forest);
  text(labels.paymentNotice, 330, 674, 9, "F2", color.muted);

  text(labels.clientSection, 42, 620, 15, "F2", color.forest);
  line(42, 609, 570, 609);
  field(labels.name, booking.name, 42, 586, 245);
  field("Email", booking.email, 314, 586, 245);
  field(labels.phone, booking.phone || "-", 42, 526, 245);

  text(labels.eventSection, 42, 480, 15, "F2", color.forest);
  line(42, 469, 570, 469);
  field(labels.eventType, translateEventType(booking.eventType), 42, 446, 245);
  field(labels.date, formatDate(booking.eventDate), 314, 446, 245);
  field(labels.guests, String(booking.guests || "-"), 42, 386, 245);
  field(labels.package, pdfPackageName(booking), 314, 386, 245);

  text(labels.financeSection, 42, 320, 15, "F2", color.forest);
  line(42, 309, 570, 309);
  fillRect(42, 244, 160, 44, color.ivory);
  fillRect(226, 244, 160, 44, color.ivory);
  fillRect(410, 244, 160, 44, color.ivory);
  strokeRect(42, 244, 160, 44, color.line);
  strokeRect(226, 244, 160, 44, color.line);
  strokeRect(410, 244, 160, 44, color.line);
  text(labels.total, 56, 273, 8, "F2", color.muted);
  text(total, 56, 257, 13, "F2", color.forest);
  text(labels.deposit, 240, 273, 8, "F2", color.muted);
  text(depositText, 240, 257, 13, "F2", color.forest);
  text(labels.finalPayment, 424, 273, 8, "F2", color.muted);
  text(labels.thirtyDays, 424, 257, 13, "F2", color.forest);

  text(labels.rulesSection, 42, 204, 15, "F2", color.forest);
  line(42, 193, 570, 193);
  labels.ruleItems.forEach((rule, index) => {
    text(`- ${rule}`, 52, 168 - index * 19, 10, "F1", color.dark);
  });

  fillRect(0, 0, 612, 62, color.ivory);
  line(42, 62, 570, 62, color.line);
  text(labels.address, 42, 39, 9, "F1", color.muted);
  text(labels.contacts, 42, 23, 9, "F1", color.muted);

  const textOps = ops.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    `<< /Length ${textOps.length} >>\nstream\n${textOps}\nendstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new Uint8Array([...pdf].map((char) => char.charCodeAt(0)));
}

function downloadBookingPdf(booking) {
  const labels = pdfLabels();
  const blob = new Blob([makeProfessionalPdfBytes(booking)], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${labels.filePrefix}-${booking.id}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function openBookingEmail(booking) {
  const labels = pdfLabels();
  const subject = encodeURIComponent(`${labels.emailSubject} - ${booking.eventDate}`);
  const body = encodeURIComponent(bookingSummaryLines(booking).join("\n"));
  window.location.href = `mailto:${booking.email}?subject=${subject}&body=${body}`;
}

document.documentElement.dataset.ptTitle = document.title;

getUsers();
clearLocalOnlySession();
insertAuthNavigation();
insertPreferenceControls();
setupMenu();
setupForms();
setupInputRestrictions();
setupBookingPage();
setupAuthForms();
setupFaq();
setupGallery();
setupAdminActions();
applyLanguage();
renderAdmin();
renderContactMessages();
renderClientDashboard();
renderAvailabilityCalendar();
refreshRemoteData();

