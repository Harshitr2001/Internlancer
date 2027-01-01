from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainSerializer
from rest_framework_simplejwt.tokens import AccessToken

MAX_RESUME_BYTES = 4 * 1024 * 1024


class LoginSerializer(TokenObtainSerializer):
    """Return an access token. The email is the username, and its case does not matter."""

    token_class = AccessToken

    def validate(self, attrs):
        typed = attrs[self.username_field]
        if not User.objects.filter(username=typed).exists():
            match = User.objects.filter(username__iexact=typed).first()
            attrs[self.username_field] = match.username if match else typed
        super().validate(attrs)
        return {"access": str(self.get_token(self.user))}


class UserSerializer(serializers.ModelSerializer):
    hasResume = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["first_name", "last_name", "email", "hasResume"]

    def get_hasResume(self, user) -> bool:
        return bool(user.userprofile.resume)


class AccountSerializer(serializers.ModelSerializer):
    """Validate sign-up and profile changes. The password is optional when updating."""

    class Meta:
        model = User
        fields = ["first_name", "last_name", "email", "password"]
        extra_kwargs = {
            "first_name": {"required": True, "allow_blank": False},
            "last_name": {"required": True, "allow_blank": False},
            "email": {"required": True, "allow_blank": False, "max_length": 150},
            "password": {"write_only": True},
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance:
            self.fields["password"].required = False
            self.fields["password"].allow_blank = True

    def validate_email(self, value):
        email = value.lower()
        others = User.objects.exclude(pk=self.instance.pk if self.instance else None)
        if others.filter(username__iexact=email).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return email

    def validate(self, attrs):
        password = attrs.get("password")
        if password:
            person = User(**{key: value for key, value in attrs.items() if key != "password"})
            try:
                validate_password(password, person)
            except DjangoValidationError as error:
                raise serializers.ValidationError({"password": error.messages}) from error
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(username=validated_data["email"], **validated_data)

    def update(self, user, validated_data):
        password = validated_data.pop("password", "")
        for name, value in validated_data.items():
            setattr(user, name, value)
        user.username = user.email
        if password:
            user.set_password(password)
        user.save()
        return user


class ResumeSerializer(serializers.Serializer):
    resume = serializers.FileField(error_messages={"required": "Please choose a PDF file."})

    def validate_resume(self, file):
        if file.size > MAX_RESUME_BYTES:
            raise serializers.ValidationError("The file must be 4 MB or smaller.")
        is_pdf = file.name.lower().endswith(".pdf") and file.read(5) == b"%PDF-"
        file.seek(0)
        if not is_pdf:
            raise serializers.ValidationError("Please upload a PDF file.")
        return file
