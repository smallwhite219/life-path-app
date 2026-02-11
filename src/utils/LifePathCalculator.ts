/**
 * 生命靈數演算法
 */

// 將數字拆分並加總，直到剩下個位數，但保留 11, 22, 33
export const reduceNumber = (num: number, keepMaster: boolean = true): number => {
    if (keepMaster && (num === 11 || num === 22 || num === 33)) return num;
    if (num < 10) return num;
    const sum = num.toString().split('').reduce((acc, digit) => acc + parseInt(digit), 0);
    return reduceNumber(sum, keepMaster);
};

export const calculateLifePath = (date: Date): string => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    // 標準算法：將年、月、日分別加總
    const sumY = reduceNumber(year, false);
    const sumM = reduceNumber(month, false);
    const sumD = reduceNumber(day, false);

    let finalSum = sumY + sumM + sumD;

    // 卓越數判斷：如果相加過程出現 11, 22, 33 則保留
    if (finalSum === 11 || finalSum === 22 || finalSum === 33) return finalSum.toString();

    return reduceNumber(finalSum, true).toString();
};

export const getGridCounts = (date: Date): Record<number, number> => {
    const year = date.getFullYear().toString();
    const month = (date.getMonth() + 1).toString();
    const day = date.getDate().toString();
    const combined = year + month + day;

    const counts: Record<number, number> = {};
    for (let i = 1; i <= 9; i++) counts[i] = 0;

    for (const char of combined) {
        const num = parseInt(char);
        if (num >= 1 && num <= 9) {
            counts[num]++;
        }
    }

    // 生命靈數也要算進去
    const lp = parseInt(calculateLifePath(date));
    if (lp > 9) {
        // 卓越數拆開算
        lp.toString().split('').forEach(d => {
            counts[parseInt(d)]++;
        });
    } else {
        counts[lp]++;
    }

    return counts;
};

export const calculateFortune = (birthDate: Date, targetDate: Date) => {
    const birthMonth = birthDate.getMonth() + 1;
    const birthDay = birthDate.getDate();
    const targetYear = targetDate.getFullYear();

    // 流年：目標年份 + 生日月 + 生日日
    const yearEnergy = reduceNumber(targetYear + birthMonth + birthDay, true);

    // 流月：流年 + 當前月份
    const monthEnergy = reduceNumber(yearEnergy + (targetDate.getMonth() + 1), true);

    // 流日：流月 + 當前日期
    const dayEnergy = reduceNumber(monthEnergy + targetDate.getDate(), true);

    return { yearEnergy, monthEnergy, dayEnergy };
};

export const calculateCompatibility = (birth1: Date, birth2: Date): number => {
    const lp1 = parseInt(calculateLifePath(birth1));
    const lp2 = parseInt(calculateLifePath(birth2));

    // 簡單相容度算法：數字差異越小越高，加上一些隨機/特定數字加乘
    const diff = Math.abs((lp1 % 9 || 9) - (lp2 % 9 || 9));
    let score = 100 - (diff * 10);

    // 特殊加成 (例如 1跟5, 2跟6, 3跟9)
    const pairs = [[1, 5, 7], [2, 4, 8], [3, 6, 9]];
    pairs.forEach(p => {
        if (p.includes(lp1 % 9 || 9) && p.includes(lp2 % 9 || 9)) score += 10;
    });

    return Math.min(score, 100);
};

export const generateLuckyNumbers = (lp: string, date: Date): number[] => {
    const seed = parseInt(lp) + date.getDate() + date.getMonth() + date.getFullYear();
    const luckySet = new Set<number>();

    let i = 0;
    while (luckySet.size < 5) {
        const num = ((seed * (i + 13) * 7) % 39) + 1;
        luckySet.add(num);
        i++;
        if (i > 30) {
            luckySet.add(((seed + i) % 39) + 1);
        }
    }

    return Array.from(luckySet).sort((a, b) => a - b);
};
