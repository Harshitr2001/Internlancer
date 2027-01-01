from django.contrib import admin

from .models import UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    # The file is left out because its storage link would skip the access checks in the API.
    fields = ["user"]
    search_fields = ["user__email"]
