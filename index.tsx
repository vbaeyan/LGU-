import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createRoot } from 'react-dom/client';

// --- Types & Data ---

type Item = { name: string; weight: number; color: string };
type Mode = 'normal' | 'hard';
type Category = 'delivery' | 'canteen' | null;
type Canteen = 'liwen' | 'xueyi' | null;

const HARD_MODE_BOOST = ["关东煮", "真功夫", "意面", "拉面", "乌冬", "寿司", "牛扒"];

// Modern, vibrant yet soft palette for the wheel
const COLORS = [
  '#FF9AA2', '#FFB7B2', '#FFDAC1', '#E2F0CB', '#B5EAD7', '#C7CEEA',
  '#92A8D1', '#F7CAC9', '#F7786B', '#BDE4F4', '#F6EAC2', '#D5AAFF'
];

const DATA = {
  delivery: ["关东煮", "海南鸡饭", "意面", "拉面", "乌冬", "甜品", "牛肉饭", "真功夫", "焗饭", "滑蛋饭", "寿司", "披萨"],
  canteen: {
    liwen: ["牛扒", "意面", "自选饭", "香菇鸡面", "牛肉粉"],
    xueyi: ["香菇鸡面", "兰州牛肉面", "滑蛋饭"]
  }
};

// --- Helper Hook for resizing ---
const useContainerSize = (ref: React.RefObject<HTMLDivElement | null>) => {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!ref.current) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return size;
};

// --- Components ---

const App = () => {
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<Mode>('normal');
  const [category, setCategory] = useState<Category>(null);
  const [canteen, setCanteen] = useState<Canteen>(null);
  const [finalItems, setFinalItems] = useState<Item[]>([]);

  // Update Body Background Class
  useEffect(() => {
    document.body.className = `mode-${mode}`;
  }, [mode]);

  const prepareWheel = (selectedCategory: Category, selectedCanteen: Canteen) => {
    let rawList: string[] = [];
    
    if (selectedCategory === 'delivery') {
      rawList = DATA.delivery;
    } else if (selectedCategory === 'canteen' && selectedCanteen) {
      rawList = DATA.canteen[selectedCanteen];
    }

    const items: Item[] = rawList.map((name, index) => {
      let weight = 1;
      if (mode === 'hard' && HARD_MODE_BOOST.includes(name)) {
        weight = 3;
      }
      return {
        name,
        weight,
        color: COLORS[index % COLORS.length]
      };
    });

    setFinalItems(items);
    setStep(3);
  };

  const handleModeSelect = (m: Mode) => {
    setMode(m);
    setStep(1);
  };

  const handleCategorySelect = (c: Category) => {
    setCategory(c);
    if (c === 'delivery') {
      prepareWheel('delivery', null);
    } else {
      setStep(2);
    }
  };

  const handleCanteenSelect = (c: Canteen) => {
    setCanteen(c);
    prepareWheel('canteen', c);
  };

  const reset = () => {
    setStep(0);
    setCategory(null);
    setCanteen(null);
    setFinalItems([]);
  };

  const goBack = () => {
    if (step === 3) {
      if (category === 'delivery') setStep(1);
      else setStep(2);
    } else if (step === 2) {
      setStep(1);
    } else if (step === 1) {
      setStep(0);
    }
  };

  return (
    <div className="w-full max-w-5xl h-[85vh] md:h-[800px] flex justify-center items-center relative">
      {/* 
        Main Glass Card 
        No solid background. Uses backdrop-blur and semi-transparent white.
        Borders are subtle and translucent.
      */}
      <div 
        className={`
          relative w-full h-full flex flex-col
          bg-white/20 backdrop-blur-xl border border-white/40
          rounded-[40px] shadow-glass
          overflow-hidden transition-all duration-700
        `}
      >
        {/* Navigation / Header */}
        <div className="flex items-center justify-between px-6 py-6 md:px-10 md:py-8 z-10">
          <div className="w-12 h-12 flex items-center justify-center">
            {step > 0 && (
              <button 
                onClick={goBack} 
                className="group p-2 rounded-full bg-white/30 hover:bg-white/50 transition-colors backdrop-blur-sm"
                title="返回"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
            )}
          </div>
          
          <div className="flex flex-col items-center">
             <span className="text-xs font-bold tracking-[0.2em] text-slate-600 uppercase mb-1 opacity-80">
               Decision Maker
             </span>
             <h1 className={`text-2xl md:text-3xl font-black tracking-tight text-slate-800 transition-colors duration-500`}>
               {step === 0 && "今天吃什么？"}
               {step === 1 && "在哪里吃？"}
               {step === 2 && "哪个食堂？"}
               {step === 3 && "命运时刻"}
             </h1>
          </div>

          <div className="w-12 h-12"></div> {/* Spacer */}
        </div>

        {/* Dynamic Content Container */}
        <div className="flex-1 w-full h-full relative overflow-hidden flex flex-col">
          
          {/* STEP 0: MODE SELECTION */}
          {step === 0 && (
            <div className="w-full h-full flex flex-col md:flex-row items-center justify-center gap-6 p-6 md:p-12 fade-in">
              <GlassOption 
                emoji="🍃"
                title="普通模式"
                desc="随缘 / 佛系 / 都可以"
                onClick={() => handleModeSelect('normal')}
                isActive={true}
                theme="blue"
              />
              <GlassOption 
                emoji="🔥"
                title="辛苦模式"
                desc="考试 / 满课 / 犒劳"
                onClick={() => handleModeSelect('hard')}
                isActive={true}
                theme="orange"
              />
            </div>
          )}

          {/* STEP 1: CATEGORY SELECTION */}
          {step === 1 && (
            <div className="w-full h-full flex flex-col md:flex-row items-center justify-center gap-6 p-6 md:p-12 fade-in">
              <GlassOption 
                emoji="🛵"
                title="点外卖"
                desc="懒得动 / 快乐送到家"
                onClick={() => handleCategorySelect('delivery')}
                isActive={true}
                theme={mode === 'hard' ? 'orange' : 'blue'}
              />
              <GlassOption 
                emoji="🍱"
                title="吃饭堂"
                desc="省钱 / 下楼走两步"
                onClick={() => handleCategorySelect('canteen')}
                isActive={true}
                theme={mode === 'hard' ? 'orange' : 'blue'}
              />
            </div>
          )}

          {/* STEP 2: CANTEEN SELECTION */}
          {step === 2 && (
            <div className="w-full h-full flex flex-col md:flex-row items-center justify-center gap-6 p-6 md:p-12 fade-in">
              <GlassOption 
                emoji="🏫"
                title="礼文堂"
                desc="丰富多样的选择"
                onClick={() => handleCanteenSelect('liwen')}
                isActive={true}
                theme={mode === 'hard' ? 'orange' : 'blue'}
              />
              <GlassOption 
                emoji="🍛"
                title="学一饭堂"
                desc="经典老味道"
                onClick={() => handleCanteenSelect('xueyi')}
                isActive={true}
                theme={mode === 'hard' ? 'orange' : 'blue'}
              />
            </div>
          )}

          {/* STEP 3: WHEEL */}
          {step === 3 && (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 pb-8 fade-in">
               <WheelCanvas items={finalItems} mode={mode} onReset={reset} />
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

// --- Sub Components ---

const GlassOption = ({ emoji, title, desc, onClick, theme }: any) => {
  const colorClass = theme === 'orange' 
    ? 'hover:bg-orange-500/20 text-orange-900' 
    : 'hover:bg-blue-500/20 text-slate-800';
    
  return (
    <button 
      onClick={onClick}
      className={`
        w-full md:w-1/2 max-w-sm h-48 md:h-64
        flex flex-col items-center justify-center text-center p-6
        bg-white/40 border-2 border-white/50
        rounded-[32px] shadow-sm hover:shadow-glass-hover
        transition-all duration-300 transform hover:-translate-y-2
        group ${colorClass}
      `}
    >
      <span className="text-5xl md:text-6xl mb-4 filter drop-shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
        {emoji}
      </span>
      <h3 className="text-2xl md:text-3xl font-black mb-2">{title}</h3>
      <p className="text-sm font-medium opacity-70">{desc}</p>
    </button>
  );
};

// --- Wheel Logic ---

const WheelCanvas = ({ items, mode, onReset }: { items: Item[], mode: Mode, onReset: () => void }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { width, height } = useContainerSize(containerRef);
  
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  
  const rotationRef = useRef(0);
  const velocityRef = useRef(0);
  const animFrameRef = useRef<number>(0);

  const totalWeight = useMemo(() => items.reduce((sum, item) => sum + item.weight, 0), [items]);

  // Draw Function
  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0 || height === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    // Calculate smallest dimension to ensure wheel fits
    const side = Math.min(width, height);
    
    // Set internal resolution
    canvas.width = side * dpr;
    canvas.height = side * dpr;
    
    // Set CSS size to match container constraint
    canvas.style.width = `${side}px`;
    canvas.style.height = `${side}px`;

    const centerX = (side * dpr) / 2;
    const centerY = (side * dpr) / 2;
    const radius = (side * dpr) / 2 * 0.9; // 90% of available space

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // --- Draw Wheel ---
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(rotationRef.current * (Math.PI / 180));
    ctx.translate(-centerX, -centerY);

    let startAngle = 0;
    
    items.forEach((item) => {
      const sliceAngle = (item.weight / totalWeight) * 2 * Math.PI;
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
      ctx.closePath();
      
      ctx.fillStyle = item.color;
      ctx.fill();
      
      // Slice Border
      ctx.lineWidth = 2 * dpr;
      ctx.strokeStyle = '#fff';
      ctx.stroke();

      // Text
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#1e293b'; // Slate 800
      ctx.font = `bold ${14 * dpr}px "Inter", "Noto Sans SC"`;
      ctx.shadowColor = "rgba(255,255,255,0.5)";
      ctx.shadowBlur = 4;
      // Offset text slightly from edge
      ctx.fillText(item.name, radius - (20 * dpr), (5 * dpr));
      ctx.restore();

      startAngle += sliceAngle;
    });
    ctx.restore();

    // --- Outer Ring ---
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.lineWidth = 8 * dpr;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.stroke();

    // --- Center Hub ---
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30 * dpr, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();
    ctx.shadowColor = 'rgba(0,0,0,0.2)';
    ctx.shadowBlur = 10 * dpr;
    ctx.stroke();

    // Center icon/text (Optional)
    ctx.fillStyle = mode === 'hard' ? '#F97316' : '#3B82F6';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 10 * dpr, 0, 2 * Math.PI);
    ctx.fill();

    // --- Pointer ---
    // Positioned at 0 degrees (Right side), pointing left towards center
    const ptrX = centerX + radius + (10 * dpr);
    const ptrY = centerY;
    
    ctx.beginPath();
    ctx.moveTo(ptrX, ptrY);
    ctx.lineTo(ptrX + (30 * dpr), ptrY - (15 * dpr));
    ctx.lineTo(ptrX + (30 * dpr), ptrY + (15 * dpr));
    ctx.closePath();
    ctx.fillStyle = '#334155'; // Slate 700
    ctx.fill();
    
    // Pointer Shadow
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 5;
  };

  // Trigger draw on resize or data change
  useEffect(() => {
    draw();
  }, [width, height, items, mode]); // Re-draw when size changes

  // Animation Loop
  useEffect(() => {
    const animate = () => {
      if (velocityRef.current > 0.05) {
        rotationRef.current += velocityRef.current;
        velocityRef.current *= 0.985; // Deceleration
        draw();
        animFrameRef.current = requestAnimationFrame(animate);
      } else if (isSpinning) {
        setIsSpinning(false);
        calculateResult();
      }
    };

    if (isSpinning) {
      animFrameRef.current = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [isSpinning]);

  const spin = () => {
    if (isSpinning) return;
    setResult(null);
    setIsSpinning(true);
    // Initial velocity
    velocityRef.current = 50 + Math.random() * 25;
  };

  const calculateResult = () => {
    const angle = rotationRef.current % 360;
    // Pointer is at 0 degrees (Right). Canvas 0 is right.
    // Wheel rotates clockwise.
    // The slice at 0 degrees is the one that started at (360 - currentRotation).
    const winningAngle = (360 - angle) % 360;
    const totalRad = 2 * Math.PI;
    const winningRad = (winningAngle / 360) * totalRad;

    let currentRad = 0;
    let winner = items[items.length - 1];

    for (const item of items) {
      const sliceRad = (item.weight / totalWeight) * totalRad;
      if (winningRad >= currentRad && winningRad < currentRad + sliceRad) {
        winner = item;
        break;
      }
      currentRad += sliceRad;
    }

    setResult(winner.name);
    draw();
  };

  // Render
  return (
    <div className="w-full h-full flex flex-col items-center relative">
      
      {/* 
         Wheel Container 
         flex-1 ensures it takes all available vertical space.
         w-full ensures it takes full width.
         The ResizeObserver in useContainerSize will tell us the exact px dimensions.
      */}
      <div ref={containerRef} className="flex-1 w-full min-h-[300px] flex items-center justify-center relative p-4">
        <canvas ref={canvasRef} />
      </div>

      {/* Control Area (Bottom) */}
      <div className="h-24 w-full flex items-center justify-center shrink-0 z-20">
        {!result && (
          <button 
            onClick={spin} 
            disabled={isSpinning}
            className={`
              px-16 py-4 rounded-full font-black text-xl tracking-widest shadow-lg text-white
              transition-all transform hover:-translate-y-1 active:scale-95
              ${isSpinning ? 'opacity-50 cursor-not-allowed' : ''}
              ${mode === 'hard' 
                ? 'bg-gradient-to-r from-orange-500 to-red-500 shadow-orange-500/40' 
                : 'bg-gradient-to-r from-blue-400 to-indigo-500 shadow-blue-500/40'}
            `}
          >
            {isSpinning ? '...' : '开始'}
          </button>
        )}
      </div>

      {/* Result Modal Overlay */}
      {result && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/40 backdrop-blur-md fade-in rounded-[32px]">
          <div className="bg-white/90 p-10 rounded-[32px] shadow-2xl text-center max-w-sm mx-4 transform transition-all border border-white/50">
            <div className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-2">Result</div>
            <h2 className={`text-4xl md:text-5xl font-black mb-8 ${mode === 'hard' ? 'text-orange-600' : 'text-indigo-600'}`}>
              {result}
            </h2>
            <div className="space-y-3">
              <button 
                onClick={spin}
                className="w-full py-4 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition-colors"
              >
                再转一次
              </button>
              <button 
                onClick={onReset}
                className={`w-full py-4 rounded-xl text-white font-bold shadow-md transition-transform hover:-translate-y-0.5 ${mode === 'hard' ? 'bg-orange-500' : 'bg-blue-500'}`}
              >
                返回首页
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Entry Point ---

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
