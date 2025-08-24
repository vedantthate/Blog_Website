from django.db import models
import uuid
from django.contrib.auth.models import User

# Create your models here.
class Basemodel(models.Model):
    uid = models.UUIDField(primary_key=True,editable=False,default=uuid.uuid4)
    created_at = models.DateField(auto_now_add=True,null=True, blank=True)
    updated_at = models.DateField(auto_now_add=True,null=True, blank=True)
    
    class Meta:
        abstract=True
    
class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    is_active = models.BooleanField(default=True)
    
    def __str__(self):
        return self.name  
    
class Blog(Basemodel):
    user = models.ForeignKey(User,on_delete=models.CASCADE,related_name="blogs")
    title = models.CharField(max_length=500)
    description = models.CharField(max_length=1000, blank=True, null=True)  
    blog_text = models.TextField()
    category = models.ForeignKey(Category,on_delete=models.CASCADE,related_name="blogs_category", blank=True, null=True)
    tags = models.CharField(max_length=255, blank=True, null=True, help_text="Comma separated tags")
    blog_image = models.ImageField(upload_to="blogimages")
    read_time = models.CharField(max_length=50, blank=True, null=True)
    likes_count = models.PositiveIntegerField(default=0)
    comments_count = models.PositiveIntegerField(default=0)
    
    
    