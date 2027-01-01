from django.db import transaction
from django.db.models import Avg, Count, Max, Min
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import SAFE_METHODS, AllowAny, BasePermission
from rest_framework.permissions import IsAuthenticatedOrReadOnly as LoginToWrite
from rest_framework.response import Response
from rest_framework.views import APIView

from account.resumes import resume_response

from .filters import JobFilter
from .models import CandidatesApplied, Job
from .serializers import CandidateSerializer, JobSerializer, MyApplicationSerializer


class IsOwnerOrReadOnly(BasePermission):
    message = "Only the person who posted this job can change it."

    def has_object_permission(self, request, view, job):
        return request.method in SAFE_METHODS or job.user_id == request.user.id


class JobPagination(PageNumberPagination):
    page_size = 6

    def get_paginated_response(self, data):
        return Response(
            {
                "count": self.page.paginator.count,
                "pages": self.page.paginator.num_pages,
                "page": self.page.number,
                "jobs": data,
            }
        )


class JobListView(generics.ListCreateAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    permission_classes = [LoginToWrite]
    pagination_class = JobPagination
    filter_backends = [DjangoFilterBackend]
    filterset_class = JobFilter

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class JobDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    permission_classes = [LoginToWrite, IsOwnerOrReadOnly]

    def retrieve(self, request, *args, **kwargs):
        job = self.get_object()
        applications = job.candidatesapplied_set
        user_id = request.user.id
        return Response(
            {
                "job": self.get_serializer(job).data,
                "candidates": applications.count(),
                "isOwner": user_id is not None and job.user_id == user_id,
                "hasApplied": user_id is not None and applications.filter(user=user_id).exists(),
            }
        )


class ApplyView(APIView):
    @transaction.atomic
    def post(self, request, pk):
        # Locking the job stops two quick clicks from creating two applications.
        job = get_object_or_404(Job.objects.select_for_update(), id=pk)
        resume = request.user.userprofile.resume

        if job.user_id == request.user.id:
            raise ValidationError(["You cannot apply to your own job."])
        if job.is_closed:
            raise ValidationError(["This job no longer accepts applications."])
        if job.candidatesapplied_set.filter(user=request.user).exists():
            raise ValidationError(["You have already applied to this job."])
        if not resume:
            raise ValidationError(["Please upload your resume before you apply."])

        CandidatesApplied.objects.create(job=job, user=request.user, resume=resume.name)
        return Response(status=status.HTTP_201_CREATED)


class CandidateListView(generics.ListAPIView):
    serializer_class = CandidateSerializer

    def get_queryset(self):
        job = get_object_or_404(Job, id=self.kwargs["pk"], user=self.request.user)
        return job.candidatesapplied_set.select_related("user")


class CandidateResumeView(APIView):
    """Only the employer who received the application can download its resume."""

    def get(self, request, pk):
        application = get_object_or_404(CandidatesApplied, id=pk, job__user=request.user)
        return resume_response(application.resume)


class MyJobListView(generics.ListAPIView):
    serializer_class = JobSerializer

    def get_queryset(self):
        return Job.objects.filter(user=self.request.user)


class MyApplicationListView(generics.ListAPIView):
    serializer_class = MyApplicationSerializer

    def get_queryset(self):
        return CandidatesApplied.objects.filter(user=self.request.user).select_related("job")


class TopicStatsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, topic):
        return Response(
            Job.objects.filter(title__icontains=topic).aggregate(
                total_jobs=Count("id"),
                avg_positions=Avg("positions"),
                avg_salary=Avg("salary"),
                min_salary=Min("salary"),
                max_salary=Max("salary"),
            )
        )
