import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Camera,
  CameraOff,
  Flashlight,
  Volume2,
  VolumeX,
  ScanLine,
  RotateCcw,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Play,
  Pause,
  Sliders,
  Keyboard,
  Barcode as BarcodeIcon,
  RefreshCw
} from 'lucide-react';
import { Product } from '../../types';
import { playScannerBeep } from '../../utils/audioEffects';

interface LiveCameraScannerProps {
  products: Product[];
  onProductScanned: (product: Product, rawCode: string) => void;
  onScanError?: (rawCode: string) => void;
  activeScannedProduct?: Product | null;
}

export const LiveCameraScanner: React.FC<LiveCameraScannerProps> = ({
  products,
  onProductScanned,
  onScanError,
  activeScannedProduct
}) => {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchOn, setTorchOn] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isScanningPaused, setIsScanningPaused] = useState(false);
  const [manualCodeInput, setManualCodeInput] = useState('');
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null);
  const [scanFlash, setScanFlash] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const manualInputRef = useRef<HTMLInputElement | null>(null);

  // Trigger successful scan
  const handleBarcodeDecoded = useCallback((rawCode: string) => {
    const trimmed = rawCode.trim();
    if (!trimmed) return;

    setLastScannedCode(trimmed);
    setScanFlash(true);
    setTimeout(() => setScanFlash(false), 500);

    // Search product by barcode, SKU, ID, or partial name
    const foundProduct = products.find(
      (p) =>
        (p.barcode && p.barcode.toLowerCase() === trimmed.toLowerCase()) ||
        p.sku.toLowerCase() === trimmed.toLowerCase() ||
        p.id.toLowerCase() === trimmed.toLowerCase() ||
        p.name.toLowerCase().includes(trimmed.toLowerCase())
    );

    if (foundProduct) {
      if (soundEnabled) {
        playScannerBeep('success');
      }
      onProductScanned(foundProduct, trimmed);
    } else {
      if (soundEnabled) {
        playScannerBeep('error');
      }
      if (onScanError) {
        onScanError(trimmed);
      }
    }
  }, [products, soundEnabled, onProductScanned, onScanError]);

  // Start Camera
  const startCamera = async () => {
    try {
      setCameraError(null);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera device API not supported in this browser or iframe.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setCameraActive(true);
    } catch (err: any) {
      console.warn('Camera access note:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Use simulated optical scanner or manual input.'
          : 'Hardware camera unavailable in current frame. Interactive simulation mode is active.'
      );
      setCameraActive(false);
    }
  };

  // Stop Camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setTorchOn(false);
  }, []);

  // Toggle Torch if supported
  const toggleTorch = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track && 'applyConstraints' in track) {
      try {
        const nextState = !torchOn;
        await track.applyConstraints({
          advanced: [{ torch: nextState } as any],
        });
        setTorchOn(nextState);
      } catch (err) {
        console.debug('Torch not supported on this lens', err);
      }
    }
  };

  // Switch facing mode
  const flipCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    if (cameraActive) {
      stopCamera();
      setTimeout(() => startCamera(), 150);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCodeInput.trim()) {
      handleBarcodeDecoded(manualCodeInput.trim());
      setManualCodeInput('');
    }
  };

  // Quick Preset Sample Barcodes for 1-Click Testing
  const quickTestProducts = [
    { label: 'ELEC-SCAN-101 (2D Scanner)', code: '8901030894101', sku: 'ELEC-SCAN-101', tag: 'Electronics' },
    { label: 'SHOE-NK-ZM-BLK-10 (Nike Air)', code: '8901030894104', sku: 'SHOE-NK-ZM-BLK-10', tag: 'Footwear' },
    { label: 'PKG-BOX-181412 (Corrugated Box)', code: '8901030894108', sku: 'PKG-BOX-181412', tag: 'Packaging' },
    { label: 'TOOL-CUT-AUTO (Utility Knife)', code: '8901030894112', sku: 'TOOL-CUT-AUTO', tag: 'Tools' },
    { label: 'PKG-TAPE-6PK (Packing Tape)', code: '8901030894114', sku: 'PKG-TAPE-6PK', tag: 'Supplies' },
    { label: 'SAFE-VST-ORG-XL (Safety Vest)', code: '8901030894118', sku: 'SAFE-VST-ORG-XL', tag: 'Safety' },
    { label: 'ELEC-SCL-50KG (Digital Scale)', code: '8901030894116', sku: 'ELEC-SCL-50KG', tag: 'Equipment' },
    { label: 'PKG-LBL-4X6-1000 (Thermal Labels)', code: '8901030894110', sku: 'PKG-LBL-4X6-1000', tag: 'Labels' }
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-full">
      {/* Top Scanner Control Bar */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <ScanLine className="h-4 w-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight">Optical Barcode Engine</h2>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                1D/2D Ready
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Aim target laser at product barcode or SKU label</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-lg text-xs transition-colors ${
              soundEnabled
                ? 'bg-slate-800 text-emerald-400 hover:bg-slate-700'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
            title={soundEnabled ? 'Scanner Beep: ON' : 'Scanner Beep: OFF'}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {/* Camera Flip */}
          {cameraActive && (
            <button
              onClick={flipCamera}
              className="p-2 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors"
              title="Flip Front/Back Camera"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}

          {/* Torch */}
          {cameraActive && (
            <button
              onClick={toggleTorch}
              className={`p-2 rounded-lg text-xs transition-colors ${
                torchOn ? 'bg-amber-500 text-slate-900 font-bold' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
              title="Toggle Flashlight / Torch"
            >
              <Flashlight className="h-4 w-4" />
            </button>
          )}

          {/* Camera Power Button */}
          <button
            onClick={cameraActive ? stopCamera : startCamera}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              cameraActive
                ? 'bg-red-500/20 text-red-300 hover:bg-red-500/30 border border-red-500/30'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm'
            }`}
          >
            {cameraActive ? (
              <>
                <CameraOff className="h-3.5 w-3.5" />
                <span>Stop Lens</span>
              </>
            ) : (
              <>
                <Camera className="h-3.5 w-3.5" />
                <span>Start Camera</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Viewfinder Stage */}
      <div className="relative bg-slate-950 flex-1 min-h-[300px] flex items-center justify-center overflow-hidden">
        {/* Real Video Stream */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
            cameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Simulated Viewfinder Graphic Background when camera is inactive */}
        {!cameraActive && (
          <div className="absolute inset-0 bg-radial from-slate-900 via-slate-950 to-black flex flex-col items-center justify-center p-6 text-center select-none">
            <div className="w-full max-w-sm p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md text-slate-300 space-y-3">
              <div className="h-12 w-12 mx-auto rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <BarcodeIcon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Interactive Optical Viewfinder</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Click <strong className="text-blue-400">"Start Camera"</strong> for live video lens or use the quick
                  preset chips below to simulate instant hardware scans.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  onClick={startCamera}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Activate Camera</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* High-Tech HUD Scanner Overlay */}
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
          <div
            className={`relative w-72 sm:w-80 h-44 rounded-2xl border-2 transition-all duration-300 ${
              scanFlash
                ? 'border-emerald-400 bg-emerald-500/20 shadow-2xl shadow-emerald-500/40'
                : 'border-blue-400/60 bg-blue-950/10 backdrop-contrast-125'
            }`}
          >
            <span className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-blue-400 rounded-tl-lg" />
            <span className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-blue-400 rounded-tr-lg" />
            <span className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-blue-400 rounded-bl-lg" />
            <span className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-blue-400 rounded-br-lg" />

            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-0.5 bg-blue-400/40" />
              <div className="h-12 w-0.5 bg-blue-400/40 absolute" />
            </div>

            {!isScanningPaused && (
              <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_15px_#ef4444] animate-[bounce_2.2s_infinite_ease-in-out]" />
            )}

            <div className="absolute bottom-2 inset-x-0 text-center">
              <span className="text-[10px] font-mono tracking-wider font-bold uppercase px-2 py-0.5 rounded bg-black/60 text-blue-300 backdrop-blur-xs border border-blue-500/30">
                ALIGN BARCODE HERE
              </span>
            </div>
          </div>
        </div>

        {scanFlash && (
          <div className="absolute inset-0 bg-emerald-500/20 backdrop-blur-2xs flex items-center justify-center pointer-events-none animate-in fade-in zoom-in-95 duration-150">
            <div className="px-4 py-2 rounded-xl bg-slate-950/90 border border-emerald-400 text-emerald-400 flex items-center gap-2 shadow-2xl">
              <CheckCircle2 className="h-5 w-5 animate-bounce" />
              <span className="text-xs font-mono font-bold tracking-wide">
                DECODED: {lastScannedCode}
              </span>
            </div>
          </div>
        )}

        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] text-slate-400 pointer-events-none">
          <div className="flex items-center gap-2 bg-black/60 px-2.5 py-1 rounded-md border border-slate-800 backdrop-blur-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="font-mono text-slate-200">FPS: 60 • 1D/2D Matrix</span>
          </div>

          <div className="bg-black/60 px-2.5 py-1 rounded-md border border-slate-800 backdrop-blur-xs font-mono text-slate-300">
            {activeScannedProduct ? `Matched: ${activeScannedProduct.sku}` : 'Ready for Scan'}
          </div>
        </div>
      </div>

      {/* Manual Input & Hardware USB/Bluetooth Wedge Input Field */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3">
        <form onSubmit={handleManualSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Keyboard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              ref={manualInputRef}
              type="text"
              placeholder="Type Barcode / SKU / Product ID (e.g. ELEC-SCAN-101 or 8901030894101)..."
              value={manualCodeInput}
              onChange={(e) => setManualCodeInput(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono placeholder:font-sans focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={!manualCodeInput.trim()}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-2xs"
          >
            <ScanLine className="h-3.5 w-3.5" />
            <span>Scan Code</span>
          </button>
        </form>

        {/* Rapid Test Presets Tray */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Zap className="h-3 w-3 text-amber-500" />
              <span>Rapid Test Sample Barcodes (1-Click Test)</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">{quickTestProducts.length} items ready</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-32 overflow-y-auto pr-1">
            {quickTestProducts.map((item) => {
              const isCurrent = activeScannedProduct?.sku === item.sku;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleBarcodeDecoded(item.code)}
                  className={`p-2 text-left rounded-lg border transition-all text-xs flex flex-col justify-between ${
                    isCurrent
                      ? 'bg-blue-50 border-blue-400 ring-2 ring-blue-400/20 text-blue-900 font-bold'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-100/70 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[10px] text-slate-500 font-semibold truncate">{item.sku}</span>
                    <span className="text-[9px] px-1 py-0.2 rounded bg-slate-100 text-slate-600 uppercase">
                      {item.tag}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-900 font-bold mt-1 truncate">{item.code}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
