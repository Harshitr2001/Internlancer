# Internlancer

A job portal where anyone can post a job or an internship, and candidates apply with their resume.
The API is built with Django REST Framework and the website with Next.js.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![Django](https://img.shields.io/badge/Django-5.2_LTS-092E20?logo=django&logoColor=white)
![Django REST Framework](https://img.shields.io/badge/Django_REST_Framework-3.18-A30000?logo=django&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-supported-4169E1?logo=postgresql&logoColor=white)

![Job list with filters](screenshots/jobs.png)

## Features

**Everyone**

- Browse jobs, newest first, and filter by type, education, experience and salary
- Search by job title and location
- See salary and opening figures for a topic

**Candidates**

- Create an account and edit your profile
- Upload a PDF resume, replace it and download it
- Apply to open jobs once each, and see every job you applied to

**Employers**

- Post jobs with a last date to apply, and edit or delete your own
- See who applied to your jobs and download their resumes

One account can do both. Jobs, accounts and applications can also be managed on the Django admin site.

## Screenshots

| Job page | Jobs applied |
| --- | --- |
| ![Job page](screenshots/job.png) | ![Jobs applied](screenshots/applied.png) |

| Upload resume | Post a job |
| --- | --- |
| ![Upload resume](screenshots/resume.png) | ![Post a job](screenshots/post-job.png) |

| Employer's jobs | Candidates for a job |
| --- | --- |
| ![Employer's jobs](screenshots/my-jobs.png) | ![Candidates](screenshots/candidates.png) |

| Mobile job list | Mobile employer view |
| --- | --- |
| ![Mobile job list](screenshots/mobile.png) | ![Mobile employer view](screenshots/mobile-my-jobs.png) |

## How it works

```text
Browser  ->  Next.js (port 4132)  ->  Django API (port 4131)  ->  SQLite or PostgreSQL
                                                              ->  media/ folder or Cloudinary
```

The browser only talks to Next.js. Next.js keeps the login token in an httpOnly cookie and adds it to
each call to Django, so page scripts never see it. Django decides who may see or change what.

```text
internlancer/            Django API
  internlancer/          settings, root URLs and the shared error format
  account/               sign-up, login, profile and resumes
  job/                   jobs, applications, stats and the seed_demo command
frontend/                Next.js website
  pages/                 screens, and pages/api for login and the pass-through to Django
  components/            forms, tables, cards and layout
  lib/                   API clients, session cookie, formatting and form options
  context/               the logged-in user
```

## Run it locally

You need:

- Python 3.11 or newer (3.12 is recommended). Check with `python3 --version`
- Node.js 20.9 or newer. Check with `node --version`

No external account or database server is needed.

### 1. Get the code

```bash
git clone https://github.com/Harshitr2001/Internlancer.git
cd Internlancer
```

### 2. Start the API

```bash
cd internlancer
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-dev.txt

cp .env.example .env
.venv/bin/python -c "import secrets; print(secrets.token_urlsafe(50))"   # paste as SECRET_KEY in .env

.venv/bin/python manage.py migrate
.venv/bin/python manage.py seed_demo         # optional demo data
.venv/bin/python manage.py runserver 4131
```

If your `python3` is older and you have [uv](https://docs.astral.sh/uv/), use
`uv venv --python 3.12 --seed .venv` in place of the `python3 -m venv .venv` line. The commands name the
virtual environment's Python in full, so they work without activating it. On Windows use
`.venv\Scripts\python`.

### 3. Start the website

In a second terminal, from the `Internlancer` folder:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:4132.

### Demo logins

`seed_demo` creates these accounts. The password for each is `demo-pass-123`. The command refuses to run
unless `DEBUG` is on and no Cloudinary keys are set.

| Email | Role |
| --- | --- |
| `demo.employer@example.com` | Employer with jobs and candidates |
| `demo.candidate@example.com` | Candidate with a resume and applications |
| `demo.admin@example.com` | Admin, for http://127.0.0.1:4131/admin/ |

## Environment variables

**API, in `internlancer/.env`**

| Name | Needed | Purpose |
| --- | --- | --- |
| `SECRET_KEY` | Always | Signs login tokens and admin sessions |
| `DEBUG` | Local | `True` for local work. Off when missing |
| `ALLOWED_HOSTS` | Production | Comma-separated host names |
| `CSRF_TRUSTED_ORIGINS` | Production | Origins for the admin site, with `https://` |
| `DATABASE_URL` | Optional | PostgreSQL address. Empty means local SQLite |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Production | Resume storage. Empty means the local `media/` folder |

**Website, in `frontend/.env.local`**

| Name | Needed | Purpose |
| --- | --- | --- |
| `API_URL` | Always | Address of the Django API, used only on the server |

Both apps stop with a clear message when a required value is missing.

## Commands

| Folder | Command | What it does |
| --- | --- | --- |
| `internlancer` | `.venv/bin/python manage.py test` | Tests accounts, ownership, applications, resumes and filters |
| `internlancer` | `.venv/bin/ruff check .` | Lints the API |
| `frontend` | `npm test` | Tests the search address and login redirect rules |
| `frontend` | `npm run lint` | Lints the website |
| `frontend` | `npm run build` and `npm start` | Builds and runs the production website |

## Deploying

- **API:** any host that runs Python. The `Procfile` in `internlancer/` starts Gunicorn and runs migrations.
  Set the production variables above, with a PostgreSQL `DATABASE_URL`.
- **Website:** on Vercel, set the root directory to `frontend` and add `API_URL` with the public `https://`
  address of the API. Pages that load jobs show an error page until the API can be reached.

## Known limits

- There is no password reset and no email sending.
- Login attempts are not rate limited.
- The API checks who may download a resume, but Cloudinary itself serves files to anyone who has the exact
  address. New resumes get random names so that an address cannot be guessed.
- Replaced resumes stay in storage, because earlier applications still use them.
