"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mainScene = void 0;
const telegraf_1 = require("telegraf");
const mainLogic_1 = require("../../funding-logic/mainLogic");
exports.mainScene = new telegraf_1.Scenes.BaseScene("mainScene");
exports.mainScene.enter(async (ctx) => {
    const tokens = await (0, mainLogic_1.mainLogic)();
    let messages = [];
    if (tokens.length === 0) {
        await ctx.reply("В данный момент нет подходящих токенов.");
        return ctx.scene.leave();
    }
    for (let token of tokens) {
        // messages 
        let messageFunding = "";
        let messageSpotExchange = "";
        let messageOfExhangeFunding = "";
        // URLs
        const lighterUrl = `https://app.lighter.xyz/trade/${token.name}`;
        const hyperliquidUrl = `https://app.hyperliquid.xyz/trade/${token.name}`;
        const OkxUrl = `https://www.okx.com/trade-spot/${token.name.toLowerCase()}-usdt`;
        const bybitUrl = `https://www.bybit.com/en/trade/spot/${token.name}/USDT`;
        // funding procemessage +=ssing
        const fundingNumber = parseFloat(token.funding) * 100;
        const escapedFundingValue = fundingNumber.toFixed(4).replace(/\./g, '\\.');
        const fundingColor = fundingNumber < 0 ? '🔴' : '🟩';
        const action = fundingNumber < 0 ? '↗️ОТКРЫВАЕМ ЛОНГ↗️' : `↘️ОТКРЫВАЕМ ШОРТ↘️`;
        messageFunding = `*FUNDING:* ${fundingColor} \`${escapedFundingValue}\\%\`\n${action}`;
        //funding exchange procesing
        const fundingExchange = token.exchangeOfFunding;
        if (fundingExchange === "lighter") {
            messageOfExhangeFunding = `[🕯LIGHTER](${lighterUrl})`;
        }
        else if (fundingExchange === "hyperliquid") {
            messageOfExhangeFunding = `[🛸HYPER LIQUID](${hyperliquidUrl})`;
        }
        ;
        //spot exchange processing
        if (token.exchangeOfSpot === "two") {
            messageSpotExchange = `[ByBit](${bybitUrl}) \\|[OKX](${OkxUrl})`;
        }
        else if (token.exchangeOfSpot === "bybit") {
            messageSpotExchange = `[ByBit](${bybitUrl})`;
        }
        else if (token.exchangeOfSpot === "okx") {
            messageSpotExchange = ` [OKX](${OkxUrl}) `;
        }
        ;
        let message = `🪙ТОКЕН: ${token.name}`;
        message += `\n\n${messageFunding};`;
        message += `\n\n${messageOfExhangeFunding}`;
        message += `\n\n${messageSpotExchange}`;
        messages.push(message);
    }
    ;
    for (let i = 0; i < messages.length; i++) {
        await ctx.reply(messages[i], { parse_mode: "MarkdownV2" });
    }
    ;
    return ctx.scene.leave();
});
