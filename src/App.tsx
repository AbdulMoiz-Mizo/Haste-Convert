import React, { useState, useRef, useEffect, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileUp, File as FileIcon, CheckCircle, Download, Loader2, 
  Plus, AlertTriangle, ArrowRight, X, FileArchive, Search,
  Zap, Sparkles, MoreHorizontal, Maximize2, Eye, EyeOff
} from 'lucide-react';
import JSZip from 'jszip';

import { FileItem, FileCategory, TARGET_FORMATS } from './types';
import { analyzeFile } from './lib/magicBytes';
import { convertImage, simulateConversion } from './lib/converter';

type AppState = 'zero' | 'selection' | 'processing' | 'manifest';

// A helper to get all formats from TARGET_FORMATS
const ALL_FORMATS = Array.from(new Set(Object.values(TARGET_FORMATS).flat()));

// Modal Component for target selection
function TargetMenu({ 
    file, 
    onSelect, 
    onClose 
}: { 
    file: FileItem, 
    onSelect: (fmt: string) => void, 
    onClose: () => void 
}) {
    const [showIrrelevant, setShowIrrelevant] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    
    // Relevant formats (based on category)
    const relevant = TARGET_FORMATS[file.category] || [];
    let displayedFormats = showIrrelevant ? ALL_FORMATS : relevant;

    if (searchQuery.trim()) {
        displayedFormats = displayedFormats.filter(fmt => fmt.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    return (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4 md:p-8" onClick={(e) => { e.stopPropagation(); onClose(); }}>
            <motion.div 
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 100 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="w-full max-w-2xl bg-[#0a0a0a] border-t border-[#222] sm:border rounded-t-[2rem] sm:rounded-2xl shadow-2xl p-6 sm:p-8 flex flex-col max-h-[85vh]"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="w-12 h-1.5 bg-[#333] rounded-full mx-auto mb-6 sm:hidden" />
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h3 className="text-xl font-bold font-sans text-white normal-case">Select Target Format</h3>
                        <p className="text-sm text-gray-500 mt-1 lowercase font-sans">{file.name}</p>
                    </div>
                    <button onClick={onClose} className="p-2 bg-[#111] hover:bg-[#222] rounded-full text-gray-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="relative mb-6">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search size={16} className="text-gray-500" />
                    </div>
                    <input 
                        autoFocus
                        type="text" 
                        placeholder="Search target formats..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[#111] border border-[#222] rounded-xl py-3.5 pl-11 pr-4 text-white text-sm font-sans placeholder-gray-500 outline-none focus:border-[#2f2fe4] focus:ring-1 focus:ring-[#2f2fe4] transition-all"
                    />
                </div>
                
                <div className="max-h-[40vh] overflow-y-auto mb-6 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 pr-2 scrollbar-hide">
                    {displayedFormats.length > 0 ? displayedFormats.map(fmt => (
                        <button
                            key={fmt}
                            onClick={() => { onSelect(fmt); onClose(); }}
                            className={`px-3 py-3 text-sm font-bold font-sans rounded-xl border text-center transition-all ${
                                file.targetFormat === fmt 
                                ? 'bg-[#2f2fe4] border-[#2f2fe4] text-white shadow-[0_0_15px_rgba(47,47,228,0.3)]' 
                                : 'bg-[#111] border-[#222] text-gray-400 hover:text-white hover:border-[#444] hover:bg-[#151515]'
                            }`}
                        >
                            {fmt.toUpperCase()}
                        </button>
                    )) : (
                        <div className="col-span-full text-sm text-center p-8 text-gray-500 bg-[#111] rounded-xl border border-[#222] font-sans">
                            No matching formats found.
                        </div>
                    )}
                </div>

                <div className="pt-5 border-t border-[#222] flex items-center justify-between">
                    <span className="text-sm text-gray-400 font-sans normal-case">Show All Available Formats</span>
                    <button 
                       onClick={() => setShowIrrelevant(!showIrrelevant)}
                       className={`w-12 h-6 rounded-full p-1 transition-colors relative flex items-center ${showIrrelevant ? 'bg-[#2f2fe4]' : 'bg-[#222]'}`}
                    >
                        <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${showIrrelevant ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                </div>
            </motion.div>
        </div>
    );
}

// Modal for Fullscreen Preview
function PreviewModal({ file, onClose }: { file: FileItem, onClose: () => void }) {
    if (!file.previewUrl) return null;
    
    return (
        <motion.div 
            initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
            animate={{ opacity: 1, backdropFilter: "blur(12px)" }}
            exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
            className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 md:p-12"
            onClick={onClose}
        >
            <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-[#222] rounded-full hover:bg-white hover:text-black transition-colors z-[101]">
                <X size={24} />
            </button>
            <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="w-full h-full max-w-6xl max-h-full flex flex-col items-center justify-center relative bg-black/60 rounded-2xl overflow-hidden shadow-2xl border border-[#222]"
                onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
                {file.category === 'image' && (
                    <img src={file.previewUrl} alt={file.name} className="max-w-full max-h-full object-contain" />
                )}
                {file.category === 'video' && (
                    <video src={file.previewUrl} controls className="max-w-full max-h-full" autoPlay />
                )}
                {file.category === 'audio' && (
                    <div className="flex flex-col items-center gap-6 bg-[#0a0a0a] p-10 rounded-2xl border border-[#222]">
                        <div className="p-6 bg-[#2f2fe4]/20 rounded-full">
                            <Sparkles size={48} className="text-[#2f2fe4]" />
                        </div>
                        <h2 className="text-xl font-bold font-sans text-white text-center">{file.name}</h2>
                        <audio src={file.previewUrl} controls className="w-[300px]" autoPlay />
                    </div>
                )}
                {(file.category === 'document' || file.category === 'unknown') && (
                    <iframe src={file.previewUrl} className="w-full h-full bg-white" title="document preview" />
                )}
            </motion.div>
        </motion.div>
    );
}

export default function App() {
  const [appState, setAppState] = useState<AppState>('zero');
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Menu/Preview state
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);

  useEffect(() => {
     // Check if we need to fall back to zero state when empty
     if (files.length === 0 && appState !== 'zero') {
         setAppState('zero');
     }
  }, [files, appState]);

  // Clean up object URLs to avoid memory leaks
  useEffect(() => {
      return () => {
          files.forEach(f => {
              if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
              if (f.resultUrl) URL.revokeObjectURL(f.resultUrl);
          });
      };
  }, [files]);

  const handleFilesAdded = async (newFiles: File[]) => {
    const newItems: FileItem[] = [];
    for (const f of newFiles) {
      const { category, expectedExt } = await analyzeFile(f);
      const targetFormat = TARGET_FORMATS[category]?.[0] || 'zip';
      
      const previewUrl = URL.createObjectURL(f);

      newItems.push({
        id: crypto.randomUUID(),
        originalFile: f,
        name: f.name,
        category,
        detectedExt: expectedExt,
        status: 'pending',
        progress: 0,
        targetFormat,
        previewUrl
      });
    }

    setFiles((prev) => {
      const combined = [...prev, ...newItems];
      if (combined.length > 0 && appState === 'zero') {
        setAppState('selection');
      }
      return combined;
    });
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  const onDragLeave = () => setIsDragOver(false);
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesAdded(Array.from(e.dataTransfer.files));
    }
  };

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFilesAdded(Array.from(e.target.files));
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter(f => f.id !== id));
  };

  const setTargetFormat = (id: string, format: string) => {
    setFiles((prev) => prev.map(f => f.id === id ? { ...f, targetFormat: format } : f));
  };

  const toggleMenu = (e: MouseEvent, id: string) => {
      e.stopPropagation();
      setOpenMenuId(open => open === id ? null : id);
  };

  const closeMenu = () => setOpenMenuId(null);

  const startConversion = async () => {
    // Basic validation to assign defaults
    if (files.some(f => !f.targetFormat)) {
       setFiles(prev => prev.map(f => f.targetFormat ? f : { ...f, targetFormat: TARGET_FORMATS[f.category]?.[0] || 'zip' }));
    }

    setAppState('processing');
    setOpenMenuId(null);
    
    for (let i = 0; i < files.length; i++) {
      const item = files[i];
      if (!item.targetFormat) continue;

      setFiles(prev => prev.map(f => f.id === item.id ? { ...f, status: 'processing', progress: 10 } : f));
      
      try {
        let blob: Blob;
        if (item.category === 'image') {
          blob = await convertImage(item.originalFile, item.targetFormat);
        } else {
          blob = await simulateConversion(item.originalFile, item.targetFormat);
        }
        
        const url = URL.createObjectURL(blob);
        setFiles(prev => prev.map(f => f.id === item.id ? { 
          ...f, status: 'completed', progress: 100, resultBlob: blob, resultUrl: url 
        } : f));
        
      } catch (err: any) {
        setFiles(prev => prev.map(f => f.id === item.id ? { 
          ...f, status: 'error', progress: 0, errorMsg: err.message || 'Conversion failed' 
        } : f));
      }
    }

    setAppState('manifest');
  };

  const downloadAllAsZip = async () => {
    const zip = new JSZip();
    const completed = files.filter(f => f.status === 'completed' && f.resultBlob);
    
    if (completed.length === 0) return;
    
    completed.forEach(f => {
       const newName = f.name.replace(/\.[^/.]+$/, `.${f.targetFormat}`);
       zip.file(newName, f.resultBlob!);
    });

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hasteconvert_export.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-white w-full uppercase tracking-wide flex flex-col font-mono text-sm overflow-hidden selection:bg-[#2f2fe4]/40 selection:text-white" onClick={closeMenu}>
      
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-md border-b border-[#222]">
        <div className="w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2 group transition-all">
                <div className="bg-[#2f2fe4] p-1.5 rounded flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                    <Zap className="text-white fill-white" size={16} />
                </div>
                <h1 className="text-xl font-bold tracking-widest font-sans text-white group-hover:text-[#2f2fe4] transition-colors">HASTE<span className="text-gray-400">CONVERT</span></h1>
            </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-8 flex flex-col pt-8">
        
        {/* Tool Header (Only in Zero state to keep focus when selected) */}
        <AnimatePresence>
            {appState === 'zero' && (
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-col items-center justify-center text-center space-y-4 mb-10 overflow-hidden"
                >
                    <h2 className="text-4xl md:text-5xl font-sans font-bold text-white tracking-tight leading-tight">
                        Universal File Converter
                    </h2>
                    <p className="text-gray-400 font-sans normal-case text-[15px] max-w-lg mt-2">
                         Drop files securely to begin format translation.
                    </p>
                </motion.div>
            )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
            <motion.div
               key="main-container"
               layout
               className="flex flex-col flex-1 pb-32"
            >
                {/* DROPZONE */}
                {['zero', 'selection'].includes(appState) && (
                    <motion.div
                    layoutId="dropzone_m"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`w-full group rounded-2xl border-2 border-dashed transition-all duration-300 ease-out cursor-pointer relative overflow-hidden flex flex-col items-center justify-center bg-[#0a0a0a]
                        ${isDragOver ? 'border-[#2f2fe4] bg-[#111] shadow-[0_0_50px_rgba(47,47,228,0.25)]' : 'border-[#222] hover:border-[#444] hover:bg-[#111]'}
                        ${appState === 'zero' ? 'min-h-[350px]' : 'min-h-[140px] mb-8'}
                    `}
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                    onClick={() => fileInputRef.current?.click()}
                    >
                    <input type="file" multiple className="hidden" ref={fileInputRef} onChange={onFileInput} />
                    
                    <div className="flex flex-col items-center gap-4 text-center z-10 p-6 pointer-events-none">
                        <div className={`p-4 rounded-xl bg-[#111] border border-[#222] transition-colors ${isDragOver ? 'text-[#2f2fe4] shadow-[0_0_30px_rgba(47,47,228,0.6)]' : 'text-gray-400'}`}>
                           {appState === 'zero' ? <Plus size={36} /> : <Plus size={24} />}
                        </div>
                        {appState === 'zero' ? (
                        <div className="space-y-2">
                            <p className="text-xl font-bold font-sans text-gray-100 uppercase tracking-widest">Add Files</p>
                            <p className="text-gray-500 text-sm normal-case font-sans font-medium">Drag assets explicitly onto this canvas</p>
                        </div>
                        ) : (
                           <p className="text-sm font-bold text-gray-400 font-sans tracking-widest">ADD MORE ASSETS</p>
                        )}
                    </div>
                    </motion.div>
                )}

                {/* SELECTION STATE */}
                {appState === 'selection' && (
                    <motion.div
                    key="selection-list_m"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col gap-4 relative"
                    >
                        <div className="flex justify-between items-center px-2 text-xs font-bold text-gray-400 mb-2 border-b border-[#222] pb-4">
                            <div className="flex items-center gap-4">
                                <span>CURRENT BATCH ({files.length})</span>
                                <button onClick={() => { setFiles([]); setAppState('zero'); }} className="text-gray-500 hover:text-red-400 transition-colors hidden sm:flex items-center gap-1 bg-[#111] px-2 py-1 rounded-md border border-[#222] hover:border-red-900/40">
                                    <X size={12} /> CLEAR BATCH
                                </button>
                            </div>
                            <span>TRANSFORM TARGET</span>
                        </div>
                        
                        {files.map(f => (
                            <div key={f.id} className="flex flex-col md:flex-row md:items-center gap-4 bg-[#0a0a0a] border border-[#222] hover:border-[#444] p-4 rounded-2xl transition-all shadow-sm relative group/row">
                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                    {/* Preview Block */}
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); setPreviewFile(f); }} 
                                        className="relative w-14 h-14 bg-[#111] rounded-xl border border-[#222] shrink-0 overflow-hidden flex items-center justify-center group/preview hover:border-[#2f2fe4]"
                                        title="Preview"
                                    >
                                        {f.category === 'image' && f.previewUrl ? (
                                            <img src={f.previewUrl} alt={f.name} className="w-full h-full object-cover opacity-80 group-hover/preview:opacity-100 transition-opacity" />
                                        ) : (
                                            <FileIcon className="text-[#2f2fe4] shrink-0" size={24} />
                                        )}
                                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/preview:opacity-100 transition-opacity">
                                            <Maximize2 size={16} className="text-white" />
                                        </div>
                                    </button>

                                    <div className="flex flex-col truncate">
                                        <span className="text-gray-200 truncate pr-4 font-sans font-medium text-[15px]">{f.name}</span>
                                        <span className="text-gray-500 text-xs mt-1.5 flex items-center gap-2">
                                            <span className="bg-[#111] px-2 py-0.5 rounded text-gray-300 border border-[#222]">{(f.category || 'unknown').toUpperCase()}</span> 
                                            {formatBytes(f.originalFile.size)}
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); setPreviewFile(f); }}
                                                className="hidden group-hover/row:flex items-center text-[#2f2fe4] hover:text-white px-2 rounded ml-2"
                                            >
                                                <Eye size={12} className="mr-1"/> Preview
                                            </button>
                                        </span>
                                    </div>
                                </div>
                                
                                <div className="flex flex-wrap items-center gap-3 self-start md:self-center pl-[2px] sm:pl-[72px] md:pl-0 pt-2 md:pt-0 pb-2 md:pb-0 z-10 relative w-full md:w-auto">
                                    <ArrowRight className="text-[#2f2fe4]/40 hidden md:block shrink-0 mx-2" size={16} />
                                    
                                    {/* Primary default targets visible right away (up to 3) */}
                                    {(() => {
                                        const relevant = TARGET_FORMATS[f.category] || [];
                                        const primaries = relevant.slice(0, 3);
                                        const hasMore = relevant.length > 3 || ALL_FORMATS.length > relevant.length;
                                        
                                        // Include targetFormat if it's not in primaries
                                        if (f.targetFormat && !primaries.includes(f.targetFormat)) {
                                            if (primaries.length === 3) primaries.pop();
                                            primaries.push(f.targetFormat); // Keep it visible
                                        }

                                        return (
                                            <div className="flex flex-wrap items-center gap-2">
                                                {primaries.length ? primaries.map(fmt => (
                                                    <button
                                                        key={fmt}
                                                        onClick={(e) => { e.stopPropagation(); setTargetFormat(f.id, fmt); }}
                                                        className={`px-4 py-2 flex-1 sm:flex-grow-0 text-xs font-bold font-sans rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-[#2f2fe4] ${
                                                            f.targetFormat === fmt 
                                                            ? 'bg-[#2f2fe4] text-white shadow-[0_0_15px_rgba(47,47,228,0.4)] border border-[#8b8bff]/50' 
                                                            : 'bg-[#111] border border-[#222] text-gray-400 hover:bg-[#222] hover:text-white'
                                                        }`}
                                                    >
                                                        {fmt.toUpperCase()}
                                                    </button>
                                                )) : (
                                                    <span className="text-xs font-bold text-red-500 bg-red-950/40 px-3 py-1.5 rounded-md border border-red-900/60 inline-flex items-center gap-2 select-none">
                                                        <AlertTriangle size={14} /> UNSUPPORTED
                                                    </span>
                                                )}

                                            </div>
                                        );
                                    })()}
                                    
                                     {/* Submenu for all targets */}
                                    <div className="relative">
                                        <button 
                                            onClick={(e) => toggleMenu(e, f.id)} 
                                            className={`p-2.5 rounded-lg border transition-all ${
                                                openMenuId === f.id ? 'bg-[#222] border-[#2f2fe4] text-white' : 'bg-[#111] border-[#222] text-gray-400 hover:bg-[#222] hover:text-white'
                                            }`}
                                        >
                                            <MoreHorizontal size={18} />
                                        </button>
                                    </div>
                                    
                                    <div className="w-px h-6 bg-[#222] mx-1 md:mx-2 hidden sm:block" />

                                    <button onClick={(e) => { e.stopPropagation(); removeFile(f.id); }} className="p-2.5 text-gray-500 hover:bg-red-500/15 hover:text-red-400 rounded-lg transition-colors border border-transparent hover:border-[#222] hover:bg-[#111] shrink-0 ml-auto md:ml-0 group/delete">
                                        <X size={18} className="group-hover/delete:text-red-400" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </motion.div>
                )}

                {/* PROCESSING STATE */}
                {appState === 'processing' && (
                    <motion.div
                       key="processing-view_m"
                       initial={{ opacity: 0, scale: 0.95 }}
                       animate={{ opacity: 1, scale: 1 }}
                       className="flex flex-col items-center justify-center flex-1 space-y-12 py-12"
                    >
                        <div className="text-center space-y-4">
                            <h2 className="text-2xl font-sans tracking-wide text-gray-200">WORK IN PROGRESS</h2>
                            <p className="text-gray-500 max-w-md mx-auto text-[15px] normal-case tracking-normal">Processing bits and bytes locally for absolute privacy...</p>
                        </div>
                        
                        <div className="w-full max-w-4xl space-y-6">
                            {files.map(f => (
                                <div key={f.id} className="space-y-4 p-6 bg-[#111] border border-[#222] rounded-2xl relative overflow-hidden">
                                    <div className="flex justify-between text-sm items-center font-sans tracking-wide relative z-10">
                                        <span className="text-gray-300 truncate pr-4 font-medium text-base flex items-center gap-3">
                                            {f.status === 'processing' ? <Loader2 className="animate-spin text-[#2f2fe4]" size={18} /> : 
                                             f.status === 'completed' ? <CheckCircle className="text-green-400" size={18} /> : 
                                             <FileIcon className="text-gray-500" size={18} />}
                                            {f.name}
                                        </span>
                                        <span className="text-white font-bold flex items-center gap-2 bg-[#000] px-4 py-2 rounded-lg border border-[#222]">
                                            {f.targetFormat?.toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="h-2 bg-[#000] rounded-full overflow-hidden border border-[#000] relative z-10">
                                        <motion.div 
                                        className={`h-full ${f.status === 'error' ? 'bg-red-500' : 'bg-[#2f2fe4]'}`}
                                        initial={{ width: 0 }}
                                        animate={{ width: `${f.progress}%` }}
                                        transition={{ ease: "linear" }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* MANIFEST (COMPLETED) STATE */}
                {appState === 'manifest' && (
                    <motion.div
                       key="manifest-view_m"
                       initial={{ opacity: 0 }}
                       animate={{ opacity: 1 }}
                       className="flex flex-col flex-1 pb-24"
                    >
                        <div className="border border-[#222] rounded-2xl bg-[#0a0a0a] p-6 md:p-8 mb-8 flex flex-col md:flex-row gap-6 items-center justify-between shadow-xl">
                            <div className="text-center md:text-left w-full md:w-auto">
                                <h2 className="text-2xl text-white font-sans font-bold tracking-tight">EXPORT READY</h2>
                                <p className="text-gray-400 text-[15px] normal-case font-sans mt-2">Conversions complete. Assets are volatile and will be lost if you refresh.</p>
                            </div>
                            <button
                                onClick={downloadAllAsZip}
                                disabled={!files.some(f => f.status === 'completed')}
                                className="flex w-full md:w-auto min-w-[200px] justify-center items-center gap-3 px-8 py-4 bg-[#2f2fe4] text-white font-black rounded-xl shadow-[0_0_30px_rgba(47,47,228,0.4)] hover:bg-[#8b8bff] hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                            >
                                <FileArchive size={20} className="group-hover:scale-110 transition-transform" />
                                DOWNLOAD ZIP
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-5xl self-center">
                            {files.map(f => (
                                <div key={f.id} className="flex flex-col p-6 bg-[#0a0a0a] border border-[#222] rounded-2xl gap-5 group">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-4 min-w-0 pr-4">
                                            <div className="p-3 bg-[#111] rounded-xl border border-[#222]">
                                                {f.status === 'error' ? <AlertTriangle className="text-red-500" size={24} /> : <CheckCircle className="text-green-400" size={24} />}
                                            </div>
                                            <div className="flex flex-col truncate">
                                                <span className="text-gray-200 font-sans font-bold text-base truncate">{f.name}</span>
                                                <span className="text-gray-500 font-sans text-xs mt-1">
                                                    {(f.category || 'unknown').toUpperCase()} → {f.targetFormat?.toUpperCase()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="bg-[#111] rounded-xl p-4 border border-[#222] text-[13px] font-sans h-16 flex items-center justify-between">
                                        {f.status === 'error' ? (
                                           <span className="text-red-400 font-medium truncate normal-case pr-2">{f.errorMsg}</span>
                                        ) : (
                                           <span className="text-gray-400 font-medium truncate pr-2">{f.name.replace(/\.[^/.]+$/, `.${f.targetFormat}`)}</span>
                                        )}

                                        {f.status === 'completed' && f.resultUrl && (
                                            <a 
                                            href={f.resultUrl} 
                                            download={f.name.replace(/\.[^/.]+$/, `.${f.targetFormat}`)}
                                            className="px-5 py-2 min-w-[90px] bg-white text-black tracking-wide text-xs font-black rounded-lg flex items-center justify-center gap-2 hover:bg-[#2f2fe4] hover:text-white transition-all shrink-0 shadow-lg"
                                            >
                                                <Download size={14} /> SAVE
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        <div className="mt-16 flex justify-center">
                            <button
                                onClick={() => {
                                    setAppState('zero');
                                    setFiles([]);
                                }}
                                className="px-8 py-4 text-[15px] font-sans font-bold text-gray-400 bg-transparent hover:text-white hover:bg-[#111] border border-[#222] rounded-xl transition-all"
                            >
                                START NEW BATCH
                            </button>
                        </div>
                    </motion.div>
                )}
            </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Action Button for Selection State */}
      <AnimatePresence>
        {appState === 'selection' && files.length > 0 && (
            <motion.div
               initial={{ opacity: 0, y: 50 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: 50 }}
               className="fixed bottom-0 left-0 w-full p-6 md:p-10 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none flex justify-center z-20"
            >
               <button
                  onClick={startConversion}
                  className="pointer-events-auto flex w-full sm:w-auto justify-center items-center gap-4 px-8 sm:px-12 py-5 bg-[#2f2fe4] text-white font-black tracking-widest text-[15px] rounded-2xl shadow-[0_0_50px_rgba(47,47,228,0.4)] border border-[#2f2fe4] hover:bg-white hover:text-[#2f2fe4] transition-all duration-300 transform sm:hover:-translate-y-1 active:scale-[0.98]"
               >
                  <Zap className="fill-current animate-pulse" size={20} />
                  BEGIN CONVERSION ({files.length})
               </button>
            </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Preview Modal */}
      <AnimatePresence>
        {previewFile && (
            <PreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {openMenuId && files.find(f => f.id === openMenuId) && (
            <TargetMenu file={files.find(f => f.id === openMenuId)!} onSelect={(fmt) => setTargetFormat(openMenuId, fmt)} onClose={closeMenu} />
        )}
      </AnimatePresence>
    </div>
  );
}

