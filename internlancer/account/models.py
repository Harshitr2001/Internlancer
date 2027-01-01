import uuid

from django.contrib.auth.models import User
from django.db import models


def resume_path(instance, filename):
    """Use a random name, so that a resume address cannot be guessed."""
    return f"resumes/{uuid.uuid4()}.pdf"


class UserProfile(models.Model):
    user = models.OneToOneField(User, related_name="userprofile", on_delete=models.CASCADE)
    resume = models.FileField(null=True, blank=True, upload_to=resume_path)

    def __str__(self):
        return self.user.username
