from django.utils import timezone
from rest_framework import serializers

from .models import CandidatesApplied, Job


class JobSerializer(serializers.ModelSerializer):
    isClosed = serializers.BooleanField(source="is_closed", read_only=True)

    class Meta:
        model = Job
        fields = [
            "id",
            "title",
            "description",
            "email",
            "company",
            "address",
            "jobType",
            "education",
            "industry",
            "experience",
            "salary",
            "positions",
            "lastDate",
            "createdAt",
            "isClosed",
        ]
        read_only_fields = ["createdAt"]
        extra_kwargs = {
            name: {"required": True, "allow_null": False, "allow_blank": False}
            for name in ("title", "description", "email", "company", "address")
        }

    def validate_lastDate(self, value):
        is_unchanged = self.instance and self.instance.lastDate == value
        if value < timezone.now() and not is_unchanged:
            raise serializers.ValidationError("The last date must be in the future.")
        return value


class MyApplicationSerializer(serializers.ModelSerializer):
    job = JobSerializer()

    class Meta:
        model = CandidatesApplied
        fields = ["id", "job", "appliedAt"]


class CandidateSerializer(serializers.ModelSerializer):
    """What an employer sees. The resume itself has its own endpoint with its own check."""

    name = serializers.SerializerMethodField()
    email = serializers.EmailField(source="user.email", default="")

    class Meta:
        model = CandidatesApplied
        fields = ["id", "name", "email", "appliedAt"]

    def get_name(self, application) -> str:
        if application.user is None:
            return "Deleted account"
        return application.user.get_full_name() or application.user.email
