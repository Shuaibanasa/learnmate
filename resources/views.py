
from django.db.models import Q
from django.http import JsonResponse
from django.shortcuts import render

from .models import Resource


def resource_list(request):
    resources = Resource.objects.all()

    query = request.GET.get('q', '').strip()
    category = request.GET.get('category', '').strip()
    level = request.GET.get('level', '').strip()

    # Search title, description and category together.
    search_filter = Q()

    if query:
        search_filter |= (
            Q(title__icontains=query)
            | Q(description__icontains=query)
            | Q(category__icontains=query)
        )

    if category:
        search_filter |= Q(category__icontains=category)

    if search_filter:
        resources = resources.filter(search_filter)

    if level:
        resources = resources.filter(level__iexact=level)

    data = list(
        resources.distinct().values(
            'title',
            'description',
            'category',
            'level',
            'url'
        )[:20]
    )

    return JsonResponse({'resources': data})


def home(request):
    resources = Resource.objects.all()
    return render(request, 'home.html', {'resources': resources})
