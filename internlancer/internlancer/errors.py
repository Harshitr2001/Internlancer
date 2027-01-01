"""Every API error has the same shape: {"error": "text for people", "fields": {...}}."""

from django.http import JsonResponse
from rest_framework.exceptions import ValidationError
from rest_framework.settings import api_settings
from rest_framework.views import exception_handler as drf_exception_handler


def exception_handler(exc, context):
    response = drf_exception_handler(exc, context)
    if response is None:
        return None

    if isinstance(exc, ValidationError) and isinstance(response.data, dict):
        fields = {name: _first_message(errors) for name, errors in response.data.items()}
        general = fields.pop(api_settings.NON_FIELD_ERRORS_KEY, None)
        response.data = {"error": general or "Please check the form.", "fields": fields}
    elif isinstance(response.data, list):
        response.data = {"error": _first_message(response.data)}
    else:
        response.data = {"error": str(response.data.get("detail", "Something went wrong."))}
    return response


def _first_message(errors):
    while isinstance(errors, (list, dict)) and errors:
        errors = errors[0] if isinstance(errors, list) else next(iter(errors.values()))
    return str(errors)


def not_found(request, exception):
    return JsonResponse({"error": "Not found."}, status=404)


def server_error(request):
    return JsonResponse({"error": "Something went wrong on the server."}, status=500)
