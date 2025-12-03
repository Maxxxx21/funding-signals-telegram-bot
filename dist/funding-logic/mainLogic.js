"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mainLogic = mainLogic;
const logic_1 = require("./logic");
async function mainLogic() {
    const tokensFromLighter = await (0, logic_1.lighterFunding)();
    const tokensFromHyperLiquid = await (0, logic_1.hyperLiquidFunding)();
    console.log("HYPER:", tokensFromHyperLiquid);
    //check tokens on Bybit and OXK
    const lighterTokensOnBybit = await (0, logic_1.checkTokenOnByBit)(tokensFromLighter);
    const hyperLiquidOnBybit = await (0, logic_1.checkTokenOnByBit)(tokensFromHyperLiquid);
    console.log("HYPERLIQUID BYBIT : ", hyperLiquidOnBybit);
    const lighterTokensOnOkx = await (0, logic_1.checkTokenOnOKX)(tokensFromLighter);
    const hyperliquidOnOkx = await (0, logic_1.checkTokenOnOKX)(tokensFromHyperLiquid);
    console.log("HYPERLIQUID OKX : ", hyperliquidOnOkx);
    //FINAL Array of Lighter Coins
    if (lighterTokensOnBybit !== null && lighterTokensOnOkx !== null) {
        const okxTokenNames = new Set(lighterTokensOnOkx.map(token => token.name));
        for (let tokenFromBybit of lighterTokensOnBybit) {
            if (okxTokenNames.has(tokenFromBybit.name)) {
                tokenFromBybit.exchangeOfSpot = "two";
            }
        }
    }
    const finalLighterTokens = lighterTokensOnBybit;
    //FINAL Array of Hyper Liquid Coins
    if (hyperLiquidOnBybit !== null && hyperliquidOnOkx !== null) {
        const okxTokenNames = new Set(hyperliquidOnOkx.map(token => token.name));
        for (let tokenFromBybit of hyperLiquidOnBybit) {
            if (okxTokenNames.has(tokenFromBybit.name)) {
                tokenFromBybit.exchangeOfSpot = "two";
            }
        }
    }
    const finalHyperLiquidTokens = hyperLiquidOnBybit;
    const finalResult = [...(finalLighterTokens ?? []), ...(finalHyperLiquidTokens ?? [])];
    console.log(finalResult);
    return finalResult;
}
;
mainLogic();
