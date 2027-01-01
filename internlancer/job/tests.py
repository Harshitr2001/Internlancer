import tempfile
from datetime import timedelta

from django.contrib.auth.models import User
from django.core.files.base import ContentFile
from django.core.management import CommandError, call_command
from django.test import override_settings
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import CandidatesApplied, Job

JOB_DATA = {
    "title": "Backend Developer",
    "description": "Build APIs",
    "email": "jobs@example.com",
    "company": "Acme",
    "address": "Pune",
    "salary": 50000,
    "positions": 2,
}


class JobTestCase(APITestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        override = override_settings(MEDIA_ROOT=folder.name)
        override.enable()
        self.addCleanup(override.disable)

        self.employer = self.make_user("employer")
        self.rival = self.make_user("rival")
        self.candidate = self.make_user("candidate")
        self.candidate.userprofile.resume.save("cv.pdf", ContentFile(b"%PDF-1.4"))
        self.job = Job.objects.create(user=self.employer, **JOB_DATA)
        self.url = f"/api/jobs/{self.job.id}"

    @staticmethod
    def make_user(name):
        email = f"{name}@example.com"
        return User.objects.create_user(email, email, first_name=name)

    def act_as(self, user):
        self.client.force_authenticate(user)


class OwnershipTests(JobTestCase):
    def test_visitors_can_read_but_not_write(self):
        self.assertEqual(self.client.get("/api/jobs").status_code, 200)
        self.assertEqual(self.client.get(self.url).status_code, 200)
        self.assertEqual(self.client.post("/api/jobs", JOB_DATA).status_code, 401)
        self.assertEqual(self.client.delete(self.url).status_code, 401)
        self.assertEqual(self.client.post(f"{self.url}/apply").status_code, 401)

    def test_only_the_owner_can_update_or_delete(self):
        self.act_as(self.rival)
        self.assertEqual(self.client.put(self.url, {**JOB_DATA, "title": "X"}).status_code, 403)
        self.assertEqual(self.client.delete(self.url).status_code, 403)
        self.act_as(self.employer)
        self.assertEqual(self.client.put(self.url, {**JOB_DATA, "title": "X"}).status_code, 200)
        self.assertEqual(self.client.delete(self.url).status_code, 204)

    def test_job_owner_comes_from_the_login_not_the_body(self):
        self.act_as(self.rival)
        response = self.client.post("/api/jobs", {**JOB_DATA, "user": self.employer.id})
        self.assertEqual(Job.objects.get(id=response.data["id"]).user, self.rival)

    def test_only_the_employer_sees_candidates_and_their_resumes(self):
        application = CandidatesApplied.objects.create(
            job=self.job, user=self.candidate, resume=self.candidate.userprofile.resume.name
        )
        candidates = f"{self.url}/candidates"
        resume = f"/api/applications/{application.id}/resume"
        for user, expected in ((self.rival, 404), (self.candidate, 404), (self.employer, 200)):
            self.act_as(user)
            self.assertEqual(self.client.get(candidates).status_code, expected)
            response = self.client.get(resume)
            self.assertEqual(response.status_code, expected)
            response.close()

    def test_my_lists_only_hold_my_items(self):
        CandidatesApplied.objects.create(job=self.job, user=self.candidate, resume="x.pdf")
        self.act_as(self.candidate)
        self.assertEqual(len(self.client.get("/api/me/applications").data), 1)
        self.assertEqual(self.client.get("/api/me/jobs").data, [])
        self.act_as(self.employer)
        self.assertEqual(self.client.get("/api/me/applications").data, [])
        self.assertEqual(len(self.client.get("/api/me/jobs").data), 1)


class ApplyTests(JobTestCase):
    def apply(self, user):
        self.act_as(user)
        return self.client.post(f"{self.url}/apply")

    def test_apply_once(self):
        self.assertEqual(self.apply(self.candidate).status_code, 201)
        self.assertEqual(self.apply(self.candidate).status_code, 400)
        detail = self.client.get(self.url).data
        self.assertEqual((detail["candidates"], detail["hasApplied"]), (1, True))

    def test_apply_rules(self):
        self.assertIn("own job", self.apply(self.employer).data["error"])
        self.assertIn("resume", self.apply(self.rival).data["error"])
        Job.objects.update(lastDate=timezone.now() - timedelta(minutes=1))
        self.assertIn("no longer", self.apply(self.candidate).data["error"])
        self.assertFalse(CandidatesApplied.objects.exists())


class JobDataTests(JobTestCase):
    def test_bad_values_are_rejected(self):
        self.act_as(self.employer)
        for change in (
            {"salary": 0},
            {"jobType": "Anything"},
            {"title": ""},
            {"lastDate": "2001-01-01T00:00:00Z"},
        ):
            response = self.client.post("/api/jobs", {**JOB_DATA, **change})
            self.assertEqual(list(response.data["fields"]), list(change))

    def test_an_expired_job_can_still_be_edited(self):
        past = timezone.now() - timedelta(days=1)
        Job.objects.update(lastDate=past)
        self.act_as(self.employer)
        response = self.client.put(self.url, {**JOB_DATA, "lastDate": past.isoformat()})
        self.assertEqual(response.status_code, 200)

    def test_filters(self):
        Job.objects.create(**{**JOB_DATA, "title": "Designer", "salary": 900, "address": "Delhi"})
        for query, count in (
            ("", 2),
            ("keyword=backend", 1),
            ("location=delhi", 1),
            ("min_salary=1000&max_salary=60000", 1),
            ("jobType=Internship", 0),
        ):
            self.assertEqual(self.client.get(f"/api/jobs?{query}").data["count"], count, query)

    def test_stats(self):
        stats = self.client.get("/api/stats/backend").data
        self.assertEqual((stats["total_jobs"], stats["avg_salary"]), (1, 50000))
        self.assertEqual(self.client.get("/api/stats/nothing").data["total_jobs"], 0)

    @override_settings(DEBUG=False)
    def test_seed_refuses_to_run_in_production(self):
        with self.assertRaises(CommandError):
            call_command("seed_demo")
