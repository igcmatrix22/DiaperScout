import React, { useEffect, useState, useRef } from 'react';
import { logger, LogEntry } from '../utils/logger';
import { X, Download, Trash2, Terminal, ChevronDown, ChevronRight } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const DebugLogModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setLogs(logger.getLogs());
      const unsubscribe = logger.subscribe(() => {
        setLogs([...logger.getLogs()]);
      });
      return unsubscribe;
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs.length, isOpen]);

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([JSON.stringify(logs, null, 2)], {type: 'application/json'});
    element.href = URL.createObjectURL(file);
    element.download = `diaperscout-log-${new Date().toISOString()}.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleClear = () => {
    logger.clear();
    setLogs([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4 backdrop-blur-sm">
      <div className="bg-slate-900 rounded-xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden border border-slate-700">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800">
          <h2 className="text-lg font-mono font-semibold text-green-400 flex items-center">
            <Terminal className="mr-2" size={20} />
            Console de Depuração
          </h2>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleClear}
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded transition-colors"
              title="Limpar Logs"
            >
              <Trash2 size={18} />
            </button>
            <button 
              onClick={handleDownload}
              className="p-2 text-slate-400 hover:text-blue-400 hover:bg-slate-700 rounded transition-colors"
              title="Baixar JSON"
            >
              <Download size={18} />
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>
        
        {/* Logs Area */}
        <div className="flex-1 overflow-y-auto p-4 font-mono text-sm space-y-3 bg-black">
          {logs.length === 0 && (
            <div className="text-slate-500 text-center mt-10">Nenhum registro encontrado. Inicie uma pesquisa para gerar logs.</div>
          )}
          {logs.map((log, index) => (
            <LogItem key={index} log={log} />
          ))}
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
};

const LogItem: React.FC<{ log: LogEntry }> = ({ log }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasData = log.data !== undefined;

  const getColor = (level: string) => {
    switch(level) {
      case 'error': return 'text-red-500';
      case 'warn': return 'text-yellow-500';
      case 'debug': return 'text-blue-400';
      default: return 'text-slate-300';
    }
  };

  return (
    <div className="border-b border-slate-800 pb-2 last:border-0">
      <div 
        className={`flex items-start gap-2 ${hasData ? 'cursor-pointer hover:bg-slate-900' : ''}`}
        onClick={() => hasData && setIsExpanded(!isExpanded)}
      >
        <span className="text-slate-500 text-xs whitespace-nowrap mt-0.5">
          {new Date(log.timestamp).toLocaleTimeString()}
        </span>
        <span className={`text-xs font-bold uppercase w-12 ${getColor(log.level)} mt-0.5`}>
          {log.level}
        </span>
        <div className="flex-1">
          <div className="text-slate-200 break-words flex items-center">
            {log.message}
            {hasData && (
               isExpanded ? <ChevronDown size={14} className="ml-2 text-slate-500"/> : <ChevronRight size={14} className="ml-2 text-slate-500"/>
            )}
          </div>
        </div>
      </div>
      
      {isExpanded && log.data && (
        <div className="mt-2 ml-20 bg-slate-900 p-2 rounded text-xs text-green-300 overflow-x-auto border border-slate-800">
          <pre>{JSON.stringify(log.data, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

export default DebugLogModal;