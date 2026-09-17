from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .models import Property, PropertyImage
from .serializers import PropertySerializer, PropertyImageSerializer


class PropertyListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        # Filters
        queryset = Property.objects.filter(status='approved')

        min_rent = request.query_params.get('min_rent')
        max_rent = request.query_params.get('max_rent')
        distance = request.query_params.get('distance')
        has_wifi = request.query_params.get('wifi')
        has_parking = request.query_params.get('parking')
        has_water = request.query_params.get('water')
        location = request.query_params.get('location')

        if min_rent:
            queryset = queryset.filter(rent_price__gte=min_rent)
        if max_rent:
            queryset = queryset.filter(rent_price__lte=max_rent)
        if distance:
            queryset = queryset.filter(distance_km__lte=distance)
        if has_wifi:
            queryset = queryset.filter(has_wifi=True)
        if has_parking:
            queryset = queryset.filter(has_parking=True)
        if has_water:
            queryset = queryset.filter(has_water=True)
        if location:
            queryset = queryset.filter(location__icontains=location)

        serializer = PropertySerializer(queryset, many=True)
        return Response(serializer.data)


class PropertyDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            property = Property.objects.get(pk=pk, status='approved')
            serializer = PropertySerializer(property)
            return Response(serializer.data)
        except Property.DoesNotExist:
            return Response(
                {'error': 'Property not found'},
                status=status.HTTP_404_NOT_FOUND
            )


class PropertyCreateView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def post(self, request):
        if request.user.role != 'landlord':
            return Response(
                {'error': 'Only landlords can create properties'},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = PropertySerializer(data=request.data)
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


class PropertyImageUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, pk):
        try:
            property = Property.objects.get(
                pk=pk,
                landlord=request.user
            )
            images = request.FILES.getlist('images')
            uploaded = []
            for image in images:
                img = PropertyImage.objects.create(
                    property=property,
                    image=image
                )
                uploaded.append(PropertyImageSerializer(img).data)
            return Response(uploaded, status=status.HTTP_201_CREATED)
        except Property.DoesNotExist:
            return Response(
                {'error': 'Property not found'},
                status=status.HTTP_404_NOT_FOUND
            )