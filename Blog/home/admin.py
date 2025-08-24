from django.contrib import admin
from home.models import Blog, Category
# Register your models here.

class Blogadmin(admin.ModelAdmin):
    list_display = ['user','title','description','category','tags','read_time','created_at']

admin.site.register(Blog,Blogadmin)
admin.site.register(Category)