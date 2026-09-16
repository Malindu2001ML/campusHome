from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import RoommateProfile
from .serializers import RoommateProfileSerializer


class RoommateProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'student':
            return Response(
                {'error': 'Only students can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            profile = RoommateProfile.objects.get(student=request.user)
            serializer = RoommateProfileSerializer(profile)
            return Response(serializer.data)
        except RoommateProfile.DoesNotExist:
            return Response(
                {'error': 'Profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    def post(self, request):
        if request.user.role != 'student':
            return Response(
                {'error': 'Only students can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        serializer = RoommateProfileSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(student=request.user)
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class RoommateMatchView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'student':
            return Response(
                {'error': 'Only students can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            profile = RoommateProfile.objects.get(student=request.user)
        except RoommateProfile.DoesNotExist:
            return Response(
                {'error': 'Create your roommate profile first'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Matching Algorithm
        matches = RoommateProfile.objects.exclude(
            student=request.user
        ).filter(
            budget_min__lte=profile.budget_max,
            budget_max__gte=profile.budget_min,
            sleep_time=profile.sleep_time,
            cleanliness=profile.cleanliness,
        )

        serializer = RoommateProfileSerializer(matches, many=True)
        return Response({
            'total_matches': matches.count(),
            'matches': serializer.data
        })