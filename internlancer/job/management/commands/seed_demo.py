"""Fill a local database with demo employers, candidates, jobs and applications."""

from datetime import timedelta

from django.conf import settings
from django.contrib.auth.models import User
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from job.models import CandidatesApplied, Education, Experience, Industry, Job, JobType

PASSWORD = "demo-pass-123"
ADMIN = "demo.admin@example.com"
EMPLOYER = "demo.employer@example.com"
SECOND_EMPLOYER = "demo.recruiter@example.com"
CANDIDATE = "demo.candidate@example.com"
SECOND_CANDIDATE = "demo.student@example.com"

PEOPLE = {
    EMPLOYER: ("Esha", "Employer"),
    SECOND_EMPLOYER: ("Ravi", "Recruiter"),
    CANDIDATE: ("Chitra", "Candidate"),
    SECOND_CANDIDATE: ("Sameer", "Student"),
}

# owner, title, company, address, type, industry, education, experience, salary, positions,
# days until the last date, description
JOBS = [
    (
        EMPLOYER, "Backend Developer", "Banyan Software", "Pune, Maharashtra",
        JobType.PERMANENT, Industry.IT, Education.BACHELORS, Experience.TWO_YEARS, 90000, 2, 21,
        "Build and look after the Django services behind our booking product. You will design "
        "APIs, write tests and review code with a team of five.",
    ),
    (
        EMPLOYER, "Frontend Developer Intern", "Banyan Software", "Remote",
        JobType.INTERNSHIP, Industry.IT, Education.BACHELORS, Experience.NONE, 20000, 3, 14,
        "A six-month internship on our web team. You will ship small React features with a "
        "mentor and present your work at the end.",
    ),
    (
        EMPLOYER, "Support Engineer", "Banyan Software", "Jaipur, Rajasthan",
        JobType.PERMANENT, Industry.IT, Education.BACHELORS, Experience.ONE_YEAR, 45000, 1, -3,
        "Help customers solve technical problems and turn repeated questions into clear guides.",
    ),
    (
        SECOND_EMPLOYER, "Data Analyst", "Peepal Finance", "Mumbai, Maharashtra",
        JobType.PERMANENT, Industry.BANKING, Education.MASTERS, Experience.TWO_YEARS, 120000, 1, 30,
        "Work with the lending team to explain trends in repayments. Strong SQL and clear "
        "writing matter more than any single tool.",
    ),
    (
        SECOND_EMPLOYER, "Freelance Mobile Developer", "Neem Learning", "Bengaluru, Karnataka",
        JobType.FREELANCING, Industry.EDUCATION, Education.BACHELORS, Experience.TWO_YEARS,
        150000, 1, 10,
        "Add offline lessons to our Flutter app. This is a three-month project with a clear scope.",
    ),
    (
        SECOND_EMPLOYER, "Network Engineer", "Tulsi Telecom", "Hyderabad, Telangana",
        JobType.PERMANENT, Industry.TELECOMMUNICATION, Education.BACHELORS,
        Experience.FIVE_YEARS_PLUS, 250000, 2, 25,
        "Plan and run the core network for two regions, and guide a small operations team.",
    ),
    (
        SECOND_EMPLOYER, "Marketing Intern", "Neem Learning", "Delhi",
        JobType.INTERNSHIP, Industry.BUSINESS, Education.BACHELORS, Experience.NONE, 15000, 2, 12,
        "Plan our campus events, write posts and measure what works.",
    ),
    (
        SECOND_EMPLOYER, "Research Scientist", "Peepal Finance", "Chennai, Tamil Nadu",
        JobType.PERMANENT, Industry.BANKING, Education.PHD, Experience.FIVE_YEARS_PLUS,
        600000, 1, 40,
        "Lead our work on fair credit models, from the research question to production.",
    ),
]  # fmt: skip


class Command(BaseCommand):
    help = "Create demo data for local use. Only the demo.* accounts are replaced."

    @transaction.atomic
    def handle(self, *args, **options):
        if not settings.DEBUG or settings.USE_CLOUDINARY:
            raise CommandError("seed_demo only runs locally: DEBUG on and no Cloudinary keys.")

        self._remove_old_demo_data()
        User.objects.create_superuser(ADMIN, ADMIN, PASSWORD)
        users = {
            email: User.objects.create_user(
                email, email, PASSWORD, first_name=first_name, last_name=last_name
            )
            for email, (first_name, last_name) in PEOPLE.items()
        }
        for email in (CANDIDATE, SECOND_CANDIDATE):
            name = users[email].get_full_name()
            users[email].userprofile.resume.save("resume.pdf", ContentFile(make_resume(name)))

        jobs = self._create_jobs(users)
        for email, title in (
            (CANDIDATE, "Backend Developer"),
            (SECOND_CANDIDATE, "Backend Developer"),
            (CANDIDATE, "Data Analyst"),
        ):
            user = users[email]
            CandidatesApplied.objects.create(
                job=jobs[title], user=user, resume=user.userprofile.resume.name
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Demo data ready. Log in as {EMPLOYER}, {CANDIDATE} or {ADMIN} (admin site). "
                f"Password: {PASSWORD}"
            )
        )

    @staticmethod
    def _remove_old_demo_data():
        demo_emails = [*PEOPLE, ADMIN]
        for user in User.objects.filter(username__in=demo_emails).select_related("userprofile"):
            user.userprofile.resume.delete(save=False)
        # Deleting a user keeps their jobs and applications, so these go first.
        CandidatesApplied.objects.filter(user__username__in=demo_emails).delete()
        Job.objects.filter(user__username__in=demo_emails).delete()
        User.objects.filter(username__in=demo_emails).delete()

    @staticmethod
    def _create_jobs(users):
        now = timezone.now()
        jobs = {}
        for age, row in enumerate(JOBS):
            (owner, title, company, address, job_type, industry, education, experience,
             salary, positions, days_left, description) = row  # fmt: skip
            job = Job.objects.create(
                user=users[owner],
                title=title,
                company=company,
                address=address,
                email=owner,
                jobType=job_type,
                industry=industry,
                education=education,
                experience=experience,
                salary=salary,
                positions=positions,
                description=description,
                lastDate=now + timedelta(days=days_left),
            )
            Job.objects.filter(id=job.id).update(createdAt=now - timedelta(days=age, hours=2))
            jobs[title] = job
        return jobs


def make_resume(name):
    """Build a one-page PDF by hand, so that the seed data needs no PDF package."""
    text = f"BT /F1 24 Tf 72 740 Td ({name}) Tj 0 -32 Td /F1 12 Tf (Demo resume) Tj ET"
    objects = [
        "<< /Type /Catalog /Pages 2 0 R >>",
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R "
        "/Resources << /Font << /F1 5 0 R >> >> >>",
        f"<< /Length {len(text)} >>\nstream\n{text}\nendstream",
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    pdf = "%PDF-1.4\n"
    offsets = []
    for number, body in enumerate(objects, start=1):
        offsets.append(len(pdf))
        pdf += f"{number} 0 obj\n{body}\nendobj\n"
    table_start = len(pdf)
    pdf += f"xref\n0 {len(objects) + 1}\n0000000000 65535 f \n"
    pdf += "".join(f"{offset:010} 00000 n \n" for offset in offsets)
    pdf += f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\n"
    pdf += f"startxref\n{table_start}\n%%EOF\n"
    return pdf.encode("ascii")
