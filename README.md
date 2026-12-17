# Sanjeevani – Hospital & Appointment System (MERN)

A full-stack hospital appointment platform with an Indian tricolour theme and an Ashoka Chakra + medical-cross logo.

**Stack:** MongoDB · Express · React (Vite) · Node.js

**Project presentation:** [Download the Sanjeevani PowerPoint](./Sanjeevani_Project_Presentation.pptx)

## Features

| Area | What is included |
|---|---|
| Patients | Register with Indian mobile number, OTP verification, login (JWT), profile, search doctors by name or speciality, live slot booking, pay online, cancel, view doctor's notes |
| Doctors | Dashboard with KPIs, confirm / complete / cancel appointments, write prescription notes |
| Admin | Revenue, discounts, refunds, outstanding balances, payment-method and doctor breakdowns; manage doctors, patients and appointments; send SMS alerts and run reminders |
| Payments | Razorpay Checkout (UPI, cards, net banking) with server-side signature verification; discount preview and itemized invoice; resend invoice SMS; demo mode when keys are not set |
| SMS notifications | Booking, payment, status change, cancellation and OTP are sent to the registered mobile (+91) through Twilio; DEMO mode prints SMS in the server console |
| Reminders | `node-cron` job runs every 15 minutes and sends an SMS reminder for confirmed appointments within the next `REMINDER_HOURS_BEFORE` hours (default 24), once per appointment |
| Safety | Double-booking blocked by a unique index, role-based access, password hashing, helmet, input validation, past slots disabled |
| UI/UX | Saffron / white / green / navy theme, tricolour accents, rotating Chakra hero, responsive mobile menu, toasts, in-app notification centre with unread badge |

## Syllabus mapping (CA206B Web Development)

| Unit | Topic | Where it is used |
|---|---|---|
| 1 | React fundamentals: JSX, components, props, lists, conditional rendering, forms, events | `client/src/components`, `pages` |
| 2 | React Router and Hooks (`useState`, `useEffect`, `useContext`, `useCallback`) | `App.jsx`, `RequireAuth.jsx`, `AuthContext.jsx` |
| 3 | RESTful API calls with Axios, form handling, CRUD | `client/src/api.js`, all pages |
| 4 | Node.js environment, Express, middleware, async JS, routing | `server/server.js`, `middleware`, `routes` |
| 5 | RESTful APIs with Express, MongoDB with Mongoose, testing with Postman | `server/models`, `server/routes` |

## Run it

Needs Node 18+ and MongoDB (local or Atlas).

```bash
# 1. Backend
cd server
npm install
cp .env.example .env        # edit MONGO_URI and JWT_SECRET
npm run seed                # creates demo admin, doctors and patient
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

### Demo logins (after `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@sanjeevani.in | Admin@123 |
| Patient | patient@sanjeevani.in | Patient@123 |
| Doctor | anil@sanjeevani.in | Doctor@123 |

## Going live with real payments and SMS

1. **Razorpay:** create a free account, copy the TEST key id and secret into `.env`. The demo payment dialog is replaced by the real Razorpay popup (test UPI/cards work).
2. **Twilio SMS:** add `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`. On a trial account you can only message numbers you have verified in Twilio. For production in India you must register your DLT sender ID and templates, or use an Indian provider such as MSG91 or Fast2SMS (replace `sendSMS` in `server/utils/notify.js`; the rest of the app does not change).

## API overview (test in Postman)

```
POST /api/auth/register | /login | /send-otp | /verify-otp      GET /api/auth/me
GET  /api/doctors?q=&specialization=        GET /api/doctors/:id/slots?date=YYYY-MM-DD
POST /api/appointments                      GET /api/appointments
PUT  /api/appointments/:id/cancel | /status
POST /api/payments/create-order | /verify | /demo-pay
GET  /api/notifications                     PUT /api/notifications/read-all
GET  /api/admin/stats | /patients           POST/DELETE /api/admin/doctors
```

## Ideas to extend

Video consultation (WebRTC), medical-record uploads, Hindi language toggle, doctor leave management, PDF invoices, WhatsApp reminders.
