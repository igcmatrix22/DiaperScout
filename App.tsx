import React, { useState, useEffect } from 'react';
import { SearchCriteria, ProductResult, UserProfile, SortOption } from './types';
import { searchDiaperPrices } from './services/geminiService';
import SearchFilters from './components/SearchFilters';
import ResultsGrid from './components/ResultsGrid';
import SettingsModal from './components/SettingsModal';
import DebugLogModal from './components/DebugLogModal';
// Added Info to the imports from lucide-react
import { Settings, Baby, ChevronLeft, ChevronRight, Filter, Terminal, Info } from 'lucide-react';

const App: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>({
    region: 'São Paulo, Brasil',
    currency: 'BRL'
  });
  
  // Filtros padrão pré-determinados conforme solicitado
  const [brands, setBrands] = useState<string[]>(["Pampers"]);
  const [sizes, setSizes] = useState<string[]>(["M", "G"]);
  const [types, setTypes] = useState<string[]>(["Confort Sec"]);

  const [results, setResults] = useState<ProductResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDebugOpen, setIsDebugOpen] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>(SortOption.PRICE_ASC);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    const savedProfile = localStorage.getItem('diaperScoutProfile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  }, []);

  const handleSaveProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    localStorage.setItem('diaperScoutProfile', JSON.stringify(newProfile));
  };

  const executeSearch = async (criteria: SearchCriteria) => {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    setResults([]);

    try {
      const data = await searchDiaperPrices(criteria, profile);
      setResults(data);
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    } catch (err) {
      setError("Ocorreu um erro ao buscar os preços. Verifique sua conexão ou tente novamente mais tarde.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchClick = () => {
    executeSearch({ brands, sizes, types });
  };

  const handleClearSearch = () => {
    setResults([]);
    setHasSearched(false);
    setError(null);
    setBrands([]);
    setSizes([]);
    setTypes([]);
  };

  const handleSearchSimilar = (product: ProductResult) => {
    const newBrands = product.brand && product.brand !== "Genérica" ? [product.brand] : [];
    const newSizes = product.size && product.size !== "N/A" ? [product.size] : [];
    const newTypes = product.model ? [product.model] : [];

    setBrands(newBrands);
    setSizes(newSizes);
    setTypes(newTypes);

    executeSearch({
      brands: newBrands,
      sizes: newSizes,
      types: newTypes
    });

    if (window.innerWidth >= 768) {
      setIsSidebarOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 h-16">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-full">
          <div className="flex justify-between items-center h-full">
            <div className="flex items-center cursor-pointer" onClick={() => window.location.reload()}>
              <div className="bg-blue-600 p-2 rounded-lg mr-3 shadow-sm shadow-blue-200">
                <Baby className="text-white h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800 leading-tight">DiaperScout</h1>
                <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest hidden sm:block">AI SCRAPER ENGINE</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsDebugOpen(true)}
                className="p-2 text-slate-500 hover:text-green-600 bg-slate-50 hover:bg-green-50 rounded-lg transition-colors border border-slate-200"
                title="Debug Logs"
              >
                <Terminal className="h-4 w-4" />
              </button>
              
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="flex items-center px-3 py-2 text-sm font-semibold text-slate-600 hover:text-blue-600 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
              >
                <Settings className="h-4 w-4 mr-2 text-slate-400" />
                <span className="hidden sm:inline">{profile.region}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative h-[calc(100vh-64px)]">
        {/* Mobile Sidebar Overlay Backdrop */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside 
          className={`
            fixed inset-y-0 left-0 bg-white border-r border-slate-200 overflow-y-auto z-40 transition-all duration-300 ease-in-out
            md:relative md:inset-auto
            ${isSidebarOpen 
              ? 'w-[85vw] md:w-[320px] lg:w-[380px] translate-x-0' 
              : 'w-0 -translate-x-full md:translate-x-0 opacity-0 overflow-hidden border-none pointer-events-none md:w-0'}
          `}
        >
          {/* Mobile Close Icon */}
          <div className="md:hidden flex justify-end p-4">
            <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-slate-400 hover:text-slate-600">
              <ChevronLeft size={24} />
            </button>
          </div>

          <div className="p-6 pt-2 md:pt-6">
             <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-slate-800 flex items-center">
                  <Filter className="mr-2 text-blue-500" size={20} />
                  Filtros de Busca
                </h2>
             </div>
             <SearchFilters 
                brands={brands}
                setBrands={setBrands}
                sizes={sizes}
                setSizes={setSizes}
                types={types}
                setTypes={setTypes}
                onSearch={handleSearchClick} 
                onClear={handleClearSearch}
                isLoading={loading} 
             />
          </div>
        </aside>

        {/* Floating Toggle Button (Always Available) */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className={`
            fixed md:absolute top-20 z-50 bg-white border border-slate-200 shadow-xl p-2 text-slate-600 hover:text-blue-600 transition-all duration-300
            flex items-center justify-center rounded-r-xl h-12 w-8 group
            ${isSidebarOpen ? 'left-[85vw] md:left-[320px] lg:left-[380px] -ml-2' : 'left-0'}
          `}
          title={isSidebarOpen ? "Ocultar filtros" : "Mostrar filtros"}
        >
          {isSidebarOpen ? (
            <ChevronLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
          ) : (
            <ChevronRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
          )}
        </button>

        {/* Main Results Container */}
        <main className="flex-1 overflow-y-auto bg-slate-50 w-full relative">
          <div className="max-w-4xl mx-auto px-4 py-8 md:px-8">
            <div className="mb-8">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Oportunidades de Compra</h2>
              <div className="h-1 w-12 bg-blue-600 mt-2 rounded-full"></div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 p-4 mb-8 rounded-xl flex items-center text-red-700 animate-in fade-in slide-in-from-top-4">
                <div className="mr-3 bg-red-100 p-2 rounded-full"><Info size={18} /></div>
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            <ResultsGrid 
              results={results} 
              sortOption={sortOption} 
              onSortChange={setSortOption} 
              isLoading={loading}
              hasSearched={hasSearched}
              onSearchSimilar={handleSearchSimilar}
            />
          </div>
        </main>
      </div>

      <SettingsModal
        profile={profile}
        onSave={handleSaveProfile}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <DebugLogModal 
        isOpen={isDebugOpen} 
        onClose={() => setIsDebugOpen(false)} 
      />
    </div>
  );
};

export default App;