import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { motion, AnimatePresence } from 'framer-motion';
import {
    Sparkles,
    Target,
    Users,
    Calendar,
    Briefcase,
    ChevronRight,
    Heart,
    Grid as GridIcon,
    Crown,
    ScrollText
} from 'lucide-react';

import {
    calculateLifePath,
    getGridCounts,
    calculateFortune,
    calculateCompatibility,
    generateLuckyNumbers
} from './utils/LifePathCalculator';
import { personalityData } from './data/PersonalityData';
import BaziChart from './bazi/components/BaziChart';

const App = () => {
    const [birthDate, setBirthDate] = useState<Date | null>(new Date(1987, 5, 5));
    const [secondaryDate, setSecondaryDate] = useState<Date | null>(null);
    const [activeTab, setActiveTab] = useState<'individual' | 'grid' | 'fortune' | 'compatibility' | 'bazi'>('individual');
    const [result, setResult] = useState<any>(null);

    const handleCalculate = () => {
        if (!birthDate) return;
        const lp = calculateLifePath(birthDate);
        const grid = getGridCounts(birthDate);
        const fortune = calculateFortune(birthDate, new Date());
        const lucky = generateLuckyNumbers(lp, new Date());

        setResult({
            lp,
            grid,
            fortune,
            lucky,
            personality: personalityData[lp]
        });
    };

    useEffect(() => {
        handleCalculate();
    }, [birthDate]);

    return (
        <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
            <motion.header
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-16"
            >
                <div className="inline-block p-3 rounded-2xl bg-white/5 mb-6 border border-white/10">
                    <Crown className="text-amber-400 w-8 h-8" />
                </div>
                <h1 className="text-6xl md:text-7xl font-black mb-6 tracking-tight">
                    <span className="text-gradient">生命靈數</span> 命盤
                </h1>
                <p className="text-gray-400 text-xl max-w-2xl mx-auto font-medium">
                    揭開靈魂的數字密碼，探索屬於你的天賦、性格與命運藍圖
                </p>
            </motion.header>

            <div className="max-w-5xl mx-auto">
                {/* Input Section */}
                <section className="glass-card p-10 mb-12 relative overflow-hidden">
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-violet-600/10 rounded-full blur-3xl" />
                    <div className="relative z-10 flex flex-col md:flex-row items-end justify-center gap-8">
                        <div className="w-full md:w-80">
                            <label className="block text-sm font-semibold text-gray-400 mb-3 uppercase tracking-widest ml-1">您的出生日期</label>
                            <div className="relative">
                                <DatePicker
                                    selected={birthDate}
                                    onChange={(date: Date | null) => setBirthDate(date)}
                                    dateFormat="yyyy/MM/dd"
                                    showYearDropdown
                                    dropdownMode="select"
                                    className="w-full bg-white/5 border-white/10 hover:border-white/20 border-2 rounded-2xl px-6 py-4 outline-none focus:border-violet-500 transition-all text-2xl font-bold tracking-tighter"
                                />
                            </div>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleCalculate}
                            className="btn-primary w-full md:w-auto h-[68px] text-lg px-12"
                        >
                            <Sparkles size={24} className="text-amber-300" />
                            開始精算
                        </motion.button>
                    </div>
                </section>

                {/* Tab Navigation */}
                <nav className="flex items-center justify-center p-2 bg-white/5 rounded-3xl mb-12 backdrop-blur-md border border-white/5 overflow-x-auto no-scrollbar">
                    {[
                        { id: 'individual', label: '性格分析', icon: Target },
                        { id: 'grid', label: '九宮格命盤', icon: GridIcon },
                        { id: 'bazi', label: '八字排盤', icon: ScrollText },
                        { id: 'fortune', label: '流年運勢', icon: Calendar },
                        { id: 'compatibility', label: '合盤分析', icon: Users }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`nav-tab ${activeTab === tab.id
                                ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg'
                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <tab.icon size={20} />
                            <span className="hidden sm:inline">{tab.label}</span>
                        </button>
                    ))}
                </nav>

                {/* Result Area */}
                <AnimatePresence mode="wait">
                    {result && (
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ type: "spring", stiffness: 100, damping: 20 }}
                        >
                            {activeTab === 'individual' && result && <IndividualAnalysis result={result} />}
                            {activeTab === 'grid' && result && <NineSquareGrid grid={result.grid} />}
                            {activeTab === 'fortune' && result && <FortuneView fortune={result.fortune} lucky={result.lucky} lp={result.lp} />}
                            {activeTab === 'compatibility' && (
                                <CompatibilityView
                                    birth1={birthDate}
                                    birth2={secondaryDate}
                                    setBirth2={setSecondaryDate}
                                />
                            )}
                            {activeTab === 'bazi' && <BaziChart />}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <footer className="mt-20 text-center text-gray-500 text-sm tracking-widest uppercase pb-12">
                Numerology Oracle • Crafted for Excellence
            </footer>
        </div>
    );
};

// --- Sub Components ---

const IndividualAnalysis = ({ result }: { result: any }) => (
    <div className="space-y-10">
        <div className="glass-card p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 text-[250px] font-black text-white/[0.03] pointer-events-none select-none">
                {result.lp}
            </div>

            <div className="flex flex-col lg:flex-row items-center gap-12 relative z-10">
                <motion.div
                    initial={{ rotate: -10, scale: 0.9 }}
                    animate={{ rotate: 0, scale: 1 }}
                    className="relative"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-rose-500 to-violet-600 blur-2xl opacity-20 animate-pulse" />
                    <div className="w-56 h-56 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 border-4 border-white/10 flex items-center justify-center relative shadow-2xl">
                        <span className="text-9xl font-black text-gradient leading-none">{result.lp}</span>
                    </div>
                </motion.div>

                <div className="flex-1 text-center lg:text-left">
                    <div className="inline-block px-4 py-1 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400 text-sm font-bold uppercase tracking-widest mb-4">
                        生命主命數
                    </div>
                    <h2 className="text-4xl md:text-5xl font-black mb-4 leading-tight">{result.personality.title}</h2>
                    <p className="text-xl text-gray-400 font-medium italic mb-8 border-l-4 border-violet-500/50 pl-6 py-2 bg-white/5 rounded-r-xl">
                        "{result.personality.trait}"
                    </p>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mt-12">
                <div className="bg-emerald-500/5 p-8 rounded-3xl shadow-inner border border-emerald-500/10">
                    <h3 className="font-bold text-emerald-400 text-lg mb-6 flex items-center gap-3">
                        <div className="w-3 h-3 bg-emerald-400 rounded-full shadow-[0_0_10px_rgba(52,211,153,0.5)]" />
                        核心卓越特質
                    </h3>
                    <div className="flex flex-wrap gap-3">
                        {result.personality.strengths.map((s: string) => (
                            <span key={s} className="bg-emerald-500/10 border border-emerald-500/10 px-4 py-2 rounded-xl text-emerald-100 text-sm font-semibold">{s}</span>
                        ))}
                    </div>
                </div>
                <div className="bg-rose-500/5 p-8 rounded-3xl shadow-inner border border-rose-500/10">
                    <h3 className="font-bold text-rose-400 text-lg mb-6 flex items-center gap-3">
                        <div className="w-3 h-3 bg-rose-400 rounded-full shadow-[0_0_10px_rgba(251,113,133,0.5)]" />
                        需覺察之陰影
                    </h3>
                    <div className="flex flex-wrap gap-3">
                        {result.personality.weaknesses.map((w: string) => (
                            <span key={w} className="bg-rose-500/10 border border-rose-500/10 px-4 py-2 rounded-xl text-rose-100 text-sm font-semibold">{w}</span>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
            <div className="glass-card p-10 lg:col-span-2">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                    <Sparkles className="text-amber-400" /> 靈魂使命解析
                </h3>
                <p className="text-gray-300 leading-relaxed text-xl font-medium tracking-wide">
                    {result.personality.description}
                </p>
            </div>

            <div className="glass-card p-8 bg-gradient-to-br from-indigo-600/10 to-transparent">
                <h3 className="text-xl font-bold mb-8 flex items-center gap-3 text-indigo-300 uppercase tracking-tighter">
                    <Briefcase size={20} /> 事業天賦領域
                </h3>
                <div className="space-y-4">
                    {result.personality.careers.map((c: string) => (
                        <div key={c} className="bg-white/5 border border-white/5 px-6 py-4 rounded-2xl flex items-center gap-4 hover:bg-white/10 hover:-translate-x-2 transition-all duration-300 cursor-default group">
                            <div className="w-2 h-2 rounded-full bg-violet-500 group-hover:scale-150 transition-transform" />
                            <span className="font-bold text-gray-200">{c}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

const NineSquareGrid = ({ grid }: { grid: Record<number, number> }) => {
    const gridMap = [
        [3, 6, 9],
        [2, 5, 8],
        [1, 4, 7]
    ];

    return (
        <div className="glass-card p-12 text-center max-w-2xl mx-auto shadow-indigo-900/10">
            <div className="mb-12">
                <h3 className="text-4xl font-black mb-4 tracking-tighter">九宮格能量命盤</h3>
                <p className="text-gray-400 font-medium">生日數字分布可視化，探索您的能量強弱項</p>
            </div>

            <div className="grid grid-cols-3 gap-5 aspect-square p-2">
                {gridMap.map(row => row.map(num => (
                    <div key={num} className="relative bg-white/5 border-2 border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center group overflow-hidden transition-all hover:bg-white/10 hover:border-violet-500/30">
                        <span className="text-gray-600 font-black text-xl absolute top-6 left-8 group-hover:text-violet-400 transition-colors uppercase select-none">{num}</span>
                        <div className="flex flex-wrap justify-center items-center gap-2 p-6 h-full w-full">
                            {grid[num] > 0 ? Array.from({ length: grid[num] }).map((_, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ scale: 0, y: 10 }}
                                    animate={{ scale: 1, y: 0 }}
                                    transition={{ delay: i * 0.1, type: "spring" }}
                                    className="w-5 h-5 bg-gradient-to-tr from-amber-400 to-rose-500 rounded-full shadow-[0_4px_12px_rgba(245,158,11,0.3)]"
                                />
                            )) : (
                                <span className="text-white/5 font-black text-7xl select-none leading-none">{num}</span>
                            )}
                        </div>
                    </div>
                )))}
            </div>

            <div className="mt-12 flex justify-center gap-8">
                <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-gradient-to-tr from-amber-400 to-rose-500 rounded-full" />
                    <span className="text-gray-400 text-sm font-bold tracking-widest">能量存在標記</span>
                </div>
            </div>
        </div>
    );
};

const FortuneView = ({ fortune, lucky, lp }: { fortune: any, lucky: number[], lp: string }) => (
    <div className="space-y-10">
        <div className="grid md:grid-cols-3 gap-8">
            {[
                { label: '本年流年大運', value: fortune.yearEnergy, color: 'from-violet-500 to-indigo-600 shadow-violet-900/20' },
                { label: '本月流月趨勢', value: fortune.monthEnergy, color: 'from-fuchsia-500 to-rose-600 shadow-rose-900/20' },
                { label: '今日能量運作', value: fortune.dayEnergy, color: 'from-sky-500 to-emerald-600 shadow-emerald-900/20' }
            ].map(f => (
                <div key={f.label} className="glass-card p-10 text-center relative overflow-hidden group">
                    <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${f.color}`} />
                    <p className="text-gray-400 text-sm font-black uppercase tracking-[0.2em] mb-6">{f.label}</p>
                    <motion.p
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ repeat: Infinity, duration: 4 }}
                        className="text-8xl font-black text-white drop-shadow-2xl"
                    >
                        {f.value}
                    </motion.p>
                </div>
            ))}
        </div>

        <div className="glass-card p-12 bg-gradient-to-br from-amber-500/5 to-transparent border-amber-500/10">
            <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
                <div>
                    <h3 className="text-3xl font-black flex items-center gap-3">
                        <Sparkles className="text-amber-400" /> 今日幸運解碼
                    </h3>
                    <p className="text-gray-400 mt-2">根據主命數 {lp} 與宇宙波頻生成的專屬號碼 (範圍 1-39)</p>
                </div>
                <div className="px-6 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-500 font-bold tracking-widest uppercase text-xs">生成 5 個幸運號碼</div>
            </div>

            <div className="flex flex-wrap justify-center gap-6">
                {lucky.map((n, i) => (
                    <motion.div
                        key={i}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="w-20 h-20 flex items-center justify-center bg-gradient-to-b from-gray-800 to-black border-2 border-white/5 rounded-[2rem] text-4xl font-black text-amber-400 shadow-2xl hover:border-amber-500/30 hover:scale-105 transition-all cursor-pointer"
                    >
                        {n}
                    </motion.div>
                ))}
            </div>
        </div>
    </div>
);

const CompatibilityView = ({ birth1, birth2, setBirth2 }: { birth1: Date | null, birth2: Date | null, setBirth2: any }) => {
    const [score, setScore] = useState<number | null>(null);

    const analyze = () => {
        if (birth1 && birth2) {
            setScore(calculateCompatibility(birth1, birth2));
        }
    };

    return (
        <div className="glass-card p-12 flex flex-col items-center">
            <div className="mb-12 text-center">
                <h3 className="text-4xl font-black mb-4 tracking-tighter">雙人命盤契合度</h3>
                <p className="text-gray-400 font-medium">探索與伴侶、伴侶、朋友或工作夥伴的數字場能</p>
            </div>

            <div className="flex flex-col lg:flex-row items-center justify-center gap-12 mb-16 w-full max-w-3xl">
                <div className="flex-1 text-center glass-card p-8 bg-white/5 border-2 border-white/5 w-full">
                    <p className="text-xs text-gray-400 mb-4 uppercase tracking-[0.3em] font-bold">您的生日</p>
                    <p className="text-3xl font-black tracking-tighter text-gradient">{birth1?.toLocaleDateString()}</p>
                </div>

                <div className="relative">
                    <motion.div
                        animate={{ scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 3 }}
                        className="text-rose-500 relative z-10 filter drop-shadow-[0_0_15px_rgba(244,63,94,0.4)]"
                    >
                        <Heart size={64} fill="currentColor" />
                    </motion.div>
                    <div className="absolute inset-0 bg-rose-500/20 blur-3xl rounded-full" />
                </div>

                <div className="flex-1 w-full">
                    <div className="flex-1 text-center glass-card p-8 bg-white/5 border-2 border-white/5 w-full">
                        <p className="text-xs text-gray-400 mb-4 uppercase tracking-[0.3em] font-bold">對方生日</p>
                        <DatePicker
                            selected={birth2}
                            onChange={(date: Date | null) => setBirth2(date)}
                            dateFormat="yyyy/MM/dd"
                            className="w-full bg-transparent border-none text-center outline-none text-3xl font-black tracking-tighter focus:text-rose-400 transition-colors"
                            placeholderText="點擊輸入"
                        />
                    </div>
                </div>
            </div>

            <button
                onClick={analyze}
                className="btn-primary px-20 text-xl font-black hover:shadow-rose-900/40 from-rose-600 to-pink-600"
            >
                啟動契合度分析
            </button>

            {score !== null && (
                <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="mt-20 text-center w-full"
                >
                    <div className="relative inline-block mb-10">
                        <div className="absolute inset-0 bg-rose-500/20 blur-[60px] rounded-full scale-150" />
                        <div className="relative text-9xl font-black text-white drop-shadow-2xl flex items-center justify-center gap-2">
                            {score}<span className="text-4xl text-rose-400">%</span>
                        </div>
                    </div>

                    <div className="max-w-xl mx-auto space-y-6">
                        <h4 className="text-3xl font-bold text-rose-100">
                            {score > 85 ? '你們是天作之合！' : score > 60 ? '很有默契，是很好的一對。' : '需要時間磨合，多了解彼此。'}
                        </h4>
                        <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/10 text-lg leading-relaxed text-gray-300 font-medium">
                            <span className="text-rose-400 font-black block mb-4 tracking-widest uppercase text-sm">先知之言：</span>
                            {score > 80 ? '放膽追求共同的目標，你們在物質與精神層面的能量會互相加乘，適合共同創作或經營理想。' : '保持誠實的溝通，試著理解彼此對數字能量的不同需求。只要願意互補，異質性反而會成為成長的動力。'}
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default App;
