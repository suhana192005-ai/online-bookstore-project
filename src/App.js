import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion'; 
import { 
  ShoppingCart, BookOpen, Trash2, PlusCircle, Search, LogIn, LogOut, User, 
  Image as ImageIcon, LayoutDashboard, Store, Tag, Clock, X, Star, Receipt, 
  Edit, Download, Heart, Settings, Users, Shield, Plus, Minus, 
  CheckCircle, AlertCircle, Sun, Moon, CreditCard, TrendingUp, AlertTriangle 
} from 'lucide-react';

// ✨ STATIC STARTER BOOKS MOVED HERE (Outside the App function to fix ESLint warnings)
const starterBooks = [
  {
    id: 101,
    title: "Romeo and Juliet",
    author: "William Shakespeare",
    category: "Romantic",
    price: 299,
    stock: 45,
    average_rating: 4.9,
    review_count: 1250,
    image_url: "https://images.unsplash.com/photo-1626618318255-0453e14312ce?q=80&w=800",
    pdf_url: "https://upload.wikimedia.org/wikipedia/commons/2/25/Romeo_and_Juliet.pdf", // Real Full PDF
    description: "The classic tragic romance by William Shakespeare. Read the full original manuscript right here in your browser."
  },
  {
    id: 102,
    title: "The Art of War",
    author: "Sun Tzu",
    category: "Business",
    price: 499,
    stock: 12,
    average_rating: 4.8,
    review_count: 856,
    image_url: "https://images.unsplash.com/photo-1528819622765-d6bcf132f793?q=80&w=800",
    pdf_url: "https://upload.wikimedia.org/wikipedia/commons/2/2a/The_Art_of_War.pdf", // Real Full PDF
    description: "An ancient Chinese military treatise dating from the Late Spring and Autumn Period. Highly applicable to modern business strategy."
  },
  {
    id: 103,
    title: "Frankenstein",
    author: "Mary Shelley",
    category: "Fiction",
    price: 349,
    stock: 0, // Set to 0 to show your nice "Out of Stock" UI!
    average_rating: 4.7,
    review_count: 642,
    image_url: "https://images.unsplash.com/photo-1614113489855-66422ad300a4?q=80&w=800",
    pdf_url: "https://upload.wikimedia.org/wikipedia/commons/b/b5/Frankenstein_or_The_Modern_Prometheus.pdf", // Real Full PDF
    description: "Mary Shelley's classic gothic science fiction novel about eccentric scientist Victor Frankenstein who creates a grotesque sapient creature."
  },
  {
    id: 104,
    title: "Meditations",
    author: "Marcus Aurelius",
    category: "Self-Help",
    price: 399,
    stock: 28,
    average_rating: 4.9,
    review_count: 934,
    image_url: "https://images.unsplash.com/photo-1560958189-130cb1017dfc?q=80&w=800",
    pdf_url: "https://upload.wikimedia.org/wikipedia/commons/2/21/The_Meditations_of_the_Emperor_Marcus_Antoninus.pdf", // Real Full PDF
    description: "A series of personal writings by Roman Emperor Marcus Aurelius recording his private notes to himself and ideas on Stoic philosophy."
  },
  {
    id: 105,
    title: "Python Data Science",
    author: "Dr. Sarah Analytics",
    category: "Programming",
    price: 899,
    stock: 15,
    average_rating: 4.8,
    review_count: 124,
    image_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800",
    pdf_url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", // Safe dummy for copyrighted tech books
    description: "Master machine learning, pandas, and neural networks with this comprehensive guide to data science in Python."
  },
  {
    id: 106,
    title: "Modern UI/UX Guidelines",
    author: "Elena Designer",
    category: "Design",
    price: 699,
    stock: 8,
    average_rating: 4.6,
    review_count: 89,
    image_url: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=800",
    pdf_url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", // Safe dummy
    description: "A visually stunning exploration of typography, color theory, and user psychology. Essential reading for digital artists."
  }
];

function App() {
  // --- STATE MANAGEMENT ---
  const [books, setBooks] = useState([]);
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('default'); 

  const [visibleCount, setVisibleCount] = useState(8); 

  const [orders, setOrders] = useState([]); 
  const [viewingOrder, setViewingOrder] = useState(null);
  const [userOrders, setUserOrders] = useState([]); 
  
  const [currentView, setCurrentView] = useState('landing');
  
  const [selectedBook, setSelectedBook] = useState(null); 
  const [selectedCategory, setSelectedCategory] = useState('All');
  const categories = ['All', 'Programming', 'Fiction', 'Self-Help', 'Business', 'Design','Romantic'];

  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      localStorage.removeItem('user');
      return null;
    }
  });
  
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [registerData, setRegisterData] = useState({ username: '', password: '' });
  const [isAdminView, setIsAdminView] = useState(false);
  
  const [newBook, setNewBook] = useState({ title: '', author: '', price: '', category: 'Programming', stock: 10, description: '' });
  const [editingBook, setEditingBook] = useState(null);

  const [wishlist, setWishlist] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [profileData, setProfileData] = useState({ address: '', password: '' });
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const [readingPdf, setReadingPdf] = useState(null);

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });

  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutAddress, setCheckoutAddress] = useState('');

  // --- EFFECTS & THEMES (UPDATED TO RED & BLACK NOIR) ---
  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    if (darkMode) document.body.classList.add('dark');
    else document.body.classList.remove('dark');
  }, [darkMode]);

  // ✨ GLOBAL RED & BLACK THEME OBJECT
  const theme = darkMode ? {
    bg: '#0a0000',           // Very dark red-tinted black
    card: '#140303',         // Slightly lighter red-black for cards
    text: '#f8fafc',
    textMuted: '#9ca3af',
    border: '#450a0a',       // Deep red border
    alertBg: '#2a0404',      // Warning background
    primary: '#dc2626',      // Brand Red
    primaryHover: '#b91c1c', // Darker Red for hover
    accent: '#ef4444',       // Bright Red Accent
  } : {
    bg: '#fcf8f8',           // Very light red-tinted white
    card: '#ffffff',         // Pure white cards
    text: '#1c1917',         // Deep brown-black text
    textMuted: '#78716c',
    border: '#fca5a5',       // Light red border
    alertBg: '#fef2f2',
    primary: '#dc2626',      // Brand Red
    primaryHover: '#b91c1c', 
    accent: '#991b1b',       // Dark Red Accent
  };

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => { setToast({ show: false, message: '', type: 'success' }); }, 3000);
  };

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // ✨ UPDATED API FETCH (FALLBACK TO REAL BOOKS IF BACKEND IS EMPTY/OFF)
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      const catQuery = selectedCategory !== 'All' ? `&category=${selectedCategory}` : '';
      axios.get(`http://127.0.0.1:5000/api/books?search=${searchTerm}${catQuery}`)
        .then(res => {
          if (res.data.length === 0 && searchTerm === '') {
            // Load dummy data if DB is empty
            let filteredStarters = starterBooks;
            if (selectedCategory !== 'All') {
              filteredStarters = starterBooks.filter(b => b.category === selectedCategory);
            }
            setBooks(filteredStarters);
          } else {
            setBooks(res.data);
          }
          setVisibleCount(8); 
        })
        .catch(err => {
          console.error("Backend offline? Loading real offline books...");
          let filteredStarters = starterBooks;
          if (searchTerm) {
            filteredStarters = filteredStarters.filter(b => b.title.toLowerCase().includes(searchTerm.toLowerCase()));
          }
          if (selectedCategory !== 'All') {
            filteredStarters = filteredStarters.filter(b => b.category === selectedCategory);
          }
          setBooks(filteredStarters);
          setVisibleCount(8);
        });
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [searchTerm, selectedCategory]);

  useEffect(() => {
    if (selectedBook) {
      axios.get(`http://127.0.0.1:5000/api/books/${selectedBook.id}/reviews`)
        .then(res => setReviews(res.data))
        .catch(() => setReviews([]));
    }
  }, [selectedBook]);

  useEffect(() => {
    if (user?.is_admin && token && isAdminView) { 
      axios.get('http://127.0.0.1:5000/api/admin/sales-report', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setOrders(res.data)).catch(err => console.error(err));
        
      axios.get('http://127.0.0.1:5000/api/admin/users', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setAllUsers(res.data)).catch(err => console.error(err));
    }
  }, [isAdminView, user, token]);

  useEffect(() => {
    if (user && token) {
      if (currentView === 'my-orders') {
        axios.get('http://127.0.0.1:5000/api/my-orders', { headers: { Authorization: `Bearer ${token}` }})
          .then(res => setUserOrders(res.data))
          .catch(err => {
            if (err.response?.status === 401) {
              setToken(''); setUser(null); setIsAdminView(false); setCurrentView('login'); setWishlist([]); localStorage.clear();
              showToast("Session expired. Please log in again.", "error");
            }
          });
      }
      if (currentView === 'profile') {
        axios.get('http://127.0.0.1:5000/api/profile', { headers: { Authorization: `Bearer ${token}` }})
          .then(res => setProfileData({ address: res.data.address || '', password: '' }))
          .catch(err => console.error(err));
      }
      axios.get('http://127.0.0.1:5000/api/wishlist', { headers: { Authorization: `Bearer ${token}` }})
        .then(res => setWishlist(res.data)).catch(err => console.error(err));
    }
  }, [currentView, user, token]);

  // --- AUTHENTICATION ---
  const handleRegister = (e) => {
    e.preventDefault();
    axios.post('http://127.0.0.1:5000/api/register', registerData)
      .then(res => {
        showToast(res.data.message + " Please log in!");
        setLoginData({ username: registerData.username, password: registerData.password });
        setRegisterData({ username: '', password: '' }); 
        setCurrentView('login'); 
      })
      .catch(err => showToast(err.response?.data?.message || "Registration failed", "error"));
  };

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    axios.post('http://127.0.0.1:5000/api/login', loginData)
      .then(res => {
        setToken(res.data.token); setUser(res.data);
        localStorage.setItem('token', res.data.token); localStorage.setItem('user', JSON.stringify(res.data));
        showToast(`Welcome back, ${res.data.username}!`);
        setCurrentView('shop'); 
        if (res.data.is_admin) setIsAdminView(true);
      })
      .catch((err) => {
        console.error("Login Error Details:", err);
        const errorMsg = err.response?.data?.message || "Network Error: Is Flask running?";
        showToast(errorMsg, "error");
      });
  };

  const handleLogout = () => {
    setToken(''); setUser(null); setIsAdminView(false); setWishlist([]); localStorage.clear();
    setCurrentView('landing'); 
    showToast("You have been logged out.");
  };

  const deleteReview = (bookId, reviewId) => {
    if(window.confirm("Delete this review?")) {
      axios.delete(`http://127.0.0.1:5000/api/books/${bookId}/reviews/${reviewId}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      }).then(() => {
        showToast("Review deleted");
        if (selectedBook && selectedBook.id === bookId) {
          axios.get(`http://127.0.0.1:5000/api/books/${bookId}/reviews`).then(res => setReviews(res.data));
        }
      });
    }
  };

  // --- CHECKOUT ---
  const initiateCheckout = () => {
    if (!user) {
      showToast("Please login to place an order!", "error");
      setCurrentView('login'); 
      return;
    }
    if (profileData.address) setCheckoutAddress(profileData.address);
    setShowCheckout(true);
  };

  const confirmPayment = (e) => {
    e.preventDefault();
    const orderData = { customer: user.username, cart: cart.map(i => ({ id: i.id, qty: i.qty })) };
    axios.post('http://127.0.0.1:5000/api/checkout', orderData, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => {
        showToast("Payment Successful! Order placed.");
        setCart([]); setShowCheckout(false);
        axios.get(`http://127.0.0.1:5000/api/books`).then(res => setBooks(res.data));
      })
      .catch(err => showToast("Checkout failed: " + (err.response?.data?.message || "Error"), "error"));
  };

  // --- USER CONTROLS ---
  const handleDownloadPDF = async (e, url, title) => {
    e.stopPropagation();
    showToast("Preparing download... Please wait.", "success");
    
    try {
      const response = await axios.get(url, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const blobUrl = window.URL.createObjectURL(blob);
      
      await new Promise(resolve => setTimeout(resolve, 1500));

      showToast(`${title} downloaded successfully!`, "success");

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${title.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => {
        setReadingPdf(url);
        setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
      }, 1500); 

    } catch (error) {
      console.error("Download Error:", error);
      showToast("Opening book...", "success");
      setReadingPdf(url);
    }
  };

  const toggleWishlist = (e, bookId) => {
    e.stopPropagation();
    if (!user) {
      showToast("Please login to use your wishlist.", "error");
      setCurrentView('login');
      return;
    }

    axios.post(`http://127.0.0.1:5000/api/wishlist/toggle/${bookId}`, {}, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (res.data.in_wishlist) {
          axios.get('http://127.0.0.1:5000/api/wishlist', { headers: { Authorization: `Bearer ${token}` }})
            .then(fetchRes => { 
              setWishlist(fetchRes.data); 
              showToast("Added to wishlist!"); 
            });
        } else {
          setWishlist(wishlist.filter(w => w.book?.id !== bookId));
          showToast("Removed from wishlist");
        }
      })
      .catch(err => {
        console.error("Wishlist Error:", err);
        showToast("Error updating wishlist.", "error");
      });
  };

  const handleProfileUpdate = (e) => {
    e.preventDefault();
    axios.put('http://127.0.0.1:5000/api/profile', profileData, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => { showToast("Profile updated successfully!"); setProfileData({ ...profileData, password: '' }); })
      .catch(() => showToast("Failed to update profile.", "error"));
  };

  const downloadInvoice = (order) => {
    const itemsList = order.items && order.items.length > 0 
      ? order.items.map(item => `${item.title} (x${item.quantity}) - ₹${item.price}`).join('\n') : 'Items detailed list unavailable.';
    const receiptContent = `========================================\n        STORYCART BOOKS\n          OFFICIAL RECEIPT\n========================================\nOrder ID: #${order.id}\nDate: ${order.date || order.date_ordered}\nCustomer: ${order.customer_name || user.username}\nOrder Status: ${order.status || 'Pending'}\n----------------------------------------\nItems Purchased:\n${itemsList}\n----------------------------------------\nTotal Paid: ₹${order.total || order.total_price}\n========================================\nThank you for shopping with us!`;
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = `Invoice_Order_${order.id}.txt`; link.click(); URL.revokeObjectURL(url);
  };

  // --- ADMIN CONTROLS ---
  const handleAddBook = (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('title', newBook.title);
    formData.append('author', newBook.author);
    formData.append('price', newBook.price);
    formData.append('category', newBook.category);
    formData.append('stock', newBook.stock);
    formData.append('description', newBook.description || '');

    if (newBook.imageFile) formData.append('image', newBook.imageFile);
    if (newBook.pdfFile) formData.append('pdf', newBook.pdfFile);

    axios.post('http://127.0.0.1:5000/api/admin/add-book', formData, { 
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data' 
      } 
    })
      .then(() => {
        setNewBook({ title: '', author: '', price: '', category: 'Programming', stock: 10, description: '' });
        axios.get(`http://127.0.0.1:5000/api/books`).then(res => setBooks(res.data)); 
        showToast("Book added to inventory!");
      })
      .catch(err => showToast("Failed to add book", "error"));
  };

  const handleUpdateBook = (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('title', editingBook.title);
    formData.append('author', editingBook.author);
    formData.append('price', editingBook.price);
    formData.append('category', editingBook.category);
    formData.append('stock', editingBook.stock);
    formData.append('description', editingBook.description || '');

    if (editingBook.imageFile) formData.append('image', editingBook.imageFile);
    if (editingBook.pdfFile) formData.append('pdf', editingBook.pdfFile);

    axios.put(`http://127.0.0.1:5000/api/admin/edit-book/${editingBook.id}`, formData, { 
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      } 
    })
      .then(() => { 
        showToast("Book updated successfully!"); 
        setEditingBook(null); 
        axios.get(`http://127.0.0.1:5000/api/books`).then(res => setBooks(res.data)); 
      })
      .catch(err => showToast("Failed to update book", "error"));
  };

  const deleteBook = (id) => {
    if(window.confirm("Delete this book?")) {
      axios.delete(`http://127.0.0.1:5000/api/admin/delete-book/${id}`, { headers: { Authorization: `Bearer ${token}` } }).then(() => { setBooks(books.filter(b => b.id !== id)); showToast("Book deleted"); });
    }
  };
  const handleStatusChange = (orderId, newStatus) => {
    axios.put(`http://127.0.0.1:5000/api/admin/order/${orderId}/status`, { status: newStatus }, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => { setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o)); showToast(`Order #${orderId} marked as ${newStatus}`); });
  };
  const handleAdminToggle = (id) => {
    axios.put(`http://127.0.0.1:5000/api/admin/users/${id}/promote`, {}, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => { setAllUsers(allUsers.map(u => u.id === id ? { ...u, is_admin: !u.is_admin } : u)); showToast("User roles updated!"); })
      .catch(err => showToast(err.response?.data?.error || "Error", "error"));
  };
  const handleDeleteUser = (id) => {
    if(window.confirm("Delete this user account?")) {
      axios.delete(`http://127.0.0.1:5000/api/admin/users/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(() => { setAllUsers(allUsers.filter(u => u.id !== id)); showToast("User account deleted."); })
        .catch(err => showToast(err.response?.data?.error || "Error", "error"));
    }
  };

  // --- REVIEWS & CART ---
  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!user) return showToast("Please login", "error");
    
    axios.post(`http://127.0.0.1:5000/api/books/${selectedBook.id}/reviews`, 
      { ...newReview, username: user.username, book_id: selectedBook.id }, 
      { headers: { Authorization: `Bearer ${token}` } }
    )
      .then(res => { 
        setReviews([res.data, ...reviews]); 
        setNewReview({ rating: 5, comment: '' }); 
        showToast("Review posted successfully!"); 
      })
      .catch(err => {
        const serverError = err.response?.data?.error || "Failed to post review";
        showToast(`Error: ${serverError}`, "error");
      });
  };

  const addToCart = (e, book) => {
    if (e) e.stopPropagation();
    const existingItem = cart.find(item => item.id === book.id);
    if (existingItem) {
      if (existingItem.qty < book.stock) {
        setCart(cart.map(item => item.id === book.id ? { ...item, qty: item.qty + 1 } : item)); showToast(`Increased quantity of ${book.title}`);
      } else showToast(`Only ${book.stock} left in stock!`, 'error');
    } else {
      if (book.stock > 0) { setCart([...cart, { ...book, qty: 1 }]); showToast(`Added ${book.title} to cart`); }
    }
  };

  const updateCartQty = (id, delta) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 && newQty <= item.stock ? { ...item, qty: newQty } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  // --- RENDER BOOK CARD ---
  const renderBookCard = (book) => (
    <motion.div 
         key={book.id} 
         layout
         initial={{ opacity: 0, y: 20 }}
         animate={{ opacity: 1, y: 0 }}
         exit={{ opacity: 0, scale: 0.9 }}
         whileHover={{ y: -8, boxShadow: darkMode ? '0 10px 25px rgba(220, 38, 38, 0.2)' : '0 10px 25px rgba(0,0,0,0.1)', transition: { duration: 0.2 } }}
         style={{ background: theme.card, padding: '20px', borderRadius: '12px', border: `1px solid ${theme.border}`, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', cursor: 'pointer', position: 'relative' }}
         onClick={() => setSelectedBook(book)} 
    >
      <button 
        onClick={(e) => toggleWishlist(e, book.id)}
        style={{ position: 'absolute', top: '15px', right: '15px', background: theme.card, border: `1px solid ${theme.border}`, borderRadius: '50%', padding: '6px', cursor: 'pointer', zIndex: 10, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
      >
        <Heart size={18} color={wishlist.some(w => w.book?.id === book.id) ? "#ef4444" : theme.textMuted} fill={wishlist.some(w => w.book?.id === book.id) ? "#ef4444" : "none"} />
      </button>
      <div style={{ height: '250px', backgroundColor: darkMode ? '#2a0808' : '#fef2f2', marginBottom: '15px', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
        {book.image_url ? (
          <img 
            src={book.image_url} 
            alt={book.title} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
            onError={(e) => {
              e.target.onerror = null; 
              e.target.src = "https://via.placeholder.com/300x450?text=No+Cover+Available";
            }}
          />
        ) : (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <ImageIcon size={48} color={theme.textMuted} />
          </div>
        )}
        <span style={{ position: 'absolute', top: '10px', left: '10px', backgroundColor: 'rgba(220,38,38,0.9)', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', color: 'white' }}>{book.category}</span>
      </div>
      <h4 style={{ margin: '0 0 5px 0', fontSize: '16px', color: theme.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{book.title}</h4>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <p style={{ color: theme.textMuted, fontSize: '13px', margin: 0 }}>{book.author}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Star size={14} fill={book.review_count > 0 ? "#ef4444" : "none"} color={book.review_count > 0 ? "#ef4444" : theme.border} />
          <span style={{ fontSize: '12px', fontWeight: 'bold', color: book.review_count > 0 ? theme.text : theme.textMuted }}>
            {book.review_count > 0 ? `${book.average_rating} (${book.review_count})` : "New"}
          </span>
        </div>
      </div>

      <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '18px', fontWeight: 'bold', color: theme.primary }}>₹{book.price}</span>
        <button 
          onClick={(e) => addToCart(e, book)} disabled={book.stock <= 0} 
          style={{ background: book.stock > 0 ? theme.primary : theme.border, color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: book.stock > 0 ? 'pointer' : 'not-allowed', fontWeight: '600', fontSize: '12px' }}
        >
          {book.stock > 0 ? 'Add' : 'Out'}
        </button>
      </div>
    </motion.div>
  );

  const getSortedAndFilteredBooks = () => {
    let processedBooks = [...books];
    if (sortOrder === 'price-low') processedBooks.sort((a, b) => a.price - b.price);
    else if (sortOrder === 'price-high') processedBooks.sort((a, b) => b.price - a.price);
    else if (sortOrder === 'title') processedBooks.sort((a, b) => a.title.localeCompare(b.title));
    return processedBooks;
  };

  const displayedBooks = getSortedAndFilteredBooks();

  const modalAvg = reviews.length > 0 
    ? (reviews.reduce((sum, rev) => sum + rev.rating, 0) / reviews.length).toFixed(1) 
    : null;

  return (
    <div style={{ 
      fontFamily: 'sans-serif', 
      background: darkMode ? 'linear-gradient(135deg, #2a0404 0%, #000000 100%)' : 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)', 
      color: theme.text, 
      minHeight: '100vh', 
      position: 'relative', 
      transition: 'all 0.3s ease' 
    }}>
      {/* --- TOAST NOTIFICATION --- */}
      {toast.show && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 9999, backgroundColor: toast.type === 'success' ? '#dc2626' : '#ef4444', color: 'white', padding: '12px 24px', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 'bold', fontSize: '14px', animation: 'slideIn 0.3s ease-out' }}>
          {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />} {toast.message}
        </div>
      )}

      {/* --- PDF READER MODAL --- */}
      {readingPdf && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 3000, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0a0000', borderBottom: '1px solid #dc2626' }}>
            <h3 style={{ color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}><BookOpen color="#dc2626"/> Book Reader</h3>
            <button onClick={() => setReadingPdf(null)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <X size={20} /> Close Book
            </button>
          </div>
          <iframe src={readingPdf} style={{ flex: 1, border: 'none', width: '100%', height: '100%', backgroundColor: 'white' }} title="PDF Reader" />
        </div>
      )}

      {/* --- CHECKOUT MODAL --- */}
      {showCheckout && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 }}>
          <div style={{ background: theme.card, padding: '40px', borderRadius: '12px', width: '400px', position: 'relative', color: theme.text, boxShadow: '0 25px 50px -12px rgba(220, 38, 38, 0.2)' }}>
            <button onClick={() => setShowCheckout(false)} style={{ position: 'absolute', right: '15px', top: '15px', background: 'none', border: 'none', cursor: 'pointer', color: theme.text }}><X size={20}/></button>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: 0 }}><CreditCard color="#dc2626"/> Secure Checkout</h2>
            
            <div style={{ margin: '20px 0', padding: '15px', background: theme.bg, borderRadius: '8px', border: `1px solid ${theme.border}` }}>
              <p style={{ margin: '0 0 10px 0', fontWeight: 'bold' }}>Order Summary:</p>
              <p style={{ margin: 0, fontSize: '14px', color: theme.textMuted }}>{cart.reduce((sum, item) => sum + item.qty, 0)} Items</p>
              <p style={{ margin: '5px 0 0 0', fontSize: '20px', fontWeight: 'bold', color: theme.primary }}>Total: ₹{cart.reduce((sum, item) => sum + (item.price * item.qty), 0).toFixed(2)}</p>
            </div>

            <form onSubmit={confirmPayment}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 'bold', marginBottom: '5px' }}>Shipping Address</label>
              <textarea 
                value={checkoutAddress} 
                onChange={e => setCheckoutAddress(e.target.value)} 
                placeholder="Enter your full shipping address..." 
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, height: '80px', boxSizing: 'border-box', marginBottom: '20px', outline: 'none' }} 
                required 
              />
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowCheckout(false)} style={{ flex: 1, padding: '12px', background: theme.bg, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
                <button type="submit" style={{ flex: 2, padding: '12px', background: theme.primary, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Confirm Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* --- MODAL: PRODUCT DETAILS --- */}
      {selectedBook && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px', overflowY: 'auto' }} onClick={() => setSelectedBook(null)}>
          <div style={{ backgroundColor: theme.card, borderRadius: '16px', maxWidth: '900px', width: '100%', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(220, 38, 38, 0.2)' }} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setSelectedBook(null)} style={{ position: 'absolute', right: '15px', top: '15px', background: theme.bg, border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer', zIndex: 10, color: theme.text }}><X size={20}/></button>
            
            <div style={{ display: 'flex', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 300px', backgroundColor: darkMode ? '#2a0404' : '#fef2f2', padding: '40px', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
                {selectedBook.image_url ? (
                  <img 
                    src={selectedBook.image_url} 
                    alt={selectedBook.title}
                    style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3)' }} 
                    onError={(e) => {
                      e.target.onerror = null; 
                      e.target.src = "https://via.placeholder.com/300x450?text=No+Cover+Available";
                    }}
                  />
                ) : (
                  <ImageIcon size={120} color={theme.textMuted} />
                )}
              </div>
              
              <div style={{ flex: '1.5 1 400px', padding: '40px', display: 'flex', flexDirection: 'column' }}>
                <span style={{ color: theme.primary, fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase' }}>{selectedBook.category}</span>
                <h2 style={{ fontSize: '32px', margin: '10px 0', color: theme.text }}>{selectedBook.title}</h2>
                <p style={{ color: theme.textMuted, fontSize: '18px', marginBottom: '10px' }}>by {selectedBook.author}</p>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '25px' }}>
                  <Star size={20} fill={modalAvg ? "#ef4444" : "none"} color={modalAvg ? "#ef4444" : theme.border} />
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: theme.text }}>
                    {modalAvg ? modalAvg : "No ratings yet"}
                  </span>
                  {modalAvg && (
                    <span style={{ fontSize: '14px', color: theme.textMuted }}>({reviews.length} reviews)</span>
                  )}
                </div>

                <h4 style={{ margin: '0 0 10px 0', color: theme.text }}>Description</h4>
                <p style={{ color: theme.textMuted, lineHeight: '1.6', fontSize: '15px', marginBottom: '30px' }}>{selectedBook.description}</p>

                <div style={{ borderTop: `1px solid ${theme.border}`, paddingTop: '20px', marginBottom: '30px' }}>
                  <h4 style={{ margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '8px' }}><Star size={18} fill="#ef4444" color="#ef4444" /> Reviews</h4>
                  {user ? (
                    <form onSubmit={handleReviewSubmit} style={{ marginBottom: '25px', background: theme.bg, padding: '15px', borderRadius: '8px', border: `1px solid ${theme.border}` }}>
                      <select value={newReview.rating} onChange={e => setNewReview({...newReview, rating: parseInt(e.target.value)})} style={{ marginBottom: '10px', padding: '5px', borderRadius: '4px', border: `1px solid ${theme.border}`, background: theme.card, color: theme.text, outline: 'none' }}>
                        {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                      </select>
                      <textarea placeholder="Write a review..." value={newReview.comment} onChange={e => setNewReview({...newReview, comment: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: `1px solid ${theme.border}`, height: '60px', marginBottom: '10px', boxSizing: 'border-box', background: theme.card, color: theme.text, outline: 'none' }} required />
                      <button type="submit" style={{ background: theme.primary, color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Post Review</button>
                    </form>
                  ) : <p style={{ fontSize: '13px', color: theme.textMuted, fontStyle: 'italic', marginBottom: '20px' }}>Login to leave a review.</p>}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '150px', overflowY: 'auto' }}>
                    {reviews.length > 0 ? reviews.map((rev, i) => (
                      <div key={i} style={{ borderBottom: `1px solid ${theme.border}`, paddingBottom: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 'bold', fontSize: '14px', color: theme.text }}>{rev.username}</span>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ color: '#ef4444', fontSize: '12px' }}>
                              {"★".repeat(rev.rating)}{"☆".repeat(5-rev.rating)}
                            </span>

                            {user?.is_admin && (
                              <button 
                                onClick={() => deleteReview(selectedBook.id, rev.id)} 
                                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                                title="Delete Review"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                        <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: theme.textMuted }}>{rev.comment}</p>
                      </div>
                    )) : <p style={{ fontSize: '14px', color: theme.textMuted }}>No reviews yet.</p>}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', borderTop: `1px solid ${theme.border}`, paddingTop: '20px' }}>
                  <div>
                      <span style={{ fontSize: '32px', fontWeight: 'bold', color: theme.primary }}>₹{selectedBook.price}</span>
                      <p style={{ margin: 0, fontSize: '13px', color: selectedBook.stock > 0 ? theme.accent : '#ef4444' }}>{selectedBook.stock > 0 ? `In Stock (${selectedBook.stock} left)` : "Out of Stock"}</p>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {selectedBook.pdf_url && (
                      <>
                        <button 
                          onClick={() => setReadingPdf(selectedBook.pdf_url)} 
                          style={{ background: darkMode ? '#000000' : '#ffffff', color: darkMode ? 'white' : 'black', border: `2px solid ${theme.primary}`, padding: '15px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px' }}
                        >
                          <BookOpen size={20} color={theme.primary} /> Read Online
                        </button>
                        <button 
                          onClick={(e) => handleDownloadPDF(e, selectedBook.pdf_url, selectedBook.title)} 
                          style={{ background: theme.accent, color: 'white', border: 'none', padding: '15px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px' }}
                        >
                          <Download size={20} /> Download
                        </button>
                      </>
                    )}
                    <button onClick={() => { addToCart(null, selectedBook); setSelectedBook(null); }} disabled={selectedBook.stock <= 0} style={{ background: selectedBook.stock > 0 ? theme.primary : theme.border, color: 'white', border: 'none', padding: '15px 30px', borderRadius: '10px', cursor: selectedBook.stock > 0 ? 'pointer' : 'not-allowed', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '16px' }}>
                      <ShoppingCart size={20} /> Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* RELATED BOOKS SECTION */}
            <div style={{ padding: '30px 40px', background: theme.bg, borderTop: `1px solid ${theme.border}` }}>
              <h3 style={{ margin: '0 0 20px 0', color: theme.text }}>You might also like...</h3>
              <div style={{ display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '10px' }}>
                {books.filter(b => b.category === selectedBook.category && b.id !== selectedBook.id).slice(0,3).map(related => (
                  <div key={related.id} onClick={() => setSelectedBook(related)} style={{ minWidth: '150px', flex: 1, background: theme.card, padding: '15px', borderRadius: '8px', cursor: 'pointer', border: `1px solid ${theme.border}`, transition: 'transform 0.2s', ':hover': { transform: 'scale(1.05)' } }}>
                    <p style={{ fontWeight: 'bold', margin: '0 0 5px 0', fontSize: '14px', color: theme.text }}>{related.title}</p>
                    <p style={{ color: theme.primary, margin: 0, fontWeight: 'bold', fontSize: '14px' }}>₹{related.price}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* --- NAVBAR --- */}
      <nav className="glass-nav" style={{ 
        backgroundColor: darkMode ? '#000000' : '#ffffff', 
        padding: '10px 30px', 
        minHeight: '70px',
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        borderBottom: `1px solid ${darkMode ? '#450a0a' : '#e2e8f0'}`, 
        position: 'sticky', 
        top: 0, 
        zIndex: 100,
        boxShadow: darkMode ? '0 4px 20px rgba(220,38,38,0.1)' : '0 4px 6px -1px rgba(0,0,0,0.05)'
      }}>
        
        {/* ✨ REFINED & SMALLER STORYCART LOGO ✨ */}
        <motion.div 
          whileHover={{ scale: 1.05 }} 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '10px', 
            cursor: 'pointer',
            padding: '5px 0' 
          }} 
          onClick={() => {setIsAdminView(false); setCurrentView('landing');}}
        >
          {/* Transparent Logo Image */}
          <img 
            src="/transparent_logo.png" 
            alt="StoryCart Logo" 
            style={{ 
              height: '50px', 
              width: 'auto',
              objectFit: 'contain',
              filter: darkMode 
                ? 'drop-shadow(0 0 10px rgba(220, 38, 38, 0.4))' 
                : 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))'
            }} 
          />
          
          <h1 style={{ 
            color: '#dc2626', 
            margin: 0, 
            fontSize: '22px', 
            fontWeight: '800', 
            textTransform: 'uppercase',
            letterSpacing: '1px', 
            display: 'flex',
            alignItems: 'center'
          }}>
            <span style={{ color: '#dc2626' }}>Story</span>
            <span style={{ color: darkMode ? '#f8fafc' : '#1c1917', marginLeft: '4px' }}>Cart</span>
          </h1>
        </motion.div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          
          {/* Search/Sort only visible in Shop view */}
          {!isAdminView && currentView === 'shop' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: theme.textMuted }} />
                <input style={{ padding: '10px 10px 10px 35px', borderRadius: '8px', border: `1px solid ${theme.border}`, width: '200px', background: theme.bg, color: theme.text, outline: 'none' }} placeholder="Search books..." onChange={e => setSearchTerm(e.target.value)} />
              </div>
              <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} style={{ padding: '10px 12px', borderRadius: '8px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, fontWeight: '600', cursor: 'pointer', outline: 'none' }}>
                <option value="default">Sort: Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="title">Title: A-Z</option>
              </select>
            </div>
          )}

          <button onClick={() => setDarkMode(!darkMode)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.text, display: 'flex', alignItems: 'center' }} title="Toggle Theme">
            {darkMode ? <Sun size={22} color="#ef4444" /> : <Moon size={22} color="#64748b" />}
          </button>

          {/* ADMIN TOGGLE BUTTON */}
          {user?.is_admin && currentView !== 'login' && currentView !== 'register' && (
            <button onClick={() => {setIsAdminView(!isAdminView); setCurrentView('shop');}} style={{ background: isAdminView ? theme.bg : theme.primary, color: isAdminView ? theme.text : 'white', border: `1px solid ${theme.primary}`, padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
              {isAdminView ? <Store size={18} color={theme.primary}/> : <LayoutDashboard size={18}/>} {isAdminView ? "Back to Shop" : "Admin Panel"}
            </button>
          )}

          {/* --- CLEAN RED & BLACK AUTH SECTION --- */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', borderLeft: `1px solid ${darkMode ? '#450a0a' : '#e2e8f0'}`, paddingLeft: '20px' }}>
               {!user.is_admin && !isAdminView && (
                <>
                  <button onClick={() => setCurrentView('shop')} style={{ background: 'none', border: 'none', color: currentView==='shop' ? '#dc2626' : theme.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600' }}><Store size={18}/> Shop</button>
                  <button onClick={() => setCurrentView('wishlist')} style={{ background: 'none', border: 'none', color: currentView==='wishlist' ? '#dc2626' : theme.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600' }}><Heart size={18}/> Wishlist</button>
                  <button onClick={() => setCurrentView('my-orders')} style={{ background: 'none', border: 'none', color: currentView==='my-orders' ? '#dc2626' : theme.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600' }}><Clock size={18}/> Orders</button>
                  <button onClick={() => setCurrentView('profile')} style={{ background: 'none', border: 'none', color: currentView==='profile' ? '#dc2626' : theme.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600' }}><Settings size={18}/> Profile</button>
                </>
              )}
              <span style={{ fontWeight: '700', color: theme.text, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <User size={18} color="#dc2626" /> {user.username}
              </span>
              <button onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                <LogOut color="#dc2626" size={20} />
              </button>
            </div>
          ) : (
            currentView !== 'login' && currentView !== 'register' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button 
                  onClick={() => setCurrentView('login')} 
                  style={{ 
                    background: 'none', 
                    color: theme.text, 
                    border: '1.5px solid #dc2626', 
                    padding: '6px 16px', 
                    borderRadius: '8px', 
                    cursor: 'pointer', 
                    fontWeight: '700',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = '#dc2626';
                    e.currentTarget.style.color = 'white';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = 'none';
                    e.currentTarget.style.color = theme.text;
                  }}
                >
                  <LogIn size={16} color="#dc2626" /> Login / Register
                </button>
              </div>
            )
          )}

          {!isAdminView && currentView !== 'login' && currentView !== 'register' && (
            <div style={{ 
              fontWeight: 'bold', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px', 
              backgroundColor: '#dc2626', 
              padding: '6px 12px', 
              borderRadius: '8px', 
              color: 'white',
              fontSize: '14px',
              marginLeft: '5px',
              boxShadow: '0 4px 10px rgba(220, 38, 38, 0.2)'
            }}>
              <ShoppingCart size={16} /> {cart.reduce((sum, item) => sum + item.qty, 0)}
            </div>
          )}
        </div>
      </nav>

      <main style={{ padding: currentView === 'landing' ? '0' : '30px' }}>

        {/* --- LANDING PAGE --- */}
        {currentView === 'landing' ? (
          <div style={{ 
            minHeight: '100vh', 
            background: 'transparent', // Inherits global background
            marginTop: '-30px', 
            padding: '80px 20px',
            transition: 'all 0.5s ease',
            animation: 'fadeIn 0.5s ease-in'
          }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
              
              {/* Hero Section */}
              <div style={{ 
                position: 'relative',
                background: `linear-gradient(rgba(15, 23, 42, ${darkMode ? 0.8 : 0.4}), rgba(15, 23, 42, ${darkMode ? 0.9 : 0.6})), url('https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=2070')`, 
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                padding: '120px 40px', 
                borderRadius: '32px', 
                textAlign: 'center', 
                marginBottom: '60px', 
                boxShadow: '0 25px 50px -12px rgba(220,38,38,0.1)',
                overflow: 'hidden'
              }}>
                <div style={{ position: 'relative', zIndex: 2 }}>
                  <h1 style={{ fontSize: '64px', fontWeight: '900', marginBottom: '24px', color: 'white', letterSpacing: '-2px', lineHeight: '1.1' }}>
                    Your Next Great <span style={{ background: 'linear-gradient(to right, #ef4444, #fca5a5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Adventure</span> Awaits.
                  </h1>
                  <p style={{ fontSize: '22px', color: 'rgba(255, 255, 255, 0.9)', maxWidth: '700px', margin: '0 auto 40px auto', lineHeight: '1.7', fontWeight: '400' }}>
                    Discover thousands of books, from gripping thrillers to insightful programming guides. Read instantly online or get them delivered to your door.
                  </p>
                  <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
                    <button onClick={() => setCurrentView('shop')} style={{ padding: '16px 40px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '12px', fontSize: '18px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 10px 15px -3px rgba(220, 38, 38, 0.3)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Store size={22} /> Start Shopping
                    </button>
                    
                    {!user && (
                      <button onClick={() => setCurrentView('register')} style={{ padding: '18px 44px', background: 'transparent', color: 'white', border: `2px solid rgba(255,255,255,0.5)`, borderRadius: '14px', fontSize: '18px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s' }}>
                        Join for Free
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Features Section */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', marginBottom: '80px' }}>
                <motion.div whileHover={{ y: -5 }} style={{ background: theme.card, padding: '40px 30px', borderRadius: '20px', border: `1px solid ${theme.border}`, textAlign: 'center', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                  <div style={{ background: darkMode ? 'rgba(220, 38, 38, 0.1)' : '#fef2f2', width: '70px', height: '70px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px auto', transform: 'rotate(-5deg)' }}>
                    <BookOpen size={32} color="#dc2626" />
                  </div>
                  <h3 style={{ margin: '0 0 12px 0', fontSize: '22px', color: theme.text, fontWeight: '700' }}>Digital & Physical</h3>
                  <p style={{ color: theme.textMuted, margin: 0, lineHeight: '1.6', fontSize: '15px' }}>Download PDFs instantly to read on any device, or order beautiful physical copies directly to your doorstep.</p>
                </motion.div>
                
                <motion.div whileHover={{ y: -5 }} style={{ background: theme.card, padding: '40px 30px', borderRadius: '20px', border: `1px solid ${theme.border}`, textAlign: 'center', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                  <div style={{ background: darkMode ? 'rgba(220, 38, 38, 0.1)' : '#fef2f2', width: '70px', height: '70px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px auto', transform: 'rotate(5deg)' }}>
                    <Shield size={32} color="#dc2626" />
                  </div>
                  <h3 style={{ margin: '0 0 12px 0', fontSize: '22px', color: theme.text, fontWeight: '700' }}>Secure Checkout</h3>
                  <p style={{ color: theme.textMuted, margin: 0, lineHeight: '1.6', fontSize: '15px' }}>Your data is safe with us. Enjoy a seamless, encrypted checkout experience backed by enterprise-grade security.</p>
                </motion.div>

                <motion.div whileHover={{ y: -5 }} style={{ background: theme.card, padding: '40px 30px', borderRadius: '20px', border: `1px solid ${theme.border}`, textAlign: 'center', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                  <div style={{ background: darkMode ? 'rgba(220, 38, 38, 0.1)' : '#fef2f2', width: '70px', height: '70px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px auto', transform: 'rotate(-5deg)' }}>
                    <Star size={32} color="#dc2626" />
                  </div>
                  <h3 style={{ margin: '0 0 12px 0', fontSize: '22px', color: theme.text, fontWeight: '700' }}>Community Reviews</h3>
                  <p style={{ color: theme.textMuted, margin: 0, lineHeight: '1.6', fontSize: '15px' }}>Read honest, verified reviews from fellow book lovers to make sure you always find your next favorite read.</p>
                </motion.div>
              </div>
              
            {/* Explore Categories Section */}
            <div style={{ marginBottom: '80px' }}>
              <h2 style={{ textAlign: 'center', margin: '0 0 40px 0', color: theme.text, fontSize: '32px', fontWeight: '800' }}>Explore Top Categories</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                {[
                  { name: 'Programming', icon: <Search size={32} />, color: '#dc2626', desc: 'Code & Tech' },
                  { name: 'Fiction', icon: <BookOpen size={32} />, color: '#dc2626', desc: 'Stories & Novels' },
                  { name: 'Business', icon: <TrendingUp size={32} />, color: '#dc2626', desc: 'Strategy & Growth' },
                  { name: 'Romantic', icon: <Heart size={32} />, color: '#dc2626', desc: 'Love & Emotion' }
                ].map((cat, i) => (
                  <motion.div 
                    key={i} 
                    whileHover={{ y: -8, scale: 1.02 }} 
                    onClick={() => { setSelectedCategory(cat.name); setCurrentView('shop'); }} 
                    style={{ background: theme.card, padding: '30px 20px', borderRadius: '20px', border: `1px solid ${theme.border}`, textAlign: 'center', cursor: 'pointer', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)' }}
                  >
                    <div style={{ color: cat.color, marginBottom: '15px', background: darkMode ? 'rgba(220,38,38,0.1)' : '#fef2f2', width: '70px', height: '70px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px auto' }}>
                      {cat.icon}
                    </div>
                    <h3 style={{ margin: '0 0 5px 0', color: theme.text, fontSize: '20px', fontWeight: 'bold' }}>{cat.name}</h3>
                    <p style={{ margin: 0, color: theme.textMuted, fontSize: '14px' }}>{cat.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Store Impact / Stats Banner */}
            <div style={{
              background: darkMode ? 'linear-gradient(135deg, #450a0a 0%, #000000 100%)' : 'linear-gradient(135deg, #dc2626 0%, #7f1d1d 100%)',
              padding: '60px 40px',
              borderRadius: '24px',
              textAlign: 'center',
              marginBottom: '80px',
              boxShadow: '0 20px 25px -5px rgba(220, 38, 38, 0.2)'
            }}>
              <h2 style={{ color: 'white', margin: '0 0 40px 0', fontSize: '28px', fontWeight: '800', opacity: 0.9 }}>Join A Growing Community of Readers</h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '30px', color: 'white' }}>
                <div>
                  <h2 style={{ fontSize: '48px', margin: '0 0 5px 0', fontWeight: '900' }}>10k+</h2>
                  <p style={{ margin: 0, fontSize: '16px', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>Books Available</p>
                </div>
                <div>
                  <h2 style={{ fontSize: '48px', margin: '0 0 5px 0', fontWeight: '900' }}>50k+</h2>
                  <p style={{ margin: 0, fontSize: '16px', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>Happy Readers</p>
                </div>
                <div>
                  <h2 style={{ fontSize: '48px', margin: '0 0 5px 0', fontWeight: '900' }}>4.8/5</h2>
                  <p style={{ margin: 0, fontSize: '16px', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>Average Rating</p>
                </div>
              </div>
            </div>
              
              {/* Simple Footer */}
              <footer style={{ borderTop: `1px solid ${theme.border}`, paddingTop: '40px', paddingBottom: '20px', textAlign: 'center', color: theme.textMuted, fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '10px' }}>
                  <span style={{ cursor: 'pointer' }}>Privacy Policy</span>
                  <span style={{ cursor: 'pointer' }}>Terms of Service</span>
                  <span style={{ cursor: 'pointer' }}>Contact Us</span>
                </div>
                <p style={{ margin: 0 }}>© {new Date().getFullYear()} STORYCART. All rights reserved.</p>
              </footer>

            </div>
          </div>
        
        /* --- DEDICATED LOGIN PAGE --- */
        ) : currentView === 'login' ? (
          <div style={{ 
            display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '90vh',
            background: 'transparent',
            marginTop: '-30px',
            padding: '20px'
          }}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ 
                background: darkMode ? 'rgba(20, 3, 3, 0.8)' : 'rgba(255, 255, 255, 0.9)', 
                backdropFilter: 'blur(12px)',
                padding: '40px 50px 50px 50px', borderRadius: '24px', width: '400px', 
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', 
                border: `1px solid ${darkMode ? 'rgba(220,38,38,0.2)' : 'rgba(220, 38, 38, 0.2)'}`,
                position: 'relative'
              }}
            >
              <button 
                onClick={() => setCurrentView('landing')} 
                style={{ position: 'absolute', top: '20px', left: '20px', background: 'none', border: 'none', color: theme.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '14px', fontWeight: '600' }}
              >
                <X size={18} /> Exit
              </button>

              <div style={{ textAlign: 'center', marginBottom: '35px', marginTop: '10px' }}>
                <div style={{ background: '#dc2626', width: '60px', height: '60px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto', boxShadow: '0 10px 15px -3px rgba(220, 38, 38, 0.4)' }}>
                  <LogIn size={30} color="white" />
                </div>
                <h2 style={{ margin: 0, color: theme.text, fontSize: '28px', fontWeight: '800' }}>Welcome Back</h2>
              </div>

              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: theme.text }}>Username</label>
                  <input 
                    value={loginData.username} 
                    style={{ width: '100%', padding: '14px', borderRadius: '12px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box', outline: 'none' }} 
                    placeholder="Enter username" 
                    onChange={e => setLoginData({...loginData, username: e.target.value})} required 
                  />
                </div>
                
                <div style={{ marginBottom: '30px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: theme.text }}>Password</label>
                  <input 
                    value={loginData.password} 
                    type="password"
                    style={{ width: '100%', padding: '14px', borderRadius: '12px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box', outline: 'none' }} 
                    placeholder="••••••••" 
                    onChange={e => setLoginData({...loginData, password: e.target.value})} required 
                  />
                </div>
                
                <button type="submit" style={{ width: '100%', padding: '16px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px', boxShadow: '0 10px 15px -3px rgba(220, 38, 38, 0.3)' }}>
                  Sign In
                </button>
                
                <p style={{ textAlign: 'center', marginTop: '25px', fontSize: '15px', color: theme.textMuted }}>
                  New here? <span style={{ color: '#dc2626', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setCurrentView('register')}>Create account</span>
                </p>
              </form>
            </motion.div>
          </div>
        
        /* --- DEDICATED REGISTER PAGE --- */
        ) : currentView === 'register' ? (
          <div style={{ 
            display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '90vh',
            background: 'transparent',
            marginTop: '-30px',
            padding: '20px'
          }}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ 
                background: darkMode ? 'rgba(20, 3, 3, 0.8)' : 'rgba(255, 255, 255, 0.9)', 
                backdropFilter: 'blur(12px)',
                padding: '40px 50px 50px 50px', borderRadius: '24px', width: '400px', 
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', 
                border: `1px solid ${darkMode ? 'rgba(220,38,38,0.2)' : 'rgba(220, 38, 38, 0.2)'}`,
                position: 'relative'
              }}
            >
              <button 
                onClick={() => setCurrentView('landing')} 
                style={{ position: 'absolute', top: '20px', left: '20px', background: 'none', border: 'none', color: theme.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '14px', fontWeight: '600' }}
              >
                <X size={18} /> Exit
              </button>

              <div style={{ textAlign: 'center', marginBottom: '35px', marginTop: '10px' }}>
                <div style={{ background: '#dc2626', width: '60px', height: '60px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto', boxShadow: '0 10px 15px -3px rgba(220, 38, 38, 0.4)' }}>
                  <User size={30} color="white" />
                </div>
                <h2 style={{ margin: 0, color: theme.text, fontSize: '28px', fontWeight: '800' }}>Join the Club</h2>
              </div>

              <form onSubmit={handleRegister}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: theme.text }}>Choose Username</label>
                  <input 
                    value={registerData.username} 
                    style={{ width: '100%', padding: '14px', borderRadius: '12px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box', outline: 'none' }} 
                    placeholder="username" 
                    onChange={e => setRegisterData({...registerData, username: e.target.value})} required 
                  />
                </div>
                
                <div style={{ marginBottom: '30px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: theme.text }}>Password</label>
                  <input 
                    value={registerData.password} 
                    type="password"
                    style={{ width: '100%', padding: '14px', borderRadius: '12px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box', outline: 'none' }} 
                    placeholder="Minimum 6 characters" 
                    onChange={e => setRegisterData({...registerData, password: e.target.value})} required 
                  />
                </div>
                
                <button type="submit" style={{ width: '100%', padding: '16px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px', boxShadow: '0 10px 15px -3px rgba(220, 38, 38, 0.3)' }}>
                  Create Account
                </button>
                
                <p style={{ textAlign: 'center', marginTop: '25px', fontSize: '15px', color: theme.textMuted }}>
                  Already a member? <span style={{ color: '#dc2626', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setCurrentView('login')}>Log in here</span>
                </p>
              </form>
            </motion.div>
          </div>
        
        /* --- ADMIN DASHBOARD --- */
        ) : isAdminView ? (
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
              <div style={{ background: theme.card, padding: '20px', borderRadius: '12px', border: `1px solid ${theme.border}`, textAlign: 'center' }}>
                <TrendingUp size={24} color={theme.accent} style={{ marginBottom: '10px' }} />
                <p style={{ color: theme.textMuted, margin: 0, fontSize: '14px' }}>Total Revenue</p>
                <h2 style={{ color: theme.accent, margin: '5px 0' }}>
                  ₹{orders.reduce((sum, o) => {
                    let orderTotal = o.total_price || o.total || o.price;
                    if (!orderTotal && o.items && Array.isArray(o.items)) {
                      orderTotal = o.items.reduce((acc, item) => acc + (Number(item.price || 0) * Number(item.quantity || item.qty || 1)), 0);
                    }
                    return sum + (Number(orderTotal) || 0);
                  }, 0).toFixed(2)}
                </h2>
              </div>
              <div style={{ background: theme.card, padding: '20px', borderRadius: '12px', border: `1px solid ${theme.border}`, textAlign: 'center' }}>
                <BookOpen size={24} color={theme.primary} style={{ marginBottom: '10px' }} />
                <p style={{ color: theme.textMuted, margin: 0, fontSize: '14px' }}>Books in Catalog</p>
                <h2 style={{ color: theme.primary, margin: '5px 0' }}>{books.length}</h2>
              </div>
              <div style={{ background: theme.card, padding: '20px', borderRadius: '12px', border: `1px solid ${theme.border}`, textAlign: 'center' }}>
                <AlertTriangle size={24} color="#ef4444" style={{ marginBottom: '10px' }} />
                <p style={{ color: theme.textMuted, margin: 0, fontSize: '14px' }}>Low Stock Items</p>
                <h2 style={{ color: '#ef4444', margin: '5px 0' }}>{books.filter(b => b.stock < 5).length}</h2>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px', marginBottom: '30px' }}>
              
              <div style={{ background: theme.card, padding: '25px', borderRadius: '12px', border: `1px solid ${theme.border}` }}>
                <h3 style={{ marginTop: 0, marginBottom: '20px', color: theme.primary }}><PlusCircle size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }}/> Add New Book</h3>
                <form onSubmit={handleAddBook}>
                  <input style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box' }} placeholder="Title" value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} required />
                  <input style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box' }} placeholder="Author" value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} required />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <select style={{ flex: 1, padding: '10px', marginBottom: '15px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text }} value={newBook.category} onChange={e => setNewBook({...newBook, category: e.target.value})}>
                      {categories.filter(c => c !== 'All').map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                    <input style={{ flex: 1, padding: '10px', marginBottom: '15px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box' }} type="number" placeholder="Stock" value={newBook.stock} onChange={e => setNewBook({...newBook, stock: e.target.value})} required />
                  </div>
                  <input style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box' }} type="number" placeholder="Price (₹)" value={newBook.price} onChange={e => setNewBook({...newBook, price: e.target.value})} required />
                  
                  <label style={{ display: 'block', fontSize: '13px', color: theme.textMuted, marginBottom: '5px' }}>Upload Cover Image</label>
                  <input type="file" accept="image/*" onChange={e => setNewBook({...newBook, imageFile: e.target.files[0]})} style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box' }} />
                  
                  <label style={{ display: 'block', fontSize: '13px', color: theme.textMuted, marginBottom: '5px' }}>Upload PDF Book</label>
                  <input type="file" accept="application/pdf" onChange={e => setNewBook({...newBook, pdfFile: e.target.files[0]})} style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box' }} />
                  
                  <textarea style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box', fontFamily: 'inherit' }} placeholder="Book Description" value={newBook.description} onChange={e => setNewBook({...newBook, description: e.target.value})} rows="3" />
                  
                  <button type="submit" style={{ width: '100%', padding: '12px', background: theme.primary, color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Save to Catalog</button>
                </form>
              </div>

              <div style={{ background: theme.card, padding: '25px', borderRadius: '12px', border: `1px solid ${theme.border}` }}>
                  <h3 style={{ marginTop: 0, marginBottom: '20px', color: theme.primary }}>Inventory Management</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: `2px solid ${theme.border}`, color: theme.textMuted, fontSize: '14px' }}>
                        <th style={{ padding: '12px 8px' }}>Book</th><th style={{ padding: '12px 8px' }}>Stock</th><th style={{ padding: '12px 8px' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {books.map(b => (
                        <tr key={b.id} style={{ borderBottom: `1px solid ${theme.border}`, backgroundColor: b.stock < 5 ? theme.alertBg : 'transparent' }}>
                          <td style={{ padding: '12px 8px' }}>
                            {b.title}
                            {b.stock < 5 && (
                              <span style={{ marginLeft: '10px', fontSize: '10px', background: '#ef4444', color: 'white', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold' }}>
                                LOW STOCK
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '12px 8px', fontWeight: 'bold', color: b.stock < 5 ? '#ef4444' : theme.text }}>{b.stock}</td>
                          <td style={{ padding: '12px 8px' }}>
                            <button onClick={() => setEditingBook(b)} style={{ background: 'none', border: 'none', cursor: 'pointer', marginRight: '10px' }}><Edit size={18} color={theme.primary} /></button>
                            <button onClick={() => deleteBook(b.id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={18} color="#ef4444" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
              </div>
            </div>

            {/* ADMIN USER MANAGEMENT */}
            <div style={{ background: theme.card, padding: '25px', borderRadius: '12px', border: `1px solid ${theme.border}`, marginBottom: '30px' }}>
              <h3 style={{ marginTop: 0, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: theme.primary }}><Users size={22} color={theme.primary} /> User Management</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: `2px solid ${theme.border}`, color: theme.textMuted, fontSize: '14px' }}>
                    <th style={{ padding: '12px 8px' }}>ID</th><th style={{ padding: '12px 8px' }}>Username</th><th style={{ padding: '12px 8px' }}>Role</th><th style={{ padding: '12px 8px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers.map(u => (
                    <tr key={u.id} style={{ borderBottom: `1px solid ${theme.border}` }}>
                      <td style={{ padding: '12px 8px' }}>{u.id}</td><td style={{ padding: '12px 8px', fontWeight: '500' }}>{u.username}</td>
                      <td style={{ padding: '12px 8px' }}><span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '12px', background: u.is_admin ? (darkMode ? '#450a0a' : '#fef2f2') : theme.bg, color: u.is_admin ? theme.primary : theme.textMuted, fontWeight: 'bold' }}>{u.is_admin ? 'Admin' : 'Customer'}</span></td>
                      <td style={{ padding: '12px 8px', display: 'flex', gap: '10px' }}>
                        <button onClick={() => handleAdminToggle(u.id)} disabled={u.id === user.id} style={{ background: 'none', border: 'none', cursor: u.id === user.id ? 'not-allowed' : 'pointer', color: theme.primary }}><Shield size={18} /></button>
                        <button onClick={() => handleDeleteUser(u.id)} disabled={u.id === user.id} style={{ background: 'none', border: 'none', cursor: u.id === user.id ? 'not-allowed' : 'pointer', color: '#ef4444' }}><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ADMIN SALES REPORT */}
            <div style={{ background: theme.card, padding: '25px', borderRadius: '12px', border: `1px solid ${theme.border}` }}>
              <h3 style={{ marginTop: 0, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: theme.primary }}><Receipt size={22} color={theme.primary} /> Recent Site Sales</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: `2px solid ${theme.border}`, color: theme.textMuted, fontSize: '14px' }}>
                      <th style={{ padding: '12px 8px' }}>Order ID</th><th style={{ padding: '12px 8px' }}>Customer</th><th style={{ padding: '12px 8px' }}>Revenue</th><th style={{ padding: '12px 8px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.length > 0 ? orders.map((order, i) => (
                      <tr key={i} style={{ borderBottom: `1px solid ${theme.border}` }}>
                        <td 
                          style={{ 
                            padding: '12px 8px', 
                            fontWeight: '500', 
                            color: theme.primary, 
                            cursor: 'pointer', 
                            textDecoration: 'underline' 
                          }}
                          onClick={() => setViewingOrder(order)}
                        >
                          #{order.id}
                        </td>
                        <td style={{ padding: '12px 8px' }}>{order.customer_name || order.customer}</td>
                        <td style={{ padding: '12px 8px', color: theme.accent, fontWeight: 'bold' }}>₹{order.total_price || order.total || order.price}</td>
                        <td style={{ padding: '12px 8px' }}>
                          <select 
                            value={order.status || 'Pending'} 
                            onChange={(e) => handleStatusChange(order.id, e.target.value)} 
                            style={{ 
                              padding: '6px 10px', 
                              borderRadius: '6px', 
                              border: `1px solid ${theme.border}`, 
                              backgroundColor: order.status === 'Delivered' ? (darkMode ? '#052e16' : '#dcfce7') : order.status === 'Shipped' ? (darkMode ? '#451a03' : '#fef9c3') : theme.bg, 
                              color: order.status === 'Delivered' ? '#10b981' : order.status === 'Shipped' ? '#f59e0b' : theme.text,
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              outline: 'none'
                            }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </td>
                      </tr>
                    )) : <tr><td colSpan="4" style={{ textAlign: 'center', padding: '30px' }}>No sales recorded.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>

            {/* EDIT BOOK MODAL */}
            {editingBook && (
              <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                <div style={{ background: theme.card, padding: '30px', borderRadius: '12px', width: '400px', position: 'relative', border: `1px solid ${theme.border}` }}>
                  <button onClick={() => setEditingBook(null)} style={{ position: 'absolute', right: '15px', top: '15px', background: 'none', border: 'none', cursor: 'pointer', color: theme.text }}><X size={20}/></button>
                  <h3 style={{ marginTop: 0, color: theme.primary }}>Edit Book</h3>
                  <form onSubmit={handleUpdateBook}>
                    <input style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box' }} value={editingBook.title} onChange={e => setEditingBook({...editingBook, title: e.target.value})} required />
                    <input style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box' }} type="number" step="0.01" value={editingBook.price} onChange={e => setEditingBook({...editingBook, price: e.target.value})} required />
                    <input style={{ width: '100%', padding: '10px', marginBottom: '20px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box' }} type="number" value={editingBook.stock} onChange={e => setEditingBook({...editingBook, stock: e.target.value})} required />
                    
                    <label style={{ display: 'block', fontSize: '13px', color: theme.textMuted, marginBottom: '5px' }}>Update Cover Image (Optional)</label>
                    <input type="file" accept="image/*" onChange={e => setEditingBook({...editingBook, imageFile: e.target.files[0]})} style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box' }} />
                    
                    <label style={{ display: 'block', fontSize: '13px', color: theme.textMuted, marginBottom: '5px' }}>Update PDF Book (Optional)</label>
                    <input type="file" accept="application/pdf" onChange={e => setEditingBook({...editingBook, pdfFile: e.target.files[0]})} style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box' }} />
                    
                    <textarea style={{ width: '100%', padding: '10px', marginBottom: '20px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box', fontFamily: 'inherit' }} placeholder="Description" value={editingBook.description || ''} onChange={e => setEditingBook({...editingBook, description: e.target.value})} rows="3" />

                    <button type="submit" style={{ width: '100%', padding: '12px', background: theme.primary, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Save Changes</button>
                  </form>
                </div>
              </div>
            )}
          </div>

        ) : currentView === 'profile' ? (
          /* --- USER PROFILE VIEW --- */
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: theme.primary }}><Settings color={theme.primary} /> Account Settings</h2>
            <div style={{ background: theme.card, padding: '30px', borderRadius: '12px', border: `1px solid ${theme.border}` }}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 'bold', color: theme.textMuted, marginBottom: '5px' }}>Username</label>
                <input value={user.username} disabled style={{ width: '100%', padding: '10px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.textMuted, boxSizing: 'border-box' }} />
              </div>
              <form onSubmit={handleProfileUpdate}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 'bold', color: theme.text, marginBottom: '5px' }}>Default Shipping Address</label>
                  <textarea value={profileData.address} onChange={e => setProfileData({...profileData, address: e.target.value})} placeholder="Enter your full address..." style={{ width: '100%', padding: '10px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, height: '80px', fontFamily: 'inherit', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 'bold', color: theme.text, marginBottom: '5px' }}>New Password (Optional)</label>
                  <input type="password" value={profileData.password} onChange={e => setProfileData({...profileData, password: e.target.value})} placeholder="Leave blank to keep current" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box' }} />
                </div>
                <button type="submit" style={{ background: theme.primary, color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Save Profile</button>
              </form>
            </div>
          </div>

        ) : currentView === 'wishlist' ? (
          /* --- USER WISHLIST VIEW --- */
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <h2 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: theme.primary }}><Heart fill={theme.primary} color={theme.primary} /> My Wishlist</h2>
            {wishlist.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px', background: theme.card, borderRadius: '12px', border: `1px solid ${theme.border}`, color: theme.textMuted }}>
                <p>Your wishlist is empty.</p>
                <button onClick={() => setCurrentView('shop')} style={{ background: theme.primary, color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', marginTop: '10px', fontWeight: 'bold' }}>Browse Books</button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '25px' }}>
                {wishlist.map(item => item.book && renderBookCard(item.book))}
              </div>
            )}
          </div>

        ) : currentView === 'my-orders' ? (
          /* --- USER ORDERS VIEW --- */
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: theme.primary }}><Clock color={theme.primary} /> Your Order History</h2>
            <div style={{ background: theme.card, padding: '25px', borderRadius: '12px', border: `1px solid ${theme.border}` }}>
              {userOrders.length > 0 ? userOrders.map((order, idx) => (
                <div key={idx} style={{ padding: '20px 0', borderBottom: idx !== userOrders.length -1 ? `1px solid ${theme.border}` : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontWeight: 'bold', color: theme.text, fontSize: '18px' }}>Order #{order.id}</span>
                    <span style={{ color: theme.primary, fontWeight: 'bold', fontSize: '18px' }}>Total: ₹{order.total || order.price}</span>
                  </div>
                  {order.items && order.items.length > 0 && (
                    <div style={{ background: theme.bg, padding: '10px 15px', borderRadius: '6px', marginBottom: '15px' }}>
                      <p style={{ margin: '0 0 5px 0', fontWeight: 'bold', fontSize: '13px', color: theme.textMuted }}>Items Purchased:</p>
                      
                      <ul style={{ fontSize: '13px', color: theme.textMuted, margin: 0, paddingLeft: '20px' }}>
                        {order.items.map((item, index) => (
                          <li key={index} style={{ marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span>{item.title} (x{item.quantity}) - ₹{item.price}</span>
                            
                            {item.pdf_url && (
                              <div style={{ display: 'flex', gap: '10px', marginLeft: '10px' }}>
                                <button 
                                  onClick={() => setReadingPdf(item.pdf_url)} 
                                  style={{ background: 'none', border: 'none', color: theme.primary, cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', padding: 0 }}
                                >
                                  <BookOpen size={16} /> Read
                                </button>
                                <button 
                                  onClick={(e) => handleDownloadPDF(e, item.pdf_url, item.title)} 
                                  style={{ background: 'none', border: 'none', color: theme.accent, cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', padding: 0 }}
                                >
                                  <Download size={16} /> Download
                                </button>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>

                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '14px', color: theme.textMuted }}>
                      Date: <span style={{ color: theme.text }}>{order.date || order.date_ordered}</span> | 
                      Status: <span style={{ fontWeight: 'bold', color: order.status === 'Delivered' ? theme.accent : order.status === 'Shipped' ? '#f59e0b' : theme.primary }}> {order.status || 'Pending'}</span>
                    </div>
                    <button onClick={() => downloadInvoice(order)} style={{ background: theme.bg, color: theme.text, border: `1px solid ${theme.border}`, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', fontWeight: '600' }}><Download size={14} /> Receipt</button>
                  </div>
                </div>
              )) : (
                <div style={{ textAlign: 'center', padding: '40px', color: theme.textMuted }}>
                  <p>You haven't placed any orders yet.</p>
                  <button onClick={() => setCurrentView('shop')} style={{ background: theme.primary, color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', marginTop: '10px', fontWeight: 'bold' }}>Start Shopping</button>
                </div>
              )}
            </div>
          </div>

        ) : (
          /* --- USER SHOP VIEW --- */
          <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '30px', overflowX: 'auto', paddingBottom: '10px' }}>
              {categories.map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat)} style={{ padding: '10px 20px', borderRadius: '25px', border: `1px solid ${theme.border}`, backgroundColor: selectedCategory === cat ? theme.primary : theme.card, color: selectedCategory === cat ? 'white' : theme.textMuted, cursor: 'pointer', fontWeight: '600', whiteSpace: 'nowrap' }}>{cat}</button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '30px', alignItems: 'flex-start' }}>
              <div style={{ flex: 3 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '25px' }}>
                  
                  <AnimatePresence>
                    {displayedBooks.length > 0 ? displayedBooks.slice(0, visibleCount).map(book => renderBookCard(book)) : (
                      <div style={{ textAlign: 'center', gridColumn: '1/-1', padding: '50px', color: theme.textMuted }}><Tag size={48} style={{ marginBottom: '10px', display: 'inline-block' }} /><p>No books found matching your criteria.</p></div>
                    )}
                  </AnimatePresence>
                </div>
                
                {displayedBooks.length > visibleCount && (
                  <div style={{ textAlign: 'center', marginTop: '40px' }}>
                    <button 
                      onClick={() => setVisibleCount(prev => prev + 8)}
                      style={{ padding: '12px 30px', background: 'none', border: `2px solid ${theme.primary}`, color: theme.primary, borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                      Load More Books
                    </button>
                  </div>
                )}
              </div>

              {/* --- ADVANCED CART PANEL --- */}
              <div style={{ flex: 1, minWidth: '320px' }}>
                <div style={{ background: theme.card, padding: '25px', borderRadius: '12px', border: `1px solid ${theme.border}`, position: 'sticky', top: '100px', boxShadow: darkMode ? '0 10px 25px rgba(0,0,0,0.5)' : '0 10px 25px rgba(0,0,0,0.05)' }}>
                  <h3 style={{ marginTop: 0, marginBottom: '20px', borderBottom: `1px solid ${theme.border}`, paddingBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px', color: theme.primary }}><ShoppingCart size={20}/> Your Cart</h3>
                  
                  <div style={{ maxHeight: '40vh', overflowY: 'auto', marginBottom: '20px', paddingRight: '5px' }}>
                    {cart.length === 0 ? <p style={{ color: theme.textMuted, textAlign: 'center', margin: '20px 0' }}>Your cart is empty.</p> : cart.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', flexDirection: 'column', fontSize: '14px', marginBottom: '12px', background: theme.bg, padding: '12px', borderRadius: '8px', border: `1px solid ${theme.border}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <span style={{ color: theme.text, fontWeight: '600' }}>{item.title}</span>
                          <span style={{ fontWeight: 'bold', color: theme.primary }}>₹{(item.price * item.qty).toFixed(2)}</span>
                        </div>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: theme.textMuted, fontSize: '12px' }}>₹{item.price} each</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: theme.card, border: `1px solid ${theme.border}`, borderRadius: '6px', padding: '2px 6px' }}>
                            <button onClick={() => updateCartQty(item.id, -1)} disabled={item.qty <= 1} style={{ background: 'none', border: 'none', cursor: item.qty <= 1 ? 'not-allowed' : 'pointer', color: theme.textMuted, display: 'flex', alignItems: 'center' }}><Minus size={14} /></button>
                            <span style={{ fontWeight: 'bold', width: '20px', textAlign: 'center', color: theme.text }}>{item.qty}</span>
                            <button onClick={() => updateCartQty(item.id, 1)} disabled={item.qty >= item.stock} style={{ background: 'none', border: 'none', cursor: item.qty >= item.stock ? 'not-allowed' : 'pointer', color: theme.textMuted, display: 'flex', alignItems: 'center' }}><Plus size={14} /></button>
                          </div>
                          <button onClick={() => removeFromCart(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }} title="Remove Item"><Trash2 size={16} /></button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ borderTop: `2px solid ${theme.border}`, paddingTop: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>
                      <span>Total:</span><span style={{ color: theme.primary }}>₹{cart.reduce((sum, item) => sum + (item.price * item.qty), 0).toFixed(2)}</span>
                    </div>
                    <button onClick={initiateCheckout} disabled={cart.length === 0} style={{ width: '100%', padding: '14px', background: cart.length > 0 ? theme.primary : theme.border, color: 'white', border: 'none', borderRadius: '8px', cursor: cart.length > 0 ? 'pointer' : 'not-allowed', fontWeight: 'bold' }}>Place Order</button>
                    {cart.length > 0 && <button onClick={() => setCart([])} style={{ width: '100%', marginTop: '10px', background: 'none', border: 'none', color: theme.textMuted, cursor: 'pointer', fontSize: '13px' }}>Clear Cart</button>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* --- ORDER DETAIL MODAL --- */}
      {viewingOrder && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 4000 }}>
          <div style={{ background: theme.card, padding: '30px', borderRadius: '12px', width: '450px', position: 'relative', color: theme.text, border: `1px solid ${theme.border}` }}>
            <button onClick={() => setViewingOrder(null)} style={{ position: 'absolute', right: '15px', top: '15px', background: 'none', border: 'none', cursor: 'pointer', color: theme.text }}><X size={20}/></button>
            <h3 style={{ marginTop: 0, color: theme.primary }}>Order Details #{viewingOrder.id}</h3>
            <hr style={{ borderColor: theme.border, margin: '15px 0' }} />
            <p style={{ fontSize: '14px' }}><strong>Customer:</strong> {viewingOrder.customer_name || viewingOrder.customer}</p>
            <p style={{ fontSize: '14px' }}><strong>Address:</strong> {viewingOrder.address || 'No address provided'}</p>
            
            <div style={{ background: theme.bg, padding: '15px', borderRadius: '8px', marginTop: '15px' }}>
              <p style={{ margin: '0 0 10px 0', fontWeight: 'bold', fontSize: '13px' }}>Items Purchased:</p>
              <ul style={{ paddingLeft: '20px', margin: 0, fontSize: '14px' }}>
                {viewingOrder.items?.map((item, i) => (
                  <li key={i} style={{ marginBottom: '5px' }}>{item.title} (x{item.quantity}) - ₹{item.price}</li>
                ))}
              </ul>
            </div>
            <h4 style={{ textAlign: 'right', color: theme.primary, marginTop: '20px' }}>
              Total: ₹{parseFloat(viewingOrder.total_price || viewingOrder.total || viewingOrder.price || 0).toFixed(2)}
            </h4>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;