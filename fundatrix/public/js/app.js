import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
    import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
    import { getFirestore, doc, getDoc, setDoc, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

    const appId = typeof __app_id !== 'undefined' ? __app_id : 'fundatrix-global-app';
    let firebaseApp = null;
    let auth = null;
    let db = null;
    let firebaseReady = false;
    let currentAuthUid = null;

    // ==================== 1. CONFIGURATION & MASTER 43-FIRM DATABASE ====================
    const FUNDATRIX_CONFIG = {
      adminPin: '2026',
      discordUrl: 'https://discord.gg/fundatrix'
    };

    const BASE_FIRMS_PROFILES = [
      // ==================== 20 CFD / FOREX PROP FIRMS ====================
      {
        firmSlug: 'fundednext',
        name: 'FundedNext',
        initials: 'FN',
        market: 'Forex',
        foundedYear: 2022,
        domain: 'fundednext.com',
        affiliateUrl: 'https://fundednext.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Stellar 1-Step, 2-Step & Lite • Up to 95% Profit Split',
        regularPrice: 299,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '5 Days',
        consistencyRule: 'None on Stellar 2-Step',
        profitSplit: '80% – 95%',
        payoutFreq: 'Every 5–14 Days',
        fundedBufferRule: 'No mandatory buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed during Evaluation',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted window around high-impact news depending on model',
        weekendHold: true,
        maxAllocation: '$300,000',
        accountsSold: 148200,
        totalPayoutsUsd: 95400000,
        rating: 4.8,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'MT4', 'cTrader', 'Match-Trader'],
        payments: ['Crypto / USDT', 'Card', 'UPI / Local'],
        instruments: {
          currencies: 'Major, Minor & Exotic FX Pairs',
          indices: 'US30, NAS100, SPX500, GER40, UK100',
          commodities: 'Gold, Silver, WTI & Brent Oil',
          crypto: 'BTCUSD, ETHUSD, SOLUSD'
        },
        overview: 'Global CFD prop firm offering Stellar 1-Step, Stellar 2-Step, and Stellar Lite models with balance-based drawdown.',
        regionNote: 'Available across India, UK, UAE, Europe & Asia (US restricted for CFD).',
        prohibitedRules: 'Latency arbitrage, tick scalping, and external account copying prohibited.'
      },
      {
        firmSlug: 'ftmo',
        name: 'FTMO',
        initials: 'FT',
        market: 'Forex',
        foundedYear: 2015,
        domain: 'ftmo.com',
        affiliateUrl: 'https://ftmo.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Industry Benchmark 1-Step & 2-Step Challenges • Up to 90% Split',
        regularPrice: 345,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '10% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '4 Days per phase',
        consistencyRule: '50% Best Day on 1-Step; None on 2-Step',
        profitSplit: '80% – 90%',
        payoutFreq: 'Bi-weekly (14 Days)',
        fundedBufferRule: 'No mandatory buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed in Evaluation',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around Tier-1 releases (Swing model exempt)',
        weekendHold: true,
        maxAllocation: '$400,000',
        accountsSold: 215000,
        totalPayoutsUsd: 165000000,
        rating: 4.9,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'MT4', 'cTrader', 'DXTrade', 'TradingView'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: '44+ Major, Minor & Exotic FX Pairs',
          indices: 'US30, US100, US500, DAX40, FTSE100',
          commodities: 'Gold, Silver, Platinum, Crude Oil',
          crypto: 'BTC, ETH, LTC, XRP'
        },
        overview: 'Established in 2015, FTMO provides 1-Step, 2-Step Standard, and Swing accounts with up to 1:100 leverage.',
        regionNote: 'Available globally across Europe, Asia, India & MENA (US restricted).',
        prohibitedRules: 'Gap trading, HFT, latency arbitrage, and martingale grids prohibited.'
      },
      {
        firmSlug: 'the5ers',
        name: 'The5ers',
        initials: '5%',
        market: 'Forex',
        foundedYear: 2016,
        domain: 'the5ers.com',
        affiliateUrl: 'https://the5ers.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'High Stakes, Hyper Growth & $22 Bootcamp • Scale up to $4M',
        regularPrice: 260,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '3 Profitable Days',
        consistencyRule: 'None on High Stakes',
        profitSplit: '80% – 100%',
        payoutFreq: 'Every 14 Days',
        fundedBufferRule: 'Reported payout cap on selected tiers',
        evalNewsStatus: 'Restricted',
        evalNewsDetail: '2-min window restriction on High Stakes (Hyper Growth Allowed)',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: '2-min window restriction on High Stakes (Hyper Growth Conditional)',
        weekendHold: true,
        maxAllocation: '$4,000,000',
        accountsSold: 132000,
        totalPayoutsUsd: 78000000,
        rating: 4.8,
        restrictedCountries: ['United States'],
        platforms: ['MT5'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major & Minor FX Pairs',
          indices: 'NAS100, US30, SPX500, GER40',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTCUSD, ETHUSD'
        },
        overview: 'Known for High Stakes 2-Step, Hyper Growth 1-Step, and low-entry Bootcamp programmes scaling up to $4M.',
        regionNote: 'Accepts international traders across Asia, Europe, UK & MENA.',
        prohibitedRules: 'Bracket orders around high-impact news and copy trading across unrelated users prohibited.'
      },
      {
        firmSlug: 'fundingpips',
        name: 'FundingPips',
        initials: 'FP',
        market: 'Forex',
        foundedYear: 2022,
        domain: 'fundingpips.com',
        affiliateUrl: 'https://fundingpips.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Step, 2-Step & Zero Instant Models • Tuesday Paydays',
        regularPrice: 239,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '3 Days',
        consistencyRule: '45% on Zero / 1-Step models',
        profitSplit: '80% – 100%',
        payoutFreq: 'Weekly / Bi-weekly',
        fundedBufferRule: 'Model dependent',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed during Evaluation phases',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around high-impact news on Funded stage',
        weekendHold: true,
        maxAllocation: '$300,000',
        accountsSold: 129500,
        totalPayoutsUsd: 72400000,
        rating: 4.7,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'cTrader', 'Match-Trader'],
        payments: ['Crypto / USDT', 'Card'],
        instruments: {
          currencies: 'Major, Minor & Exotic FX',
          indices: 'US30, NAS100, SPX500, DE40',
          commodities: 'Gold, Silver, USOIL',
          crypto: 'BTC, ETH, SOL, ADA'
        },
        overview: 'Fast-growing CFD firm featuring 1-Step, 2-Step, and Zero Instant Funded programmes with flexible payout cycles.',
        regionNote: 'Available globally outside restricted jurisdictions.',
        prohibitedRules: 'Tick scalping, latency arbitrage, and opposite hedging across accounts prohibited.'
      },
      {
        firmSlug: 'alphacapital',
        name: 'Alpha Capital Group',
        initials: 'AC',
        market: 'Forex',
        foundedYear: 2021,
        domain: 'alphacapitalgroup.uk',
        affiliateUrl: 'https://alphacapitalgroup.uk/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Alpha Pro, Swing, One & Three • 0% Commission Raw Spreads',
        regularPrice: 297,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '3 Days',
        consistencyRule: '40% Best Day on Alpha One',
        profitSplit: '80%',
        payoutFreq: 'Bi-weekly (14 Days)',
        fundedBufferRule: 'Combined max open lot exposure limits apply',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed on Swing & standard evals',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: '2-min window restriction on Pro funded accounts',
        weekendHold: true,
        maxAllocation: '$2,000,000',
        accountsSold: 98400,
        totalPayoutsUsd: 64100000,
        rating: 4.7,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'cTrader', 'DXTrade'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major & Minor FX Pairs',
          indices: 'US30, NAS100, SPX500, UK100, GER40',
          commodities: 'Gold, Silver, Oil',
          crypto: 'Major Crypto Pairs'
        },
        overview: 'UK-based proprietary trading firm offering Alpha Pro, Swing, One, Three, and Direct funded programmes.',
        regionNote: 'Global onboarding across Europe, UK, Asia & MENA.',
        prohibitedRules: 'Exceeding combined open lot cap (e.g., 20 lots on $50K Pro) or HFT arbitrage prohibited.'
      },
      {
        firmSlug: 'e8markets',
        name: 'E8 Markets',
        initials: 'E8',
        market: 'Forex',
        foundedYear: 2021,
        domain: 'e8markets.com',
        affiliateUrl: 'https://e8markets.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'E8 Pro, One, Classic & Signature • Custom Drawdown & Daily Payouts',
        regularPrice: 278,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8%',
        maxDailyLoss: '2.5% – 4%',
        dailyLossPct: 3,
        maxDrawdown: '8%',
        drawdownType: 'Static',
        minTradingDays: '0 Days',
        consistencyRule: 'None on E8 Pro',
        profitSplit: '80% – 100%',
        payoutFreq: 'On-Demand / Daily Eligible',
        fundedBufferRule: '50% profit buffer retention on E8 Pro',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed during Evaluation',
        fundedNewsStatus: 'Conditional',
        fundedNewsDetail: 'Allowed with profit cap / buffer conditions',
        weekendHold: true,
        maxAllocation: '$1,000,000',
        accountsSold: 91200,
        totalPayoutsUsd: 55800000,
        rating: 4.6,
        restrictedCountries: [],
        platforms: ['MT5', 'cTrader', 'Match-Trader', 'TradeLocker'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major, Minor & Exotic FX',
          indices: 'NAS100, US30, SPX500, DAX40',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTC, ETH, SOL'
        },
        overview: 'Customizable prop evaluations (E8 Pro, One, Classic, Signature) with static drawdown options.',
        regionNote: 'Broad international availability across Asia, Europe & Americas.',
        prohibitedRules: 'Account sharing, latency arbitrage, and reverse hedging prohibited.'
      },
      {
        firmSlug: 'fxify',
        name: 'FXIFY',
        initials: 'FX',
        market: 'Forex',
        foundedYear: 2023,
        domain: 'fxify.com',
        affiliateUrl: 'https://fxify.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Phase, 2-Phase, 3-Phase & Instant Funding • First Payout on Demand',
        regularPrice: 289,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '10% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '0 Days',
        consistencyRule: 'None on 2-Phase',
        profitSplit: '80% – 90%',
        payoutFreq: 'On-Demand First Payout',
        fundedBufferRule: 'No mandatory buffer on 2-Phase',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed on standard challenges',
        fundedNewsStatus: 'Conditional',
        fundedNewsDetail: 'Allowed with add-on / standard limits',
        weekendHold: true,
        maxAllocation: '$400,000',
        accountsSold: 74500,
        totalPayoutsUsd: 38200000,
        rating: 4.6,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'MT4', 'DXTrade', 'TradingView'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major & Minor FX Pairs',
          indices: 'US30, NAS100, SPX500, GER40',
          commodities: 'Gold, Silver, Crude Oil',
          crypto: 'BTCUSD, ETHUSD'
        },
        overview: 'Broker-backed prop firm offering 1-Phase, 2-Phase, 3-Phase, and Instant Funding programmes.',
        regionNote: 'Available globally across UK, Europe, India & MENA.',
        prohibitedRules: 'Arbitrage, tick scalping, and third-party account management prohibited.'
      },
      {
        firmSlug: 'blueguardian',
        name: 'Blue Guardian',
        initials: 'BG',
        market: 'Forex',
        foundedYear: 2021,
        domain: 'blueguardian.com',
        affiliateUrl: 'https://blueguardian.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Step, 2-Step & Instant Guardian • Built-in Equity Protector',
        regularPrice: 265,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 4%',
        maxDailyLoss: '4%',
        dailyLossPct: 4,
        maxDrawdown: '8%',
        drawdownType: 'Balance-Based',
        minTradingDays: '3 Days',
        consistencyRule: 'None on 2-Step',
        profitSplit: '85%',
        payoutFreq: 'Bi-weekly (14 Days)',
        fundedBufferRule: 'No buffer on 2-Step',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed during Evaluation',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted 2 mins before/after high-impact news',
        weekendHold: true,
        maxAllocation: '$400,000',
        accountsSold: 68900,
        totalPayoutsUsd: 31500000,
        rating: 4.5,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'TradeLocker', 'Match-Trader'],
        payments: ['Crypto / USDT', 'Card'],
        instruments: {
          currencies: 'Major, Minor & Exotic FX',
          indices: 'US30, NAS100, SPX500',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTC, ETH'
        },
        overview: 'Features a built-in Guardian Protector tool to help traders prevent accidental daily loss breaches.',
        regionNote: 'Available across Europe, Asia, UK & MENA.',
        prohibitedRules: 'HFT, latency arbitrage, and grid/martingale abuse prohibited.'
      },
      {
        firmSlug: 'brightfunded',
        name: 'BrightFunded',
        initials: 'BF',
        market: 'Forex',
        foundedYear: 2023,
        domain: 'brightfunded.com',
        affiliateUrl: 'https://brightfunded.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Step & 2-Step Challenges • Trade2Earn Loyalty Tokens & 100% Scaling',
        regularPrice: 295,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '5 Days',
        consistencyRule: 'None',
        profitSplit: '80% – 100%',
        payoutFreq: 'Weekly / Bi-weekly',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed during Evaluation',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around Tier-1 releases on Funded',
        weekendHold: true,
        maxAllocation: '$400,000',
        accountsSold: 54200,
        totalPayoutsUsd: 24900000,
        rating: 4.7,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'cTrader', 'DXTrade'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major & Minor FX Pairs',
          indices: 'US30, NAS100, SPX500, GER40',
          commodities: 'Gold, Silver, Oil',
          crypto: '35+ Crypto Pairs'
        },
        overview: 'Offers 1-Step and 2-Step challenges with a Trade2Earn loyalty programme and fast payout processing.',
        regionNote: 'Available across Europe, Asia & MENA.',
        prohibitedRules: 'Latency arbitrage and external signal copying prohibited.'
      },
      {
        firmSlug: 'maventrading',
        name: 'Maven Trading',
        initials: 'MV',
        market: 'Forex',
        foundedYear: 2022,
        domain: 'maventrading.com',
        affiliateUrl: 'https://maventrading.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Ultra-Low Entry 1-Step, 2-Step, 3-Step & Instant Funded Plans',
        regularPrice: 179,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 5%',
        maxDailyLoss: '4%',
        dailyLossPct: 4,
        maxDrawdown: '8%',
        drawdownType: 'Balance-Based',
        minTradingDays: '0 Days',
        consistencyRule: '20% Consistency on Instant',
        profitSplit: '80%',
        payoutFreq: 'Every 10 Business Days',
        fundedBufferRule: 'No buffer on 2-Step',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed in Evaluation',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: '2-min window restriction on Funded',
        weekendHold: true,
        maxAllocation: '$200,000',
        accountsSold: 61500,
        totalPayoutsUsd: 21400000,
        rating: 4.5,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'cTrader', 'Match-Trader'],
        payments: ['Crypto / USDT', 'Card'],
        instruments: {
          currencies: 'Major & Minor FX',
          indices: 'US30, NAS100, SPX500',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTC, ETH'
        },
        overview: 'Budget-friendly prop firm offering 1-Step, 2-Step, 3-Step, and Instant accounts starting under $20.',
        regionNote: 'Popular across Asia, Africa & Europe.',
        prohibitedRules: 'Gambling-style all-in margin usage and HFT prohibited.'
      },
      {
        firmSlug: 'audacitycapital',
        name: 'Audacity Capital',
        initials: 'AU',
        market: 'Forex',
        foundedYear: 2012,
        domain: 'audacitycapital.co.uk',
        affiliateUrl: 'https://audacitycapital.co.uk/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Ability Challenge & Funded Trader Programme • London-Based',
        regularPrice: 299,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '10% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '4 Days',
        consistencyRule: 'None on Ability',
        profitSplit: '85%',
        payoutFreq: 'Bi-weekly',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed on Ability Challenge',
        fundedNewsStatus: 'Conditional',
        fundedNewsDetail: 'Subject to risk desk news parameters',
        weekendHold: true,
        maxAllocation: '$480,000',
        accountsSold: 42000,
        totalPayoutsUsd: 26000000,
        rating: 4.5,
        restrictedCountries: ['United States'],
        platforms: ['MT5'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major & Minor FX Pairs',
          indices: 'US30, NAS100, UK100, GER40',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTCUSD, ETHUSD'
        },
        overview: 'Long-standing London proprietary firm offering the Ability Challenge and direct Funded Trader scaling.',
        regionNote: 'Available across UK, Europe, Asia & MENA.',
        prohibitedRules: 'Latency arbitrage and copy trading external accounts prohibited.'
      },
      {
        firmSlug: 'citytradersimperium',
        name: 'City Traders Imperium',
        initials: 'CT',
        market: 'Forex',
        foundedYear: 2018,
        domain: 'citytradersimperium.com',
        affiliateUrl: 'https://citytradersimperium.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Step, 2-Step & Instant Funding • Salary + Up to 100% Profit Split',
        regularPrice: 279,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '3 Days',
        consistencyRule: 'None on 2-Step',
        profitSplit: '80% – 100%',
        payoutFreq: 'Bi-weekly',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed in Evaluation',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed with standard risk limits',
        weekendHold: true,
        maxAllocation: '$2,000,000',
        accountsSold: 47800,
        totalPayoutsUsd: 29400000,
        rating: 4.7,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'Match-Trader'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major & Minor FX',
          indices: 'US30, NAS100, SPX500, GER40',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTC, ETH'
        },
        overview: 'Offers 1-Step, 2-Step, and Instant Funding programmes with scaling up to $2M and monthly trader bonuses.',
        regionNote: 'Global acceptance across Europe, Asia & MENA.',
        prohibitedRules: 'Tick scalping, arbitrage, and martingale grids prohibited.'
      },
      {
        firmSlug: 'fundedtradingplus',
        name: 'Funded Trading Plus',
        initials: 'FT+',
        market: 'Forex',
        foundedYear: 2021,
        domain: 'fundedtradingplus.com',
        affiliateUrl: 'https://fundedtradingplus.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Step, 2-Step & Master Trader Instant • Up to 100% Split',
        regularPrice: 349,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '10%',
        maxDailyLoss: '4%',
        dailyLossPct: 4,
        maxDrawdown: '6%',
        drawdownType: 'Static',
        minTradingDays: '0 Days',
        consistencyRule: 'None',
        profitSplit: '80% – 100%',
        payoutFreq: 'Weekly (Every 7 Days)',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed on most programmes',
        weekendHold: true,
        maxAllocation: '$2,500,000',
        accountsSold: 63400,
        totalPayoutsUsd: 41200000,
        rating: 4.7,
        restrictedCountries: [],
        platforms: ['MT5', 'cTrader', 'DXTrade', 'Match-Trader'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major & Minor FX Pairs',
          indices: 'US30, NAS100, SPX500, UK100',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTC, ETH, LTC'
        },
        overview: 'UK-based prop firm known for zero minimum trading days, static drawdown options, and weekly payouts.',
        regionNote: 'Broad global availability.',
        prohibitedRules: 'Latency arbitrage and copy trading third-party signals prohibited.'
      },
      {
        firmSlug: 'thinkcapital',
        name: 'ThinkCapital',
        initials: 'TC',
        market: 'Forex',
        foundedYear: 2024,
        domain: 'thinkcapital.com',
        affiliateUrl: 'https://thinkcapital.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Lightning 1-Step, Dual Step & Nexus • Broker-Backed by ThinkMarkets',
        regularPrice: 249,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '3 Days',
        consistencyRule: 'None on Dual Step',
        profitSplit: '80% – 90%',
        payoutFreq: 'Bi-weekly (Weekly add-on)',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed in Evaluation',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around high-impact releases',
        weekendHold: true,
        maxAllocation: '$600,000',
        accountsSold: 38500,
        totalPayoutsUsd: 16200000,
        rating: 4.6,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'TradingView', 'ThinkTrader'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major, Minor & Exotic FX',
          indices: 'US30, NAS100, SPX500, GER40',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTC, ETH, SOL'
        },
        overview: 'Broker-backed prop firm offering direct TradingView execution across Lightning, Dual Step, and Nexus models.',
        regionNote: 'Available across Asia, Europe, UK & MENA.',
        prohibitedRules: 'HFT, latency arbitrage, and group hedging prohibited.'
      },
      {
        firmSlug: 'pipfarm',
        name: 'PipFarm',
        initials: 'PF',
        market: 'Forex',
        foundedYear: 2023,
        domain: 'pipfarm.com',
        affiliateUrl: 'https://pipfarm.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Step & 2-Step Challenges • XP Scaling & cTrader Execution',
        regularPrice: 245,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '12%',
        maxDailyLoss: '3%',
        dailyLossPct: 3,
        maxDrawdown: '6%',
        drawdownType: 'EOD Trailing',
        minTradingDays: '3 Days',
        consistencyRule: 'None on Endurance',
        profitSplit: '80% – 95%',
        payoutFreq: 'Bi-weekly',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed',
        weekendHold: true,
        maxAllocation: '$300,000',
        accountsSold: 31200,
        totalPayoutsUsd: 12800000,
        rating: 4.6,
        restrictedCountries: ['United States'],
        platforms: ['cTrader'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major & Minor FX Pairs',
          indices: 'US30, NAS100, SPX500, GER40',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTC, ETH'
        },
        overview: 'Singapore-based cTrader prop firm featuring gamified XP rank scaling up to 95% profit share.',
        regionNote: 'Available across Asia, Europe & MENA.',
        prohibitedRules: 'Latency arbitrage and third-party account sharing prohibited.'
      },
      {
        firmSlug: 'goatfundedtrader',
        name: 'Goat Funded Trader',
        initials: 'GF',
        market: 'Forex',
        foundedYear: 2023,
        domain: 'goatfundedtrader.com',
        affiliateUrl: 'https://www.goatfundedtrader.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Step, 2-Step & 3-Step Models • Up to 95% Profit Split',
        regularPrice: 229,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '3 Days',
        consistencyRule: 'None on 2-Step',
        profitSplit: '80% – 95%',
        payoutFreq: 'Bi-weekly',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed in Evaluation',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: '2-min window restriction on Funded',
        weekendHold: true,
        maxAllocation: '$400,000',
        accountsSold: 57900,
        totalPayoutsUsd: 19600000,
        rating: 4.4,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'Match-Trader', 'TradeLocker'],
        payments: ['Crypto / USDT', 'Card'],
        instruments: {
          currencies: 'Major & Minor FX Pairs',
          indices: 'US30, NAS100, SPX500',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTC, ETH'
        },
        overview: 'Offers 1-Step, 2-Step, and 3-Step challenges with high profit splits and frequent seasonal promotions.',
        regionNote: 'Available globally across Asia, Europe & Latin America.',
        prohibitedRules: 'Tick scalping, HFT, and reverse hedging across accounts prohibited.'
      },
      {
        firmSlug: 'aquafunded',
        name: 'AquaFunded',
        initials: 'AQ',
        market: 'Forex',
        foundedYear: 2023,
        domain: 'aquafunded.com',
        affiliateUrl: 'https://aquafunded.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Step, 2-Step & Instant Funded • 48-Hour Payout Guarantee',
        regularPrice: 235,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '8%',
        drawdownType: 'Balance-Based',
        minTradingDays: '0 Days',
        consistencyRule: 'None on 2-Step',
        profitSplit: '90%',
        payoutFreq: 'Bi-weekly (7-Day Add-on)',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed in Evaluation',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around Tier-1 news releases',
        weekendHold: true,
        maxAllocation: '$400,000',
        accountsSold: 44100,
        totalPayoutsUsd: 15800000,
        rating: 4.5,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'cTrader', 'Match-Trader', 'TradeLocker'],
        payments: ['Crypto / USDT', 'Card'],
        instruments: {
          currencies: 'Major & Minor FX',
          indices: 'US30, NAS100, SPX500, GER40',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTC, ETH'
        },
        overview: 'Dubai-based prop firm offering 1-Step, 2-Step, and Instant accounts with a 90% profit split.',
        regionNote: 'Available across MENA, Asia & Europe.',
        prohibitedRules: 'Latency arbitrage and third-party copy trading prohibited.'
      },
      {
        firmSlug: 'instantfunding',
        name: 'Instant Funding',
        initials: 'IF',
        market: 'Forex',
        foundedYear: 2022,
        domain: 'instantfunding.io',
        affiliateUrl: 'https://instantfunding.io/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Direct Instant Funded & Evaluation Accounts • No Daily Loss on Instant',
        regularPrice: 320,
        accountSize: 50000,
        steps: 'Instant',
        accountCategory: 'Instant Funded',
        profitTarget: 'None (10% Scale)',
        maxDailyLoss: 'None (Instant)',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '0 Days',
        consistencyRule: 'None on Instant',
        profitSplit: '80% – 90%',
        payoutFreq: 'Weekly / Bi-weekly',
        fundedBufferRule: '5% profit threshold for first withdrawal',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed on standard models',
        weekendHold: true,
        maxAllocation: '$1,250,000',
        accountsSold: 52800,
        totalPayoutsUsd: 24100000,
        rating: 4.6,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'cTrader', 'Match-Trader'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major & Minor FX Pairs',
          indices: 'US30, NAS100, SPX500, UK100',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTC, ETH'
        },
        overview: 'Specializes in direct Instant Funded accounts with no daily drawdown limit on Instant models.',
        regionNote: 'Available across UK, Europe, Asia & MENA.',
        prohibitedRules: 'Arbitrage, tick scalping, and shared account logins prohibited.'
      },
      {
        firmSlug: 'fortraders',
        name: 'For Traders',
        initials: 'FT',
        market: 'Forex',
        foundedYear: 2023,
        domain: 'fortraders.com',
        affiliateUrl: 'https://www.fortraders.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Step, 2-Step & Instant Challenges • TradeLocker & cTrader',
        regularPrice: 240,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '9% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '3 Days',
        consistencyRule: 'None on 2-Step',
        profitSplit: '80% – 90%',
        payoutFreq: 'Bi-weekly',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed in Evaluation',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around major news releases',
        weekendHold: true,
        maxAllocation: '$300,000',
        accountsSold: 29400,
        totalPayoutsUsd: 11200000,
        rating: 4.5,
        restrictedCountries: ['United States'],
        platforms: ['cTrader', 'TradeLocker', 'DXTrade'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major & Minor FX',
          indices: 'US30, NAS100, SPX500',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTC, ETH'
        },
        overview: 'European prop firm offering 1-Step, 2-Step, and Instant funding on cTrader and TradeLocker.',
        regionNote: 'Available across Europe, Asia & MENA.',
        prohibitedRules: 'Latency arbitrage and external signal copying prohibited.'
      },
      {
        firmSlug: 'thetradingpit',
        name: 'The Trading Pit',
        initials: 'TP',
        market: 'Forex',
        foundedYear: 2022,
        domain: 'thetradingpit.com',
        affiliateUrl: 'https://www.thetradingpit.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Multi-Asset CFD & Futures Challenges • Liechtenstein-Based',
        regularPrice: 279,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '3 Days',
        consistencyRule: 'None on Prime 2-Step',
        profitSplit: '80%',
        payoutFreq: 'Bi-weekly',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed on Prime accounts',
        weekendHold: true,
        maxAllocation: '$400,000',
        accountsSold: 41600,
        totalPayoutsUsd: 18500000,
        rating: 4.6,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'cTrader', 'Rithmic', 'Quantower'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'Major & Minor FX Pairs',
          indices: 'US30, NAS100, SPX500, DAX40',
          commodities: 'Gold, Silver, Oil',
          crypto: 'BTC, ETH'
        },
        overview: 'Multi-asset prop firm headquartered in Liechtenstein offering both CFD and CME Futures challenges.',
        regionNote: 'Available globally across Europe, Asia & MENA.',
        prohibitedRules: 'Arbitrage, tick scalping, and shared credentials prohibited.'
      },

      // ==================== 20 FUTURES PROP FIRMS ====================
      {
        firmSlug: 'lucidtrading',
        name: 'Lucid Trading',
        initials: 'LT',
        market: 'Futures',
        foundedYear: 2025,
        domain: 'lucidtrading.com',
        affiliateUrl: 'https://lucidtrading.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'LucidFlex ($25K–$150K) & LucidDirect • EOD Trailing & Zero Funded Consistency',
        regularPrice: 149,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$2,000 ($3K on $100K)',
        maxDailyLoss: 'Optional DLL',
        dailyLossPct: 2,
        maxDrawdown: '$3,000 ($50K)',
        drawdownType: 'EOD Trailing',
        minTradingDays: '5 Profit Days',
        consistencyRule: 'None on Funded Flex (20% on Direct)',
        profitSplit: '90%',
        payoutFreq: 'Every 5 Profit Days (Within 2 Business Days)',
        fundedBufferRule: '$500 min payout; $2,000 cap on $50K Flex',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed on LucidFlex',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed on LucidFlex',
        weekendHold: false,
        maxAllocation: '5 Accounts',
        accountsSold: 46800,
        totalPayoutsUsd: 19400000,
        rating: 4.8,
        restrictedCountries: [],
        platforms: ['Tradovate', 'Rithmic', 'Quantower', 'NinjaTrader', 'TradingView'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'CME FX Futures (6E, 6B, 6J)',
          indices: 'ES, NQ, YM, RTY, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL, SI',
          crypto: 'MBT, MET CME Futures'
        },
        overview: 'Modern futures prop firm featuring LucidFlex (EOD trailing, zero funded consistency) and LucidDirect instant funded.',
        regionNote: 'Available globally across US, India, Europe & Asia.',
        prohibitedRules: 'Max position caps ($25K: 2 minis/20 micros; $50K: 4/40; $100K: 6/60; $150K: 10/100).'
      },
      {
        firmSlug: 'myfundedfutures',
        name: 'MyFundedFutures',
        initials: 'MF',
        market: 'Futures',
        foundedYear: 2023,
        domain: 'myfundedfutures.com',
        affiliateUrl: 'https://myfundedfutures.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Rapid, Rapid EOD, Pro & Builder • Up to 90% Profit Share',
        regularPrice: 127,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: 'None on Rapid EOD',
        dailyLossPct: 2,
        maxDrawdown: '$2,000',
        drawdownType: 'EOD Trailing',
        minTradingDays: '1 Day (Eval)',
        consistencyRule: '40% on Eval',
        profitSplit: '90% (Rapid) / 80% (Pro)',
        payoutFreq: 'Every 5 Winning Days',
        fundedBufferRule: 'Buffer + payout cap on Sim Funded',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed on Rapid Evaluation',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around Tier-1 news on Sim Funded',
        weekendHold: false,
        maxAllocation: '$600,000',
        accountsSold: 94200,
        totalPayoutsUsd: 52300000,
        rating: 4.7,
        restrictedCountries: [],
        platforms: ['Tradovate', 'NinjaTrader', 'TradingView', 'Quantower'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'CME FX Futures (6E, 6B, 6J, 6A)',
          indices: 'NQ, ES, YM, RTY, MNQ, MES',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Offers Rapid, Rapid EOD, Pro, and Builder futures models with fast evaluation pass rules.',
        regionNote: 'Accepts US and international futures traders.',
        prohibitedRules: 'High-impact news trading on Sim Funded and micro-scalping prohibited.'
      },
      {
        firmSlug: 'topstep',
        name: 'Topstep',
        initials: 'TS',
        market: 'Futures',
        foundedYear: 2012,
        domain: 'topstep.com',
        affiliateUrl: 'https://www.topstep.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Trading Combine ($50K $49/mo or $95 No-Activation) • 90/10 Split',
        regularPrice: 95,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: 'Optional ($1,000 on $50K)',
        dailyLossPct: 2,
        maxDrawdown: '$2,000',
        drawdownType: 'EOD Trailing',
        minTradingDays: '2 Days',
        consistencyRule: '55% Consistency Target',
        profitSplit: '90%',
        payoutFreq: '5 Winning Days ($200+)',
        fundedBufferRule: 'Up to 50% of balance per XFA request',
        evalNewsStatus: 'Restricted',
        evalNewsDetail: 'Restricted around Tier-1 news releases',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around Tier-1 news releases',
        weekendHold: false,
        maxAllocation: '5 Express Funded Accounts',
        accountsSold: 185000,
        totalPayoutsUsd: 118000000,
        rating: 4.8,
        restrictedCountries: [],
        platforms: ['TopstepX', 'Tradovate', 'NinjaTrader', 'TradingView', 'Quantower'],
        payments: ['Card'],
        instruments: {
          currencies: 'CME FX Futures (6E, 6B, 6J, 6A, 6C)',
          indices: 'ES, NQ, YM, RTY, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL, NG, SI',
          crypto: 'MBT, MET'
        },
        overview: 'Pioneer Chicago futures prop firm offering the Trading Combine with standard or no-activation-fee pricing.',
        regionNote: 'Available globally across North America, Europe & Asia.',
        prohibitedRules: 'Max minis ($50K: 5; $100K: 10; $150K: 15) and Tier-1 news window rules apply.'
      },
      {
        firmSlug: 'apextraderfunding',
        name: 'Apex Trader Funding',
        initials: 'AP',
        market: 'Futures',
        foundedYear: 2021,
        domain: 'apextraderfunding.com',
        affiliateUrl: 'https://apextraderfunding.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'EOD & Intraday Trailing Plans • Trade Up to 20 Accounts Simultaneously',
        regularPrice: 167,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: 'None',
        dailyLossPct: 5,
        maxDrawdown: '$2,500',
        drawdownType: 'Intraday Trailing',
        minTradingDays: '7 Days',
        consistencyRule: '30% Windfall Rule on PA',
        profitSplit: '100% first $25K, then 90%',
        payoutFreq: 'Every 8 Trading Days',
        fundedBufferRule: 'Safety net buffer during first 3 payouts',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed in Evaluation',
        fundedNewsStatus: 'Conditional',
        fundedNewsDetail: 'One-direction trading only around major news on PA',
        weekendHold: false,
        maxAllocation: '20 PA Accounts',
        accountsSold: 240000,
        totalPayoutsUsd: 175000000,
        rating: 4.6,
        restrictedCountries: [],
        platforms: ['Rithmic', 'Tradovate', 'NinjaTrader', 'WealthCharts', 'Quantower', 'TradingView'],
        payments: ['Card'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'NQ, ES, YM, RTY, MNQ, MES',
          commodities: 'GC, MGC, CL, MCL, SI',
          crypto: 'MBT, MET'
        },
        overview: 'Largest multi-account futures prop firm allowing up to 20 Performance Accounts with built-in trade copier.',
        regionNote: 'Available in 150+ countries globally.',
        prohibitedRules: 'DCA averaging abuse, flip-trading for payout days, and news straddling prohibited.'
      },
      {
        firmSlug: 'tradeify',
        name: 'Tradeify',
        initials: 'TR',
        market: 'Futures',
        foundedYear: 2023,
        domain: 'tradeify.co',
        affiliateUrl: 'https://tradeify.co/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Growth, Select & Lightning Straight-to-Sim Funded • 90% Split',
        regularPrice: 139,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: 'None (EOD)',
        dailyLossPct: 2,
        maxDrawdown: '$2,000',
        drawdownType: 'EOD Trailing',
        minTradingDays: '0 Days (1-Day Pass)',
        consistencyRule: '35% on Eval; 20% on Lightning',
        profitSplit: '90%',
        payoutFreq: 'Every 5 Profitable Days',
        fundedBufferRule: 'Buffer + payout caps apply by tier',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed across Growth, Select & Lightning',
        weekendHold: false,
        maxAllocation: '5 Funded Accounts',
        accountsSold: 58400,
        totalPayoutsUsd: 28700000,
        rating: 4.7,
        restrictedCountries: [],
        platforms: ['Tradovate', 'NinjaTrader', 'TradingView', 'Quantower'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'ES, NQ, YM, RTY, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Offers Growth EOD evaluations, Select, and Lightning Instant Sim Funded accounts with news trading permitted.',
        regionNote: 'Available globally across US, Europe & Asia.',
        prohibitedRules: 'Micro-scalping under 5 seconds and account sharing prohibited.'
      },
      {
        firmSlug: 'takeprofittrader',
        name: 'Take Profit Trader',
        initials: 'TP',
        market: 'Futures',
        foundedYear: 2022,
        domain: 'takeprofittrader.com',
        affiliateUrl: 'https://takeprofittrader.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Test, PRO & PRO+ • Day-1 Withdrawals Above Buffer & 90% Split on PRO+',
        regularPrice: 170,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: 'None on Test',
        dailyLossPct: 2,
        maxDrawdown: '$2,000',
        drawdownType: 'EOD Trailing',
        minTradingDays: '5 Days',
        consistencyRule: '50% on Test; None on PRO',
        profitSplit: '80% (PRO) / 90% (PRO+)',
        payoutFreq: 'Daily (From Day 1 above buffer)',
        fundedBufferRule: '$2,000 buffer on $50K PRO',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed in Test Evaluation',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'PRO requires flat around major economic releases',
        weekendHold: false,
        maxAllocation: '5 PRO Accounts',
        accountsSold: 76300,
        totalPayoutsUsd: 44900000,
        rating: 4.7,
        restrictedCountries: [],
        platforms: ['Tradovate', 'Rithmic', 'NinjaTrader', 'TradingView', 'Quantower'],
        payments: ['Card'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'NQ, ES, YM, RTY, MNQ, MES',
          commodities: 'GC, MGC, CL, MCL, SI',
          crypto: 'MBT, MET'
        },
        overview: 'Known for daily withdrawals from Day 1 on PRO accounts once the buffer zone is cleared.',
        regionNote: 'Available across US and international regions.',
        prohibitedRules: 'Holding positions through Tier-1 economic news on PRO accounts prohibited.'
      },
      {
        firmSlug: 'fundednextfutures',
        name: 'FundedNext Futures',
        initials: 'FF',
        market: 'Futures',
        foundedYear: 2025,
        domain: 'fundednext.com',
        affiliateUrl: 'https://fundednext.com/futures',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Flex (95% Split), Rapid Daily & Rapid Pro • EOD Drawdown',
        regularPrice: 134,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$2,500 (Flex) / $3,000 (Rapid)',
        maxDailyLoss: 'None on Flex / Rapid Pro',
        dailyLossPct: 2,
        maxDrawdown: '$1,500 (Flex) / $2,000 (Rapid)',
        drawdownType: 'EOD Trailing',
        minTradingDays: '3–5 Days',
        consistencyRule: '40% on Flex & Rapid Pro; None on Rapid Daily',
        profitSplit: '90% – 95%',
        payoutFreq: '1 Day (Rapid Daily) / 5 Days (Flex)',
        fundedBufferRule: 'Model dependent',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed with standard position caps',
        weekendHold: false,
        maxAllocation: '$450,000',
        accountsSold: 34900,
        totalPayoutsUsd: 14200000,
        rating: 4.7,
        restrictedCountries: [],
        platforms: ['Tradovate', 'NinjaTrader', 'TradingView'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'ES, NQ, YM, RTY, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'CME Futures division of FundedNext offering Flex (up to 95% split), Rapid Daily, Rapid Pro, and Direct plans.',
        regionNote: 'Global onboarding including US and Asia.',
        prohibitedRules: 'Automated HFT bots and account sharing prohibited.'
      },
      {
        firmSlug: 'ftmofutures',
        name: 'FTMO Futures',
        initials: 'FM',
        market: 'Futures',
        foundedYear: 2025,
        domain: 'ftmo.com',
        affiliateUrl: 'https://ftmo.com/en/futures/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Growth ($119/mo) & Pro ($139/mo) Futures • 90/10 Reward Split',
        regularPrice: 119,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: 'None on Growth / Hard DLL on Pro',
        dailyLossPct: 2,
        maxDrawdown: '$2,000 (Growth) / $3,000 (Pro)',
        drawdownType: 'EOD Trailing',
        minTradingDays: '3 Days',
        consistencyRule: '40% on Growth; 50% on Pro',
        profitSplit: '90%',
        payoutFreq: 'Daily Requests Eligible',
        fundedBufferRule: 'Growth 50% eligible withdrawal; Pro 100%',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Conditional',
        fundedNewsDetail: 'Subject to Growth/Pro plan terms',
        weekendHold: false,
        maxAllocation: '$450,000',
        accountsSold: 28500,
        totalPayoutsUsd: 11900000,
        rating: 4.8,
        restrictedCountries: [],
        platforms: ['Tradovate', 'NinjaTrader', 'TradingView'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'ES, NQ, YM, RTY, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Dedicated CME Futures arm from FTMO offering Growth and Pro subscription paths with daily withdrawal requests.',
        regionNote: 'Available globally.',
        prohibitedRules: 'Max mini limits ($50K: 5; $100K: 10; $150K: 15) and prohibited HFT rules apply.'
      },
      {
        firmSlug: 'earn2trade',
        name: 'Earn2Trade',
        initials: 'E2',
        market: 'Futures',
        foundedYear: 2016,
        domain: 'earn2trade.com',
        affiliateUrl: 'https://earn2trade.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Gauntlet Mini & Trader Career Path • Direct Live Brokerage Progression',
        regularPrice: 170,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: '$1,100',
        dailyLossPct: 2.2,
        maxDrawdown: '$2,000',
        drawdownType: 'EOD Trailing',
        minTradingDays: '10 Days',
        consistencyRule: '30% Consistency Rule',
        profitSplit: '80%',
        payoutFreq: 'Weekly',
        fundedBufferRule: 'LiveEdge & Live account scaling',
        evalNewsStatus: 'Restricted',
        evalNewsDetail: 'Restricted around Tier-1 releases',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around Tier-1 releases',
        weekendHold: false,
        maxAllocation: '$400,000',
        accountsSold: 62000,
        totalPayoutsUsd: 35000000,
        rating: 4.6,
        restrictedCountries: [],
        platforms: ['Rithmic', 'NinjaTrader', 'Quantower'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'ES, NQ, YM, RTY, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Established futures education and evaluation firm transitioning traders to live regulated broker accounts.',
        regionNote: 'Global acceptance.',
        prohibitedRules: 'Progression ladder contract caps and news trading restrictions apply.'
      },
      {
        firmSlug: 'bulenox',
        name: 'Bulenox',
        initials: 'BX',
        market: 'Futures',
        foundedYear: 2021,
        domain: 'bulenox.com',
        affiliateUrl: 'https://bulenox.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Qualification, Momentum & Fast Track • EOD & Trailing Options',
        regularPrice: 175,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: '$1,100 (Option 2 EOD)',
        dailyLossPct: 2.2,
        maxDrawdown: '$2,500',
        drawdownType: 'EOD Trailing',
        minTradingDays: '5 Days',
        consistencyRule: '40% on Master Account',
        profitSplit: '100% first $10K, then 90%',
        payoutFreq: 'Weekly',
        fundedBufferRule: 'Reserve buffer during first 3 payouts',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed in Qualification',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around high-impact news on Master',
        weekendHold: false,
        maxAllocation: '11 Master Accounts',
        accountsSold: 53400,
        totalPayoutsUsd: 26800000,
        rating: 4.5,
        restrictedCountries: [],
        platforms: ['Rithmic', 'NinjaTrader', 'Quantower'],
        payments: ['Card'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'NQ, ES, YM, RTY, MNQ, MES',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Offers Qualification (Option 1 Trailing / Option 2 EOD), Momentum, and Fast Track futures programmes.',
        regionNote: 'Available globally.',
        prohibitedRules: 'News straddling and DCA martingale grids prohibited.'
      },
      {
        firmSlug: 'alphafutures',
        name: 'Alpha Futures',
        initials: 'AF',
        market: 'Futures',
        foundedYear: 2024,
        domain: 'alphafutures.com',
        affiliateUrl: 'https://alphafutures.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Zero, Standard, Advanced & Direct • Sister Brand to Alpha Capital',
        regularPrice: 119,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: '2% Soft Breach',
        dailyLossPct: 2,
        maxDrawdown: '$2,000',
        drawdownType: 'EOD Trailing',
        minTradingDays: '2 Days',
        consistencyRule: '50% on Eval; 40% on Qualified',
        profitSplit: '70% – 90%',
        payoutFreq: 'Every 5 Winning Days ($200+)',
        fundedBufferRule: 'No mandatory buffer on Advanced',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed on Standard/Advanced',
        weekendHold: false,
        maxAllocation: '$450,000',
        accountsSold: 49200,
        totalPayoutsUsd: 21500000,
        rating: 4.7,
        restrictedCountries: [],
        platforms: ['Tradovate', 'NinjaTrader', 'TradingView', 'AlphaTicks'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'ES, NQ, YM, RTY, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Futures division of Alpha Capital Group offering Zero, Standard, Advanced, and Direct plans.',
        regionNote: 'Available across US, UK, Europe & Asia.',
        prohibitedRules: 'Micro-scalping under 5 seconds and account sharing prohibited.'
      },
      {
        firmSlug: 'elitetraderfunding',
        name: 'Elite Trader Funding',
        initials: 'ET',
        market: 'Futures',
        foundedYear: 2022,
        domain: 'elitetraderfunding.com',
        affiliateUrl: 'https://elitetraderfunding.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Step, EOD, Static, Fast Track & Direct to Funded',
        regularPrice: 165,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: 'None on EOD',
        dailyLossPct: 2.2,
        maxDrawdown: '$2,000',
        drawdownType: 'EOD Trailing',
        minTradingDays: '5 Days',
        consistencyRule: '40% on Elite Sim Funded',
        profitSplit: '100% first $12.5K, then 90%',
        payoutFreq: 'Bi-weekly',
        fundedBufferRule: 'Buffer threshold applies on initial payouts',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around Tier-1 releases',
        weekendHold: false,
        maxAllocation: '5 Funded Accounts',
        accountsSold: 47100,
        totalPayoutsUsd: 22900000,
        rating: 4.5,
        restrictedCountries: [],
        platforms: ['Rithmic', 'Tradovate', 'NinjaTrader', 'Quantower', 'TradingView'],
        payments: ['Card'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'NQ, ES, YM, RTY, MNQ, MES',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Offers 5 distinct futures challenge types including Static, EOD, Fast Track, and Direct to Funded.',
        regionNote: 'Available globally.',
        prohibitedRules: 'News straddling and DCA grid abuse prohibited.'
      },
      {
        firmSlug: 'tradeday',
        name: 'TradeDay',
        initials: 'TD',
        market: 'Futures',
        foundedYear: 2020,
        domain: 'tradeday.com',
        affiliateUrl: 'https://www.tradeday.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Intraday, EOD & Static Evaluations • Withdraw From Day 1',
        regularPrice: 165,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: 'None on EOD',
        dailyLossPct: 2,
        maxDrawdown: '$2,000',
        drawdownType: 'EOD Trailing',
        minTradingDays: '7 Days',
        consistencyRule: '30% Consistency Rule',
        profitSplit: '90% (95% scaling)',
        payoutFreq: 'Daily / Anytime above buffer',
        fundedBufferRule: '$2,000 buffer on $50K',
        evalNewsStatus: 'Restricted',
        evalNewsDetail: 'Restricted around major news releases',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around major news releases',
        weekendHold: false,
        maxAllocation: '$450,000',
        accountsSold: 39800,
        totalPayoutsUsd: 23400000,
        rating: 4.7,
        restrictedCountries: [],
        platforms: ['Tradovate', 'NinjaTrader', 'TradingView', 'Quantower'],
        payments: ['Card'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'ES, NQ, YM, RTY, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Chicago futures firm providing EOD, Intraday, and Static drawdown tracks with day-one funded payouts.',
        regionNote: 'Global onboarding.',
        prohibitedRules: 'Tier-1 news window trading and overnight holding prohibited.'
      },
      {
        firmSlug: 'phidiaspropfirm',
        name: 'Phidias Propfirm',
        initials: 'PH',
        market: 'Futures',
        foundedYear: 2023,
        domain: 'phidiaspropfirm.com',
        affiliateUrl: 'https://phidiaspropfirm.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Fundamental, Premium & Express • Swing Holding Permitted on Fundamental',
        regularPrice: 145,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: 'None',
        dailyLossPct: 2.5,
        maxDrawdown: '$2,500',
        drawdownType: 'EOD Trailing',
        minTradingDays: '3 Days',
        consistencyRule: '30% on Cash Accounts',
        profitSplit: '80% – 90%',
        payoutFreq: 'Every 10 Trading Days',
        fundedBufferRule: 'Buffer threshold applies',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed',
        weekendHold: true,
        maxAllocation: '15 Cash Accounts',
        accountsSold: 27400,
        totalPayoutsUsd: 11600000,
        rating: 4.6,
        restrictedCountries: [],
        platforms: ['Rithmic', 'Quantower', 'NinjaTrader'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'ES, NQ, YM, RTY, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'French futures prop firm offering Fundamental (swing-allowed), Premium, and Express plans.',
        regionNote: 'Available across Europe, US & Asia.',
        prohibitedRules: 'HFT bots and third-party account management prohibited.'
      },
      {
        firmSlug: 'the5ersfutures',
        name: 'The5ers Futures',
        initials: '5F',
        market: 'Futures',
        foundedYear: 2025,
        domain: 'the5ers.com',
        affiliateUrl: 'https://the5ers.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'The5ers CME Futures Evaluation Programme • EOD Risk Rules',
        regularPrice: 139,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: '$1,000',
        dailyLossPct: 2,
        maxDrawdown: '$2,000',
        drawdownType: 'EOD Trailing',
        minTradingDays: '3 Days',
        consistencyRule: '40% Consistency',
        profitSplit: '80% – 90%',
        payoutFreq: 'Bi-weekly',
        fundedBufferRule: 'Verify programme terms',
        evalNewsStatus: 'Restricted',
        evalNewsDetail: 'Restricted around Tier-1 news',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around Tier-1 news',
        weekendHold: false,
        maxAllocation: '$300,000',
        accountsSold: 18200,
        totalPayoutsUsd: 6400000,
        rating: 4.6,
        restrictedCountries: [],
        platforms: ['Tradovate', 'Rithmic', 'TradingView'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'ES, NQ, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Futures programme expansion from The5ers; verify current active contract specs before checkout.',
        regionNote: 'Global availability.',
        prohibitedRules: 'News bracket orders and shared credentials prohibited.'
      },
      {
        firmSlug: 'blueguardianfutures',
        name: 'Blue Guardian Futures',
        initials: 'BF',
        market: 'Futures',
        foundedYear: 2025,
        domain: 'blueguardian.com',
        affiliateUrl: 'https://blueguardian.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Blue Guardian CME Futures Evaluations • EOD Drawdown',
        regularPrice: 129,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: '$1,000',
        dailyLossPct: 2,
        maxDrawdown: '$2,000',
        drawdownType: 'EOD Trailing',
        minTradingDays: '3 Days',
        consistencyRule: '40% Consistency',
        profitSplit: '85%',
        payoutFreq: 'Bi-weekly',
        fundedBufferRule: 'Buffer threshold applies',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed in Evaluation',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around major news releases',
        weekendHold: false,
        maxAllocation: '$300,000',
        accountsSold: 16500,
        totalPayoutsUsd: 5800000,
        rating: 4.5,
        restrictedCountries: [],
        platforms: ['Tradovate', 'Rithmic', 'TradingView'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'ES, NQ, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'CME Futures evaluation arm of Blue Guardian featuring EOD trailing drawdown.',
        regionNote: 'Available globally.',
        prohibitedRules: 'HFT and automated arbitrage prohibited.'
      },
      {
        firmSlug: 'blueberryfutures',
        name: 'Blueberry Futures',
        initials: 'BB',
        market: 'Futures',
        foundedYear: 2025,
        domain: 'blueberryfunded.com',
        affiliateUrl: 'https://blueberryfunded.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'EOD & Intraday Futures Programmes • Broker-Backed',
        regularPrice: 135,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: '$1,000',
        dailyLossPct: 2,
        maxDrawdown: '$2,000',
        drawdownType: 'EOD Trailing',
        minTradingDays: '3 Days',
        consistencyRule: '40% Consistency',
        profitSplit: '80% – 90%',
        payoutFreq: 'Bi-weekly',
        fundedBufferRule: 'Buffer threshold applies',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around high-impact news',
        weekendHold: false,
        maxAllocation: '$300,000',
        accountsSold: 19400,
        totalPayoutsUsd: 7100000,
        rating: 4.6,
        restrictedCountries: [],
        platforms: ['Tradovate', 'TradingView', 'Rithmic'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'ES, NQ, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Broker-backed futures challenges offering EOD and Intraday evaluation models.',
        regionNote: 'Global availability.',
        prohibitedRules: 'Account sharing and tick scalping prohibited.'
      },
      {
        firmSlug: 'uprofittrader',
        name: 'UProfit Trader',
        initials: 'UP',
        market: 'Futures',
        foundedYear: 2019,
        domain: 'uprofit.com',
        affiliateUrl: 'https://uprofit.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Freedom & EOD Futures Programmes • 100% First $15K Split',
        regularPrice: 160,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$2,500',
        maxDailyLoss: '$1,100',
        dailyLossPct: 2.2,
        maxDrawdown: '$2,000',
        drawdownType: 'EOD Trailing',
        minTradingDays: '5 Days',
        consistencyRule: '30% on Live Account',
        profitSplit: '100% first $15K, then 80%',
        payoutFreq: 'Daily (After safety net)',
        fundedBufferRule: '$2,000 safety net on $50K',
        evalNewsStatus: 'Restricted',
        evalNewsDetail: 'Restricted around Tier-1 releases',
        fundedNewsStatus: 'Restricted',
        fundedNewsDetail: 'Restricted around Tier-1 releases',
        weekendHold: false,
        maxAllocation: '3 Live Accounts',
        accountsSold: 43200,
        totalPayoutsUsd: 21800000,
        rating: 4.5,
        restrictedCountries: [],
        platforms: ['Rithmic', 'NinjaTrader', 'Quantower'],
        payments: ['Card'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'ES, NQ, YM, RTY, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Established futures prop firm featuring low $2,500 profit target on $50K and 100% initial payout split.',
        regionNote: 'Available across North America, Europe & Asia.',
        prohibitedRules: 'Holding through major economic news and overnight closes prohibited.'
      },
      {
        firmSlug: 'oneuptrader',
        name: 'OneUp Trader',
        initials: '1U',
        market: 'Futures',
        foundedYear: 2018,
        domain: 'oneuptrader.com',
        affiliateUrl: 'https://www.oneuptrader.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Step Futures Evaluation • 100% First $10,000 Profit Split',
        regularPrice: 150,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: 'None',
        dailyLossPct: 2.5,
        maxDrawdown: '$2,500',
        drawdownType: 'EOD Trailing',
        minTradingDays: '15 Days',
        consistencyRule: 'Consistency rule applies during evaluation',
        profitSplit: '100% first $10K, then 90%',
        payoutFreq: 'Anytime (Withdraw from Day 1)',
        fundedBufferRule: 'No buffer on Funded',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed',
        weekendHold: false,
        maxAllocation: '$250,000',
        accountsSold: 48900,
        totalPayoutsUsd: 27500000,
        rating: 4.6,
        restrictedCountries: [],
        platforms: ['Rithmic', 'NinjaTrader', 'Quantower'],
        payments: ['Card'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'ES, NQ, YM, RTY, MES, MNQ',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Single-step futures evaluation connecting funded traders with verified funding partners and no daily loss limit.',
        regionNote: 'Global availability.',
        prohibitedRules: 'Overnight holding and shared credentials prohibited.'
      },
      {
        firmSlug: 'tickticktrader',
        name: 'TickTick Trader',
        initials: 'TT',
        market: 'Futures',
        foundedYear: 2022,
        domain: 'tickticktrader.com',
        affiliateUrl: 'https://tickticktrader.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Direct & Evaluation Futures Accounts • EOD Drawdown & Fast Payouts',
        regularPrice: 160,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '$3,000',
        maxDailyLoss: '$1,250',
        dailyLossPct: 2.5,
        maxDrawdown: '$2,500',
        drawdownType: 'EOD Trailing',
        minTradingDays: '5 Days',
        consistencyRule: '30% on Express/Direct',
        profitSplit: '100% first 3 months, then 90%',
        payoutFreq: 'Every 5 Trading Days',
        fundedBufferRule: 'Safety threshold applies',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed',
        weekendHold: false,
        maxAllocation: '5 Express Accounts',
        accountsSold: 41000,
        totalPayoutsUsd: 19800000,
        rating: 4.5,
        restrictedCountries: [],
        platforms: ['Rithmic', 'Tradovate', 'NinjaTrader', 'Quantower'],
        payments: ['Card', 'Crypto / USDT'],
        instruments: {
          currencies: 'CME FX Futures',
          indices: 'NQ, ES, YM, RTY, MNQ, MES',
          commodities: 'GC, MGC, CL, MCL',
          crypto: 'MBT, MET'
        },
        overview: 'Offers both traditional futures evaluations and direct-to-funded accounts with 100% initial profit share.',
        regionNote: 'Global acceptance.',
        prohibitedRules: 'HFT bots and external account copying prohibited.'
      },

      // ==================== 3 CRYPTO PERPS PROP FIRMS ====================
      {
        firmSlug: 'breakout',
        name: 'Breakout',
        initials: 'BR',
        market: 'Perps',
        foundedYear: 2023,
        domain: 'breakoutprop.com',
        affiliateUrl: 'https://www.breakoutprop.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Step & 2-Step Crypto Perps • Up to 90% Split & On-Demand USDC Payouts',
        regularPrice: 299,
        accountSize: 50000,
        steps: '1-Step',
        accountCategory: 'Evaluation',
        profitTarget: '10%',
        maxDailyLoss: '4%',
        dailyLossPct: 4,
        maxDrawdown: '6%',
        drawdownType: 'Static',
        minTradingDays: '0 Days',
        consistencyRule: 'None',
        profitSplit: '80% – 90%',
        payoutFreq: 'On-Demand (24/7 USDC)',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: '24/7 Crypto Perps allowed',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: '24/7 Crypto Perps allowed',
        weekendHold: true,
        maxAllocation: '$200,000',
        accountsSold: 48500,
        totalPayoutsUsd: 26400000,
        rating: 4.8,
        restrictedCountries: ['United States'],
        platforms: ['HyperProp', 'Tradesea', 'TradingView'],
        payments: ['Crypto / USDT', 'Card'],
        instruments: {
          currencies: 'USDT / USDC Perpetuals',
          indices: 'Crypto Total Market & DeFi Perps',
          commodities: 'PAXG Gold Perps',
          crypto: '100+ Crypto Perps (BTC, ETH, SOL, SUI, AVAX)'
        },
        overview: 'Leading crypto perpetuals prop firm with institutional orderbook liquidity and 24/7 on-demand USDC payouts.',
        regionNote: 'Available globally across Asia, Europe & MENA.',
        prohibitedRules: 'Wash trading on low-cap altcoins and latency arbitrage prohibited.'
      },
      {
        firmSlug: 'hyrotrader',
        name: 'HyroTrader',
        initials: 'HY',
        market: 'Perps',
        foundedYear: 2023,
        domain: 'hyrotrader.com',
        affiliateUrl: 'https://www.hyrotrader.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: 'Bybit & CLEO Direct Crypto Perps • 1-Step & 2-Step Challenges',
        regularPrice: 279,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '10% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Static',
        minTradingDays: '5 Days',
        consistencyRule: '40% on 1-Step',
        profitSplit: '70% – 90%',
        payoutFreq: 'On-Demand ($100 Min)',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed 24/7',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed 24/7',
        weekendHold: true,
        maxAllocation: '$1,000,000',
        accountsSold: 37200,
        totalPayoutsUsd: 18900000,
        rating: 4.7,
        restrictedCountries: ['United States'],
        platforms: ['Tradesea', 'HyperProp', 'TradingView'],
        payments: ['Crypto / USDT', 'Card'],
        instruments: {
          currencies: 'USDT Perpetual Contracts',
          indices: 'Crypto Basket Perps',
          commodities: 'PAXG Gold Perps',
          crypto: 'All Bybit USDT Perpetual Pairs'
        },
        overview: 'Direct Bybit & CLEO orderbook crypto prop firm with real-time on-chain USDT/USDC payouts.',
        regionNote: 'Available globally across Europe, Asia & MENA.',
        prohibitedRules: 'Mandatory stop-loss rule on every trade (max 3% risk per trade).'
      },
      {
        firmSlug: 'cryptofundtrader',
        name: 'Crypto Fund Trader',
        initials: 'CF',
        market: 'Perps',
        foundedYear: 2022,
        domain: 'cryptofundtrader.com',
        affiliateUrl: 'https://cryptofundtrader.com/',
        couponCode: 'DIRECT DEAL',
        maxDiscountPct: 0,
        bestDealHeadline: '1-Phase, 2-Phase & Instant Crypto Perps • 700+ Trading Pairs',
        regularPrice: 265,
        accountSize: 50000,
        steps: '2-Step',
        accountCategory: 'Evaluation',
        profitTarget: '8% / 5%',
        maxDailyLoss: '5%',
        dailyLossPct: 5,
        maxDrawdown: '10%',
        drawdownType: 'Balance-Based',
        minTradingDays: '5 Days',
        consistencyRule: 'None on 2-Phase',
        profitSplit: '80% – 90%',
        payoutFreq: 'Every 15 Days',
        fundedBufferRule: 'No buffer',
        evalNewsStatus: 'Allowed',
        evalNewsDetail: 'Allowed 24/7',
        fundedNewsStatus: 'Allowed',
        fundedNewsDetail: 'Allowed 24/7',
        weekendHold: true,
        maxAllocation: '$300,000',
        accountsSold: 43800,
        totalPayoutsUsd: 21200000,
        rating: 4.6,
        restrictedCountries: ['United States'],
        platforms: ['MT5', 'Match-Trader', 'HyperProp'],
        payments: ['Crypto / USDT', 'Card'],
        instruments: {
          currencies: 'Crypto & Major FX Pairs',
          indices: 'US30, NAS100, SPX500',
          commodities: 'Gold, Silver, Oil',
          crypto: '700+ Crypto Perpetuals & Spot Pairs'
        },
        overview: 'Crypto-first prop firm offering 700+ crypto pairs alongside indices and FX on MT5 and proprietary terminals.',
        regionNote: 'Available globally across Europe, Asia & Latin America.',
        prohibitedRules: 'Latency arbitrage and third-party account sharing prohibited.'
      }
    ];

    const FOREX_NEWS_EVENTS = [
      { time: 'Tue 13:30 UTC', currency: 'USD', risk: 'High Risk', title: 'Core CPI m/m & Consumer Price Index y/y', forecast: '0.3% / 2.7%', previous: '0.3% / 2.6%', note: '2-min restriction applies on FTMO, The5ers High Stakes, Topstep & TPT PRO.' },
      { time: 'Wed 19:00 UTC', currency: 'USD', risk: 'High Risk', title: 'FOMC Federal Funds Rate & Economic Projections', forecast: '4.25%', previous: '4.50%', note: 'High volatility across XAUUSD, NQ, ES & EURUSD. Flatten before release if restricted.' },
      { time: 'Thu 13:15 UTC', currency: 'EUR', risk: 'High Risk', title: 'ECB Main Refinancing Rate & Press Conference', forecast: '2.75%', previous: '3.00%', note: 'Affects EUR pairs and GER40/DAX indices.' },
      { time: 'Thu 13:30 UTC', currency: 'USD', risk: 'Normal Risk', title: 'Initial Jobless Claims & Philly Fed Index', forecast: '218K', previous: '221K', note: 'Moderate intraday spike; permitted on most evaluation accounts.' },
      { time: 'Fri 07:00 UTC', currency: 'GBP', risk: 'Normal Risk', title: 'UK Retail Sales m/m', forecast: '0.4%', previous: '-0.2%', note: 'Impacts GBPUSD, GBPJPY & UK100 during London open.' },
      { time: 'Fri 13:30 UTC', currency: 'USD', risk: 'High Risk', title: 'Non-Farm Payrolls (NFP) & Unemployment Rate', forecast: '185K / 4.1%', previous: '192K / 4.1%', note: 'Major Tier-1 release—check Funded News column before holding open trades.' },
      { time: 'Mon 01:30 UTC', currency: 'JPY', risk: 'Low Risk', title: 'Japan Tertiary Industry Activity Index', forecast: '0.2%', previous: '0.1%', note: 'Low spread impact; safe for normal Asian session execution.' }
    ];

    function buildExpandedCatalog() {
      const catalog = [];
      const sizeConfig = {
        Forex: [
          { size: 5000, mult: 0.14 },
          { size: 10000, mult: 0.24 },
          { size: 25000, mult: 0.55 },
          { size: 50000, mult: 1.0 },
          { size: 100000, mult: 1.82 },
          { size: 200000, mult: 3.45 }
        ],
        Futures: [
          { size: 25000, mult: 0.72 },
          { size: 50000, mult: 1.0 },
          { size: 100000, mult: 1.55 },
          { size: 150000, mult: 2.15 }
        ],
        Perps: [
          { size: 5000, mult: 0.16 },
          { size: 10000, mult: 0.28 },
          { size: 25000, mult: 0.58 },
          { size: 50000, mult: 1.0 },
          { size: 100000, mult: 1.85 }
        ]
      };

      BASE_FIRMS_PROFILES.forEach((firm) => {
        const sizes = sizeConfig[firm.market] || sizeConfig.Forex;
        const stepModels = firm.market === 'Futures'
          ? [
              { steps: '1-Step', cat: 'Evaluation', priceFactor: 1.0, targetOverride: firm.profitTarget },
              { steps: 'Instant', cat: 'Instant Funded', priceFactor: 2.45, targetOverride: 'None (Direct Funded)' }
            ]
          : [
              { steps: '1-Step', cat: 'Evaluation', priceFactor: 1.08, targetOverride: '10%' },
              { steps: '2-Step', cat: 'Evaluation', priceFactor: 1.0, targetOverride: firm.profitTarget },
              { steps: 'Instant', cat: 'Instant Funded', priceFactor: 2.25, targetOverride: 'None (Direct Funded)' }
            ];

        sizes.forEach((sz) => {
          stepModels.forEach((mdl) => {
            const regPrice = Math.max(29, Math.round(firm.regularPrice * sz.mult * mdl.priceFactor));
            const discPrice = firm.maxDiscountPct > 0
              ? Math.max(25, Math.round(regPrice * (1 - firm.maxDiscountPct / 100)))
              : regPrice;
            const isPrimaryFeatured = sz.size === 50000 && mdl.steps === firm.steps;

            catalog.push({
              ...firm,
              id: `${firm.firmSlug}-${sz.size}-${mdl.steps.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
              accountSize: sz.size,
              steps: mdl.steps,
              accountCategory: mdl.cat,
              regularPrice: regPrice,
              discountedPrice: discPrice,
              profitTarget: mdl.targetOverride,
              isFeaturedDeal: isPrimaryFeatured
            });
          });
        });
      });

      return catalog;
    }

    // ==================== 2. APPLICATION STATE (IN-MEMORY + CLOUD FIRESTORE) ====================
    let state = {
      activeMarket: 'Forex',
      activeSection: 'deals',
      userCountry: 'India',
      favourites: ['fundednext', 'lucidtrading', 'breakout'],
      selectedCompareIds: [],
      user: null,
      registeredNicknames: ['FUNDATRIX', 'ADMIN'],
      claims: [],
      reviews: [
        { id: 'rev-1', firmName: 'FundedNext', author: 'TRADER99', rating: 5, comment: 'Stellar 2-Step payout processed in under 24 hours via USDT.', verifiedBuyer: true, issueCategory: '' },
        { id: 'rev-2', firmName: 'Lucid Trading', author: 'NQSCALPER', rating: 5, comment: 'LucidFlex EOD drawdown and zero funded consistency rule is super clean.', verifiedBuyer: true, issueCategory: '' }
      ],
      firmOverrides: {},
      discordUrl: FUNDATRIX_CONFIG.discordUrl,
      adminPin: FUNDATRIX_CONFIG.adminPin
    };

    const ALL_PLANS = buildExpandedCatalog();

    function applyFirmOverridesToCatalog() {
      const overrides = state.firmOverrides || {};
      ALL_PLANS.forEach((plan) => {
        const base = BASE_FIRMS_PROFILES.find((b) => b.firmSlug === plan.firmSlug);
        const ov = overrides[plan.firmSlug] || {};
        const disc = ov.maxDiscountPct !== undefined ? Number(ov.maxDiscountPct) : base.maxDiscountPct;
        plan.maxDiscountPct = disc;
        plan.couponCode = ov.couponCode || base.couponCode;
        plan.affiliateUrl = ov.affiliateUrl || base.affiliateUrl;
        plan.bestDealHeadline = ov.bestDealHeadline || base.bestDealHeadline;
        plan.discountedPrice = disc > 0
          ? Math.max(25, Math.round(plan.regularPrice * (1 - disc / 100)))
          : plan.regularPrice;
      });
    }
    let previousSection = 'deals';
    let currentRedirectPlan = null;
    let calcMode = 'Forex';

    // ==================== FIREBASE CLOUD SYNC ENGINE ====================
    async function initFirebaseCloud() {
      try {
        let config = {
          apiKey: "AIzaSyBqoPfj7fZdrt76_PiTa169yXKmUR8wWMI",
          authDomain: "fundatrix-c1c4a.firebaseapp.com",
          projectId: "fundatrix-c1c4a",
          storageBucket: "fundatrix-c1c4a.firebasestorage.app",
          messagingSenderId: "525973489316",
          appId: "1:525973489316:web:13f2aea4477e2fb7e88831",
          measurementId: "G-QQB8VWWNKW"
        };
        if (typeof __firebase_config !== 'undefined' && __firebase_config) {
          config = typeof __firebase_config === 'string' ? JSON.parse(__firebase_config) : __firebase_config;
        }
        if (!config || !config.apiKey) return;

        firebaseApp = initializeApp(config);
        auth = getAuth(firebaseApp);
        db = getFirestore(firebaseApp);

        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }

        firebaseReady = true;
        currentAuthUid = auth.currentUser?.uid || null;

        onAuthStateChanged(auth, async (fbUser) => {
          if (!fbUser) return;
          currentAuthUid = fbUser.uid;
          await loadUserProfileFromCloud(fbUser);
        });

        subscribeToPublicCloudData();
      } catch (err) {
        console.warn('Cloud sync initialized in local session mode:', err.message);
      }
    }

    function subscribeToPublicCloudData() {
      if (!firebaseReady || !db || !auth?.currentUser) return;

      // Public Platform Config & Firm Overrides
      const configRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'global');
      onSnapshot(configRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.firmOverrides) state.firmOverrides = data.firmOverrides;
          if (data.discordUrl) state.discordUrl = data.discordUrl;
          if (data.adminPin) state.adminPin = data.adminPin;
          if (Array.isArray(data.registeredNicknames)) state.registeredNicknames = data.registeredNicknames;
          
    // Load modular HTML sections before initializing app
    const SECTION_FILES = ["deals","compare","rankings","rules","news","giveaways","rewards","calculators","wallet","firmDetail","admin"];
    await Promise.all(SECTION_FILES.map(async (id) => {
      const res = await fetch("sections/" + id + ".html");
      const mount = document.getElementById("mount-" + id);
      if (mount && res.ok) mount.outerHTML = await res.text();
    }));
  
      applyFirmOverridesToCatalog();
          updateHeaderAuthUI();
          renderBestDeals();
          renderCompareTables();
        }
      }, (err) => console.warn('Public settings listener:', err.message));

      // Public Trader Reviews
      const reviewsCol = collection(db, 'artifacts', appId, 'public', 'data', 'reviews');
      onSnapshot(reviewsCol, (snapshot) => {
        const cloudReviews = [];
        snapshot.forEach((docSnap) => cloudReviews.push({ id: docSnap.id, ...docSnap.data() }));
        if (cloudReviews.length > 0) {
          cloudReviews.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          state.reviews = cloudReviews;
          if (state.activeSection === 'giveaways') renderGiveawaySection();
        }
      }, (err) => console.warn('Reviews listener:', err.message));

      // Public Claims Queue (for Admin Approval & Wallet Sync)
      const claimsCol = collection(db, 'artifacts', appId, 'public', 'data', 'claims');
      onSnapshot(claimsCol, (snapshot) => {
        const cloudClaims = [];
        snapshot.forEach((docSnap) => cloudClaims.push({ id: docSnap.id, ...docSnap.data() }));
        cloudClaims.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        state.claims = cloudClaims;
        if (state.activeSection === 'wallet') renderWalletSection();
        if (state.activeSection === 'admin') renderAdminSection();
      }, (err) => console.warn('Claims listener:', err.message));
    }

    async function loadUserProfileFromCloud(fbUser) {
      if (!firebaseReady || !db || !fbUser) return;
      try {
        const userDocRef = doc(db, 'artifacts', appId, 'users', fbUser.uid, 'profile', 'main');
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          state.user = snap.data();
          if (state.user.country) {
            state.userCountry = state.user.country;
            const cSel = document.getElementById('userCountrySelect');
            if (cSel) cSel.value = state.user.country;
          }
          if (Array.isArray(state.user.favourites)) {
            state.favourites = state.user.favourites;
          }
          updateHeaderAuthUI();
          renderBestDeals();
          renderCompareTables();
        }
      } catch (err) {
        console.warn('User profile fetch:', err.message);
      }
    }

    async function saveState() {
      if (!firebaseReady || !db || !auth?.currentUser) return;
      const uid = auth.currentUser.uid;
      try {
        if (state.user) {
          state.user.favourites = state.favourites;
          await setDoc(doc(db, 'artifacts', appId, 'users', uid, 'profile', 'main'), state.user, { merge: true });
        }
      } catch (err) {
        console.warn('Cloud user save:', err.message);
      }
    }

    async function savePublicCloudSettings() {
      if (!firebaseReady || !db || !auth?.currentUser) return;
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'global'), {
          firmOverrides: state.firmOverrides || {},
          discordUrl: state.discordUrl,
          adminPin: state.adminPin,
          registeredNicknames: state.registeredNicknames
        }, { merge: true });
      } catch (err) {
        console.warn('Cloud public settings save:', err.message);
      }
    }

    async function savePublicReviewToCloud(reviewObj) {
      if (!firebaseReady || !db || !auth?.currentUser) return;
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'reviews', reviewObj.id), {
          ...reviewObj,
          createdAt: Date.now()
        });
      } catch (err) {
        console.warn('Cloud review save:', err.message);
      }
    }

    async function saveClaimToCloud(claimObj) {
      if (!firebaseReady || !db || !auth?.currentUser) return;
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'claims', claimObj.id), {
          ...claimObj,
          uid: auth.currentUser.uid,
          createdAt: Date.now()
        }, { merge: true });
      } catch (err) {
        console.warn('Cloud claim save:', err.message);
      }
    }

    // ==================== 3. HELPERS & BRAND SVG LOGOS ====================
    function showToast(msg, icon = '✓') {
      const banner = document.getElementById('toastBanner');
      document.getElementById('toastIcon').textContent = icon;
      document.getElementById('toastMessage').textContent = msg;
      banner.classList.remove('hidden');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => banner.classList.add('hidden'), 3200);
    }

    function copyTextToClipboard(text, label = 'Copied') {
      const temp = document.createElement('textarea');
      temp.value = text;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      showToast(`${label}: ${text}`, '📋');
    }

    function renderPropFirmLogo(firm, sizeClass = 'w-10 h-10') {
      const logos = {
        fundednext: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#064E3B"/><path d="M11 27V13h16v3.5H15.5v2.8h9.5v3.4h-9.5V27H11z" fill="#10B981"/><circle cx="28" cy="24" r="3.5" fill="#34D399"/></svg>`,
        ftmo: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#18181B"/><path d="M10 13h20v4H22v10h-4V17h-8v-4z" fill="#FFFFFF"/><rect x="10" y="21" width="5" height="6" fill="#38BDF8"/></svg>`,
        the5ers: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#1E3A8A"/><text x="20" y="25" text-anchor="middle" fill="#60A5FA" font-family="monospace" font-weight="900" font-size="14">5%</text></svg>`,
        fundingpips: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#3B0764"/><path d="M13 27V13h9a5 5 0 0 1 0 10h-5v4h-4zm4-7.5h4.5a1.5 1.5 0 0 0 0-3H17v3z" fill="#C084FC"/></svg>`,
        alphacapital: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#0C4A6E"/><path d="M20 11l9 16h-4.2l-1.8-3.4h-6L15.2 27H11l9-16zm0 6.5l-1.7 3.3h3.4L20 17.5z" fill="#38BDF8"/></svg>`,
        fxify: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#065F46"/><text x="20" y="24" text-anchor="middle" fill="#6EE7B7" font-family="sans-serif" font-weight="900" font-size="11">FXIFY</text></svg>`,
        e8markets: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#09090B"/><text x="20" y="25" text-anchor="middle" fill="#F4F4F5" font-family="sans-serif" font-weight="900" font-size="15">E8</text></svg>`,
        blueguardian: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#083344"/><path d="M20 10l9 4v7c0 5.5-3.8 9.4-9 11-5.2-1.6-9-5.5-9-11v-7l9-4z" fill="#22D3EE"/></svg>`,
        lucidtrading: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#082F49"/><path d="M13 12h4.5v12.5H28V28H13V12z" fill="#38BDF8"/><circle cx="26" cy="14" r="3" fill="#2DD4BF"/></svg>`,
        apextraderfunding: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#172554"/><path d="M20 10l10 18H10l10-18zm0 7l-4.5 8h9L20 17z" fill="#60A5FA"/></svg>`,
        topstep: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#451A03"/><path d="M11 13h18v4h-7v11h-4V17h-7v-4z" fill="#FBBF24"/></svg>`,
        myfundedfutures: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#1E1B4B"/><text x="20" y="24" text-anchor="middle" fill="#A5B4FC" font-family="sans-serif" font-weight="900" font-size="11">MFFU</text></svg>`,
        takeprofittrader: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#052E16"/><text x="20" y="25" text-anchor="middle" fill="#4ADE80" font-family="sans-serif" font-weight="900" font-size="13">TPT</text></svg>`,
        tradeify: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#042F2E"/><path d="M11 14h18v3.5h-7V28h-4V17.5h-7V14z" fill="#2DD4BF"/></svg>`,
        breakout: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#3B0764"/><path d="M13 12h9a4.5 4.5 0 0 1 3.2 7.7A4.8 4.8 0 0 1 22.5 28H13V12zm4 6.5h4a1.5 1.5 0 0 0 0-3h-4v3zm0 6h4.5a1.6 1.6 0 0 0 0-3.2H17v3.2z" fill="#E879F9"/></svg>`,
        hyrotrader: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#422006"/><path d="M12 12h4.5v6h7v-6H28v16h-4.5v-6.5h-7V28H12V12z" fill="#FACC15"/></svg>`,
        cryptofundtrader: `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#164E63"/><text x="20" y="25" text-anchor="middle" fill="#67E8F9" font-family="sans-serif" font-weight="900" font-size="13">CFT</text></svg>`
      };
      const palette = ['#064E3B', '#1E3A8A', '#3B0764', '#0C4A6E', '#451A03', '#312E81'];
      const bg = palette[firm.name.length % palette.length];
      const svg = logos[firm.firmSlug] || `<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="${bg}"/><text x="20" y="25" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-weight="900" font-size="13">${firm.initials}</text></svg>`;
      return `<div class="${sizeClass} rounded-xl overflow-hidden border border-white/10 shadow shrink-0 flex items-center justify-center">${svg}</div>`;
    }

    function isAvailableInUserCountry(firm) {
      if (state.userCountry === 'Global') return true;
      return !(firm.restrictedCountries || []).includes(state.userCountry);
    }

    function renderCountryAvailabilityBadge(firm) {
      const ok = isAvailableInUserCountry(firm);
      if (ok) {
        return `<span class="px-2 py-0.5 rounded bg-emeraldBrand/15 text-emeraldBrand font-mono text-[10px] font-bold">✓ Available in ${state.userCountry}</span>`;
      }
      return `<span class="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 font-mono text-[10px] font-bold">✕ Unavailable in ${state.userCountry}</span>`;
    }

    function getNewsStatusStyle(status) {
      if (status === 'Allowed') return 'bg-emeraldBrand/15 text-emeraldBrand border border-emeraldBrand/30';
      if (status === 'Restricted') return 'bg-amberGold/15 text-amberGold border border-amberGold/30';
      if (status === 'Conditional') return 'bg-cyanBrand/15 text-cyanBrand border border-cyanBrand/30';
      return 'bg-rose-500/15 text-rose-300 border border-rose-500/30';
    }

    function renderNewsTradeBadge(firm) {
      const ev = firm.evalNewsStatus || 'Allowed';
      const fd = firm.fundedNewsStatus || 'Allowed';
      return `
        <span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold ${getNewsStatusStyle(ev)}">Eval News: ${ev}</span>
        <span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold ${getNewsStatusStyle(fd)}">Funded News: ${fd}</span>
      `;
    }

    function renderRankBadge(rank) {
      if (rank === 1) return `<span class="px-2 py-0.5 rounded bg-amberGold/20 text-amberGold font-mono text-[10px] font-extrabold">🔥 #1</span>`;
      if (rank === 2) return `<span class="px-2 py-0.5 rounded bg-amberGold/15 text-amberGold font-mono text-[10px] font-bold">🔥 #2</span>`;
      if (rank === 3) return `<span class="px-2 py-0.5 rounded bg-amberGold/15 text-amberGold font-mono text-[10px] font-bold">🔥 #3</span>`;
      return `<span class="px-2 py-0.5 rounded bg-slateDeep text-gray-400 font-mono text-[10px]">#${rank}</span>`;
    }

    function getRankMapForMarket(market) {
      const sorted = BASE_FIRMS_PROFILES
        .filter((f) => f.market === market)
        .sort((a, b) => b.accountsSold - a.accountsSold);
      const map = {};
      sorted.forEach((f, idx) => {
        map[f.firmSlug] = idx + 1;
      });
      return map;
    }

    function renderYearAndNewBadges(firm) {
      const isNew = firm.foundedYear >= 2025;
      return `
        <span class="px-2 py-0.5 rounded bg-slateDeep text-gray-300 font-mono text-[10px]">Est. ${firm.foundedYear}</span>
        ${isNew ? `<span class="px-2 py-0.5 rounded bg-cyanBrand/20 text-cyanBrand font-mono text-[10px] font-extrabold">NEW</span>` : ''}
      `;
    }

    function toggleFavouriteFirm(slug) {
      if (state.favourites.includes(slug)) {
        state.favourites = state.favourites.filter((s) => s !== slug);
        showToast('Removed from Favourites', '♡');
      } else {
        state.favourites.unshift(slug);
        showToast('Pinned to Top of Favourites ♥', '♥');
      }
      saveState();
      renderBestDeals();
      renderCompareTables();
    }

    // ==================== 4. NAVIGATION & MARKET SWITCHER ====================
    function setActiveMarket(market) {
      state.activeMarket = market;
      ['Forex', 'Futures', 'Perps'].forEach((m) => {
        const btn = document.getElementById(`mktBtn-${m}`);
        if (!btn) return;
        if (m === market) {
          btn.className = 'px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition bg-emeraldBrand text-obsidian shadow';
        } else {
          btn.className = 'px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition text-gray-300 hover:text-white';
        }
      });

      const count = BASE_FIRMS_PROFILES.filter((f) => f.market === market).length;
      const label = market === 'Forex' ? 'CFD (Forex)' : market;
      document.getElementById('marketCountBadge').textContent = `Showing ${count} ${label} Firms`;

      syncCompareFirmDropdown();
      renderBestDeals();
      renderCompareTables();
      renderRankingsSection();

      const rulesMkt = document.getElementById('rulesMarketSelect');
      if (rulesMkt) {
        rulesMkt.value = market;
        syncRulesFirmDropdown();
        renderPropFirmRules();
      }
      saveState();
    }

    function switchSection(sec) {
      if (sec !== 'firmDetail') {
        previousSection = sec;
      }
      state.activeSection = sec;
      const allSections = ['deals', 'compare', 'rankings', 'rules', 'news', 'giveaways', 'rewards', 'calculators', 'wallet', 'firmDetail', 'admin'];
      allSections.forEach((s) => {
        const el = document.getElementById(`sec-${s}`);
        if (el) el.classList.toggle('hidden', s !== sec);
      });

      document.querySelectorAll('.nav-tab').forEach((btn) => {
        btn.className = 'nav-tab px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap text-gray-300 hover:text-white hover:bg-cardBase/60';
      });
      const activeNav = document.getElementById(`navBtn-${sec}`);
      if (activeNav) {
        activeNav.className = 'nav-tab px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap bg-cardBase text-emeraldBrand border border-emeraldBrand/40';
      }

      if (sec === 'deals') renderBestDeals();
      if (sec === 'compare') renderCompareTables();
      if (sec === 'rankings') renderRankingsSection();
      if (sec === 'rules') renderPropFirmRules();
      if (sec === 'news') renderForexNews();
      if (sec === 'giveaways') renderGiveawaySection();
      if (sec === 'calculators') initCalculatorSection();
      if (sec === 'wallet') renderWalletSection();
      if (sec === 'admin') renderAdminSection();
    }

    function changeUserCountry(country) {
      state.userCountry = country;
      saveState();
      renderBestDeals();
      renderCompareTables();
      showToast(`Country set to ${country}`, '🌍');
    }

    // ==================== 5. BEST DEALS RENDERER ====================
    function renderBestDeals() {
      const grid = document.getElementById('bestDealsGrid');
      if (!grid) return;

      const query = (document.getElementById('dealSearchInput')?.value || '').trim().toLowerCase();
      const filterMode = document.getElementById('dealAvailabilityFilter')?.value || 'ALL';
      const rankMap = getRankMapForMarket(state.activeMarket);

      let firms = ALL_PLANS.filter((p) => p.market === state.activeMarket && p.isFeaturedDeal);

      if (query) {
        firms = firms.filter((f) => f.name.toLowerCase().includes(query) || f.bestDealHeadline.toLowerCase().includes(query));
      }
      if (filterMode === 'AVAILABLE') {
        firms = firms.filter((f) => isAvailableInUserCountry(f));
      } else if (filterMode === 'FAV') {
        firms = firms.filter((f) => state.favourites.includes(f.firmSlug));
      }

      // Pin Favourites First
      firms.sort((a, b) => {
        const aFav = state.favourites.includes(a.firmSlug) ? 1 : 0;
        const bFav = state.favourites.includes(b.firmSlug) ? 1 : 0;
        if (bFav !== aFav) return bFav - aFav;
        return b.accountsSold - a.accountsSold;
      });

      if (!firms.length) {
        grid.innerHTML = `<div class="col-span-full bg-cardBase border border-borderSubtle rounded-2xl p-8 text-center text-xs text-gray-400">No matching prop firms found for this filter.</div>`;
        return;
      }

      grid.innerHTML = firms.map((f) => {
        const isFav = state.favourites.includes(f.firmSlug);
        const rank = rankMap[f.firmSlug] || 1;
        const earnedPts = (f.discountedPrice * 0.5).toFixed(1);
        const hasPartnerPromo = f.maxDiscountPct > 0 && f.couponCode !== 'DIRECT DEAL';

        return `
          <div class="bg-cardBase border ${isFav ? 'border-rose-500/50' : 'border-borderSubtle'} rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-emeraldBrand/50 transition">
            <div>
              <!-- Header: Logo + Firm Name + Heart -->
              <div class="flex items-start justify-between gap-2 mb-3">
                <div class="flex items-center gap-2.5 min-w-0">
                  ${renderPropFirmLogo(f, 'w-10 h-10')}
                  <div class="min-w-0">
                    <button onclick="openFirmDetailPage('${f.firmSlug}')" class="font-display font-extrabold text-white text-base hover:text-emeraldBrand truncate block text-left">
                      ${f.name}
                    </button>
                    <div class="flex flex-wrap items-center gap-1 mt-0.5">
                      ${renderRankBadge(rank)}
                      ${renderYearAndNewBadges(f)}
                    </div>
                  </div>
                </div>
                <button onclick="toggleFavouriteFirm('${f.firmSlug}')" title="Favourite" class="p-2 rounded-xl bg-slateDeep border border-borderSubtle text-sm ${isFav ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'}">
                  ${isFav ? '♥' : '♡'}
                </button>
              </div>

              <!-- Country & News Trade Badges -->
              <div class="flex flex-wrap items-center gap-1.5 mb-2.5">
                ${renderCountryAvailabilityBadge(f)}
                ${renderNewsTradeBadge(f)}
              </div>

              <div class="mb-2.5 px-2.5 py-1.5 rounded-xl bg-slateDeep border border-borderSubtle/80 text-[10px] text-gray-300 flex items-center justify-between gap-2">
                <span class="truncate">🌐 ${f.instruments.indices.split(',')[0]} • ${f.instruments.commodities.split(',')[0]}</span>
                <span class="text-cyanBrand font-mono shrink-0">${f.platforms.slice(0, 3).join(' • ')}</span>
              </div>

              <h3 class="font-display font-bold text-white text-sm leading-snug mb-3">${f.bestDealHeadline}</h3>

              <!-- Pricing Box -->
              <div class="bg-slateDeep border border-borderSubtle rounded-xl p-3 mb-3">
                <div class="flex items-center justify-between">
                  <div>
                    <span class="text-[10px] font-mono text-gray-400 block">$${(f.accountSize / 1000)}K ${f.steps} Plan</span>
                    <div class="flex items-baseline gap-2 mt-0.5">
                      ${hasPartnerPromo ? `<span class="text-xs text-gray-500 line-through font-mono">$${f.regularPrice}</span>` : ''}
                      <strong class="text-lg font-mono font-extrabold text-emeraldBrand">$${f.discountedPrice}</strong>
                    </div>
                  </div>
                  <div class="text-right">
                    ${hasPartnerPromo
                      ? `<span class="px-2 py-0.5 rounded bg-amberGold/15 text-amberGold font-mono text-[10px] font-bold">MAX ${f.maxDiscountPct}% OFF</span>`
                      : `<span class="px-2 py-0.5 rounded bg-cyanBrand/15 text-cyanBrand font-mono text-[10px] font-bold">DIRECT DEAL</span>`
                    }
                    <span class="text-[10px] font-mono text-cyanBrand block mt-1">+${earnedPts} PTS</span>
                  </div>
                </div>
                <p class="text-[10px] text-emeraldBrand/90 mt-2">${hasPartnerPromo ? 'Use partner code for maximum discount + 0.5x loyalty points.' : 'Direct official checkout pricing + earn 0.5x loyalty points.'}</p>
              </div>
            </div>

            <!-- Actions -->
            <div class="space-y-2">
              <div class="flex items-center justify-between bg-obsidian/70 border border-borderSubtle rounded-xl px-3 py-1.5">
                <span class="text-[11px] font-mono text-gray-400">${hasPartnerPromo ? 'Code:' : 'Offer:'} <strong class="text-white">${f.couponCode}</strong></span>
                ${hasPartnerPromo
                  ? `<button onclick="copyTextToClipboard('${f.couponCode}', 'Promo Code')" class="text-[11px] font-bold text-emeraldBrand hover:underline">Copy</button>`
                  : `<span class="text-[10px] font-mono text-emeraldBrand">No Code Needed</span>`
                }
              </div>
              <div class="grid grid-cols-2 gap-2">
                <button onclick="openFirmDetailPage('${f.firmSlug}')" class="py-2 rounded-xl bg-slateDeep border border-borderSubtle text-xs font-bold text-gray-200 hover:text-white">
                  Firm Rules
                </button>
                <button onclick="openPartnerRedirect('${f.id}')" class="py-2 rounded-xl bg-emeraldBrand text-obsidian font-extrabold text-xs hover:bg-emerald-400 transition">
                  Buy Now ↗
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    // ==================== 6. COMPARE MATRIX (EVALS & FUNDED SPLIT) ====================
    function syncCompareFirmDropdown() {
      const sel = document.getElementById('cmpFirm');
      if (!sel) return;
      const firms = BASE_FIRMS_PROFILES.filter((f) => f.market === state.activeMarket);
      sel.innerHTML = `<option value="ALL">All Prop Firms (${firms.length})</option>` +
        firms.map((f) => `<option value="${f.firmSlug}">${f.name}</option>`).join('');
    }

    function resetCompareFilters() {
      ['cmpSize', 'cmpFirm', 'cmpCountry', 'cmpSteps', 'cmpDrawdown', 'cmpPlatform', 'cmpPayment'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = 'ALL';
      });
      renderCompareTables();
    }

    function togglePlanCompareSelection(planId) {
      if (state.selectedCompareIds.includes(planId)) {
        state.selectedCompareIds = state.selectedCompareIds.filter((id) => id !== planId);
      } else {
        if (state.selectedCompareIds.length >= 3) {
          showToast('Select up to 3 plans to compare side-by-side', '⚠️');
          return;
        }
        state.selectedCompareIds.push(planId);
      }
      renderCompareTables();
    }

    function clearCompareSelection() {
      state.selectedCompareIds = [];
      renderCompareTables();
    }

    function openCompareDrawer() {
      const modal = document.getElementById('compareDrawerModal');
      const grid = document.getElementById('compareDrawerGrid');
      const selected = ALL_PLANS.filter((p) => state.selectedCompareIds.includes(p.id));
      grid.innerHTML = selected.map((p) => `
        <div class="bg-slateDeep border border-borderSubtle rounded-2xl p-4 space-y-2.5 text-xs">
          <div class="flex items-center gap-2.5">
            ${renderPropFirmLogo(p, 'w-9 h-9')}
            <div>
              <strong class="text-white text-sm block">${p.name}</strong>
              <span class="text-emeraldBrand font-mono">$${(p.accountSize / 1000)}K • ${p.steps}</span>
            </div>
          </div>
          <div class="flex justify-between border-t border-borderSubtle pt-2"><span class="text-gray-400">Partner Price:</span><strong class="text-emeraldBrand font-mono">$${p.discountedPrice} <span class="text-gray-500 line-through">$${p.regularPrice}</span></strong></div>
          <div class="flex justify-between"><span class="text-gray-400">Profit Target:</span><strong class="text-white">${p.profitTarget}</strong></div>
          <div class="flex justify-between"><span class="text-gray-400">Daily Loss:</span><strong class="text-rose-300">${p.maxDailyLoss}</strong></div>
          <div class="flex justify-between"><span class="text-gray-400">Max Drawdown:</span><strong class="text-white">${p.maxDrawdown} (${p.drawdownType})</strong></div>
          <div class="flex justify-between"><span class="text-gray-400">Profit Split:</span><strong class="text-emeraldBrand">${p.profitSplit}</strong></div>
          <div class="flex justify-between"><span class="text-gray-400">Consistency:</span><strong class="text-amberGold">${p.consistencyRule}</strong></div>
          <button onclick="closeModal('compareDrawerModal'); openPartnerRedirect('${p.id}')" class="w-full py-2 rounded-xl bg-emeraldBrand text-obsidian font-bold mt-2">Buy Now ↗</button>
        </div>
      `).join('');
      modal.classList.remove('hidden');
    }

    function renderCompareTables() {
      const evalBody = document.getElementById('evalCompareBody');
      const fundedBody = document.getElementById('fundedCompareBody');
      if (!evalBody || !fundedBody) return;

      const sizeVal = document.getElementById('cmpSize')?.value || 'ALL';
      const firmVal = document.getElementById('cmpFirm')?.value || 'ALL';
      const countryVal = document.getElementById('cmpCountry')?.value || 'ALL';
      const stepsVal = document.getElementById('cmpSteps')?.value || 'ALL';
      const ddVal = document.getElementById('cmpDrawdown')?.value || 'ALL';
      const platVal = document.getElementById('cmpPlatform')?.value || 'ALL';
      const payVal = document.getElementById('cmpPayment')?.value || 'ALL';

      let filtered = ALL_PLANS.filter((p) => p.market === state.activeMarket);
      if (sizeVal !== 'ALL') filtered = filtered.filter((p) => String(p.accountSize) === sizeVal);
      if (firmVal !== 'ALL') filtered = filtered.filter((p) => p.firmSlug === firmVal);
      if (countryVal !== 'ALL' && countryVal !== 'Global') {
        filtered = filtered.filter((p) => !(p.restrictedCountries || []).includes(countryVal));
      }
      if (stepsVal !== 'ALL') filtered = filtered.filter((p) => p.steps === stepsVal);
      if (ddVal !== 'ALL') filtered = filtered.filter((p) => p.drawdownType === ddVal);
      if (platVal !== 'ALL') filtered = filtered.filter((p) => p.platforms.includes(platVal));
      if (payVal !== 'ALL') filtered = filtered.filter((p) => p.payments.includes(payVal));

      // Favourites first
      filtered.sort((a, b) => {
        const aFav = state.favourites.includes(a.firmSlug) ? 1 : 0;
        const bFav = state.favourites.includes(b.firmSlug) ? 1 : 0;
        if (bFav !== aFav) return bFav - aFav;
        return a.accountSize - b.accountSize;
      });

      const evalPlans = filtered.filter((p) => p.accountCategory === 'Evaluation');
      const fundedPlans = filtered.filter((p) => p.accountCategory === 'Instant Funded');

      document.getElementById('evalCountBadge').textContent = `${evalPlans.length} Plans`;
      document.getElementById('fundedCountBadge').textContent = `${fundedPlans.length} Plans`;

      const selBar = document.getElementById('compareSelectionBar');
      if (state.selectedCompareIds.length > 0) {
        selBar.classList.remove('hidden');
        document.getElementById('compareSelectionText').textContent = `${state.selectedCompareIds.length} / 3 plans selected for side-by-side comparison`;
      } else {
        selBar.classList.add('hidden');
      }

      const renderRow = (p) => {
        const isChecked = state.selectedCompareIds.includes(p.id);
        return `
          <tr class="hover:bg-slateDeep/50 transition">
            <td class="p-3">
              <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="togglePlanCompareSelection('${p.id}')" class="rounded accent-emeraldBrand w-4 h-4 cursor-pointer" />
            </td>
            <td class="p-3">
              <div class="flex items-center gap-2.5">
                ${renderPropFirmLogo(p, 'w-8 h-8')}
                <div>
                  <button onclick="openFirmDetailPage('${p.firmSlug}')" class="font-bold text-white hover:text-emeraldBrand text-left block">${p.name}</button>
                  <div class="flex flex-wrap items-center gap-1.5 mt-0.5">
                    <span class="text-[10px] text-gray-400">${isAvailableInUserCountry(p) ? `✓ ${state.userCountry}` : `✕ Unavailable (${state.userCountry})`}</span>
                    <span class="px-1.5 py-0.2 rounded font-mono text-[9px] font-bold ${getNewsStatusStyle(p.evalNewsStatus)}">Eval: ${p.evalNewsStatus}</span>
                    <span class="px-1.5 py-0.2 rounded font-mono text-[9px] font-bold ${getNewsStatusStyle(p.fundedNewsStatus)}">Funded: ${p.fundedNewsStatus}</span>
                  </div>
                </div>
              </div>
            </td>
            <td class="p-3 font-mono">
              <strong class="text-white block">$${p.accountSize.toLocaleString()}</strong>
              <span class="text-[11px] text-cyanBrand">${p.steps}</span>
            </td>
            <td class="p-3 font-mono">
              ${p.maxDiscountPct > 0 ? `<span class="text-gray-500 line-through text-[11px]">$${p.regularPrice}</span>` : ''}
              <strong class="text-emeraldBrand text-sm block">$${p.discountedPrice}</strong>
            </td>
            <td class="p-3">
              <span class="text-white block">Target: ${p.profitTarget}</span>
              <span class="text-rose-300 text-[11px]">Daily: ${p.maxDailyLoss}</span>
            </td>
            <td class="p-3">
              <span class="text-gray-200 block">${p.maxDrawdown} (${p.drawdownType})</span>
              <span class="text-emeraldBrand text-[11px]">Split: ${p.profitSplit}</span>
            </td>
            <td class="p-3 text-[11px] text-gray-300">${p.platforms.join(', ')}</td>
            <td class="p-3 text-right">
              <button onclick="openPartnerRedirect('${p.id}')" class="px-3 py-1.5 rounded-xl bg-emeraldBrand text-obsidian font-bold text-xs hover:bg-emerald-400">
                Buy ↗
              </button>
            </td>
          </tr>
        `;
      };

      evalBody.innerHTML = evalPlans.length
        ? evalPlans.slice(0, 60).map(renderRow).join('')
        : `<tr><td colspan="8" class="p-6 text-center text-gray-400">No Evaluation plans match your current filters.</td></tr>`;

      fundedBody.innerHTML = fundedPlans.length
        ? fundedPlans.slice(0, 60).map(renderRow).join('')
        : `<tr><td colspan="8" class="p-6 text-center text-gray-400">No Instant Funded plans match your current filters.</td></tr>`;
    }

    // ==================== 7. RANKINGS LEADERBOARD ====================
    function renderRankingsSection() {
      const container = document.getElementById('rankingsList');
      if (!container) return;
      const sortBy = document.getElementById('rankingSortBy')?.value || 'sold';

      const firms = BASE_FIRMS_PROFILES
        .filter((f) => f.market === state.activeMarket)
        .sort((a, b) => {
          if (sortBy === 'payouts') return b.totalPayoutsUsd - a.totalPayoutsUsd;
          if (sortBy === 'rating') return b.rating - a.rating;
          return b.accountsSold - a.accountsSold;
        });

      container.innerHTML = firms.map((f, idx) => {
        const rank = idx + 1;
        const plan = ALL_PLANS.find((p) => p.firmSlug === f.firmSlug && p.isFeaturedDeal) || ALL_PLANS.find((p) => p.firmSlug === f.firmSlug);
        return `
          <div class="bg-cardBase border ${rank <= 3 ? 'border-amberGold/40' : 'border-borderSubtle'} rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <div class="w-10 text-center font-mono font-extrabold text-sm ${rank <= 3 ? 'text-amberGold' : 'text-gray-400'}">
                ${rank <= 3 ? `🔥 #${rank}` : `#${rank}`}
              </div>
              ${renderPropFirmLogo(f, 'w-11 h-11')}
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <button onclick="openFirmDetailPage('${f.firmSlug}')" class="font-display font-extrabold text-white text-base hover:text-emeraldBrand">${f.name}</button>
                  ${renderYearAndNewBadges(f)}
                  ${renderCountryAvailabilityBadge(f)}
                </div>
                <p class="text-xs text-gray-400 mt-0.5">${f.bestDealHeadline}</p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-4 sm:gap-6">
              <div>
                <span class="text-[10px] font-mono text-gray-400 uppercase block">Accounts Sold</span>
                <strong class="font-mono text-white text-sm">${f.accountsSold.toLocaleString()}</strong>
              </div>
              <div>
                <span class="text-[10px] font-mono text-gray-400 uppercase block">Verified Payouts</span>
                <strong class="font-mono text-emeraldBrand text-sm">$${f.totalPayoutsUsd.toLocaleString()}</strong>
              </div>
              <div>
                <span class="text-[10px] font-mono text-gray-400 uppercase block">Rating</span>
                <strong class="font-mono text-amberGold text-sm">★ ${f.rating}</strong>
              </div>
              ${plan ? `<button onclick="openPartnerRedirect('${plan.id}')" class="px-3.5 py-2 rounded-xl bg-emeraldBrand text-obsidian font-bold text-xs">Buy Now ↗</button>` : ''}
            </div>
          </div>
        `;
      }).join('');
    }

    // ==================== 8. PROP FIRM RULES DIRECTORY ====================
    function syncRulesFirmDropdown() {
      const mkt = document.getElementById('rulesMarketSelect')?.value || state.activeMarket;
      const sel = document.getElementById('rulesFirmSelect');
      if (!sel) return;
      const firms = BASE_FIRMS_PROFILES.filter((f) => f.market === mkt);
      sel.innerHTML = `<option value="ALL">All ${mkt === 'Forex' ? 'CFD' : mkt} Firms (${firms.length})</option>` +
        firms.map((f) => `<option value="${f.firmSlug}">${f.name}</option>`).join('');
    }

    function renderPropFirmRules() {
      const container = document.getElementById('rulesDirectoryContainer');
      if (!container) return;

      const mkt = document.getElementById('rulesMarketSelect')?.value || 'Forex';
      const firmSlug = document.getElementById('rulesFirmSelect')?.value || 'ALL';
      const accType = document.getElementById('rulesTypeSelect')?.value || 'ALL';
      const size = Number(document.getElementById('rulesSizeSelect')?.value || 50000);

      let matches = ALL_PLANS.filter((p) => p.market === mkt && p.accountSize === size);
      if (!matches.length) {
        matches = ALL_PLANS.filter((p) => p.market === mkt && p.accountSize === 50000);
      }
      if (firmSlug !== 'ALL') {
        matches = matches.filter((p) => p.firmSlug === firmSlug);
      }
      if (accType !== 'ALL') {
        matches = matches.filter((p) => p.accountCategory === accType);
      }

      container.innerHTML = matches.slice(0, 24).map((f) => `
        <div class="bg-cardBase border border-borderSubtle rounded-2xl p-4 sm:p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-borderSubtle pb-3">
            <div class="flex items-center gap-2.5">
              ${renderPropFirmLogo(f, 'w-9 h-9')}
              <div>
                <button onclick="openFirmDetailPage('${f.firmSlug}')" class="font-display font-bold text-white text-base hover:text-emeraldBrand">${f.name} — $${f.accountSize.toLocaleString()} (${f.accountCategory} • ${f.steps})</button>
                <span class="text-[11px] text-gray-400 block">Platforms: ${f.platforms.join(', ')}</span>
              </div>
            </div>
            <button onclick="openPartnerRedirect('${f.id}')" class="px-3.5 py-1.5 rounded-xl bg-emeraldBrand text-obsidian font-bold text-xs">
              Select Plan ($${f.discountedPrice}) ↗
            </button>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            <div class="bg-slateDeep border border-emeraldBrand/25 rounded-2xl p-4 space-y-2">
              <span class="text-[10px] font-mono uppercase text-emeraldBrand font-extrabold block">Stage 1: Evaluation Rules (${f.steps})</span>
              <div class="flex justify-between"><span class="text-gray-400">Profit Target:</span><strong class="text-white">${f.profitTarget}</strong></div>
              <div class="flex justify-between"><span class="text-gray-400">Max Daily Loss:</span><strong class="text-rose-300">${f.maxDailyLoss}</strong></div>
              <div class="flex justify-between"><span class="text-gray-400">Max Total Drawdown:</span><strong class="text-white">${f.maxDrawdown} (${f.drawdownType})</strong></div>
              <div class="flex justify-between"><span class="text-gray-400">Min Trading Days:</span><strong class="text-white">${f.minTradingDays}</strong></div>
              <div class="flex justify-between"><span class="text-gray-400">Consistency Rule:</span><strong class="text-amberGold">${f.consistencyRule}</strong></div>
              <div class="flex justify-between items-center pt-1 border-t border-borderSubtle/60"><span class="text-gray-400">Eval News Trading:</span><span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold ${getNewsStatusStyle(f.evalNewsStatus)}">${f.evalNewsStatus} • ${f.evalNewsDetail}</span></div>
            </div>

            <div class="bg-slateDeep border border-cyanBrand/25 rounded-2xl p-4 space-y-2">
              <span class="text-[10px] font-mono uppercase text-cyanBrand font-extrabold block">Stage 2: Funded Account Rules</span>
              <div class="flex justify-between"><span class="text-gray-400">Profit Split:</span><strong class="text-emeraldBrand">${f.profitSplit}</strong></div>
              <div class="flex justify-between"><span class="text-gray-400">Payout Frequency:</span><strong class="text-white">${f.payoutFreq}</strong></div>
              <div class="flex justify-between"><span class="text-gray-400">Buffer / Withdrawal Rule:</span><strong class="text-white">${f.fundedBufferRule}</strong></div>
              <div class="flex justify-between items-center"><span class="text-gray-400">Funded News Trading:</span><span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold ${getNewsStatusStyle(f.fundedNewsStatus)}">${f.fundedNewsStatus} • ${f.fundedNewsDetail}</span></div>
              <div class="flex justify-between"><span class="text-gray-400">Weekend Holding:</span><strong class="text-white">${f.weekendHold ? 'Weekend Allowed' : 'Close Before Close'}</strong></div>
              <div class="flex justify-between"><span class="text-gray-400">Max Allocation:</span><strong class="text-cyanBrand">${f.maxAllocation}</strong></div>
            </div>
          </div>

          <div class="p-3 rounded-xl bg-slateDeep/80 border border-borderSubtle text-[11px] text-gray-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span><strong class="text-rose-300">Prohibited Rules:</strong> ${f.prohibitedRules}</span>
            <span class="text-cyanBrand font-mono shrink-0">${f.regionNote}</span>
          </div>
        </div>
      `).join('');
    }

    // ==================== 9. FULL-SCREEN FIRM DETAIL PAGE ====================
    function switchFirmDetailTab(tabName) {
      ['overview', 'instruments', 'accounts', 'reviews'].forEach((t) => {
        const panel = document.getElementById(`firmTabPanel-${t}`);
        const btn = document.getElementById(`firmTabBtn-${t}`);
        if (panel) panel.classList.toggle('hidden', t !== tabName);
        if (btn) {
          btn.className = t === tabName
            ? 'px-4 py-2 rounded-xl text-xs font-bold bg-emeraldBrand text-obsidian transition'
            : 'px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white bg-slateDeep border border-borderSubtle transition';
        }
      });
    }

    function openFirmDetailPage(slug) {
      const base = BASE_FIRMS_PROFILES.find((f) => f.firmSlug === slug);
      if (!base) return;
      const plans = ALL_PLANS.filter((p) => p.firmSlug === slug);
      const primary = plans[0] || base;
      const rank = getRankMapForMarket(base.market)[slug] || 1;
      const firmReviews = state.reviews.filter((r) => r.firmName.toLowerCase() === base.name.toLowerCase());
      const allSupportedPlatforms = ['MT5', 'MT4', 'cTrader', 'TradeLocker', 'Tradovate', 'Tradesea', 'HyperProp', 'WealthCharts', 'Rithmic', 'TradingView', 'Quantower', 'DXTrade', 'NinjaTrader'];

      const detailEl = document.getElementById('firmDetailContent');
      detailEl.innerHTML = `
        <div class="bg-cardBase border border-borderSubtle rounded-3xl p-5 sm:p-6 space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3.5">
              ${renderPropFirmLogo(base, 'w-14 h-14')}
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h1 class="font-display font-extrabold text-white text-2xl">${base.name}</h1>
                  ${renderRankBadge(rank)}
                  ${renderYearAndNewBadges(base)}
                  ${renderCountryAvailabilityBadge(base)}
                </div>
                <p class="text-xs text-gray-300 mt-1">${base.overview}</p>
              </div>
            </div>
            <button onclick="openPartnerRedirect('${primary.id}')" class="px-5 py-3 rounded-2xl bg-emeraldBrand text-obsidian font-extrabold text-xs shrink-0">
              Visit Official Site (${base.couponCode}) ↗
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-borderSubtle">
            <span class="text-[11px] font-mono text-gray-400">News Trading:</span>
            <span class="px-2.5 py-0.5 rounded-lg font-mono text-[11px] font-bold ${getNewsStatusStyle(base.evalNewsStatus)}">Evaluation: ${base.evalNewsStatus} (${base.evalNewsDetail})</span>
            <span class="px-2.5 py-0.5 rounded-lg font-mono text-[11px] font-bold ${getNewsStatusStyle(base.fundedNewsStatus)}">Funded: ${base.fundedNewsStatus} (${base.fundedNewsDetail})</span>
          </div>

          <!-- Firm Profile Sub-Tabs -->
          <div class="flex flex-wrap gap-2 pt-3 border-t border-borderSubtle">
            <button id="firmTabBtn-overview" onclick="switchFirmDetailTab('overview')" class="px-4 py-2 rounded-xl text-xs font-bold bg-emeraldBrand text-obsidian transition">
              Rules &amp; Parameters
            </button>
            <button id="firmTabBtn-instruments" onclick="switchFirmDetailTab('instruments')" class="px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white bg-slateDeep border border-borderSubtle transition">
              Instruments &amp; Platforms
            </button>
            <button id="firmTabBtn-accounts" onclick="switchFirmDetailTab('accounts')" class="px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white bg-slateDeep border border-borderSubtle transition">
              Account Sizes (${plans.length})
            </button>
            <button id="firmTabBtn-reviews" onclick="switchFirmDetailTab('reviews')" class="px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white bg-slateDeep border border-borderSubtle transition">
              Trader Reviews (${firmReviews.length})
            </button>
          </div>
        </div>

        <!-- TAB 1: RULES & PARAMETERS -->
        <div id="firmTabPanel-overview" class="bg-cardBase border border-borderSubtle rounded-3xl p-5 sm:p-6 space-y-4">
          <h2 class="font-display font-bold text-white text-lg">Trading Rules &amp; Compliance Checklist</h2>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div class="p-3.5 rounded-xl bg-slateDeep border border-borderSubtle">
              <span class="text-[10px] text-gray-400 uppercase block">Profit Target</span>
              <strong class="text-white font-mono mt-1 block">${primary.profitTarget}</strong>
            </div>
            <div class="p-3.5 rounded-xl bg-slateDeep border border-borderSubtle">
              <span class="text-[10px] text-gray-400 uppercase block">Max Daily Loss</span>
              <strong class="text-rose-300 font-mono mt-1 block">${primary.maxDailyLoss}</strong>
            </div>
            <div class="p-3.5 rounded-xl bg-slateDeep border border-borderSubtle">
              <span class="text-[10px] text-gray-400 uppercase block">Max Drawdown</span>
              <strong class="text-white font-mono mt-1 block">${primary.maxDrawdown} (${primary.drawdownType})</strong>
            </div>
            <div class="p-3.5 rounded-xl bg-slateDeep border border-borderSubtle">
              <span class="text-[10px] text-gray-400 uppercase block">Profit Split &amp; Payouts</span>
              <strong class="text-emeraldBrand font-mono mt-1 block">${primary.profitSplit} • ${primary.payoutFreq}</strong>
            </div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div class="p-3.5 rounded-xl bg-slateDeep border border-borderSubtle">
              <span class="text-[10px] text-amberGold uppercase font-bold block">Global Regional Availability</span>
              <p class="text-gray-300 mt-1">${base.regionNote}</p>
            </div>
            <div class="p-3.5 rounded-xl bg-slateDeep border border-borderSubtle">
              <span class="text-[10px] text-rose-300 uppercase font-bold block">Prohibited Trading Practices</span>
              <p class="text-gray-300 mt-1">${base.prohibitedRules}</p>
            </div>
          </div>
        </div>

        <!-- TAB 2: DEDICATED INSTRUMENTS & PLATFORMS TAB -->
        <div id="firmTabPanel-instruments" class="hidden bg-cardBase border border-borderSubtle rounded-3xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 class="font-display font-bold text-white text-lg">Supported Instruments (Currencies, Indices, Commodities &amp; Crypto)</h2>
            <p class="text-xs text-gray-400 mt-0.5">Complete asset class coverage available on ${base.name}.</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3 text-xs">
              <div class="p-4 rounded-2xl bg-slateDeep border border-emeraldBrand/30">
                <span class="text-[10px] font-mono uppercase text-emeraldBrand font-bold block">Currencies (FX)</span>
                <p class="text-white font-medium mt-1.5">${base.instruments.currencies}</p>
              </div>
              <div class="p-4 rounded-2xl bg-slateDeep border border-cyanBrand/30">
                <span class="text-[10px] font-mono uppercase text-cyanBrand font-bold block">Indices</span>
                <p class="text-white font-medium mt-1.5">${base.instruments.indices}</p>
              </div>
              <div class="p-4 rounded-2xl bg-slateDeep border border-amberGold/30">
                <span class="text-[10px] font-mono uppercase text-amberGold font-bold block">Commodities &amp; Metals</span>
                <p class="text-white font-medium mt-1.5">${base.instruments.commodities}</p>
              </div>
              <div class="p-4 rounded-2xl bg-slateDeep border border-indigo-400/30">
                <span class="text-[10px] font-mono uppercase text-indigo-300 font-bold block">Crypto / Digital Assets</span>
                <p class="text-white font-medium mt-1.5">${base.instruments.crypto}</p>
              </div>
            </div>
          </div>

          <div class="pt-4 border-t border-borderSubtle">
            <h3 class="font-display font-bold text-white text-base">Supported Trading Platforms &amp; Brokers</h3>
            <p class="text-xs text-gray-400 mt-0.5">Active execution terminals &amp; data feeds supported by ${base.name}:</p>
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 mt-3">
              ${allSupportedPlatforms.map((pl) => {
                const isSupported = base.platforms.includes(pl);
                return `
                  <div class="px-3 py-2.5 rounded-xl border text-xs font-mono flex items-center justify-between ${isSupported ? 'bg-emeraldBrand/15 border-emeraldBrand/40 text-white font-bold' : 'bg-obsidian/50 border-borderSubtle/60 text-gray-500'}">
                    <span>${pl}</span>
                    <span>${isSupported ? '✓' : '—'}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- TAB 3: ACCOUNT SIZES & MODELS -->
        <div id="firmTabPanel-accounts" class="hidden bg-cardBase border border-borderSubtle rounded-3xl p-5 sm:p-6 space-y-3">
          <h2 class="font-display font-bold text-white text-lg">Available Account Sizes &amp; Models</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            ${plans.slice(0, 12).map((pl) => `
              <div class="bg-slateDeep border border-borderSubtle rounded-2xl p-3.5 flex items-center justify-between gap-2">
                <div>
                  <strong class="text-white text-sm block">$${pl.accountSize.toLocaleString()} • ${pl.steps}</strong>
                  <span class="text-[11px] text-gray-400">${pl.accountCategory} • Target ${pl.profitTarget}</span>
                </div>
                <button onclick="openPartnerRedirect('${pl.id}')" class="px-3 py-2 rounded-xl bg-emeraldBrand text-obsidian font-bold text-xs">
                  $${pl.discountedPrice} ↗
                </button>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- TAB 4: TRADER REVIEWS -->
        <div id="firmTabPanel-reviews" class="hidden bg-cardBase border border-borderSubtle rounded-3xl p-5 sm:p-6 space-y-3">
          <h2 class="font-display font-bold text-white text-lg">Trader Reviews (${firmReviews.length})</h2>
          <div class="space-y-2.5">
            ${firmReviews.length ? firmReviews.map((r) => `
              <div class="p-3.5 rounded-xl bg-slateDeep border border-borderSubtle text-xs">
                <div class="flex items-center justify-between mb-1">
                  <strong class="text-white">${r.author} ${r.verifiedBuyer ? '<span class="text-emeraldBrand font-mono text-[10px]">✓ Verified Buyer</span>' : ''}</strong>
                  <span class="text-amberGold">${'★'.repeat(r.rating)}</span>
                </div>
                <p class="text-gray-300">${r.comment}</p>
              </div>
            `).join('') : '<p class="text-xs text-gray-400">No reviews submitted for this firm yet. Submit one in the Giveaways tab!</p>'}
          </div>
        </div>
      `;
      switchSection('firmDetail');
    }

    // ==================== 10. FOREX NEWS CALENDAR ====================
    function renderForexNews() {
      const body = document.getElementById('forexNewsBody');
      if (!body) return;
      const riskFilter = document.getElementById('newsRiskFilter')?.value || 'ALL';
      const items = riskFilter === 'ALL' ? FOREX_NEWS_EVENTS : FOREX_NEWS_EVENTS.filter((e) => e.risk === riskFilter);

      body.innerHTML = items.map((e) => {
        const badgeClass = e.risk === 'High Risk'
          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
          : e.risk === 'Normal Risk'
          ? 'bg-amberGold/20 text-amberGold border border-amberGold/40'
          : 'bg-emeraldBrand/20 text-emeraldBrand border border-emeraldBrand/40';
        return `
          <tr class="hover:bg-slateDeep/50">
            <td class="p-3 font-mono text-gray-300">${e.time}</td>
            <td class="p-3 font-mono font-bold text-white">${e.currency}</td>
            <td class="p-3"><span class="px-2.5 py-0.5 rounded-lg font-mono text-[10px] font-bold ${badgeClass}">${e.risk}</span></td>
            <td class="p-3 font-semibold text-white">${e.title}</td>
            <td class="p-3 font-mono text-gray-400">${e.forecast} <span class="text-gray-500">(${e.previous})</span></td>
            <td class="p-3 text-gray-300">${e.note}</td>
          </tr>
        `;
      }).join('');
    }

    // ==================== 11. GIVEAWAYS, REVIEWS & REWARDS ====================
    function toggleLowRatingCategory() {
      const rating = Number(document.getElementById('reviewRatingSelect')?.value || 5);
      document.getElementById('lowRatingIssueWrap').classList.toggle('hidden', rating > 3);
    }

    function renderGiveawaySection() {
      const firmSel = document.getElementById('reviewFirmSelect');
      if (firmSel && !firmSel.options.length) {
        firmSel.innerHTML = BASE_FIRMS_PROFILES.map((f) => `<option value="${f.name}">${f.name}</option>`).join('');
      }

      const feed = document.getElementById('publicReviewsFeed');
      if (feed) {
        feed.innerHTML = state.reviews.map((r) => `
          <div class="bg-slateDeep border border-borderSubtle rounded-2xl p-3.5 text-xs space-y-1.5">
            <div class="flex items-center justify-between">
              <div>
                <strong class="text-white">${r.firmName}</strong>
                <span class="text-gray-400 ml-1.5">by ${r.author}</span>
                ${r.verifiedBuyer ? '<span class="ml-1.5 px-1.5 py-0.5 rounded bg-emeraldBrand/20 text-emeraldBrand font-mono text-[10px]">Verified Buyer ✓</span>' : ''}
              </div>
              <span class="text-amberGold">${'★'.repeat(r.rating)}</span>
            </div>
            ${r.issueCategory ? `<span class="inline-block px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 font-mono text-[10px]">Issue: ${r.issueCategory}</span>` : ''}
            <p class="text-gray-300">${r.comment}</p>
          </div>
        `).join('');
      }

      if (state.user) {
        document.getElementById('giveawayRefLink').textContent = `${window.location.origin}/?ref=${state.user.nickname}`;
        document.getElementById('refJoinedCount').textContent = state.user.referralsJoined || 0;
        document.getElementById('refBoughtCount').textContent = state.user.referralsBought || 0;

        let tickets = 0;
        if (state.user.reviewSubmitted) tickets += 2;
        tickets += Math.floor((state.user.referralsJoined || 0) / 3) * 2;
        tickets += (state.user.referralsBought || 0) * 1;
        if (state.user.hasApprovedPurchase) tickets += 5;
        if (state.user.discordVerified) tickets += 1;

        document.getElementById('giveawayTicketCount').textContent = `Active Tickets: ${tickets}`;
        const pct = Math.min(100, Math.max(15, tickets * 12));
        document.getElementById('giveawayBoostBar').style.width = `${pct}%`;
        document.getElementById('giveawayBoostLabel').textContent = tickets >= 8 ? '10x MAX WIN BOOST 🔥' : `${Math.max(1, tickets)}x Boost`;

        if (tickets > 0) {
          document.getElementById('participantCouponBox').classList.remove('hidden');
        }
      }
    }

    function submitGiveawayReview() {
      if (!state.user) {
        openAuthModal();
        return;
      }
      const firmName = document.getElementById('reviewFirmSelect').value;
      const rating = Number(document.getElementById('reviewRatingSelect').value);
      const comment = document.getElementById('reviewCommentInput').value.trim();
      const issueCategory = rating <= 3 ? document.getElementById('reviewIssueCategory').value : '';

      if (!comment) {
        showToast('Please write a short review comment first.', '⚠️');
        return;
      }

      const verifiedBuyer = state.claims.some((c) => c.status === 'Approved' && c.firmName === firmName);
      const newReview = {
        id: `rev-${Date.now()}`,
        firmName,
        author: state.user.nickname,
        rating,
        comment,
        verifiedBuyer,
        issueCategory
      };
      state.reviews.unshift(newReview);
      state.user.reviewSubmitted = true;
      document.getElementById('reviewCommentInput').value = '';
      document.getElementById('step1StatusBadge').textContent = 'Completed ✓';
      saveState();
      savePublicReviewToCloud(newReview);
      renderGiveawaySection();
      showToast('Public review published! +2 Giveaway Tickets added.', '🎉');
    }

    function claimDiscordTicket() {
      if (!state.user) {
        openAuthModal();
        return;
      }
      const handle = document.getElementById('discordUsernameInput').value.trim();
      if (!handle) {
        showToast('Enter your Discord username first.', '⚠️');
        return;
      }
      state.user.discordVerified = true;
      state.user.discordHandle = handle;
      saveState();
      renderGiveawaySection();
      showToast('Discord verified! +1 Bonus Giveaway Ticket unlocked.', '🎮');
    }

    function copyUserRefLink() {
      if (!state.user) {
        openAuthModal();
        return;
      }
      copyTextToClipboard(`${window.location.origin}/?ref=${state.user.nickname}`, 'Referral Link');
    }

    function redeemReward(title, cost) {
      if (!state.user) {
        openAuthModal();
        return;
      }
      if ((state.user.points || 0) < cost) {
        showToast(`You need ${cost} PTS (Current: ${state.user.points || 0} PTS).`, '⚠️');
        return;
      }
      state.user.points -= cost;
      const redemptionEntry = {
        id: `red-${Date.now()}`,
        firmName: title,
        amountUsd: 0,
        orderId: 'REWARD-VOUCHER',
        points: -cost,
        status: 'Approved',
        userNickname: state.user.nickname
      };
      state.claims.unshift(redemptionEntry);
      saveState();
      saveClaimToCloud(redemptionEntry);
      updateHeaderAuthUI();
      showToast(`Redeemed: ${title}! Check your email for voucher.`, '🎁');
    }

    // ==================== 12. SMART CALCULATOR & BEST PICK ====================
    function setCalcMode(mode) {
      calcMode = mode;
      document.getElementById('calcMode-Forex').className = mode === 'Forex'
        ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-emeraldBrand text-obsidian'
        : 'px-3 py-1.5 rounded-lg text-xs font-bold text-gray-300';
      document.getElementById('calcMode-Futures').className = mode === 'Futures'
        ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-emeraldBrand text-obsidian'
        : 'px-3 py-1.5 rounded-lg text-xs font-bold text-gray-300';
      initCalculatorSection();
    }

    function initCalculatorSection() {
      const firmSel = document.getElementById('calcFirmSelect');
      const instSel = document.getElementById('calcInstrument');
      if (!firmSel || !instSel) return;

      const firms = BASE_FIRMS_PROFILES.filter((f) => f.market === calcMode);
      firmSel.innerHTML = firms.map((f) => `<option value="${f.firmSlug}">${f.name}</option>`).join('');

      if (calcMode === 'Forex') {
        document.getElementById('calcSlLabel').textContent = 'Stop Loss (Pips)';
        document.getElementById('calcOutputUnitLabel').textContent = 'Lot Size';
        instSel.innerHTML = `
          <option value="10">EUR/USD ($10/pip)</option>
          <option value="10">GBP/USD ($10/pip)</option>
          <option value="10">XAU/USD Gold ($10/pip)</option>
          <option value="1">NAS100 ($1/pt)</option>
          <option value="1">US30 ($1/pt)</option>
        `;
      } else {
        document.getElementById('calcSlLabel').textContent = 'Stop Loss (Ticks)';
        document.getElementById('calcOutputUnitLabel').textContent = 'Contracts';
        instSel.innerHTML = `
          <option value="0.5">MNQ Micro Nasdaq ($0.50/tick)</option>
          <option value="5">NQ E-mini Nasdaq ($5.00/tick)</option>
          <option value="1.25">MES Micro S&P ($1.25/tick)</option>
          <option value="12.5">ES E-mini S&P ($12.50/tick)</option>
          <option value="1">MGC Micro Gold ($1.00/tick)</option>
          <option value="10">GC Gold ($10.00/tick)</option>
        `;
      }
      calculatePositionAndPick();
    }

    function calculatePositionAndPick() {
      const firmSlug = document.getElementById('calcFirmSelect')?.value;
      const accSize = Number(document.getElementById('calcAccountSize')?.value || 50000);
      const unitVal = Number(document.getElementById('calcInstrument')?.value || 10);
      const riskPct = Number(document.getElementById('calcRiskPct')?.value || 0.5);
      const sl = Math.max(1, Number(document.getElementById('calcStopLoss')?.value || 20));

      const firm = BASE_FIRMS_PROFILES.find((f) => f.firmSlug === firmSlug) || BASE_FIRMS_PROFILES[0];
      const riskUsd = accSize * (riskPct / 100);
      const rewardUsd = riskUsd * 2;

      document.getElementById('calcOutputRiskUsd').textContent = `$${riskUsd.toFixed(0)}`;
      document.getElementById('calcOutputRewardUsd').textContent = `+$${rewardUsd.toFixed(0)}`;

      if (calcMode === 'Forex') {
        const lots = riskUsd / (sl * unitVal);
        document.getElementById('calcOutputSize').textContent = `${lots.toFixed(2)} Lots`;
      } else {
        const contracts = Math.max(1, Math.floor(riskUsd / (sl * unitVal)));
        document.getElementById('calcOutputSize').textContent = `${contracts} Contracts`;
      }

      const dailyLimitUsd = firm.dailyLossPct > 0 ? accSize * (firm.dailyLossPct / 100) : accSize * 0.04;
      const pctOfDaily = ((riskUsd / dailyLimitUsd) * 100).toFixed(0);
      const isSafe = Number(pctOfDaily) <= 50;

      const guardBox = document.getElementById('calcRuleGuardBox');
      if (guardBox) {
        guardBox.className = isSafe
          ? 'p-3.5 rounded-xl bg-emeraldBrand/10 border border-emeraldBrand/40 text-xs text-gray-200'
          : 'p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200';
        guardBox.innerHTML = isSafe
          ? `<strong>✓ Safe Rule Compliance:</strong> Your $${riskUsd.toFixed(0)} risk uses <strong>${pctOfDaily}%</strong> of ${firm.name}'s estimated $${dailyLimitUsd.toFixed(0)} daily loss limit.`
          : `<strong>⚠️ High Drawdown Warning:</strong> Your $${riskUsd.toFixed(0)} risk consumes <strong>${pctOfDaily}%</strong> of ${firm.name}'s estimated $${dailyLimitUsd.toFixed(0)} daily limit. Consider lowering risk to 0.5%.`;
      }

      const bestPickPlan = ALL_PLANS.find((p) => p.market === calcMode && p.isFeaturedDeal) || ALL_PLANS[0];
      const pickBox = document.getElementById('calcBestPickBox');
      if (pickBox && bestPickPlan) {
        pickBox.innerHTML = `
          <div>
            <span class="text-[10px] font-mono uppercase text-amberGold font-bold block">#1 BEST CHOICE PICK (${calcMode.toUpperCase()})</span>
            <strong class="text-white text-sm">${bestPickPlan.name} — $${bestPickPlan.accountSize.toLocaleString()} (${bestPickPlan.steps})</strong>
            <span class="text-[11px] text-gray-400 block">${bestPickPlan.drawdownType} • Split ${bestPickPlan.profitSplit}</span>
          </div>
          <button onclick="openPartnerRedirect('${bestPickPlan.id}')" class="px-4 py-2 rounded-xl bg-amberGold text-obsidian font-extrabold text-xs shrink-0">
            Get Deal ($${bestPickPlan.discountedPrice}) ↗
          </button>
        `;
      }
    }

    // ==================== 13. WALLET, GOOGLE AUTH & REDIRECT ====================
    function openAuthModal() {
      document.getElementById('authModal').classList.remove('hidden');
    }

    function closeModal(id) {
      document.getElementById(id).classList.add('hidden');
    }

    async function signInWithFirebaseGoogle() {
      if (firebaseReady && auth) {
        try {
          const provider = new GoogleAuthProvider();
          const result = await signInWithPopup(auth, provider);
          const gUser = result.user;
          const userDocRef = doc(db, 'artifacts', appId, 'users', gUser.uid, 'profile', 'main');
          const snap = await getDoc(userDocRef);
          if (snap.exists()) {
            state.user = snap.data();
            updateHeaderAuthUI();
            closeModal('authModal');
            renderBestDeals();
            showToast(`Welcome back @${state.user.nickname}!`, '✓');
            return;
          }
          const parts = (gUser.displayName || 'Trader Member').split(' ');
          selectSimulatedGoogle(parts[0] || 'Trader', parts.slice(1).join(' ') || 'Member', gUser.email || '', state.userCountry);
          return;
        } catch (err) {
          console.warn('Google popup fallback:', err.message);
        }
      }
      document.getElementById('googleAccountOptions').classList.remove('hidden');
    }

    function selectSimulatedGoogle(first, last, email, country) {
      document.getElementById('regFirstName').value = first;
      document.getElementById('regLastName').value = last;
      document.getElementById('regEmail').value = email;
      document.getElementById('regCountry').value = country;
      document.getElementById('googleChooserStep').classList.add('hidden');
      document.getElementById('profileSetupStep').classList.remove('hidden');
    }

    function useCustomGoogleEmail() {
      const email = document.getElementById('customGoogleEmail').value.trim();
      if (!email || !email.includes('@')) {
        showToast('Enter a valid Gmail address.', '⚠️');
        return;
      }
      const prefix = email.split('@')[0].replace(/[^a-zA-Z]/g, '') || 'Trader';
      selectSimulatedGoogle(prefix.charAt(0).toUpperCase() + prefix.slice(1), 'Member', email, state.userCountry);
    }

    function completeUserRegistration() {
      const firstName = document.getElementById('regFirstName').value.trim();
      const lastName = document.getElementById('regLastName').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const country = document.getElementById('regCountry').value;
      const nickname = document.getElementById('regNickname').value.trim().toUpperCase();
      const refBy = document.getElementById('regRefBy').value.trim().toUpperCase();

      if (!firstName || !email || !/^[A-Z0-9]{3,16}$/.test(nickname)) {
        showToast('Nickname must be 3–16 alphanumeric characters (A–Z, 0–9 only).', '⚠️');
        return;
      }
      if (state.registeredNicknames.includes(nickname)) {
        showToast('Nickname already taken. Choose another unique one.', '⚠️');
        return;
      }

      state.registeredNicknames.push(nickname);
      state.userCountry = country;
      document.getElementById('userCountrySelect').value = country;
      state.user = {
        firstName,
        lastName,
        email,
        country,
        nickname,
        referredBy: refBy,
        points: 25, // Welcome bonus
        referralsJoined: 0,
        referralsBought: 0,
        reviewSubmitted: false,
        hasApprovedPurchase: false,
        discordVerified: false
      };

      saveState();
      savePublicCloudSettings();
      updateHeaderAuthUI();
      closeModal('authModal');
      renderBestDeals();
      showToast(`Welcome ${firstName}! Permanent Nickname @${nickname} locked (+25 Welcome PTS).`, '🎉');
    }

    function updateHeaderAuthUI() {
      const loggedInBox = document.getElementById('loggedInActions');
      const authBtn = document.getElementById('authHeaderBtn');
      const discordBtn = document.getElementById('headerDiscordBtn');
      if (discordBtn) discordBtn.href = state.discordUrl;

      if (state.user) {
        loggedInBox.classList.remove('hidden');
        loggedInBox.classList.add('flex');
        document.getElementById('headerPointsBadge').textContent = state.user.points || 0;
        authBtn.textContent = `@${state.user.nickname}`;
        authBtn.onclick = () => switchSection('wallet');
      } else {
        loggedInBox.classList.add('hidden');
        loggedInBox.classList.remove('flex');
        authBtn.textContent = 'Sign In with Google';
        authBtn.onclick = openAuthModal;
      }
    }

    function renderWalletSection() {
      const claimSel = document.getElementById('claimFirmSelect');
      if (claimSel && !claimSel.options.length) {
        claimSel.innerHTML = BASE_FIRMS_PROFILES.map((f) => `<option value="${f.name}">${f.name}</option>`).join('');
      }
      if (!state.user) return;
      document.getElementById('walletUserTitle').textContent = `${state.user.firstName} ${state.user.lastName} (@${state.user.nickname})`;
      document.getElementById('walletUserMeta').textContent = `${state.user.email} • ${state.user.country} • Referral Code: ${state.user.nickname}`;
      document.getElementById('walletPointsTotal').textContent = `${state.user.points || 0} PTS`;

      const list = document.getElementById('walletClaimsList');
      if (state.claims.length) {
        list.innerHTML = state.claims.map((c) => `
          <div class="p-3 rounded-xl bg-slateDeep border border-borderSubtle flex items-center justify-between">
            <div>
              <strong class="text-white block">${c.firmName} (${c.orderId})</strong>
              <span class="text-[11px] text-gray-400">Status: ${c.status}</span>
            </div>
            <strong class="font-mono ${c.points >= 0 ? 'text-emeraldBrand' : 'text-amberGold'}">${c.points >= 0 ? '+' : ''}${c.points} PTS</strong>
          </div>
        `).join('');
      }
    }

    function submitPurchaseClaim() {
      if (!state.user) {
        openAuthModal();
        return;
      }
      const firmName = document.getElementById('claimFirmSelect').value;
      const amountUsd = Number(document.getElementById('claimAmountInput').value);
      const orderId = document.getElementById('claimOrderIdInput').value.trim();
      if (!amountUsd || amountUsd <= 0 || !orderId) {
        showToast('Enter valid USD amount and Order ID.', '⚠️');
        return;
      }
      const pts = Number((amountUsd * 0.5).toFixed(1));
      const newClaim = {
        id: `clm-${Date.now()}`,
        firmName,
        amountUsd,
        orderId,
        points: pts,
        status: 'Pending Admin Verification',
        userNickname: state.user.nickname,
        userUid: currentAuthUid || ''
      };
      state.claims.unshift(newClaim);
      document.getElementById('claimAmountInput').value = '';
      document.getElementById('claimOrderIdInput').value = '';
      saveState();
      saveClaimToCloud(newClaim);
      renderWalletSection();
      showToast(`Claim submitted for +${pts} PTS!`, '✓');
    }

    function openPartnerRedirect(planId) {
      const plan = ALL_PLANS.find((p) => p.id === planId);
      if (!plan) return;
      currentRedirectPlan = plan;
      const hasPartnerPromo = plan.maxDiscountPct > 0 && plan.couponCode !== 'DIRECT DEAL';
      document.getElementById('redirectFirmTitle').textContent = `${plan.name} — $${plan.accountSize.toLocaleString()} (${plan.steps})`;
      document.getElementById('redirectDomainText').textContent = plan.domain;
      document.getElementById('redirectPointsText').textContent = `+${(plan.discountedPrice * 0.5).toFixed(1)} PTS`;
      document.getElementById('redirectCouponLabel').textContent = hasPartnerPromo ? 'PARTNER PROMO CODE' : 'OFFER STATUS';
      document.getElementById('redirectCouponText').textContent = plan.couponCode;
      document.getElementById('redirectCopyBtn').classList.toggle('hidden', !hasPartnerPromo);
      document.getElementById('redirectContinueAnchor').href = plan.affiliateUrl;
      document.getElementById('partnerRedirectModal').classList.remove('hidden');
    }

    function copyRedirectCoupon() {
      if (currentRedirectPlan) {
        copyTextToClipboard(currentRedirectPlan.couponCode, 'Partner Code');
      }
    }

    // ==================== 14. PIN-PROTECTED ADMIN CMS ====================
    function promptAdminPortal() {
      const pin = window.prompt('Enter FUNDATRIX Admin PIN:');
      if (pin === state.adminPin) {
        switchSection('admin');
      } else if (pin !== null) {
        showToast('Invalid Admin PIN.', '✕');
      }
    }

    function loadAdminFirmEditor() {
      const slug = document.getElementById('adminFirmSelect')?.value;
      const base = BASE_FIRMS_PROFILES.find((f) => f.firmSlug === slug);
      if (!base) return;
      const ov = (state.firmOverrides || {})[slug] || {};
      document.getElementById('adminFirmCodeInput').value = ov.couponCode || base.couponCode;
      document.getElementById('adminFirmDiscountInput').value = ov.maxDiscountPct !== undefined ? ov.maxDiscountPct : base.maxDiscountPct;
      document.getElementById('adminFirmUrlInput').value = ov.affiliateUrl || base.affiliateUrl;
      document.getElementById('adminFirmHeadlineInput').value = ov.bestDealHeadline || base.bestDealHeadline;
    }

    function saveAdminFirmEditor() {
      const slug = document.getElementById('adminFirmSelect')?.value;
      if (!slug) return;
      const code = (document.getElementById('adminFirmCodeInput').value.trim() || 'DIRECT DEAL').toUpperCase();
      const discount = Math.max(0, Math.min(90, Number(document.getElementById('adminFirmDiscountInput').value || 0)));
      const url = document.getElementById('adminFirmUrlInput').value.trim();
      const headline = document.getElementById('adminFirmHeadlineInput').value.trim();

      state.firmOverrides = state.firmOverrides || {};
      state.firmOverrides[slug] = {
        couponCode: code,
        maxDiscountPct: discount,
        affiliateUrl: url,
        bestDealHeadline: headline
      };
      applyFirmOverridesToCatalog();
      saveState();
      savePublicCloudSettings();
      renderBestDeals();
      renderCompareTables();
      showToast('Firm deal, code & link published live!', '✓');
    }

    function resetAdminFirmOverride() {
      const slug = document.getElementById('adminFirmSelect')?.value;
      if (!slug || !state.firmOverrides) return;
      delete state.firmOverrides[slug];
      applyFirmOverridesToCatalog();
      saveState();
      savePublicCloudSettings();
      loadAdminFirmEditor();
      renderBestDeals();
      renderCompareTables();
      showToast('Reset firm to default direct offer.', '↺');
    }

    function renderAdminSection() {
      const firmSel = document.getElementById('adminFirmSelect');
      if (firmSel && !firmSel.options.length) {
        firmSel.innerHTML = BASE_FIRMS_PROFILES.map((f) => `<option value="${f.firmSlug}">${f.name} (${f.market})</option>`).join('');
      }
      loadAdminFirmEditor();
      document.getElementById('adminDiscordUrlInput').value = state.discordUrl;
      document.getElementById('adminPinInput').value = state.adminPin;

      const queueEl = document.getElementById('adminClaimsQueue');
      if (queueEl) {
        queueEl.innerHTML = state.claims.length
          ? state.claims.map((c) => `
              <div class="p-3 rounded-xl bg-slateDeep border border-borderSubtle flex items-center justify-between gap-2">
                <div>
                  <strong class="text-white block">${c.firmName} • $${c.amountUsd} (${c.orderId})</strong>
                  <span class="text-[11px] text-gray-400">User: @${c.userNickname || 'Member'} • +${c.points} PTS • ${c.status}</span>
                </div>
                ${c.status !== 'Approved'
                  ? `<button onclick="approveAdminClaim('${c.id}')" class="px-3 py-1.5 rounded-lg bg-emeraldBrand text-obsidian font-bold text-xs">Approve</button>`
                  : `<span class="text-emeraldBrand font-mono text-[11px]">Approved ✓</span>`
                }
              </div>
            `).join('')
          : '<p class="text-gray-400">No purchase claims in queue.</p>';
      }
    }

    async function approveAdminClaim(claimId) {
      const claim = state.claims.find((c) => c.id === claimId);
      if (!claim) return;
      claim.status = 'Approved';
      if (state.user && (!claim.userNickname || claim.userNickname === state.user.nickname)) {
        state.user.points = Number(((state.user.points || 0) + claim.points).toFixed(1));
        state.user.hasApprovedPurchase = true;
      }
      if (firebaseReady && db && auth?.currentUser && claim.userUid) {
        try {
          const targetRef = doc(db, 'artifacts', appId, 'users', claim.userUid, 'profile', 'main');
          const targetSnap = await getDoc(targetRef);
          if (targetSnap.exists()) {
            const targetData = targetSnap.data();
            await setDoc(targetRef, {
              points: Number(((targetData.points || 0) + claim.points).toFixed(1)),
              hasApprovedPurchase: true
            }, { merge: true });
          }
        } catch (err) {
          console.warn('Credit user cloud points:', err.message);
        }
      }
      saveState();
      saveClaimToCloud(claim);
      updateHeaderAuthUI();
      renderAdminSection();
      showToast('Claim approved & points credited!', '✓');
    }

    function saveAdminSettings() {
      const url = document.getElementById('adminDiscordUrlInput').value.trim();
      const newPin = document.getElementById('adminPinInput').value.trim();
      if (url) state.discordUrl = url;
      if (newPin && newPin.length >= 4) state.adminPin = newPin;
      saveState();
      savePublicCloudSettings();
      updateHeaderAuthUI();
      showToast('Admin settings saved.', '✓');
    }

    function exportAdminJson() {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'fundatrix-backup.json';
      a.click();
    }

    function importAdminJson(event) {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          state = { ...state, ...JSON.parse(e.target.result) };
          applyFirmOverridesToCatalog();
          saveState();
          savePublicCloudSettings();
          updateHeaderAuthUI();
          setActiveMarket(state.activeMarket);
          showToast('Backup imported successfully.', '✓');
        } catch (err) {
          showToast('Invalid JSON file.', '✕');
        }
      };
      reader.readAsText(file);
    }

    // Expose functions to global window for inline HTML handlers
    Object.assign(window, {
      setActiveMarket,
      switchSection,
      changeUserCountry,
      renderBestDeals,
      toggleFavouriteFirm,
      openFirmDetailPage,
      switchFirmDetailTab,
      openPartnerRedirect,
      copyRedirectCoupon,
      copyTextToClipboard,
      resetCompareFilters,
      renderCompareTables,
      togglePlanCompareSelection,
      clearCompareSelection,
      openCompareDrawer,
      renderRankingsSection,
      syncRulesFirmDropdown,
      renderPropFirmRules,
      renderForexNews,
      toggleLowRatingCategory,
      submitGiveawayReview,
      claimDiscordTicket,
      copyUserRefLink,
      redeemReward,
      setCalcMode,
      calculatePositionAndPick,
      openAuthModal,
      closeModal,
      signInWithFirebaseGoogle,
      useCustomGoogleEmail,
      completeUserRegistration,
      submitPurchaseClaim,
      promptAdminPortal,
      loadAdminFirmEditor,
      saveAdminFirmEditor,
      resetAdminFirmOverride,
      approveAdminClaim,
      saveAdminSettings,
      exportAdminJson,
      importAdminJson
    });

    // ==================== 15. INITIALIZE ON LOAD ====================
    
async function startApp() {
  applyFirmOverridesToCatalog();
  const params = new URLSearchParams(window.location.search);
  const refParam = params.get("ref");
  const refInput = document.getElementById("regRefBy");
  if (refParam && refInput) refInput.value = refParam.toUpperCase();
  const countrySel = document.getElementById("userCountrySelect");
  if (countrySel) countrySel.value = state.userCountry;
  updateHeaderAuthUI();
  setActiveMarket(state.activeMarket || "Forex");
  renderForexNews();
  initCalculatorSection();
  await initFirebaseCloud();
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startApp);
} else {
  startApp();
}
