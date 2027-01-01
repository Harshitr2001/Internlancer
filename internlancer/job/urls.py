from django.urls import path

from . import views

urlpatterns = [
    path("jobs", views.JobListView.as_view(), name="jobs"),
    path("jobs/<int:pk>", views.JobDetailView.as_view(), name="job"),
    path("jobs/<int:pk>/apply", views.ApplyView.as_view(), name="apply"),
    path("jobs/<int:pk>/candidates", views.CandidateListView.as_view(), name="candidates"),
    path("applications/<int:pk>/resume", views.CandidateResumeView.as_view(), name="resume"),
    path("me/jobs", views.MyJobListView.as_view(), name="my-jobs"),
    path("me/applications", views.MyApplicationListView.as_view(), name="my-applications"),
    path("stats/<path:topic>", views.TopicStatsView.as_view(), name="stats"),
]
