import React, { useState, useEffect, useRef } from 'react';
import { SearchCriteria } from '../types';
import { Plus, X, Search, History, Trash2 } from 'lucide-react';

interface Props {
  // Estado controlado via Props
  brands: string[];
  setBrands: React.Dispatch<React.SetStateAction<string[]>>;
  sizes: string[];
  setSizes: React.Dispatch<React.SetStateAction<string[]>>;
  types: string[];
  setTypes: React.Dispatch<React.SetStateAction<string[]>>;
  
  onSearch: () => void;
  onClear?: () => void;
  isLoading: boolean;
}

const SUGGESTED_BRANDS = [
  "Pampers", "Huggies", "Mamypoko", "Babysec", "Pom Pom", 
  "Cremer", "Personal", "Mili", "Turma da Mônica", "Parents Choice"
];

const SUGGESTED_SIZES = [
  "RN", "RN+", "P", "M", "G", "XG", "XGG", "XXG", "XXXG"
];

const SUGGESTED_TYPES = [
  "Fita", "Pants", "Roupinha", "Noturna", 
  "Dia e Noite", "Piscina", "Premium", "Ecológica", "Recém-nascido"
];

// Componente Reutilizável para Input com Dropdown Inteligente
interface FilterInputProps {
  label: string;
  tags: string[];
  setTags: React.Dispatch<React.SetStateAction<string[]>>;
  suggestions: string[];
  storageKey: string;
}

const FilterInput: React.FC<FilterInputProps> = ({ 
  label, 
  tags, 
  setTags, 
  suggestions, 
  storageKey 
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Carregar histórico do LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Erro ao ler histórico", e);
      }
    }
  }, [storageKey]);

  // Fechar dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const updateHistory = (newItem: string) => {
    const cleanItem = newItem.trim();
    if (!cleanItem) return;

    const newHistory = [cleanItem, ...history.filter(h => h !== cleanItem)].slice(0, 5);
    setHistory(newHistory);
    localStorage.setItem(storageKey, JSON.stringify(newHistory));
  };

  const removeHistoryItem = (e: React.MouseEvent, itemToRemove: string) => {
    e.stopPropagation(); // Impede que o clique selecione o item
    const newHistory = history.filter(item => item !== itemToRemove);
    setHistory(newHistory);
    localStorage.setItem(storageKey, JSON.stringify(newHistory));
  };

  const addTag = (value: string) => {
    const trimmed = value.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      updateHistory(trimmed);
      setInputValue('');
      setShowDropdown(false); // Fecha após selecionar
    } else {
      setInputValue(''); // Apenas limpa se já existir ou for vazio
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag(inputValue);
    }
  };

  // Filtragem das listas
  const filteredHistory = history.filter(h => 
    h.toLowerCase().includes(inputValue.toLowerCase()) && !tags.includes(h)
  );
  
  const filteredSuggestions = suggestions.filter(s => 
    s.toLowerCase().includes(inputValue.toLowerCase()) && 
    !history.includes(s) && // Não mostrar se já estiver no histórico
    !tags.includes(s)
  );

  return (
    <div className="space-y-2 relative" ref={containerRef}>
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onFocus={() => setShowDropdown(true)}
            onKeyDown={handleKeyDown}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            placeholder="Selecione ou digite..."
          />
          
          {/* Dropdown Customizado */}
          {showDropdown && (filteredHistory.length > 0 || filteredSuggestions.length > 0) && (
            <div className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-lg border border-slate-200 max-h-60 overflow-y-auto">
              
              {/* Seção de Histórico */}
              {filteredHistory.length > 0 && (
                <div className="py-1">
                  <div className="px-3 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center">
                    <History size={10} className="mr-1" /> Recentes
                  </div>
                  {filteredHistory.map((item) => (
                    <div
                      key={`hist-${item}`}
                      onClick={() => addTag(item)}
                      className="px-3 py-2 hover:bg-slate-50 cursor-pointer text-sm text-slate-700 flex justify-between items-center group"
                    >
                      <span>{item}</span>
                      <button
                        onClick={(e) => removeHistoryItem(e, item)}
                        className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                        title="Remover do histórico"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  <div className="border-b border-slate-100 my-1 mx-2"></div>
                </div>
              )}

              {/* Seção de Sugestões */}
              {filteredSuggestions.length > 0 && (
                <div className="py-1">
                  <div className="px-3 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Sugestões
                  </div>
                  {filteredSuggestions.map((item) => (
                    <div
                      key={`sugg-${item}`}
                      onClick={() => addTag(item)}
                      className="px-3 py-2 hover:bg-blue-50 hover:text-blue-700 cursor-pointer text-sm text-slate-600 transition-colors"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <button
          onClick={() => addTag(inputValue)}
          className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200"
          title="Adicionar"
        >
          <Plus size={18} />
        </button>
      </div>

      {/* Tags Selecionadas */}
      <div className="flex flex-wrap gap-2 mt-2 min-h-[28px]">
        {tags.map(tag => (
          <span key={tag} className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100 animate-in fade-in zoom-in duration-200">
            {tag}
            <button onClick={() => removeTag(tag)} className="ml-1.5 text-blue-500 hover:text-blue-700">
              <X size={12} />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};

const SearchFilters: React.FC<Props> = ({ 
  brands, setBrands,
  sizes, setSizes,
  types, setTypes,
  onSearch, onClear, isLoading 
}) => {
  const hasFilters = brands.length > 0 || sizes.length > 0 || types.length > 0;

  return (
    <div className="space-y-6">
      <FilterInput 
        label="Marcas"
        tags={brands}
        setTags={setBrands}
        suggestions={SUGGESTED_BRANDS}
        storageKey="history_brands"
      />

      <FilterInput 
        label="Tamanhos"
        tags={sizes}
        setTags={setSizes}
        suggestions={SUGGESTED_SIZES}
        storageKey="history_sizes"
      />

      <FilterInput 
        label="Tipos / Modelos"
        tags={types}
        setTags={setTypes}
        suggestions={SUGGESTED_TYPES}
        storageKey="history_types"
      />

      <div className="pt-4 border-t border-slate-100 flex gap-3">
        <button
          onClick={onClear}
          className="px-4 py-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-red-600 hover:border-red-200 transition-colors shadow-sm"
          title="Limpar todos os filtros"
        >
          <Trash2 size={20} />
        </button>
        <button
          onClick={onSearch}
          disabled={isLoading || !hasFilters}
          className={`
            flex-1 flex justify-center items-center px-4 py-3 rounded-lg font-semibold text-white shadow-sm transition-all
            ${isLoading || !hasFilters
              ? 'bg-slate-400 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 hover:shadow-md'}
          `}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Buscando...
            </>
          ) : (
            <>
              <Search className="mr-2" size={18} />
              Pesquisar
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default SearchFilters;