from django.core.files.storage import default_storage
from django.http import FileResponse
from rest_framework.exceptions import NotFound


def resume_response(name):
    """Send a stored resume. Callers must check access first."""
    if not name:
        raise NotFound("No resume has been uploaded.")
    try:
        file = default_storage.open(name)
    except OSError as error:
        raise NotFound("This resume is no longer available.") from error
    return FileResponse(
        file, as_attachment=True, filename="resume.pdf", content_type="application/pdf"
    )
