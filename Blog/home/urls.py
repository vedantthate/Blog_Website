from django.urls import path
from home.views import BlogApiView ,get_data, active_categories, blogs_by_category, all_categories, get_stats, ViewBlogAPI

urlpatterns = [
    path('blogs/',BlogApiView.as_view()),
    path('<uuid:uid>/', BlogApiView.as_view(), name="delete-blog"),
    path('get-data/',get_data),
    path('categories/active/', active_categories, name='active_categories'),
    path('categories/', all_categories, name='all_categories'),
    path('blogs/category/<int:category_id>/', blogs_by_category, name='blogs_by_category'),
    path('stats/',get_stats),
    path('view/blog/<uuid:uid>/', ViewBlogAPI.as_view()),
]
