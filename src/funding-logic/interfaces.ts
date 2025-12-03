//Lighter

export interface LighterApiResponseInfo {
    code: number,
    funding_rates: Array<LighterFundingRate>
};

export interface LighterFundingRate { 
    market_id: number,
    exchange: string,
    symbol: string,
    rate: number,
};

export interface LighterTokensResult {
    name: string,
    funding: string,
    exchangeOfFunding: string,
};

// HyperLiquid

export interface HyperLiquidAxiousRequest {
    method: string,
    url: string,
    headers: object,
    type: string,
};

export interface HyperLiquidApiInfo { 
    name: string,
    maxLeverage: number,
};

export interface HyperLiquidApiData{
    dayNtlVlm: number,
    funding: number,
}; 

export interface HyperLiquidUNiverseWrapper {
    universe: HyperLiquidApiInfo[],
}

export type HyperLiquidApiResponse = [
    HyperLiquidUNiverseWrapper,
    HyperLiquidApiData[]
];

export interface HyperLiquidResultTokensInfo {
    name: string,
    funding: string, 
    exchangeOfFunding: string
    dayValue: string,
    leverage: number,
}

// ByBit

export interface BybitAndOKXInput { // Okx and Bybit INPUT 
    name: string,
    funding: string,
    exchangeOfFunding: string,
    dayValue?: string,
    leverage?: number,
};

export interface BybitListBaseCoin { 
    baseCoin: string,
}

export interface BybitApiResponseResult {
    list: BybitListBaseCoin[];
};

export interface BybitApiResponse {
    retCode: number,
    result: BybitApiResponseResult,
};

export interface BybitAndOkxTokenResult { // Okx and Bybit RESULT 
    name: string,
    funding: string,
    exchangeOfFunding: string,
    exchangeOfSpot: string,
    dayValue: string | null, 
    leverage: number | null, 
};

// OKX

export interface OxkApiResponse {
    code: string,
    msg?: string,
    data: OxkDataFromApi[],
}

export interface OxkDataFromApi {
    baseCcy: string,
}