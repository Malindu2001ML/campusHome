from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import AuditLog
from .serializers import (
    AuditLogSerializer,
    PropertyModerationSerializer,
    DocumentModerationSerializer,
    UserModerationSerializer
)
from properties.models import Property
from landlords.models import VerificationDocument
from authentication.models import User


class AdminPropertyListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Only admins can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        properties = Property.objects.all().order_by('-created_at')
        serializer = PropertyModerationSerializer(properties, many=True)
        return Response(serializer.data)


class AdminPropertyApprovalView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Only admins can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            property = Property.objects.get(pk=pk)
            action = request.data.get('action')

            if action == 'approve':
                property.status = 'approved'
                log_action = 'approve_property'
            elif action == 'reject':
                property.status = 'rejected'
                log_action = 'reject_property'
            else:
                return Response(
                    {'error': 'Invalid action'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            property.save()

            # Audit Log
            AuditLog.objects.create(
                admin=request.user,
                action=log_action,
                description=f"Property '{property.title}' {action}d"
            )

            return Response({
                'message': f'Property {action}d successfully',
                'status': property.status
            })
        except Property.DoesNotExist:
            return Response(
                {'error': 'Property not found'},
                status=status.HTTP_404_NOT_FOUND
            )


class AdminDocumentListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Only admins can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        documents = VerificationDocument.objects.all()
        serializer = DocumentModerationSerializer(documents, many=True)
        return Response(serializer.data)


class AdminDocumentApprovalView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Only admins can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            document = VerificationDocument.objects.get(pk=pk)
            action = request.data.get('action')

            if action == 'approve':
                document.is_approved = True
                log_action = 'approve_document'
            elif action == 'reject':
                document.is_approved = False
                log_action = 'reject_document'
            else:
                return Response(
                    {'error': 'Invalid action'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            document.save()

            # Audit Log
            AuditLog.objects.create(
                admin=request.user,
                action=log_action,
                description=f"Document '{document.doc_type}' {action}d"
            )

            return Response({
                'message': f'Document {action}d successfully',
                'is_approved': document.is_approved
            })
        except VerificationDocument.DoesNotExist:
            return Response(
                {'error': 'Document not found'},
                status=status.HTTP_404_NOT_FOUND
            )


class AdminUserListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Only admins can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        users = User.objects.all()
        serializer = UserModerationSerializer(users, many=True)
        return Response(serializer.data)


class AdminUserBanView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Only admins can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            user = User.objects.get(pk=pk)
            action = request.data.get('action')

            if action == 'ban':
                user.is_active = False
            elif action == 'unban':
                user.is_active = True
            else:
                return Response(
                    {'error': 'Invalid action'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            user.save()

            AuditLog.objects.create(
                admin=request.user,
                action='ban_user',
                description=f"User '{user.username}' {action}ned"
            )

            return Response({
                'message': f'User {action}ned successfully',
                'is_active': user.is_active
            })
        except User.DoesNotExist:
            return Response(
                {'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )


class AdminAuditLogView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Only admins can access this'},
                status=status.HTTP_403_FORBIDDEN
            )
        logs = AuditLog.objects.all().order_by('-created_at')
        serializer = AuditLogSerializer(logs, many=True)
        return Response(serializer.data)