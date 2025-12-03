import { lighterFunding, hyperLiquidFunding, checkTokenOnByBit, checkTokenOnOKX } from "./logic";

export async function mainLogic() { 

    const tokensFromLighter = await lighterFunding();
    const tokensFromHyperLiquid = await hyperLiquidFunding();
    console.log("HYPER:", tokensFromHyperLiquid)

    //check tokens on Bybit and OXK

    const lighterTokensOnBybit = await checkTokenOnByBit(tokensFromLighter);
    const hyperLiquidOnBybit = await checkTokenOnByBit(tokensFromHyperLiquid);
    console.log("HYPERLIQUID BYBIT : ", hyperLiquidOnBybit)

    const lighterTokensOnOkx = await checkTokenOnOKX(tokensFromLighter);
    const hyperliquidOnOkx = await checkTokenOnOKX(tokensFromHyperLiquid);
    console.log("HYPERLIQUID OKX : ", hyperliquidOnOkx)


    //FINAL Array of Lighter Coins
   if(lighterTokensOnBybit !== null && lighterTokensOnOkx !== null) {
    const okxTokenNames = new Set(lighterTokensOnOkx.map(token => token.name));
    for (let tokenFromBybit of lighterTokensOnBybit){ 
        if (okxTokenNames.has(tokenFromBybit.name)) {
            tokenFromBybit.exchangeOfSpot = "two";
        }
    }
   }
   const finalLighterTokens = lighterTokensOnBybit;

   //FINAL Array of Hyper Liquid Coins
   if(hyperLiquidOnBybit !== null && hyperliquidOnOkx !== null) {
    const okxTokenNames = new Set(hyperliquidOnOkx.map(token => token.name));
    for (let tokenFromBybit of hyperLiquidOnBybit){ 
        if (okxTokenNames.has(tokenFromBybit.name)) {
            tokenFromBybit.exchangeOfSpot = "two";
        }
    }
   }
   const finalHyperLiquidTokens = hyperLiquidOnBybit;
   
   const finalResult = [...(finalLighterTokens ?? []), ...(finalHyperLiquidTokens ?? [])];
   console.log(finalResult);

   return finalResult;
};

mainLogic();