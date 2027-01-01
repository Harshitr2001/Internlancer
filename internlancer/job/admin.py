from django.contrib import admin

from .models import CandidatesApplied, Job


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ["title", "company", "jobType", "salary", "lastDate", "user"]
    list_filter = ["jobType", "industry", "experience"]
    search_fields = ["title", "company", "address"]


@admin.register(CandidatesApplied)
class CandidatesAppliedAdmin(admin.ModelAdmin):
    list_display = ["job", "user", "appliedAt"]
    readonly_fields = ["resume"]
