from database import db
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    author = db.Column(db.String(200), nullable=False)
    price = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(100), default="General")
    stock = db.Column(db.Integer, default=10)
    image_url = db.Column(db.String(500), default="https://via.placeholder.com/150?text=No+Cover")
    description = db.Column(db.Text, default="")
    pdf_url = db.Column(db.String(500), nullable=True) 

    # Added a relationship to delete reviews if a book is deleted
    reviews = db.relationship('Review', backref='book', cascade="all, delete-orphan", lazy=True)

    def to_dict(self):
        # 1. Fetch all reviews for this specific book
        from models import Review # Ensure Review is imported if not already at the top
        reviews = Review.query.filter_by(book_id=self.id).all()
        
        # 2. Calculate the average safely (avoiding division by zero)
        if len(reviews) > 0:
            avg = sum(r.rating for r in reviews) / len(reviews)
            average_rating = round(avg, 1) # Rounds to 4.8, 3.5, etc.
        else:
            average_rating = 0.0

        return {
            'id': self.id,
            'title': self.title,
            'author': self.author,
            'price': self.price,
            'category': self.category,
            'stock': self.stock,
            'image_url': self.image_url,
            'pdf_url': self.pdf_url,
            'description': self.description,
            # ✨ We are now sending the math directly to React!
            'average_rating': average_rating,
            'review_count': len(reviews)
        }

class Order(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    customer_name = db.Column(db.String(100))
    total_price = db.Column(db.Float)
    date_ordered = db.Column(db.DateTime, default=datetime.utcnow)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    status = db.Column(db.String(50), default="Pending")
    
    items = db.relationship('OrderItem', backref='order', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "customer": self.customer_name,
            "total": round(self.total_price, 2), # Keep prices clean
            "date": self.date_ordered.strftime("%Y-%m-%d %H:%M:%S"),
            "status": self.status,
            "items": [
                {
                    "book_id": item.book_id,
                    "title": item.book.title if item.book else "Deleted Book",
                    "quantity": item.quantity,
                    "price": item.book.price if item.book else 0,
                    "pdf_url": item.book.pdf_url if item.book else "" # Added so users can download from order history
                } for item in self.items
            ]
        }

class OrderItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('order.id'), nullable=False)
    book_id = db.Column(db.Integer, db.ForeignKey('book.id'), nullable=True) 
    quantity = db.Column(db.Integer, nullable=False)
    book = db.relationship('Book')

class Wishlist(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    book_id = db.Column(db.Integer, db.ForeignKey('book.id'), nullable=False)
    book = db.relationship('Book')

    def to_dict(self):
        return {
            "id": self.id,
            "book": self.book.to_dict() if self.book else None
        }

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False) # Increased length for modern hashes
    is_admin = db.Column(db.Boolean, default=False)
    address = db.Column(db.String(255), default="") 

    # Link user to their orders and reviews
    orders = db.relationship('Order', backref='user', lazy=True)
    reviews = db.relationship('Review', backref='user_ref', lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            "id": self.id,
            "username": self.username,
            "is_admin": self.is_admin,
            "address": self.address
        }

class Review(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    book_id = db.Column(db.Integer, db.ForeignKey('book.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    username = db.Column(db.String(80))
    rating = db.Column(db.Integer, default=5)
    comment = db.Column(db.Text)
    date_posted = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "book_id": self.book_id,
            "username": self.username,
            "rating": self.rating,
            "comment": self.comment,
            "date_posted": self.date_posted.strftime("%Y-%m-%d %H:%M")
        }