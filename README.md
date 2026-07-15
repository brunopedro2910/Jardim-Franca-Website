# Jardim Franca Website

Jardim Franca is a responsive event venue booking and management website for a venue in Cacuaco, Luanda, Angola. The project combines a bilingual public website with client accounts, booking requests, live availability and an administrative management area.

> This repository contains an academic prototype. The venue photographs are AI-generated demonstration assets and are not presented as photographs of the completed public venue.

## Main Features

- Responsive pages for the venue, spaces, services, gallery and contact information.
- Portuguese and English interface, including forms, validation messages and administration controls.
- Prices displayed in Angolan kwanza (AOA), euro (EUR) and pound sterling (GBP).
- Client registration, login and logout.
- Booking requests available only to authenticated clients.
- Client dashboard with booking status and PDF summary generation.
- Administrative dashboard for booking review, status changes, calendar management, messages and CSV export.
- Booked or manually blocked dates removed from client availability.
- Server-side and browser-side validation for names, email addresses, international phone numbers, dates and guest limits.
- Google Maps link to the venue location.

## Technology Stack

- Front end: HTML5, CSS3 and JavaScript
- Back end: Node.js and Express
- Database: MySQL 8
- Database driver: `mysql2`

The Express application serves both the static website and the `/api` endpoints. MySQL stores users, bookings, availability blocks and contact messages.

## Prerequisites

Install the following before starting:

- [Node.js](https://nodejs.org/) 20 LTS or later, including npm
- [MySQL Community Server](https://dev.mysql.com/downloads/mysql/) 8.0 or later
- MySQL Workbench or another MySQL client
- A modern browser such as Chrome, Edge, Firefox or Safari

## Installation

### 1. Clone the repository

```powershell
git clone https://github.com/brunopedro2910/Jardim-Franca-Website.git
cd Jardim-Franca-Website
```

### 2. Create the database

1. Open MySQL Workbench and connect to the local MySQL server as an administrator.
2. Open `backend/schema.sql`.
3. Run the complete script. It creates the `jardim_franca` database and the required tables.
4. Run the following SQL in a new query tab. Replace the example password with the same password that will be entered in `.env`.

```sql
CREATE USER IF NOT EXISTS 'jardim_user'@'localhost'
IDENTIFIED BY 'choose-a-strong-local-password';

GRANT ALL PRIVILEGES ON jardim_franca.*
TO 'jardim_user'@'localhost';

FLUSH PRIVILEGES;
```

If the user already exists, update its password instead:

```sql
ALTER USER 'jardim_user'@'localhost'
IDENTIFIED BY 'choose-a-strong-local-password';
```

### 3. Configure environment variables

Create a local `.env` file from the supplied example:

```powershell
Copy-Item .env.example .env
```

Open `.env` and set `DB_PASSWORD` to the password chosen in the previous step. Also replace `AUTH_SECRET` and, if required, change the demonstration administrator details.

The `.env` file is deliberately excluded from Git and must never be committed.

### 4. Install dependencies

```powershell
npm.cmd install
```

`npm.cmd` is shown because some Windows PowerShell installations block `npm.ps1`. In Command Prompt, macOS or Linux, `npm install` can be used normally.

### 5. Start the application

```powershell
npm.cmd start
```

Keep the terminal open while testing. Then visit:

```text
http://localhost:3000
```

The API health check is available at:

```text
http://localhost:3000/api/health
```

## Administrator Account

At startup, the server creates or updates the administrator account using `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_NAME` from `.env`.

The values in `.env.example` are demonstration credentials only. Change the password before deployment or any public demonstration.

## Suggested Test Flow

1. Switch the interface between English and Portuguese.
2. Change the currency between AOA, EUR and GBP and confirm that package prices change.
3. Register a client account with a valid email address and international phone number.
4. Log in and submit a booking request for a future date.
5. Log out, then log in as the administrator and review the pending request.
6. Change the booking status and confirm the change appears in the client's dashboard.
7. Confirm a booking or manually block a date and check that clients cannot select it again.
8. Generate a PDF booking summary in the selected interface language.
9. Submit the contact form and review the message in the administration panel.
10. Resize the browser or use a phone/tablet to test the slide-in navigation.

## Testing on Another Device

1. Connect the computer and phone/tablet to the same Wi-Fi network.
2. Start the application with `npm.cmd start`.
3. Run `ipconfig` on Windows and find the computer's active IPv4 address.
4. On the other device, open `http://YOUR-IP-ADDRESS:3000` in the browser.
5. If the page is unavailable, allow Node.js through Windows Defender Firewall for private networks and confirm that port `3000` is not blocked.

Do not use the router address unless it is also the computer's IPv4 address.

## Project Structure

```text
assets/images/       Website image assets
backend/schema.sql   Database schema
backend/server.js    Express server and API
css/style.css        Responsive visual design
js/main.js           Interface, translations and client behaviour
*.html               Public, account and administration pages
.env.example         Safe configuration template
package.json         Dependencies and start scripts
```

## Troubleshooting

### `npm` is not recognised

Install Node.js, close and reopen the terminal, then check `node -v` and `npm.cmd -v`.

### PowerShell says that scripts are disabled

Use `npm.cmd install` and `npm.cmd start` instead of `npm install` and `npm start`.

### Database connection fails

- Confirm that the MySQL service is running.
- Check `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_NAME` in `.env`.
- Confirm that `backend/schema.sql` was run successfully.
- Confirm that `jardim_user` has privileges on `jardim_franca.*`.

### Port 3000 is already in use

Change `PORT` in `.env`, restart the server and open the new port in the browser.

## Academic Information

- Module: UFCFXK-30-3 Digital Systems Project
- Student: Bruno Pedro
- Student number: 22074709
- Supervisor: Paul Jackson
