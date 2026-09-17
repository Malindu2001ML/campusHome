from rest_framework import serializers
from .models import Conversation, Message
from authentication.models import User


class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(
        source='sender.username',
        read_only=True
    )
    is_me = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = [
            'id',
            'sender_name',
            'content',
            'created_at',
            'is_read',
            'is_me',
        ]

    def get_is_me(self, obj):
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            return obj.sender == request.user
        return False


class ConversationSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(
        source='student.username',
        read_only=True
    )
    landlord_name = serializers.CharField(
        source='landlord.username',
        read_only=True
    )
    last_message = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = [
            'id',
            'student_name',
            'landlord_name',
            'last_message',
            'created_at',
        ]

    def get_last_message(self, obj):
        last = obj.messages.order_by('-created_at').first()
        if last:
            return {
                'content': last.content,
                'created_at': last.created_at,
            }
        return None