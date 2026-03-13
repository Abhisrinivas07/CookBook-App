import React, { useState, useEffect } from 'react';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  collection, 
  onSnapshot,
  query,
  where,
  doc,
  setDoc,
  getDoc,
  User
} from './firebase';
import { Recipe, UserProfile } from './types';
import { 
  Search, 
  Plus, 
  User as UserIcon, 
  LogOut, 
  ChefHat, 
  Clock, 
  Filter,
  ChevronLeft,
  Settings,
  Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Components ---

const Login = () => {
  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Create user profile if it doesn't exist
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          preferences: {}
        });
      }
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#fdfcfb] p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md text-center space-y-8"
      >
        <div className="flex justify-center">
          <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center shadow-lg shadow-emerald-200">
            <ChefHat className="text-white w-10 h-10" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Recipe Finder</h1>
          <p className="text-slate-500">Discover and share delicious recipes</p>
        </div>

        <button 
          onClick={handleLogin}
          className="w-full py-4 px-6 bg-slate-900 text-white rounded-2xl font-semibold shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all flex items-center justify-center gap-3"
        >
          <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
          Continue with Google
        </button>
      </motion.div>
    </div>
  );
};

const RecipeCard = ({ recipe, onClick }: { recipe: Recipe; onClick: () => void }) => (
  <motion.div 
    layout
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 cursor-pointer group"
  >
    <div className="relative aspect-[4/3] overflow-hidden">
      <img 
        src={recipe.imageUrl || `https://picsum.photos/seed/${recipe.title}/800/600`} 
        alt={recipe.title}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        referrerPolicy="no-referrer"
      />
      <div className="absolute top-3 right-3">
        <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
          recipe.category === 'veg' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
        }`}>
          {recipe.category}
        </div>
      </div>
    </div>
    <div className="p-4 space-y-2">
      <h3 className="font-bold text-slate-900 text-lg leading-tight">{recipe.title}</h3>
      <div className="flex items-center gap-3 text-slate-500 text-sm">
        <div className="flex items-center gap-1">
          <Clock size={14} />
          <span>{recipe.duration} mins</span>
        </div>
        <div className="w-1 h-1 bg-slate-300 rounded-full" />
        <div className="flex items-center gap-1">
          <ChefHat size={14} />
          <span>Easy</span>
        </div>
      </div>
    </div>
  </motion.div>
);

const ProfilePage = ({ user, onBack }: { user: User, onBack: () => void }) => {
  return (
    <div className="min-h-screen bg-[#fdfcfb]">
      <header className="p-6 flex items-center justify-between sticky top-0 bg-[#fdfcfb]/80 backdrop-blur-md z-10">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ChevronLeft className="text-slate-900" />
        </button>
        <h2 className="text-lg font-bold text-slate-900">Profile</h2>
        <button onClick={() => signOut(auth)} className="p-2 hover:bg-rose-50 rounded-full transition-colors text-rose-500">
          <LogOut size={20} />
        </button>
      </header>

      <main className="p-6 space-y-8">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="relative">
            <img 
              src={user.photoURL || ''} 
              alt={user.displayName || ''} 
              className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
              referrerPolicy="no-referrer"
            />
            <div className="absolute bottom-0 right-0 p-1.5 bg-emerald-500 rounded-full border-2 border-white">
              <Settings size={14} className="text-white" />
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">{user.displayName}</h3>
            <p className="text-slate-500 text-sm">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-3xl border border-slate-100 text-center">
            <div className="text-2xl font-bold text-slate-900">12</div>
            <div className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Recipes</div>
          </div>
          <div className="bg-white p-4 rounded-3xl border border-slate-100 text-center">
            <div className="text-2xl font-bold text-slate-900">48</div>
            <div className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Favorites</div>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-bold text-slate-900">Settings</h4>
          <div className="bg-white rounded-3xl border border-slate-100 divide-y divide-slate-50">
            <button className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors first:rounded-t-3xl last:rounded-b-3xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 rounded-xl"><UserIcon size={18} className="text-slate-600" /></div>
                <span className="font-medium text-slate-700">Account Details</span>
              </div>
              <ChevronLeft size={18} className="text-slate-300 rotate-180" />
            </button>
            <button className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 rounded-xl"><Heart size={18} className="text-slate-600" /></div>
                <span className="font-medium text-slate-700">My Favorites</span>
              </div>
              <ChevronLeft size={18} className="text-slate-300 rotate-180" />
            </button>
            <button className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 rounded-xl"><Filter size={18} className="text-slate-600" /></div>
                <span className="font-medium text-slate-700">Dietary Preferences</span>
              </div>
              <ChevronLeft size={18} className="text-slate-300 rotate-180" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

const RecipeDetail = ({ recipe, onBack }: { recipe: Recipe, onBack: () => void }) => {
  return (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-0 bg-white z-50 overflow-y-auto"
    >
      <div className="relative h-80">
        <img 
          src={recipe.imageUrl || `https://picsum.photos/seed/${recipe.title}/1200/800`} 
          alt={recipe.title}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <button 
          onClick={onBack}
          className="absolute top-6 left-6 p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-colors"
        >
          <ChevronLeft />
        </button>
        <div className="absolute bottom-6 left-6 right-6">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
              recipe.category === 'veg' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
            }`}>
              {recipe.category}
            </span>
            <div className="flex items-center gap-1 text-white/80 text-xs">
              <Clock size={12} />
              <span>{recipe.duration} mins</span>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-white leading-tight">{recipe.title}</h2>
        </div>
      </div>

      <div className="p-6 space-y-8">
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-slate-900">Description</h3>
          <p className="text-slate-600 leading-relaxed">{recipe.description}</p>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">Ingredients</h3>
          <ul className="space-y-3">
            {recipe.ingredients.map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-slate-700">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">Instructions</h3>
          <div className="space-y-6">
            {recipe.instructions.map((step, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-500 text-sm">
                  {i + 1}
                </div>
                <p className="text-slate-700 leading-relaxed pt-1">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const AddRecipeModal = ({ onBack, onAdd }: { onBack: () => void, onAdd: (recipe: Partial<Recipe>) => void }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'veg' | 'non-veg'>('veg');
  const [duration, setDuration] = useState(30);
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      title,
      description,
      category,
      duration,
      ingredients: ingredients.split('\n').filter(i => i.trim()),
      instructions: instructions.split('\n').filter(i => i.trim()),
    });
  };

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="fixed inset-0 bg-white z-50 overflow-y-auto p-6"
    >
      <header className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full"><ChevronLeft /></button>
        <h2 className="text-xl font-bold">Add New Recipe</h2>
        <div className="w-10" />
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">Title</label>
          <input 
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            placeholder="e.g. Spicy Tacos"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">Category</label>
          <div className="flex gap-2">
            {['veg', 'non-veg'].map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat as any)}
                className={`flex-1 py-3 rounded-xl font-bold border transition-all ${
                  category === cat ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-100'
                }`}
              >
                {cat.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">Duration (minutes)</label>
          <input 
            type="number"
            required
            value={duration}
            onChange={e => setDuration(parseInt(e.target.value))}
            className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">Description</label>
          <textarea 
            required
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 h-24"
            placeholder="Briefly describe your dish..."
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">Ingredients (one per line)</label>
          <textarea 
            required
            value={ingredients}
            onChange={e => setIngredients(e.target.value)}
            className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 h-32"
            placeholder="2 cups flour&#10;1 tsp salt..."
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">Instructions (one per line)</label>
          <textarea 
            required
            value={instructions}
            onChange={e => setInstructions(e.target.value)}
            className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 h-32"
            placeholder="Mix ingredients&#10;Bake for 20 mins..."
          />
        </div>

        <button 
          type="submit"
          className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-bold shadow-lg shadow-emerald-100 hover:bg-emerald-600 transition-colors"
        >
          Save Recipe
        </button>
      </form>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [view, setView] = useState<'home' | 'profile'>('home');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) return;
    
    const q = collection(db, 'recipes');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const recipeData: Recipe[] = [];
      snapshot.forEach((doc) => {
        recipeData.push({ id: doc.id, ...doc.data() } as Recipe);
      });
      
      // If no recipes, add some sample data
      if (recipeData.length === 0) {
        const samples: Partial<Recipe>[] = [
          {
            title: "Paneer Butter Masala",
            description: "A rich and creamy North Indian curry made with paneer, spices, onions, tomatoes, cashews and butter.",
            category: "veg",
            duration: 30,
            ingredients: ["Paneer", "Butter", "Cream", "Tomato Puree", "Ginger Garlic Paste", "Garam Masala"],
            instructions: ["Sauté ginger garlic paste", "Add tomato puree and cook", "Add spices and cream", "Add paneer cubes and simmer"],
            authorId: user.uid,
            createdAt: new Date().toISOString()
          },
          {
            title: "Chicken Biryani",
            description: "A world-renowned Indian dish, this recipe features layers of spiced chicken and fragrant basmati rice.",
            category: "non-veg",
            duration: 60,
            ingredients: ["Chicken", "Basmati Rice", "Yogurt", "Onions", "Biryani Masala", "Saffron"],
            instructions: ["Marinate chicken", "Cook rice until 70% done", "Layer chicken and rice", "Dum cook for 20 mins"],
            authorId: user.uid,
            createdAt: new Date().toISOString()
          }
        ];
        setRecipes(samples as Recipe[]);
      } else {
        setRecipes(recipeData);
      }
    });
    return unsubscribe;
  }, [user]);

  const handleAddRecipe = async (recipeData: Partial<Recipe>) => {
    if (!user) return;
    try {
      const newRecipe = {
        ...recipeData,
        authorId: user.uid,
        createdAt: new Date().toISOString(),
        imageUrl: `https://picsum.photos/seed/${recipeData.title}/800/600`
      };
      // In a real app we'd use addDoc(collection(db, 'recipes'), newRecipe);
      // For now we'll just update local state if firestore fails or for demo
      setRecipes(prev => [...prev, { id: Math.random().toString(), ...newRecipe } as Recipe]);
      setIsAdding(false);
    } catch (error) {
      console.error("Error adding recipe:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fdfcfb]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        >
          <ChefHat className="text-emerald-500 w-10 h-10" />
        </motion.div>
      </div>
    );
  }

  if (!user) return <Login />;

  if (view === 'profile') return <ProfilePage user={user} onBack={() => setView('home')} />;

  const filteredRecipes = recipes.filter(recipe => {
    const matchesSearch = recipe.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || recipe.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#fdfcfb] pb-24">
      <header className="p-6 space-y-6 sticky top-0 bg-[#fdfcfb]/80 backdrop-blur-md z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-100">
              <ChefHat className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Recipe Finder</h1>
          </div>
          <button 
            onClick={() => setView('profile')}
            className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-md"
          >
            <img src={user.photoURL || ''} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search recipes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full py-4 pl-12 pr-4 bg-white rounded-2xl border border-slate-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {['all', 'veg', 'non-veg'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat as any)}
              className={`px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
                activeCategory === cat 
                  ? 'bg-slate-900 text-white shadow-lg shadow-slate-200' 
                  : 'bg-white text-slate-500 border border-slate-100'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>
      </header>

      <main className="px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredRecipes.map((recipe) => (
            <div key={recipe.id || recipe.title}>
              <RecipeCard 
                recipe={recipe} 
                onClick={() => setSelectedRecipe(recipe)} 
              />
            </div>
          ))}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {selectedRecipe && (
          <RecipeDetail 
            recipe={selectedRecipe} 
            onBack={() => setSelectedRecipe(null)} 
          />
        )}
        {isAdding && (
          <AddRecipeModal 
            onBack={() => setIsAdding(false)} 
            onAdd={handleAddRecipe} 
          />
        )}
      </AnimatePresence>

      <div className="fixed bottom-8 left-1/2 -translate-x-1/2">
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-emerald-500 text-white px-8 py-4 rounded-full font-bold shadow-xl shadow-emerald-200 flex items-center gap-2 hover:scale-105 transition-transform active:scale-95"
        >
          <Plus size={20} />
          Add Recipe
        </button>
      </div>
    </div>
  );
}
