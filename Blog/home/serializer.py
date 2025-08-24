from rest_framework import serializers
from django.contrib.auth.models import User
from home.models import Blog, Category

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name']



class CategorySerializer(serializers.ModelSerializer):
    blog_count = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Category
        fields = ['id', 'name','blog_count']
           

class Blogserializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)  
    category = CategorySerializer(read_only=True) 

    class Meta:
        model = Blog
        fields = ['uid', 'user', 'title', 'description', 'blog_text', 'category', 'tags', 'read_time', 'likes_count', 'comments_count',
                  'blog_image', 'created_at', 'updated_at']
    
    def to_representation(self, instance):
        rep = super().to_representation(instance)
        rep['category'] = CategorySerializer(instance.category).data
        return rep
        
        
class StatSerializer(serializers.Serializer):
    count_categories = serializers.SerializerMethodField()
    count_blogs = serializers.SerializerMethodField()
    total_likes = serializers.SerializerMethodField()
    
        
    def get_count_blogs(self, obj):
        return Blog.objects.count()
    
    def get_count_categories(self,obj):
        return Category.objects.count()

    def get_total_likes(self, obj):
        # total = 0
        # for blog in obj.blogs.all():
        #     total += blog.likes_count
        # return total
        
        # return sum(blogs.like_count for blogs in obj.blogs.all())
        from django.db.models import Sum
        return Blog.objects.aggregate(total=Sum('likes_count'))['total'] or 0
