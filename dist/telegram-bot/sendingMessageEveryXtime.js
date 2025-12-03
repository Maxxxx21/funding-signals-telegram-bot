"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMessage = sendMessage;
const processingApiResponesToMessage_1 = require("./processingApiResponesToMessage");
async function sendMessage(bot, repository) {
    let messages = await (0, processingApiResponesToMessage_1.processingTokenInfoToMessage)();
    let message = '';
    if (messages.length === 0) {
        message = "В данный момент нет подходящих токенов";
    }
    ;
    const chatIds = await repository.getChatId();
    console.log(`Mailing start.`);
    for (let i = 0; i < chatIds.length; i++) {
        try {
            for (let j = 0; j < messages.length; j++) {
                await bot.telegram.sendMessage(chatIds[i], messages[j], { parse_mode: 'MarkdownV2' });
                await new Promise(resolve => setTimeout(resolve, 50));
            }
            ;
        }
        catch (error) {
            console.error('There are some problems during mailing');
        }
    }
}
