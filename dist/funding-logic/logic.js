"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.lighterFunding = lighterFunding;
exports.hyperLiquidFunding = hyperLiquidFunding;
exports.checkTokenOnOKX = checkTokenOnOKX;
exports.checkTokenOnByBit = checkTokenOnByBit;
const axios_1 = __importDefault(require("axios"));
async function lighterFunding() {
    const options = {
        method: "GET",
        url: 'https://mainnet.zklighter.elliot.ai/api/v1/funding-rates',
        headers: {
            accept: "application/json"
        }
    };
    try {
        const response = await axios_1.default.request(options);
        const result = response.data;
        const resultFundingRate = result.funding_rates;
        let tokenOnLighter = [];
        for (let i = 0; i < resultFundingRate.length; i++) {
            const currentToken = resultFundingRate[i];
            let funding = currentToken.rate;
            if (funding < 0) {
                funding *= -1;
            }
            if (funding > 0.00125 && currentToken.exchange === "lighter") { //фандинг что выводится в консоли это за 8 часов
                //  0.2 == 0.002 
                tokenOnLighter.push({
                    name: currentToken.symbol,
                    funding: String(currentToken.rate),
                    exchangeOfFunding: currentToken.exchange,
                });
            }
        }
        return tokenOnLighter;
    }
    catch (error) {
        console.error(`Произошла ошибка при получении фандинга на Lighter. Ошибка:`, error);
        return [];
    }
}
;
async function hyperLiquidFunding() {
    const options = {
        method: "POST",
        url: "https://api.hyperliquid.xyz/info",
        headers: { accept: 'application/json' },
        data: { type: "metaAndAssetCtxs" }
    };
    let resultTokens = [];
    try {
        const response = await axios_1.default.request(options);
        const result = response.data;
        const tokenNames = result[0].universe;
        const infa = result[1];
        for (let i = 0; i < infa.length; i++) {
            const fund = infa[i].funding;
            let checkFunding = Number(infa[i].funding);
            if (checkFunding < 0) {
                checkFunding *= -1;
            }
            if (checkFunding > 0.00125) {
                const token = {
                    name: tokenNames[i].name,
                    funding: String(infa[i].funding),
                    exchangeOfFunding: "hyperliquid",
                    dayValue: String(infa[i].dayNtlVlm),
                    leverage: tokenNames[i].maxLeverage,
                };
                console.log("token:", token);
                resultTokens.push(token);
            }
        }
        ;
    }
    catch (error) {
        console.error(`Произошла ошибка при получении фандинга с HyperLiquid. Ошибка:`, error);
    }
    ;
    return resultTokens;
}
async function checkTokenOnOKX(tokens) {
    const tokenNames = tokens.map(token => token.name);
    let resultTokenInfoForBot = [];
    try {
        for (let i = 0; i < tokenNames.length; i++) {
            const options = {
                method: "GET",
                url: `https://okx.com/api/v5/public/instruments?instType=SPOT&baseCcy=${tokenNames[i]}`,
                headers: {
                    accept: 'application/json'
                }
            };
            const response = await axios_1.default.request(options);
            const data = response.data;
            if (data.code !== '0') {
                console.warn(`OKX API error for token ${tokenNames[i]}: ${data.msg}`);
                continue;
            }
            if (data.data && data.data.length > 0) {
                const hasMatch = data.data.some(inst => inst.baseCcy === tokenNames[i]);
                if (hasMatch === true) {
                    resultTokenInfoForBot.push({
                        name: tokens[i].name,
                        funding: tokens[i].funding,
                        exchangeOfFunding: tokens[i].exchangeOfFunding,
                        exchangeOfSpot: "okx",
                        dayValue: tokens[i].dayValue ?? null,
                        leverage: tokens[i].leverage ?? null,
                    });
                }
            }
        }
        if (resultTokenInfoForBot.length > 0) {
            return resultTokenInfoForBot;
        }
        ;
        return [];
    }
    catch (error) {
        console.error("Не удалось получить/сравнить токена на бирже OKX:", error);
        return null;
    }
}
;
async function checkTokenOnByBit(tokens) {
    const tokenNames = tokens.map(token => token.name);
    let resultTokenInfoForBot = [];
    try {
        for (let i = 0; i < tokenNames.length; i++) {
            const fullName = `${tokenNames[i]}USDT`;
            const options = {
                method: "GET",
                url: `https://api.bybit.com/v5/market/instruments-info?category=spot&symbol=${fullName}`,
                headers: {
                    accept: "application/json"
                },
            };
            const response = await axios_1.default.request(options);
            const dataFromApi = response.data;
            let baseCoinApi = "";
            if (dataFromApi.retCode === 0 && dataFromApi.result?.list?.length > 0) {
                baseCoinApi = dataFromApi.result.list[0].baseCoin;
            }
            if (dataFromApi.result && baseCoinApi === tokenNames[i]) {
                resultTokenInfoForBot.push({
                    name: tokens[i].name,
                    funding: tokens[i].funding,
                    exchangeOfFunding: tokens[i].exchangeOfFunding,
                    exchangeOfSpot: "bybit",
                    dayValue: tokens[i].dayValue ?? null,
                    leverage: tokens[i].leverage ?? null,
                });
            }
        }
        if (resultTokenInfoForBot.length > 0) {
            return resultTokenInfoForBot;
        }
        ;
        return [];
    }
    catch (error) {
        console.error(`Произошла ошибка при проверке токен на БАЙБИТЕ: `, error);
        return null;
    }
}
async function main() {
    const hyper = await hyperLiquidFunding();
}
main();
