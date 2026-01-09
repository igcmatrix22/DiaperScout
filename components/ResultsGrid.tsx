import React from 'react';
import { ProductResult, SortOption } from '../types';
import { ShoppingBag, Store, Search, ShieldCheck, Globe, Info, ArrowUpRight, AlertTriangle, FileText } from 'lucide-react';

interface Props {
  results: ProductResult[];
  sortOption: SortOption;
  onSortChange: (option: SortOption) => void;
  isLoading: boolean;
  hasSearched: boolean;
  onSearchSimilar: (product: ProductResult) => void;
}

const SearchIcon = ({ className }: { className?: string }) => (
  <Search className={className} />
);

const ResultsGrid: React.FC<Props> = ({ 
  results, 
  sortOption, 
  onSortChange, 
  isLoading, 
  hasSearched, 
  onSearchSimilar 
}) => {
  const sortedResults = [...results].sort((a, b) => {
    if (sortOption === SortOption.PRICE_ASC) return a.price - b.price;
    return b.price - a.price;
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 animate-pulse">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="h-4 bg-slate-200 rounded w-1/4 mb-2"></div>
                <div className="h-6 bg-slate-100 rounded w-3/4"></div>
              </div>
              <div className="w-20 h-8 bg-slate-200 rounded"></div>
            </div>
            <div className="h-10 bg-slate-50 rounded w-full"></div>
            <div className="mt-4 flex gap-2">
               <div className="h-4 bg-slate-100 rounded w-full"></div>
            </div>
          </div>
        ))}
        <div className="flex flex-col items-center justify-center py-8 text-slate-500">
           <div className="flex items-center gap-2 mb-2">
             <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
             <span className="text-sm font-mono font-medium text-blue-600">Executando "Deep Scraping"...</span>
           </div>
           <p className="text-xs text-slate-400 max-w-md text-center">
             1. Buscando produtos em lojas parceiras<br/>
             2. Verificando integridade dos links (Cross-Check)<br/>
             3. Validando preços
           </p>
        </div>
      </div>
    );
  }

  if (!hasSearched) {
    return (
      <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-200">
        <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
          <SearchIcon className="h-10 w-10 text-slate-300" />
        </div>
        <h3 className="text-xl font-medium text-slate-500">Motor de Busca Pronto</h3>
        <p className="text-slate-400 mt-2 max-w-xs mx-auto">
          Configure os filtros e inicie a varredura para encontrar as melhores ofertas.
        </p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-300">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-300 mb-4" />
        <h3 className="text-lg font-medium text-slate-900">Nenhum resultado validado</h3>
        <p className="text-slate-500 mt-2">Nossa verificação de segurança não encontrou ofertas confiáveis para estes filtros.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Sort Controls */}
      <div className="flex justify-end items-center mb-4">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mr-3">Ordenar por:</label>
        <select
          value={sortOption}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="text-sm border-none bg-transparent font-medium text-blue-600 focus:ring-0 cursor-pointer"
        >
          <option value={SortOption.PRICE_ASC}>Menor Preço</option>
          <option value={SortOption.PRICE_DESC}>Maior Preço</option>
        </select>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4">
        {sortedResults.map((product) => (
          <div 
            key={product.id} 
            className={`
              bg-white rounded-xl border transition-all hover:shadow-md overflow-hidden group
              ${product.verificationStatus === 'verified' ? 'border-slate-200 hover:border-green-300' : 'border-red-100 hover:border-red-200'}
            `}
          >
            <div className="p-5 flex flex-col md:flex-row gap-5">
              
              {/* Product Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 uppercase tracking-tight">
                      {product.brand}
                    </span>
                    
                    {/* Status Badge */}
                    {product.verificationStatus === 'verified' ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-200">
                        <ShieldCheck size={12} />
                        VERIFICADO
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200" title={product.verificationLog}>
                        <AlertTriangle size={12} />
                        NÃO VERIFICADO
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black text-slate-900 leading-none">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: product.currency }).format(product.price)}
                    </div>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-800 group-hover:text-blue-700 transition-colors line-clamp-2">
                  {product.title}
                </h3>

                <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-500">
                  <div className="flex items-center">
                    <Store size={14} className="mr-1.5 text-slate-400" />
                    <span className="font-semibold text-slate-700">{product.storeName}</span>
                  </div>
                  {product.size && (
                    <div className="flex items-center px-2 py-0.5 bg-slate-50 rounded border border-slate-100 text-xs font-medium">
                      Tamanho: {product.size}
                    </div>
                  )}
                  {product.quantity && (
                    <div className="flex items-center px-2 py-0.5 bg-slate-50 rounded border border-slate-100 text-xs font-medium">
                      Qtd: {product.quantity}
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-row md:flex-col gap-2 justify-end">
                <button
                  onClick={() => onSearchSimilar(product)}
                  className="flex-1 md:flex-none flex items-center justify-center px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <Search size={14} className="mr-1.5" />
                  SIMILARES
                </button>
                <a
                  href={product.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`
                    flex-1 md:flex-none flex items-center justify-center px-4 py-2 text-xs font-bold text-white rounded-lg shadow-sm transition-all
                    ${product.verificationStatus === 'verified' 
                      ? 'bg-blue-600 hover:bg-blue-700' 
                      : 'bg-red-500 hover:bg-red-600'}
                  `}
                >
                  {product.verificationStatus === 'verified' ? 'VER OFERTA' : 'VER (RISCO)'}
                  <ArrowUpRight size={14} className="ml-1.5" />
                </a>
              </div>
            </div>
            
            {/* Verification Footer */}
            <div className={`
              px-5 py-2 border-t flex items-center justify-between text-[10px]
              ${product.verificationStatus === 'verified' ? 'bg-slate-50 border-slate-100' : 'bg-red-50 border-red-100'}
            `}>
               <div className="flex items-center font-medium text-slate-500 truncate max-w-[70%]">
                 <FileText size={10} className="mr-1.5 flex-shrink-0" />
                 <span className="truncate">{product.verificationLog}</span>
               </div>
               
               <div className="flex items-center text-slate-400">
                  <Globe size={10} className="mr-1" />
                  {new URL(product.link).hostname.replace('www.', '')}
               </div>
            </div>
          </div>
        ))}
      </div>
      
      <p className="text-center text-[10px] text-slate-400 mt-8 pb-4">
        O ícone <ShieldCheck size={10} className="inline mx-0.5 text-green-600"/> indica que o link foi confirmado diretamente nos metadados do Google Search.
        O ícone <AlertTriangle size={10} className="inline mx-0.5 text-red-500"/> indica que o link pode ter expirado ou ser aproximado.
      </p>
    </div>
  );
};

export default ResultsGrid;