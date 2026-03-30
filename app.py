from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from database import db, init_db
import jwt
import datetime
from functools import wraps
from flask_migrate import Migrate
import os
from werkzeug.utils import secure_filename

# Import ALL models including Wishlist and Review to ensure they are recognized
from models import Book, Order, OrderItem, User, Review, Wishlist 

app = Flask(__name__)

# --- CONFIGURATION ---
app.config['SECRET_KEY'] = 'your_super_secret_key_123'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Enable CORS so your React frontend can talk to this backend
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

# Create an Upload Folder inside the static directory to store Images and PDFs
UPLOAD_FOLDER = os.path.join(os.getcwd(), 'static', 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

init_db(app)
migrate = Migrate(app, db)

# --- HELPER: Token Required Decorator ---
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        # Allow the browser's CORS preflight 'OPTIONS' request to pass without a token
        if request.method == 'OPTIONS':
            return jsonify({'message': 'Preflight OK'}), 200

        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        try:
            if "Bearer " in token:
                token = token.split(" ")[1]
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.get(data['user_id'])
            if not current_user:
                return jsonify({'message': 'User not found!'}), 401
        except Exception:
            return jsonify({'message': 'Invalid or expired token!'}), 401
        return f(current_user, *args, **kwargs)
    return decorated

# --- SERVE UPLOADED FILES ---
@app.route('/static/uploads/<filename>')
def serve_uploaded_file(filename):
    # This securely serves the images and PDFs you upload
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)


# --- BOOK & SHOP ROUTES ---
@app.route('/api/books', methods=['GET'])
def get_books():
    search_query = request.args.get('search', '')
    category_filter = request.args.get('category', '')
    query = Book.query
    
    if search_query:
        query = query.filter(Book.title.ilike(f"%{search_query}%"))
    if category_filter and category_filter != 'All':
        query = query.filter(Book.category == category_filter)
        
    books = query.all()
    return jsonify([b.to_dict() for b in books])

@app.route('/api/books/<int:book_id>', methods=['GET'])
def get_book_detail(book_id):
    book = Book.query.get_or_404(book_id)
    return jsonify(book.to_dict())


# --- REVIEW ROUTES ---
@app.route('/api/books/<int:book_id>/reviews', methods=['GET', 'POST', 'OPTIONS'])
@token_required
def handle_reviews(current_user, book_id):
    if request.method == 'OPTIONS': 
        return jsonify({'message': 'OK'}), 200

    if request.method == 'GET':
        reviews = Review.query.filter_by(book_id=book_id).order_by(Review.id.desc()).all()
        return jsonify([rev.to_dict() for rev in reviews])
    
    if request.method == 'POST':
        data = request.json
        try:
            new_review = Review(
                book_id=book_id,
                user_id=current_user.id,        # ✨ THIS IS THE MISSING LINE!
                username=current_user.username,
                rating=int(data.get('rating', 5)),
                comment=data.get('comment', '')
            )
            db.session.add(new_review)
            db.session.commit()
            return jsonify(new_review.to_dict()), 201
        except Exception as e:
            db.session.rollback()
            return jsonify({"message": "Failed to add review", "error": str(e)}), 400

@app.route('/api/books/<int:book_id>/reviews/<int:review_id>', methods=['DELETE', 'OPTIONS'])
@token_required
def delete_review(current_user, book_id, review_id):
    if request.method == 'OPTIONS': 
        return jsonify({'message': 'OK'}), 200

    # Security Check: Only allow admins to delete reviews
    if not current_user.is_admin:
        return jsonify({"message": "Admin access required"}), 403

    review = Review.query.filter_by(id=review_id, book_id=book_id).first()
    if not review:
        return jsonify({"message": "Review not found"}), 404

    try:
        db.session.delete(review)
        db.session.commit()
        return jsonify({"message": "Review deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": "Error deleting review", "error": str(e)}), 500


# --- ORDER & CHECKOUT ROUTES ---
@app.route('/api/checkout', methods=['POST', 'OPTIONS'])
def checkout():
    if request.method == 'OPTIONS': return jsonify({'message': 'OK'}), 200
    data = request.json 
    token = request.headers.get('Authorization')
    user_id = None
    customer_name = data.get('customer', 'Guest')

    if token:
        try:
            if "Bearer " in token: 
                token = token.split(" ")[1]
            decoded = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            user_id = decoded['user_id']
            user = User.query.get(user_id)
            if user: customer_name = user.username
        except: pass 

    try:
        total = 0
        new_order = Order(customer_name=customer_name, total_price=0, user_id=user_id, status="Pending")
        db.session.add(new_order)
        db.session.flush() 

        for item in data['cart']:
            book = Book.query.get(item['id'])
            if book:
                qty = int(item.get('qty', 1))
                if book.stock >= qty:
                    book.stock -= qty
                    total += book.price * qty
                    db.session.add(OrderItem(order_id=new_order.id, book_id=book.id, quantity=qty))
                else:
                    db.session.rollback()
                    return jsonify({"message": f"Not enough stock for {book.title}"}), 400
        
        new_order.total_price = round(total, 2)
        db.session.commit()
        return jsonify({"message": "Order placed!", "order_id": new_order.id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@app.route('/api/my-orders', methods=['GET', 'OPTIONS'])
@token_required
def get_my_orders(current_user):
    orders = Order.query.filter_by(user_id=current_user.id).order_by(Order.date_ordered.desc()).all()
    return jsonify([o.to_dict() for o in orders])


# --- USER PROFILE ROUTE ---
@app.route('/api/profile', methods=['GET', 'PUT', 'OPTIONS'])
@token_required
def handle_profile(current_user):
    if request.method == 'GET':
        return jsonify(current_user.to_dict())
    if request.method == 'PUT':
        data = request.json
        current_user.address = data.get('address', current_user.address)
        if data.get('password') and data['password'].strip() != "":
            current_user.set_password(data['password'])
        db.session.commit()
        return jsonify({"message": "Profile updated successfully!"}), 200


# --- WISHLIST ROUTES ---
@app.route('/api/wishlist', methods=['GET', 'OPTIONS'])
@token_required
def get_wishlist(current_user):
    wishlist_items = Wishlist.query.filter_by(user_id=current_user.id).all()
    return jsonify([item.to_dict() for item in wishlist_items])

@app.route('/api/wishlist/toggle/<int:book_id>', methods=['POST', 'OPTIONS'])
@token_required
def toggle_wishlist(current_user, book_id):
    item = Wishlist.query.filter_by(user_id=current_user.id, book_id=book_id).first()
    
    if item:
        db.session.delete(item)
        db.session.commit()
        return jsonify({"message": "Removed from wishlist", "in_wishlist": False}), 200
    else:
        new_wish = Wishlist(user_id=current_user.id, book_id=book_id)
        db.session.add(new_wish)
        db.session.commit()
        return jsonify({"message": "Added to wishlist", "in_wishlist": True}), 201


# --- AUTHENTICATION ROUTES ---
@app.route('/api/register', methods=['POST', 'OPTIONS'])
def register():
    if request.method == 'OPTIONS': return jsonify({'message': 'OK'}), 200
    data = request.json
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'message': 'Username already exists'}), 400
    
    new_user = User(username=data['username'], is_admin=False)
    new_user.set_password(data['password'])
    db.session.add(new_user)
    db.session.commit()
    return jsonify({'message': 'Account created successfully!'}), 201

@app.route('/api/login', methods=['POST', 'OPTIONS'])
def login():
    if request.method == 'OPTIONS': return jsonify({'message': 'OK'}), 200
    data = request.json
    user = User.query.filter_by(username=data['username']).first()
    if user and user.check_password(data['password']):
        token = jwt.encode({
            'user_id': user.id,
            'is_admin': user.is_admin,
            'iat': datetime.datetime.utcnow(),
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm="HS256")
        return jsonify({
            'token': token, 
            'is_admin': user.is_admin,
            'username': user.username
        })
    return jsonify({'message': 'Invalid username or password'}), 401


# --- ADMIN ROUTES ---
@app.route('/api/admin/sales-report', methods=['GET', 'OPTIONS'])
@token_required
def get_sales(current_user):
    if not current_user.is_admin: return jsonify({"error": "Unauthorized"}), 403
    orders = Order.query.order_by(Order.date_ordered.desc()).all()
    return jsonify([o.to_dict() for o in orders])

@app.route('/api/admin/add-book', methods=['POST', 'OPTIONS'])
@token_required
def admin_add_book(current_user):
    if not current_user.is_admin: return jsonify({"error": "Unauthorized"}), 403
    
    try:
        title = request.form.get('title')
        author = request.form.get('author')
        price = float(request.form.get('price', 0))
        category = request.form.get('category', 'General')
        stock = int(request.form.get('stock', 10))
        description = request.form.get('description', '')

        image_url = ""
        pdf_url = ""

        if 'image' in request.files:
            img_file = request.files['image']
            if img_file.filename:
                filename = secure_filename(img_file.filename)
                img_file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
                image_url = f"http://127.0.0.1:5000/static/uploads/{filename}"
        else:
            image_url = request.form.get('image_url', '')

        if 'pdf' in request.files:
            pdf_file = request.files['pdf']
            if pdf_file.filename:
                filename = secure_filename(pdf_file.filename)
                pdf_file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
                pdf_url = f"http://127.0.0.1:5000/static/uploads/{filename}"
        else:
            pdf_url = request.form.get('pdf_url', '')

        new_book = Book(
            title=title, author=author, price=price,
            category=category, stock=stock,
            image_url=image_url, pdf_url=pdf_url, description=description
        )
        db.session.add(new_book)
        db.session.commit()
        return jsonify({"message": "Book added successfully!"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/api/admin/edit-book/<int:book_id>', methods=['PUT', 'OPTIONS'])
@token_required
def admin_edit_book(current_user, book_id):
    if not current_user.is_admin: return jsonify({"error": "Unauthorized"}), 403
    book = Book.query.get_or_404(book_id)
    
    try:
        if request.form or request.files:
            book.title = request.form.get('title', book.title)
            book.author = request.form.get('author', book.author)
            book.price = float(request.form.get('price', book.price))
            book.category = request.form.get('category', book.category)
            book.stock = int(request.form.get('stock', book.stock))
            book.description = request.form.get('description', book.description)

            if 'image' in request.files:
                img_file = request.files['image']
                if img_file.filename:
                    filename = secure_filename(img_file.filename)
                    img_file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
                    book.image_url = f"http://127.0.0.1:5000/static/uploads/{filename}"
            elif request.form.get('image_url'):
                book.image_url = request.form.get('image_url')

            if 'pdf' in request.files:
                pdf_file = request.files['pdf']
                if pdf_file.filename:
                    filename = secure_filename(pdf_file.filename)
                    pdf_file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
                    book.pdf_url = f"http://127.0.0.1:5000/static/uploads/{filename}"
            elif request.form.get('pdf_url'):
                book.pdf_url = request.form.get('pdf_url')

        elif request.is_json:
            data = request.json
            book.title = data.get('title', book.title)
            book.author = data.get('author', book.author)
            book.price = float(data.get('price', book.price))
            book.category = data.get('category', book.category)
            book.stock = int(data.get('stock', book.stock))
            book.image_url = data.get('image_url', book.image_url)
            book.pdf_url = data.get('pdf_url', book.pdf_url)
            book.description = data.get('description', book.description)

        db.session.commit()
        return jsonify({"message": "Book updated successfully!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/api/admin/delete-book/<int:book_id>', methods=['DELETE', 'OPTIONS'])
@token_required
def admin_delete_book(current_user, book_id):
    if not current_user.is_admin: return jsonify({"error": "Unauthorized"}), 403
    book = Book.query.get(book_id)
    if book:
        db.session.delete(book)
        db.session.commit()
    return jsonify({"message": "Book deleted!"})

@app.route('/api/admin/order/<int:order_id>/status', methods=['PUT', 'OPTIONS'])
@token_required
def update_order_status(current_user, order_id):
    if not current_user.is_admin: return jsonify({"error": "Unauthorized"}), 403
    order = Order.query.get_or_404(order_id)
    order.status = request.json.get('status', order.status)
    db.session.commit()
    return jsonify({"message": "Status updated successfully", "status": order.status}), 200

@app.route('/api/admin/users', methods=['GET', 'OPTIONS'])
@token_required
def get_users(current_user):
    if not current_user.is_admin: return jsonify({"error": "Unauthorized"}), 403
    users = User.query.all()
    return jsonify([u.to_dict() for u in users])

@app.route('/api/admin/users/<int:user_id>/promote', methods=['PUT', 'OPTIONS'])
@token_required
def promote_user(current_user, user_id):
    if not current_user.is_admin: return jsonify({"error": "Unauthorized"}), 403
    user = User.query.get_or_404(user_id)
    user.is_admin = not user.is_admin
    db.session.commit()
    return jsonify({"message": "User role updated"})

@app.route('/api/admin/users/<int:user_id>', methods=['DELETE', 'OPTIONS'])
@token_required
def delete_user(current_user, user_id):
    if not current_user.is_admin: return jsonify({"error": "Unauthorized"}), 403
    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "User deleted"})


# --- MAIN BLOCK: Database Creation & Seeding ---
if __name__ == '__main__':
    with app.app_context():
        # 1. Create all tables
        db.create_all()
        
        # 2. Check for Default Admin
        admin_exists = User.query.filter_by(username='admin').first()
        if not admin_exists:
            print("Creating default admin account...")
            default_admin = User(username='admin', is_admin=True)
            default_admin.set_password('admin123')
            db.session.add(default_admin)
            db.session.commit()
            print(">>> Admin 'admin' created with 'admin123'")

        # 3. Check for Default Books (Seed Data)
        if not Book.query.first():
            print("Adding sample books...")
            db.session.add_all([
                Book(title="Python Crash Course", author="Eric Matthes", price=29.99, category="Programming", stock=15),
                Book(title="Atomic Habits", author="James Clear", price=18.50, category="Self-Help", stock=20),
                Book(title="The Hobbit", author="J.R.R. Tolkien", price=12.99, category="Fantasy", stock=5)
            ])
            db.session.commit()
            print(">>> Books seeded successfully.")

    # Start Flask Server
    app.run(debug=True, port=5000)