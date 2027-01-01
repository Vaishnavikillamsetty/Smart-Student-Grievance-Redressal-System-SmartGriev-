# SmartGriev

A grievance system for colleges. Students submit a complaint and can follow it from their HOD to the Principal to the person who fixes it.

![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat&logo=sqlite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![HTML](https://img.shields.io/badge/HTML-E34F26?style=flat&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-663399?style=flat&logo=css&logoColor=white)
![Gemini API](https://img.shields.io/badge/Gemini%20API-4285F4?style=flat&logo=googlegemini&logoColor=white)

**Live page:** https://smart-student-grievance-redressal-s.vercel.app
The home page is live. Sign-in needs the server, which is not hosted yet, so run it locally to try the dashboards.

## How it works

```mermaid
flowchart LR
    S["Student<br/>submits"] --> P["Priority and<br/>deadline set"]
    P --> H["HOD<br/>reviews"]
    H -- "forwards" --> PR["Principal<br/>assigns"]
    PR --> D["Domain admin<br/>resolves"]
    D -- "solution" --> S
```

Gemini reads the description and sets a priority. If the AI is unavailable or has no key, keyword rules do it instead. Late grievances are marked overdue and their escalation level goes up. Anonymous grievances carry no name or department, so they go straight to the principal.

## Who can do what

| Role | What they do |
| --- | --- |
| Student | Submit grievances, with a photo or anonymously, track the named ones and rate the outcome |
| HOD | Review grievances from their department, resolve them or forward them |
| Principal | Review forwarded grievances and assign them to a domain |
| Domain admin | Resolve hostel, exam, maintenance, IT, library or transport grievances |
| Admin | See all grievances and statistics, and manage users |

Anyone can register, but only as a student with an `@adityatekkali.edu.in` email. Staff accounts are created by the server.

## Run it locally

You need [Node.js](https://nodejs.org/). Tested with version 22.

```bash
git clone https://github.com/Vaishnavikillamsetty/Smart-Student-Grievance-Redressal-System-SmartGriev-.git
cd Smart-Student-Grievance-Redressal-System-SmartGriev-
npm install
cp .env.example .env
```

In `.env`, set `JWT_SECRET` to a long random value and `SEED_PASSWORD` to a password for the staff accounts. Then start it:

```bash
npm start
```

Open http://localhost:3000. The database, departments and staff accounts are created on the first start.

**Staff accounts** all start with your `SEED_PASSWORD`:

| Role | Email |
| --- | --- |
| Admin | `admin@smartgriev.com` |
| Principal | `principal@adityatekkali.edu.in` |
| HOD | `hod.cse@adityatekkali.edu.in`, and the same for `ece`, `eee`, `mech`, `civil` and `it` |
| Domain admin | `hostel.admin@adityatekkali.edu.in`, and the same for `exam`, `maintenance`, `it`, `library` and `transport` |

## How accounts and data are protected

- The server checks the role on every request, not only the page. An HOD can open only their department's grievances, and a domain admin only those assigned to them.
- Anonymous grievances store no student ID, and staff see "Anonymous" in the history.
- Text typed by users is escaped before it is shown.
- After 20 failed logins or registrations in 15 minutes, an address has to wait.
- Uploads must be JPG, PNG or GIF and under 5 MB.

## Settings

| Variable | Purpose |
| --- | --- |
| `JWT_SECRET` | Signs logins. Without it, a restart signs everyone out |
| `SEED_PASSWORD` | First password of the staff accounts |
| `GEMINI_API_KEY` | Optional. Turns on AI priorities |
| `DB_PATH`, `UPLOAD_DIR` | Optional. Where the database and photos are stored |

## API

Every route except register, login and health needs a login token.

| Method | Path | Who |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | Everyone |
| POST | `/api/grievances` | Signed-in users |
| GET | `/api/grievances/my` | Signed-in users |
| GET | `/api/grievances/department` | HOD |
| GET | `/api/grievances/principal` | Principal, admin |
| GET | `/api/grievances/domain-admin` | Domain admin |
| POST | `/api/grievances/:id/forward` | Staff |
| PUT | `/api/grievances/:id/status` | Staff |
| GET | `/api/grievances/all`, `/api/grievances/stats` | Admin |
| POST | `/api/feedback` | Signed-in users |
| GET | `/api/health` | Everyone |

## Hosting on Render

`render.yaml` sets up the server and a 1 GB disk that keeps the database and uploads. It needs a paid Render plan, because free services cannot have a disk.

1. In the Render dashboard, choose **New > Blueprint** and connect this repository.
2. Enter `SEED_PASSWORD` (for the first staff accounts) and `GEMINI_API_KEY` when asked.
3. Click **Deploy Blueprint**, then open `/api/health` on the new address. It should show `ok`.

The live page on Vercel serves only the files in `public`. Sign-in needs this server.

## Author

Built by [Vaishnavi Killamsetty](https://github.com/Vaishnavikillamsetty). MIT License.
