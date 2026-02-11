import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { calculateBazi, BaziResult } from '../BaziEngine';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

const BaziChart = () => {
    const [date, setDate] = useState<Date>(new Date());
    const [time, setTime] = useState<number>(12); // Hour 0-23
    const [gender, setGender] = useState<'male' | 'female'>('male');
    const [result, setResult] = useState<BaziResult | null>(null);

    const handleCalculate = () => {
        const res = calculateBazi(date, time, gender);
        setResult(res);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-12">
            {/* Control Panel */}
            <div className="glass-card p-10 flex flex-col md:flex-row gap-8 items-end justify-center">
                <div className="space-y-2">
                    <label className="text-gray-400 font-bold uppercase text-xs tracking-widest">出生日期</label>
                    <DatePicker
                        selected={date}
                        onChange={(d: Date | null) => d && setDate(d)}
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xl font-bold w-48 text-center outline-none focus:border-amber-400/50 transition-colors"
                        dateFormat="yyyy/MM/dd"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-gray-400 font-bold uppercase text-xs tracking-widest">出生時辰 (小時)</label>
                    <input
                        type="number"
                        min={0} max={23}
                        value={time}
                        onChange={(e) => setTime(Number(e.target.value))}
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xl font-bold w-32 text-center outline-none focus:border-amber-400/50 transition-colors"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-gray-400 font-bold uppercase text-xs tracking-widest">性別</label>
                    <div className="flex bg-white/5 rounded-xl p-1 border border-white/10">
                        <button
                            onClick={() => setGender('male')}
                            className={`px-6 py-2 rounded-lg font-bold transition-all ${gender === 'male' ? 'bg-amber-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                        >
                            乾造 (男)
                        </button>
                        <button
                            onClick={() => setGender('female')}
                            className={`px-6 py-2 rounded-lg font-bold transition-all ${gender === 'female' ? 'bg-amber-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                        >
                            坤造 (女)
                        </button>
                    </div>
                </div>

                <button
                    onClick={handleCalculate}
                    className="btn-primary py-3 px-8 text-lg hover:shadow-amber-500/20"
                >
                    開始排盤
                </button>
            </div>

            {/* Main Chart */}
            {result && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-12"
                >
                    {/* Header Info */}
                    <div className="text-center space-y-2">
                        <h2 className="text-3xl font-black text-amber-500">{result.birthLunar}</h2>
                        <p className="text-gray-400 font-medium tracking-widest">
                            {result.sex} • 起運：{result.luck.startAge} 歲
                        </p>
                    </div>

                    {/* Four Pillars */}
                    <div className="grid grid-cols-4 gap-4 md:gap-8 max-w-4xl mx-auto">
                        {['year', 'month', 'day', 'hour'].map((pillarKey, index) => {
                            const p = result.pillars[pillarKey as keyof typeof result.pillars];
                            const titles = ['年柱', '月柱', '日柱', '時柱'];

                            return (
                                <div key={pillarKey} className="flex flex-col gap-4">
                                    <div className="text-center text-gray-400 font-bold text-sm tracking-[0.2em] mb-2">{titles[index]}</div>

                                    {/* Main Pillar Card */}
                                    <div className="glass-card p-0 overflow-hidden border-amber-500/20 group hover:border-amber-500/50 transition-colors">
                                        {/* Ten God (Head) */}
                                        <div className="h-12 flex items-center justify-center bg-white/5 text-xs text-gray-400 font-medium">
                                            {p.ganGod || '-'}
                                        </div>

                                        {/* Gan (Heavenly Stem) */}
                                        <div className="h-24 flex items-center justify-center text-5xl font-black text-white relative border-b border-white/5">
                                            {p.gan}
                                            <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-white/10" />
                                        </div>

                                        {/* Zhi (Earthly Branch) */}
                                        <div className="h-24 flex items-center justify-center text-5xl font-black text-amber-500 relative bg-gradient-to-b from-transparent to-amber-500/10">
                                            {p.zhi}
                                        </div>

                                        {/* Hidden Stems (Cang Gan) */}
                                        <div className="p-4 space-y-2 bg-white/5 min-h-[120px]">
                                            {p.hiddenGan.map((hg, idx) => (
                                                <div key={idx} className="flex justify-between items-center text-sm">
                                                    <span className="text-white/60 font-medium">{hg}</span>
                                                    <span className="text-xs text-gray-500 scale-90 origin-right">{p.zhiGods[idx]}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Na Yin & Shen Sha */}
                                        <div className="p-3 bg-black/20 text-center space-y-1">
                                            <div className="text-xs text-amber-400/80 font-bold">{p.naYin}</div>
                                            <div className="text-[10px] text-gray-500">{p.xingYun}</div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Luck Cycles (Da Yun) */}
                    <div className="glass-card p-8 overflow-x-auto">
                        <h3 className="text-xl font-bold mb-6 flex items-center gap-3 text-gray-300">
                            <span className="w-1 h-6 bg-amber-500 rounded-full" /> 大運排盤
                        </h3>
                        <div className="flex gap-4 min-w-max pb-4">
                            {result.luck.cycles.map((cycle, i) => (
                                <div key={i} className="flex flex-col items-center gap-2 min-w-[80px]">
                                    <span className="text-xs text-gray-500 font-mono mb-1">{cycle.startAge}-{cycle.endAge}</span>
                                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold border border-white/10 ${i < 2 ? 'bg-amber-500/10 text-amber-400' : 'bg-white/5 text-gray-300'}`}>
                                        {cycle.ganZhi}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default BaziChart;
