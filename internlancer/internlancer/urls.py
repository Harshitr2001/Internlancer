from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("account.urls")),
    path("api/", include("job.urls")),
]

handler404 = "internlancer.errors.not_found"
handler500 = "internlancer.errors.server_error"
