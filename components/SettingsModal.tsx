import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Settings, MapPin, X } from 'lucide-react';

interface Props {
  profile: UserProfile;
  onSave: (profile: UserProfile) => void;
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<Props> = ({ profile, onSave, isOpen, onClose }) => {
  const [region, setRegion] = useState(profile.region);
  const [currency, setCurrency] = useState(profile.currency);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ region, currency });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center">
            <Settings className="mr-2 text-slate-500" size={20} />
            Configurações de Região
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              País / Região
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Ex: São Paulo, Brasil"
                required
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">Isso ajuda o Google Shopping a filtrar os sites locais.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Moeda
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="BRL">Real Brasileiro (BRL)</option>
              <option value="USD">Dólar Americano (USD)</option>
              <option value="EUR">Euro (EUR)</option>
            </select>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 font-medium transition-colors"
            >
              Salvar Perfil
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsModal;
