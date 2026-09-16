from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from .models import LandlordProfile, VerificationDocument
from .serializers import LandlordProfileSerializer, VerificationDocumentSerializer
from properties.models import Property
from properties.serializers import PropertySerializer


class LandlordProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'landlord':
            return Response(
                {'error': 'Only landlords can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            profile = LandlordProfile.objects.get(landlord=request.user)
            serializer = LandlordProfileSerializer(profile)
            return Response(serializer.data)
        except LandlordProfile.DoesNotExist:
            return Response(
                {'error': 'Profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    def post(self, request):
        if request.user.role != 'landlord':
            return Response(
                {'error': 'Only landlords can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        serializer = LandlordProfileSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(landlord=request.user)
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class LandlordPropertyView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'landlord':
            return Response(
                {'error': 'Only landlords can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        properties = Property.objects.filter(landlord=request.user)
        serializer = PropertySerializer(properties, many=True)
        return Response(serializer.data)


class DocumentUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        if request.user.role != 'landlord':
            return Response(
                {'error': 'Only landlords can upload documents'},
                status=status.HTTP_403_FORBIDDEN
            )
        serializer = VerificationDocumentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(landlord=request.user)
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def get(self, request):
        if request.user.role != 'landlord':
            return Response(
                {'error': 'Only landlords can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        documents = VerificationDocument.objects.filter(
            landlord=request.user
        )
        serializer = VerificationDocumentSerializer(documents, many=True)
        return Response(serializer.data)