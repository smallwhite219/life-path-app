import { Solar, Lunar, EightChar } from 'lunar-javascript';

export interface BaziPillar {
    gan: string; // 天干
    zhi: string; // 地支
    ganGod: string; // 天干十神 (主星)
    zhiGods: string[]; // 地支藏干十神 (副星)
    hiddenGan: string[]; // 藏干
    naYin: string; // 納音
    xingYun: string; // 星運 (長生十二神)
    shenSha: string[]; // 神煞
}

export interface BaziResult {
    birthSolar: string;
    birthLunar: string;
    sex: string; // 乾造/坤造
    pillars: {
        year: BaziPillar;
        month: BaziPillar;
        day: BaziPillar;
        hour: BaziPillar;
    };
    luck: {
        startAge: number; // 起運歲數
        cycles: LuckCycle[];
    };
}

export interface LuckCycle {
    startAge: number;
    endAge: number;
    ganZhi: string;
    ganGod: string;
    zhiGod: string;
}

export const calculateBazi = (date: Date, hours: number = 12, gender: 'male' | 'female' = 'male'): BaziResult => {
    const solar = Solar.fromYmdHms(
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate(),
        hours,
        0,
        0
    );

    const lunar = solar.getLunar();
    const eightChar = lunar.getEightChar();
    eightChar.setSect(2); // 設定流派 (2=晚子時算明天)

    // Gender for lunar lib: 1 = male, 0 = female
    // But wait, lunar.getEightChar().getYun(...) relies on Gender passed to Yun?
    // Actually lunar-javascript handles luck cycles via `Yun` object.
    const yun = eightChar.getYun(gender === 'male' ? 1 : 0);

    const getPillarOpts = (type: 'year' | 'month' | 'day' | 'hour'): BaziPillar => {
        let gan, zhi, naYin, xingYun;

        // Explicitly fetching data based on type
        switch (type) {
            case 'year':
                gan = eightChar.getYearGan();
                zhi = eightChar.getYearZhi();
                naYin = eightChar.getYearNaYin();
                xingYun = eightChar.getYearDiShi(); // 12 ChangSheng
                break;
            case 'month':
                gan = eightChar.getMonthGan();
                zhi = eightChar.getMonthZhi();
                naYin = eightChar.getMonthNaYin();
                xingYun = eightChar.getMonthDiShi();
                break;
            case 'day':
                gan = eightChar.getDayGan();
                zhi = eightChar.getDayZhi();
                naYin = eightChar.getDayNaYin();
                xingYun = eightChar.getDayDiShi();
                break;
            case 'hour':
                gan = eightChar.getTimeGan();
                zhi = eightChar.getTimeZhi();
                naYin = eightChar.getTimeNaYin();
                xingYun = eightChar.getTimeDiShi();
                break;
        }

        // Ten Gods (Day Gan is the reference 'Me')
        const dayGan = eightChar.getDayGan();

        // Simple lookup map for 10 Gods could be needed if library doesn't output short name
        // lunar-javascript usually provides helpers? 
        // Wait, lunar-javascript doesn't directly give "ShiShen" for a specific Gan against DayGan easily in text form without a loop,
        // OR we use specific method. `LunarUtil` might have it.
        // Actually, simple implementation to strictly wrapping library:
        // Let's rely on standard logic if lib doesn't generate god names directly on pillar objects.
        // Checked docs: `eightChar.getYearShiShenGan()` exists!

        let ganGod = '';
        switch (type) {
            case 'year': ganGod = eightChar.getYearShiShenGan(); break;
            case 'month': ganGod = eightChar.getMonthShiShenGan(); break;
            case 'day': ganGod = '日元'; break;
            case 'hour': ganGod = eightChar.getTimeShiShenGan(); break;
        }

        // Hidden Stems (Zhi Cang Gan) & their Gods
        let hiddenGan: string[] = [];
        let zhiGods: string[] = [];

        // lunar-javascript: `zhi` object? No, strict strings.
        // We need `LunarUtil.ZHI_HIDE_GAN[zhi]`? 
        // Actually `eightChar.getYearHideGan()` returns array of strings.

        switch (type) {
            case 'year': hiddenGan = eightChar.getYearHideGan(); zhiGods = eightChar.getYearShiShenZhi(); break;
            case 'month': hiddenGan = eightChar.getMonthHideGan(); zhiGods = eightChar.getMonthShiShenZhi(); break;
            case 'day': hiddenGan = eightChar.getDayHideGan(); zhiGods = eightChar.getDayShiShenZhi(); break;
            case 'hour': hiddenGan = eightChar.getTimeHideGan(); zhiGods = eightChar.getTimeShiShenZhi(); break;
        }

        // ShenSha (Star Gods) - library support basic ShenSha on Lunar/Solar object, 
        // but column specific shensha might need manual calculation or `DivineSha`.
        // For now, leave empty or simple ones.
        const shenSha: string[] = [];

        return {
            gan,
            zhi,
            ganGod,
            zhiGods,
            hiddenGan,
            naYin,
            xingYun,
            shenSha
        };
    };

    // Luck Cycles (Da Yun)
    const daYunArr = yun.getDaYun();
    const cycles: LuckCycle[] = [];

    // Usually get 8-10 cycles
    for (let i = 1; i < daYunArr.length; i++) {
        const daYun = daYunArr[i];
        cycles.push({
            startAge: daYun.getStartAge(),
            endAge: daYun.getEndAge(),
            ganZhi: daYun.getGanZhi(),
            ganGod: '', // TODO: Calculate Ten God for Yun
            zhiGod: ''
        });
    }

    return {
        birthSolar: solar.toYmdHms(),
        birthLunar: lunar.toString(),
        sex: gender === 'male' ? '乾造' : '坤造',
        pillars: {
            year: getPillarOpts('year'),
            month: getPillarOpts('month'),
            day: getPillarOpts('day'),
            hour: getPillarOpts('hour'),
        },
        luck: {
            startAge: yun.getStartYun().getStartAge(),
            cycles
        }
    };
};
