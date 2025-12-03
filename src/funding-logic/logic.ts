import axios, { AxiosResponse } from "axios";
import { AxiosRequestConfig } from "axios";
import { LighterApiResponseInfo, LighterFundingRate, LighterTokensResult, HyperLiquidAxiousRequest,
    HyperLiquidApiResponse, HyperLiquidUNiverseWrapper, HyperLiquidApiInfo, HyperLiquidApiData,
    HyperLiquidResultTokensInfo, BybitAndOKXInput, BybitApiResponse, BybitApiResponseResult,
    OxkApiResponse, OxkDataFromApi, BybitAndOkxTokenResult,
} from "./interfaces";

export async function lighterFunding()  {

    const options: AxiosRequestConfig = { 
        method: "GET",
        url: 'https://mainnet.zklighter.elliot.ai/api/v1/funding-rates',
        headers: {
            accept: "application/json"
        }
    };
    
    try {  
    const response: AxiosResponse<LighterApiResponseInfo> = await axios.request(options);
    const result: LighterApiResponseInfo = response.data;
    const resultFundingRate: LighterFundingRate[] = result.funding_rates;
    let tokenOnLighter: Array<LighterTokensResult> = [];

    for (let i = 0; i < resultFundingRate.length; i++) {
        const currentToken:LighterFundingRate = resultFundingRate[i];
        let funding: number = currentToken.rate;
        if(funding < 0 ) {
            funding *= -1;
        }
        if(funding > 0.00125 && currentToken.exchange === "lighter") { //фандинг что выводится в консоли это за 8 часов
                                                                    //  0.2 == 0.002 
            tokenOnLighter.push({
                name: currentToken.symbol,
                funding: String(currentToken.rate),
                exchangeOfFunding: currentToken.exchange,
            })
        }
    }
    return tokenOnLighter;
    } catch (error) {
        console.error(`Произошла ошибка при получении фандинга на Lighter. Ошибка:`, error);
        return [];
    }
    };

export async function hyperLiquidFunding() { // 0.1 === 0.001(консоль)

    const options: AxiosRequestConfig = {
    method: "POST",
    url: "https://api.hyperliquid.xyz/info",
    headers: { accept: 'application/json' },
    data: { type: "metaAndAssetCtxs" } 
}

    let resultTokens: Array<HyperLiquidResultTokensInfo> = [];

    try {
    const response: AxiosResponse<HyperLiquidApiResponse> = await axios.request(options);
    const result: HyperLiquidApiResponse = response.data;
    const tokenNames:HyperLiquidApiInfo[] = result[0].universe;
    const infa: HyperLiquidApiData[] = result[1];

    for (let i = 0; i < infa.length; i++) {
        const fund = infa[i].funding; 
        let checkFunding:number  = Number(infa[i].funding);
        if (checkFunding < 0) {
        checkFunding *= -1;
        }
        
        if(checkFunding > 0.00125) {
            const token: HyperLiquidResultTokensInfo = {
            name: tokenNames[i].name,
            funding:  String(infa[i].funding),
            exchangeOfFunding: "hyperliquid",
            dayValue: String(infa[i].dayNtlVlm),
            leverage: tokenNames[i].maxLeverage,
        }; 
        console.log("token:",token)
        resultTokens.push(token);
        }
    };
    } catch (error) {
        console.error(`Произошла ошибка при получении фандинга с HyperLiquid. Ошибка:`, error)
    };
    return resultTokens;
}

export async function checkTokenOnOKX(tokens: BybitAndOKXInput[]): Promise<BybitAndOkxTokenResult[] | null> {
    const tokenNames: Array<string> = tokens.map(token => token.name);
    let resultTokenInfoForBot: BybitAndOkxTokenResult[] = [];

    try {
    
    for(let i = 0; i < tokenNames.length; i++) {
        const options = { 
            method: "GET",
            url: `https://okx.com/api/v5/public/instruments?instType=SPOT&baseCcy=${tokenNames[i]}`,
            headers: {
                accept: 'application/json'
            }
        };

    const response: AxiosResponse = await axios.request(options);
    const data: OxkApiResponse= response.data;
    
    if (data.code !== '0') { 
    console.warn(`OKX API error for token ${tokenNames[i]}: ${data.msg}`);
    continue;
    }

     if (data.data && data.data.length > 0) {
        const hasMatch = data.data.some(inst => inst.baseCcy === tokenNames[i]);
        if(hasMatch === true) { 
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
    if(resultTokenInfoForBot.length >  0) {
            return resultTokenInfoForBot
        };
        return [];
} catch (error) {
    console.error("Не удалось получить/сравнить токена на бирже OKX:", error);
    return null;
}
};

export async function checkTokenOnByBit(tokens: BybitAndOKXInput[]): Promise<BybitAndOkxTokenResult[] | null> {
    const tokenNames: Array<string> = tokens.map(token => token.name);
    let resultTokenInfoForBot: BybitAndOkxTokenResult[] = [];

    try {

        for(let i = 0; i < tokenNames.length; i++) {
            const fullName: string = `${tokenNames[i]}USDT`;

            const options: object = {
                method: "GET",
                url: `https://api.bybit.com/v5/market/instruments-info?category=spot&symbol=${fullName}`,
                headers: {
                    accept: "application/json"
                },
            }

            const response: AxiosResponse = await axios.request(options);
            const dataFromApi: BybitApiResponse = response.data;
            let baseCoinApi: string = "";

            if(dataFromApi.retCode === 0 && dataFromApi.result?.list?.length > 0) {
            baseCoinApi = dataFromApi.result.list[0].baseCoin
            }

            if(dataFromApi.result && baseCoinApi === tokenNames[i] ) { 
                resultTokenInfoForBot.push({
                        name: tokens[i].name, 
                        funding: tokens[i].funding,
                        exchangeOfFunding: tokens[i].exchangeOfFunding,
                        exchangeOfSpot: "bybit",
                        dayValue: tokens[i].dayValue ?? null,
                        leverage: tokens[i].leverage ?? null,
            })
        }
    }
        if(resultTokenInfoForBot.length >  0) {
            return resultTokenInfoForBot
        };
        return [];
    } catch (error) { 
        console.error(`Произошла ошибка при проверке токен на БАЙБИТЕ: `, error);
        return null;
    }
    
}


async function main() {
    const hyper = await hyperLiquidFunding();
    
}

main();
