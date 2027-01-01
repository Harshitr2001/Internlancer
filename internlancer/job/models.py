from datetime import timedelta

from django.contrib.auth.models import User
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone


class JobType(models.TextChoices):
    PERMANENT = "Permanent", "Permanent"
    INTERNSHIP = "Internship", "Internship"
    FREELANCING = "Freelancing", "Freelancing"


class Education(models.TextChoices):
    BACHELORS = "Bachelors", "Bachelors"
    MASTERS = "Masters", "Masters"
    PHD = "Phd", "PhD"


class Industry(models.TextChoices):
    BUSINESS = "Business", "Business"
    IT = "Information Technology", "Information Technology"
    BANKING = "Banking", "Banking"
    EDUCATION = "Education", "Education"
    TELECOMMUNICATION = "Telecommunication", "Telecommunication"
    OTHERS = "Others", "Others"


class Experience(models.TextChoices):
    NONE = "No Experience", "No experience"
    ONE_YEAR = "1 Year", "1 year"
    TWO_YEARS = "2 Years", "2 years"
    FIVE_YEARS_PLUS = "5 Years above", "5 years or more"


def default_last_date():
    return timezone.now() + timedelta(days=5)


class Job(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    title = models.CharField(max_length=200, null=True)
    description = models.TextField(null=True)
    email = models.EmailField(null=True)
    company = models.CharField(max_length=100, null=True)
    address = models.CharField(max_length=100, null=True)
    jobType = models.CharField(max_length=100, choices=JobType, default=JobType.PERMANENT)
    education = models.CharField(max_length=100, choices=Education, default=Education.BACHELORS)
    industry = models.CharField(max_length=30, choices=Industry, default=Industry.IT)
    experience = models.CharField(max_length=30, choices=Experience, default=Experience.NONE)
    salary = models.IntegerField(
        default=1, validators=[MinValueValidator(1), MaxValueValidator(10_000_000)]
    )
    positions = models.IntegerField(
        default=1, validators=[MinValueValidator(1), MaxValueValidator(10_000)]
    )
    lastDate = models.DateTimeField(default=default_last_date)
    createdAt = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-createdAt", "-id"]

    def __str__(self):
        return f"{self.title} at {self.company}"

    @property
    def is_closed(self):
        return self.lastDate < timezone.now()


class CandidatesApplied(models.Model):
    """One application. It keeps the resume that was current when the person applied."""

    job = models.ForeignKey(Job, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    resume = models.CharField(max_length=200)
    appliedAt = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-appliedAt", "-id"]
        verbose_name = "application"

    def __str__(self):
        return f"{self.user} applied to {self.job}"
