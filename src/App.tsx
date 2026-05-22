/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, X, Plus, Minus, ArrowRight, Star, Heart, Menu, Search, User, Instagram, Music2, Facebook, MapPin, Phone, Mail, Share2, ChevronDown } from 'lucide-react';
import { PRODUCTS } from './constants';
import { Product, CartItem, Category } from './types';

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
  </svg>
);

const HERO_ITEMS = [
  { word: "Glamour", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2670&auto=format&fit=crop" },
  { word: "Radiance", image: "https://images.unsplash.com/photo-1599305090598-fe179d501227?q=80&w=2670&auto=format&fit=crop" },
  { word: "Glow", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=2670&auto=format&fit=crop" }
];

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [heroIdx, setHeroIdx] = useState(0);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [currency, setCurrency] = useState<'UGX' | 'USD' | 'KES' | 'TZS' | 'RWF' | 'BIF'>('UGX');

  const [checkoutMode, setCheckoutMode] = useState(false);
  const [locationQuery, setLocationQuery] = useState('');
  const [locationSuggestions, setLocationSuggestions] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState('');
  const [apiCountries, setApiCountries] = useState<{code: string, name: string, flagImg: string, cca2: string}[]>([]);
  const [countryCode, setCountryCode] = useState('+256');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [contactNumber, setContactNumber] = useState('');

  useEffect(() => {
    fetch('https://restcountries.com/v3.1/all?fields=name,flags,idd,cca2')
      .then(res => res.json())
      .then((data: any[]) => {
        const formatted = data.map(c => {
          const root = c.idd?.root || '';
          const suffix = (c.idd?.suffixes?.length === 1) ? c.idd.suffixes[0] : '';
          return {
            code: root + suffix,
            name: c.name?.common || 'Unknown',
            flagImg: c.flags?.svg || c.flags?.png || '',
            cca2: c.cca2 || ''
          };
        }).filter(c => c.code)
          .sort((a, b) => a.name.localeCompare(b.name));
        
        // Find Uganda to place it at the top or just use as default
        const uganda = formatted.find(c => c.cca2 === 'UG');
        const others = formatted.filter(c => c.cca2 !== 'UG');
        
        setApiCountries(uganda ? [uganda, ...others] : formatted);
      })
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (locationQuery.length > 2 && locationQuery !== selectedLocation) {
      const delayFn = setTimeout(() => {
        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationQuery)}&countrycodes=ug`)
          .then(res => res.json())
          .then(data => setLocationSuggestions(data))
          .catch(err => console.error(err));
      }, 500);
      return () => clearTimeout(delayFn);
    } else {
      setLocationSuggestions([]);
    }
  }, [locationQuery, selectedLocation]);

  useEffect(() => {
    const interval = setInterval(() => {
      setHeroIdx(prev => (prev + 1) % HERO_ITEMS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Derived state
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(p => 
      (activeCategory === 'All' || p.category === activeCategory) &&
      (p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
       p.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [activeCategory, searchQuery]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const wishlistCount = wishlist.length;

  const formatPrice = (priceInUgx: number) => {
    const rates: Record<string, number> = {
      UGX: 1,
      USD: 3800,
      KES: 28.5,
      TZS: 1.47,
      RWF: 2.9,
      BIF: 1.33
    };
    
    if (currency === 'UGX') {
      return `UGX ${priceInUgx.toLocaleString()}`;
    }
    
    const rate = rates[currency] || 1;
    const converted = priceInUgx / rate;
    
    if (currency === 'USD') return `$${converted.toFixed(2)}`;
    return `${currency} ${Math.round(converted).toLocaleString()}`;
  };

  const toggleWishlist = (product: Product) => {
    setWishlist(prev => {
      if (prev.find(item => item.id === product.id)) {
        return prev.filter(item => item.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const isInWishlist = (productId: string) => wishlist.some(item => item.id === productId);

  // Actions
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handleCheckout = () => {
    setCheckoutMode(true);
  };

  const confirmOrder = () => {
    let text = `*New Order - Jemi Glam*\n\n`;
    text += `*Location:* ${selectedLocation || locationQuery}\n`;
    text += `*Contact:* ${countryCode} ${contactNumber}\n\n`;
    text += `*Items:*\n`;
    cart.forEach(item => {
      text += `- ${item.quantity}x ${item.name} (${formatPrice(item.price * item.quantity)})\n`;
    });
    text += `\n*Total:* ${formatPrice(cartTotal)}\n`;
    
    window.open(`https://wa.me/256700757225?text=${encodeURIComponent(text)}`, '_blank');
    
    setCart([]);
    setIsCheckoutOpen(true);
    setIsCartOpen(false);
    setCheckoutMode(false);
    setLocationQuery('');
    setContactNumber('');
    setSelectedLocation('');
  };

  return (
    <div className="min-h-screen bg-brand-cream text-brand-black selection:bg-brand-rose selection:text-brand-black">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-brand-cream/80 backdrop-blur-md border-b border-brand-rose/30">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Menu className="w-6 h-6 md:hidden cursor-pointer" />
            <a href="/" className="text-3xl font-serif font-semibold tracking-tight text-brand-black">
              Jemi<span className="text-brand-gold italic">Glam</span>
            </a>
            <div className="hidden md:flex items-center gap-6 text-sm font-medium tracking-wide text-brand-black/60">
              {[
                { id: 'All', label: 'All Items' },
                { id: 'Wear', label: 'Ladies\' Wear' },
                { id: 'Skincare', label: 'Skin Care' },
                { id: 'Gloss', label: 'Lip Gloss' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id as any)}
                  className={`hover:text-brand-black transition-colors ${activeCategory === tab.id ? 'text-brand-black border-b-2 border-brand-gold pb-1' : 'pb-1'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            <div className="hidden sm:flex items-center bg-white/50 border border-brand-rose/50 rounded-full px-4 py-2 gap-2">
              <Search className="w-4 h-4 text-brand-black/40" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-transparent text-sm focus:outline-none w-32 md:w-48"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as any)}
              className="text-xs font-bold px-2 py-1 bg-transparent border border-brand-rose/50 rounded hover:bg-brand-rose/20 transition-colors outline-none cursor-pointer"
            >
              <option value="UGX">UGX</option>
              <option value="USD">USD</option>
              <option value="KES">KES</option>
              <option value="TZS">TZS</option>
              <option value="RWF">RWF</option>
              <option value="BIF">BIF</option>
            </select>
            <User className="w-6 h-6 cursor-pointer hover:text-brand-gold transition-colors" />
            <button 
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2 hover:bg-brand-rose/20 rounded-full transition-colors"
            >
              <Heart className="w-6 h-6" />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 bg-brand-gold text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
                  {wishlistCount}
                </span>
              )}
            </button>
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 hover:bg-brand-rose/20 rounded-full transition-colors"
            >
              <ShoppingBag className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-brand-gold text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0 bg-brand-cream">
            <AnimatePresence>
              <motion.img 
                key={heroIdx}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 0.9, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2 }}
                src={HERO_ITEMS[heroIdx].image}
                className="absolute inset-0 w-full h-full object-cover"
                alt="Hero"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-brand-cream z-10 via-white/50 to-white/30 pointer-events-none" />
          </div>
          
          <div className="relative z-10 text-center px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="block text-sm uppercase tracking-[0.3em] text-brand-black/70 mb-4 font-medium backdrop-blur-md bg-white/40 border border-white/50 inline-block px-4 py-1 rounded-full">
                Elegance Redefined
              </span>
              <h1 className="text-6xl md:text-8xl font-serif font-bold text-brand-black mb-8 leading-tight drop-shadow-sm">
                The Art <br /> of <AnimatePresence mode="wait"><motion.span key={heroIdx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5 }} className="italic font-light inline-block min-w-[200px] text-[#A03050]">{HERO_ITEMS[heroIdx].word}</motion.span></AnimatePresence>
              </h1>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button 
                  onClick={() => {
                    setActiveCategory('Wear');
                    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-8 py-4 bg-brand-rose text-brand-gold border-2 border-[#F2C4CF] rounded-full font-bold tracking-widest uppercase text-xs hover:bg-brand-gold hover:border-brand-gold hover:text-white transition-all duration-500 w-full sm:w-auto"
                >
                  Shop the Collection
                </button>
                <button 
                  onClick={() => {
                    setActiveCategory('Gloss');
                    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-8 py-4 bg-white/60 backdrop-blur-md text-brand-black border border-brand-black/10 rounded-full font-medium tracking-widest uppercase text-xs hover:bg-white hover:border-brand-black/30 transition-all duration-500 w-full sm:w-auto"
                >
                  Gloss up Now
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Product Grid */}
        <section id="collection" className="max-w-7xl mx-auto px-4 md:px-8 py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <h2 className="text-4xl font-serif font-semibold mb-2">Editor's Selection</h2>
              <p className="text-brand-black/50 max-w-md">Curated luxury essentials for your wardrobe and beauty ritual.</p>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 md:pb-0 scrollbar-hide">
              {[
                { id: 'All', label: 'All Items' },
                { id: 'Wear', label: '👗 Ladies\' Wear' },
                { id: 'Skincare', label: '✨ Skin Care' },
                { id: 'Gloss', label: '💋 Lip Gloss' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id as any)}
                  className={`whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-semibold transition-all border ${
                    activeCategory === tab.id 
                      ? 'bg-brand-gold text-white border-brand-gold shadow-md shadow-brand-gold/20' 
                      : 'bg-white border-brand-rose text-brand-black/70 hover:bg-brand-rose/20'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product, idx) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="group"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-2xl mb-6 bg-white shadow-sm border border-brand-rose/20">
                    {product.isJemiChoice && (
                      <div className="absolute top-4 left-4 z-10 bg-brand-gold text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-lg">
                        <Star className="w-3 h-3 fill-white" /> Jemi's Choice
                      </div>
                    )}
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleWishlist(product); }}
                      className={`absolute top-4 right-4 z-10 p-2 backdrop-blur-md rounded-full transition-opacity hover:bg-white ${isInWishlist(product.id) ? 'bg-white opacity-100 text-brand-rose' : 'bg-white/80 opacity-0 group-hover:opacity-100 text-brand-black'}`}
                    >
                      <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-brand-rose' : ''}`} />
                    </button>
                    
                    <div 
                      className="w-full h-full cursor-pointer"
                      onClick={() => setPreviewProduct(product)}
                    >
                      <img 
                        src={product.image} 
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                    
                    <div className="absolute inset-x-0 bottom-0 p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                      <button 
                        onClick={() => addToCart(product)}
                        className="w-full bg-brand-rose text-brand-gold border-2 border-[#F2C4CF] py-4 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-brand-gold hover:border-brand-gold hover:text-white transition-colors flex items-center justify-center gap-2"
                      >
                        <Plus className="w-4 h-4" /> Add to Cart
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-serif font-medium group-hover:text-brand-gold transition-colors">{product.name}</h3>
                    <p className="text-xs text-brand-black/40 line-clamp-1">{product.description}</p>
                    <div className="flex items-center gap-3 pt-1">
                      {product.originalPrice && (
                        <span className="text-[#97767F] line-through text-sm decoration-[#97767F] font-medium">{formatPrice(product.originalPrice)}</span>
                      )}
                      <span className="text-lg font-medium text-brand-black">{formatPrice(product.price)}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/256700757225"
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#25D366] text-white rounded-full shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-center justify-center cursor-pointer"
        title="Chat on WhatsApp"
      >
        <WhatsAppIcon className="w-8 h-8" />
      </a>

      {/* Footer */}
      <footer className="bg-[#302628] text-[#e3dedf] py-12 text-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1">
             <a href="/" className="text-[32px] font-serif tracking-tight text-[#fdfcfd] mb-1 block">
              Jemi Glam
            </a>
            <p className="text-[#a19a9c] mb-1">
              Fashion · Beauty · Confidence
            </p>
            <p className="text-[#a19a9c] text-xs uppercase tracking-wider mb-8">
              Kansanga near KIU
            </p>
            <div className="flex gap-3">
               <a 
                href="https://www.instagram.com/jemiglam?igsh=MWs0MDRkejFodng4Mg==" 
                target="_blank" 
                rel="noreferrer"
                className="w-10 h-10 rounded-full border border-[#a19a9c]/30 flex items-center justify-center hover:bg-[#a19a9c]/10 transition-colors cursor-pointer text-[#e3dedf]"
                title="Instagram"
               >
                 <Instagram className="w-4 h-4" />
               </a>
               <a 
                href="#" 
                target="_blank" 
                rel="noreferrer"
                className="w-10 h-10 rounded-full border border-[#a19a9c]/30 flex items-center justify-center hover:bg-[#a19a9c]/10 transition-colors cursor-pointer text-[#e3dedf]"
                title="Facebook"
               >
                 <Facebook className="w-4 h-4" />
               </a>
               <a 
                href="https://www.tiktok.com/@jemiglam?_r=1&_t=ZS-96JzygqbpC6" 
                target="_blank" 
                rel="noreferrer"
                className="w-10 h-10 rounded-full border border-[#a19a9c]/30 flex items-center justify-center hover:bg-[#a19a9c]/10 transition-colors cursor-pointer text-[#e3dedf]"
                title="TikTok"
               >
                 <Music2 className="w-4 h-4" />
               </a>
               <a 
                href="https://wa.me/256700757225" 
                target="_blank" 
                rel="noreferrer"
                className="w-10 h-10 rounded-full border border-[#a19a9c]/30 flex items-center justify-center hover:bg-[#a19a9c]/10 transition-colors cursor-pointer text-[#e3dedf]"
                title="WhatsApp Us"
               >
                 <WhatsAppIcon className="w-4 h-4" />
               </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-6 text-xs uppercase tracking-widest text-[#fdfcfd]">Shop</h4>
            <ul className="space-y-4 text-[#e3dedf]">
              <li className="hover:text-white cursor-pointer transition-colors">Ladies' Wear</li>
              <li className="hover:text-white cursor-pointer transition-colors">Skin Care</li>
              <li className="hover:text-white cursor-pointer transition-colors">Lip Gloss</li>
              <li className="hover:text-white cursor-pointer transition-colors">New Arrivals</li>
              <li className="hover:text-white cursor-pointer transition-colors">Best Sellers</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-6 text-xs uppercase tracking-widest text-[#fdfcfd]">Help</h4>
            <ul className="space-y-4 text-[#e3dedf]">
              <li className="hover:text-white cursor-pointer transition-colors">Size Guide</li>
              <li className="hover:text-white cursor-pointer transition-colors">Shipping & Returns</li>
              <li className="hover:text-white cursor-pointer transition-colors">FAQ</li>
              <li className="hover:text-white cursor-pointer transition-colors">Contact Us</li>
              <li className="hover:text-white cursor-pointer transition-colors">Track Order</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-6 text-xs uppercase tracking-widest text-[#fdfcfd]">Contact</h4>
            <ul className="space-y-4 text-[#e3dedf]">
              <li className="flex items-center gap-3 hover:text-white transition-colors cursor-default">
                <MapPin className="w-4 h-4 text-[#9F3556] fill-Current" />
                <span>Kansanga near KIU</span>
              </li>
              <li className="flex items-center gap-3 hover:text-white transition-colors">
                <Phone className="w-4 h-4 text-[#9F3556] fill-Current" />
                <div className="flex flex-col">
                  <span>+256 700 757225</span>
                  <span>+256 743 793802</span>
                </div>
              </li>
              <li className="flex items-center gap-3 hover:text-white transition-colors">
                <Mail className="w-4 h-4 text-[#a19a9c] fill-Current" />
                <span>support@jemiglam.ug</span>
              </li>
            </ul>
            <div className="mt-8 text-[#a19a9c]">
              <p>Mon–Sat: 9am – 7pm</p>
              <p>Sun: 11am – 5pm</p>
            </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 md:px-8 mt-12 pt-6 border-t border-[#a19a9c]/20 flex flex-col md:flex-row justify-between items-center text-[#a19a9c]">
          <div>© {new Date().getFullYear()} Jemi Glam. All rights reserved.</div>
          <div className="flex gap-6 mt-4 md:mt-0">
            <span className="hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-white cursor-pointer transition-colors">Cookie Policy</span>
          </div>
        </div>
      </footer>

      {/* Cart Sidebar */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-md bg-brand-cream shadow-2xl z-[70] flex flex-col"
            >
              <div className="p-8 border-b border-brand-rose flex items-center justify-between">
                <h2 className="text-2xl font-serif font-semibold">Your Bag ({cartCount})</h2>
                <button 
                  onClick={() => { setIsCartOpen(false); setCheckoutMode(false); }}
                  className="p-2 hover:bg-brand-rose/20 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                {checkoutMode ? (
                  <div className="space-y-6">
                    <h3 className="font-serif text-xl font-medium border-b border-brand-rose pb-4">Delivery Details</h3>
                    <div className="space-y-4">
                      <div className="relative">
                        <label className="block text-xs uppercase tracking-widest text-brand-black/50 mb-2">Delivery Location</label>
                        <input
                          type="text"
                          value={locationQuery}
                          onChange={(e) => {
                            setLocationQuery(e.target.value);
                            setSelectedLocation('');
                          }}
                          placeholder="Search your location..."
                          className="w-full bg-white border border-brand-rose rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-brand-gold transition-colors"
                        />
                        {locationSuggestions.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-white border border-brand-rose rounded-lg shadow-lg max-h-48 overflow-y-auto">
                            {locationSuggestions.map((sug, i) => (
                              <div
                                key={i}
                                onClick={() => {
                                  setLocationQuery(sug.display_name);
                                  setSelectedLocation(sug.display_name);
                                  setLocationSuggestions([]);
                                }}
                                className="px-4 py-2 text-sm hover:bg-brand-rose/20 cursor-pointer border-b border-brand-rose/30 last:border-0"
                              >
                                {sug.display_name}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-widest text-brand-black/50 mb-2">Contact Number</label>
                        <div className="flex bg-white border border-brand-rose rounded-lg focus-within:border-brand-gold transition-colors relative">
                          <div className="relative flex items-center">
                            <div
                              onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                              className="flex items-center gap-2 bg-transparent pl-4 pr-3 py-3 text-sm text-brand-black/70 cursor-pointer border-r border-brand-rose/50 min-w-[90px]"
                            >
                              {(() => {
                                const selected = apiCountries.find(c => c.code === countryCode);
                                if (selected && selected.flagImg) {
                                  return (
                                    <>
                                      <img src={selected.flagImg} alt={selected.name} className="w-5 h-3.5 object-cover rounded-[2px]" />
                                      <span>{selected.code}</span>
                                    </>
                                  );
                                }
                                return <span>{countryCode}</span>;
                              })()}
                              <ChevronDown className="w-4 h-4 text-brand-black/50 ml-1" />
                            </div>
                            
                            <AnimatePresence>
                              {showCountryDropdown && (
                                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                                  <div 
                                    className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                                    onClick={() => setShowCountryDropdown(false)}
                                  />
                                  <motion.div 
                                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                    className="relative w-full max-w-sm h-auto max-h-[60vh] flex flex-col bg-white border border-brand-rose rounded-xl shadow-2xl z-10 overflow-hidden"
                                  >
                                    <div className="bg-white px-4 py-4 border-b border-brand-rose/50 flex justify-between items-center shrink-0">
                                      <span className="font-serif font-medium text-brand-black">Select Country</span>
                                      <X className="w-5 h-5 cursor-pointer text-brand-black/50 hover:text-brand-black transition-colors" onClick={() => setShowCountryDropdown(false)} />
                                    </div>
                                    <div className="overflow-y-auto px-2 py-2">
                                      {apiCountries.map((country, idx) => (
                                        <div
                                          key={`${country.cca2}-${idx}`}
                                          onClick={() => {
                                            setCountryCode(country.code);
                                            setShowCountryDropdown(false);
                                          }}
                                          className="flex items-center gap-3 px-3 py-3 hover:bg-brand-rose/30 rounded-lg cursor-pointer text-sm transition-colors"
                                        >
                                          <img src={country.flagImg} alt={country.name} className="w-7 h-5 object-cover rounded-[2px] shadow-sm flex-shrink-0" />
                                          <span className="font-medium text-brand-black w-14">{country.code}</span>
                                          <span className="text-brand-black/70 truncate flex-1">{country.name}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </motion.div>
                                </div>
                              )}
                            </AnimatePresence>
                          </div>
                          <input
                            type="tel"
                            value={contactNumber}
                            onChange={(e) => {
                              let val = e.target.value.replace(/\D/g, '');
                              val = val.replace(/^0+/, '');
                              setContactNumber(val);
                            }}
                            placeholder="e.g. 700 000000"
                            className="bg-transparent flex-1 px-4 py-3 text-sm focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => setCheckoutMode(false)}
                      className="text-xs uppercase tracking-widest text-brand-black/50 hover:text-brand-black transition-colors"
                    >
                      &larr; Back to Cart
                    </button>
                  </div>
                ) : cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-40 italic">
                    <ShoppingBag className="w-12 h-12 mb-4" />
                    <p>Your bag is currently empty.</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="flex gap-6 group">
                      <div className="w-24 h-32 flex-shrink-0 bg-white rounded-xl overflow-hidden border border-brand-rose/30">
                        <img src={item.image} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start">
                            <h3 className="font-serif font-medium text-lg leading-tight">{item.name}</h3>
                            <button 
                              onClick={() => removeFromCart(item.id)}
                              className="text-brand-black/30 hover:text-red-500 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-xs text-brand-black/40 mt-1 uppercase tracking-wider">{item.category}</p>
                        </div>
                        <div className="flex justify-between items-end">
                          <div className="flex items-center gap-4 bg-white/50 border border-brand-rose/50 rounded-lg px-2 py-1">
                            <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:text-brand-gold transition-colors"><Minus className="w-3 h-3" /></button>
                            <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:text-brand-gold transition-colors"><Plus className="w-3 h-3" /></button>
                          </div>
                          <p className="font-medium text-lg">{formatPrice(item.price * item.quantity)}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-8 border-t border-brand-rose bg-white/50 space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xl font-serif font-bold pt-2">
                      <span>Total</span>
                      <span>{formatPrice(cartTotal)}</span>
                    </div>
                  </div>
                  {checkoutMode ? (
                    <button 
                      onClick={confirmOrder}
                      disabled={!locationQuery || !contactNumber}
                      className="w-full bg-brand-black text-white py-5 rounded-full font-medium tracking-widest uppercase text-xs hover:bg-brand-gold transition-all duration-500 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Confirm Order
                    </button>
                  ) : (
                    <button 
                      onClick={handleCheckout}
                      className="w-full bg-brand-black text-white py-5 rounded-full font-medium tracking-widest uppercase text-xs hover:bg-brand-gold transition-all duration-500 flex items-center justify-center gap-2 group"
                    >
                      Proceed to Checkout <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Wishlist Sidebar */}
      <AnimatePresence>
        {isWishlistOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsWishlistOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-md bg-brand-cream shadow-2xl z-[70] flex flex-col"
            >
              <div className="p-8 border-b border-brand-rose flex items-center justify-between">
                <h2 className="text-2xl font-serif font-semibold">Your Wishlist ({wishlistCount})</h2>
                <button 
                  onClick={() => setIsWishlistOpen(false)}
                  className="p-2 hover:bg-brand-rose/20 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                {wishlist.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-40 italic">
                    <Heart className="w-12 h-12 mb-4" />
                    <p>Your wishlist is currently empty.</p>
                  </div>
                ) : (
                  wishlist.map((item) => (
                    <div key={item.id} className="flex gap-6 group">
                      <div className="w-24 h-32 flex-shrink-0 bg-white rounded-xl overflow-hidden border border-brand-rose/30">
                        <img src={item.image} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start">
                            <h3 className="font-serif font-medium text-lg leading-tight cursor-pointer hover:text-brand-gold transition-colors" onClick={() => { setIsWishlistOpen(false); setPreviewProduct(item); }}>{item.name}</h3>
                            <button 
                              onClick={() => toggleWishlist(item)}
                              className="text-brand-black/30 hover:text-red-500 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-xs text-brand-black/40 mt-1 uppercase tracking-wider">{item.category}</p>
                        </div>
                        <div className="flex justify-between items-end">
                          <p className="font-medium text-lg">{formatPrice(item.price)}</p>
                          <button 
                            onClick={() => {
                              addToCart(item);
                            }}
                            className="bg-brand-rose text-brand-gold px-3 py-1.5 rounded-full font-bold text-[10px] uppercase tracking-widest hover:bg-brand-gold hover:text-white transition-colors"
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Product Preview Modal */}
      <AnimatePresence>
        {previewProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewProduct(null)}
              className="absolute inset-0 bg-brand-black/60 backdrop-blur-xl cursor-zoom-out"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-4xl bg-brand-cream overflow-hidden rounded-[2rem] shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
            >
              <button 
                onClick={() => setPreviewProduct(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/70 backdrop-blur flex items-center justify-center rounded-full hover:bg-brand-rose transition-colors"
                title="Close Preview"
              >
                <X className="w-5 h-5 text-brand-black" />
              </button>
              
              <div className="w-full h-64 sm:h-80 md:h-auto md:w-1/2 flex-shrink-0">
                <img src={previewProduct.image} alt={previewProduct.name} className="w-full h-full object-cover" />
              </div>

              <div className="w-full md:w-1/2 p-6 md:p-12 flex flex-col bg-brand-cream overflow-y-auto flex-1 min-h-0">
                <div className="mb-4 flex items-center gap-2 flex-shrink-0">
                  <span className="text-xs uppercase tracking-widest px-3 py-1 bg-brand-rose/30 text-brand-black rounded-full font-medium">
                    {previewProduct.category}
                  </span>
                  {previewProduct.isJemiChoice && (
                    <span className="text-xs uppercase tracking-widest px-3 py-1 bg-brand-gold/10 text-brand-gold rounded-full font-medium flex items-center gap-1">
                      <Star className="w-3 h-3 fill-brand-gold" /> Jemi's Choice
                    </span>
                  )}
                </div>
                
                <div className="flex items-start justify-between gap-4 mb-2 md:mb-4">
                  <h2 className="text-2xl md:text-5xl font-serif font-bold text-brand-black leading-tight">{previewProduct.name}</h2>
                  <button 
                    onClick={() => toggleWishlist(previewProduct)}
                    className={`mt-2 p-3 flex-shrink-0 border-2 rounded-full transition-all ${isInWishlist(previewProduct.id) ? 'bg-brand-rose border-brand-rose text-white' : 'border-[#F2C4CF] text-[#F2C4CF] hover:bg-brand-rose/20 hover:border-brand-rose hover:text-brand-rose'}`}
                  >
                    <Heart className={`w-5 h-5 md:w-6 md:h-6 ${isInWishlist(previewProduct.id) ? 'fill-current' : ''}`} />
                  </button>
                </div>
                <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
                  {previewProduct.originalPrice && (
                    <span className="text-[#97767F] line-through text-base md:text-lg decoration-[#97767F] font-medium">{formatPrice(previewProduct.originalPrice)}</span>
                  )}
                  <span className="text-xl md:text-3xl font-medium text-brand-black">{formatPrice(previewProduct.price)}</span>
                </div>
                
                <p className="text-brand-black/60 leading-relaxed mb-6 md:mb-10 text-sm md:text-lg">
                  {previewProduct.description}
                </p>

                <div className="space-y-4 mt-auto">
                  <button 
                    onClick={() => {
                        addToCart(previewProduct);
                        setPreviewProduct(null);
                        setIsCartOpen(true);
                    }}
                    className="w-full bg-brand-rose text-brand-gold border-2 border-[#F2C4CF] py-4 md:py-5 rounded-full font-bold text-sm uppercase tracking-widest hover:bg-brand-gold hover:border-brand-gold hover:text-white transition-all shadow-md hover:shadow-xl flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-5 h-5" /> Add to Cart
                  </button>
                  <button 
                    onClick={async () => {
                      const shareData = {
                        title: `Jemi Glam - ${previewProduct.name}`,
                        text: `Check out ${previewProduct.name} at Jemi Glam for ${formatPrice(previewProduct.price)}!`,
                        url: window.location.href,
                      };
                      if (navigator.share) {
                        try {
                          await navigator.share(shareData);
                        } catch (err) {
                          console.log('Error sharing', err);
                        }
                      } else {
                        const waText = encodeURIComponent(`${shareData.text} ${shareData.url}`);
                        window.open(`https://wa.me/?text=${waText}`, '_blank');
                      }
                    }}
                    className="w-full bg-transparent text-brand-black border-2 border-brand-black/10 py-4 md:py-5 rounded-full font-bold text-sm uppercase tracking-widest hover:bg-brand-black/5 transition-all flex items-center justify-center gap-2"
                  >
                    <Share2 className="w-5 h-5" /> Share Product
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Checkout Success Modal */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCheckoutOpen(false)}
              className="absolute inset-0 bg-brand-black/60 backdrop-blur-xl"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-brand-cream rounded-[2rem] p-12 text-center shadow-2xl border border-brand-gold/30"
            >
              <div className="w-24 h-24 bg-brand-gold/10 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
                <ShoppingBag className="w-10 h-10 text-brand-gold" />
              </div>
              <h2 className="text-4xl font-serif font-bold mb-4">Transaction Confirmed</h2>
              <p className="text-brand-black/50 mb-10 leading-relaxed">
                Thank you for choosing Jemi Glam. Your order has been curated and is preparing for departure. A confirmation receipt has been sent to your inbox.
              </p>
              <div className="space-y-4">
                <button 
                  onClick={() => setIsCheckoutOpen(false)}
                  className="w-full py-4 bg-brand-black text-white rounded-full font-medium tracking-widest uppercase text-xs hover:bg-brand-gold transition-all duration-500"
                >
                  Return to Boutique
                </button>
                <p className="text-[10px] text-brand-black/30 uppercase tracking-[0.2em]">Order #JG-{(Math.random() * 100000).toFixed(0)}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

