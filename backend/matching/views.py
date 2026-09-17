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
        try:
            profile = RoommateProfile.objects.get(student=request.user)
            serializer = RoommateProfileSerializer(profile, data=request.data)
        except RoommateProfile.DoesNotExist:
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
        all_profiles = RoommateProfile.objects.exclude(student=request.user).filter(is_visible=True)
        
        scored_matches = []
        for p in all_profiles:
            score = 0
            
            # Priority 1 & 2 (Academics & Location): max 40 points
            if p.campus == profile.campus:
                if p.course == profile.course:
                    score += 40
                else:
                    score += 20
            
            # Priority 3 (Budget): max 30 points
            if p.budget_min <= profile.budget_max and p.budget_max >= profile.budget_min:
                score += 30
            
            # Priority 4 (Lifestyle): max 30 points
            if p.sleep_time == profile.sleep_time:
                score += 10
            if p.cleanliness == profile.cleanliness:
                score += 10
            if p.is_smoker == profile.is_smoker:
                score += 10
            
            p.match_score = score
            scored_matches.append(p)
            
        scored_matches.sort(key=lambda x: x.match_score, reverse=True)

        serializer = RoommateProfileSerializer(scored_matches, many=True)
        return Response({
            'total_matches': len(scored_matches),
            'matches': serializer.data
        })