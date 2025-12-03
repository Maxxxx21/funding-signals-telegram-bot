import { Telegraf } from "telegraf";
import { processingTokenInfoToMessage } from "./processingApiResponesToMessage"
import cron from "node-cron";
import { MyContext } from "./utils/types";
import { IRepository } from "./repository/repository";

export async function sendMessage(bot: Telegraf<MyContext>, repository: IRepository){ 
    let messages: string [] = await processingTokenInfoToMessage();
    let message: string = '';

    if(messages.length === 0) { 
        message = "В данный момент нет подходящих токенов";
    };

    const chatIds: string [] = await repository.getChatId();

    console.log(`Mailing start.`);

    for(let i = 0; i < chatIds.length; i++) {
        try {
            for(let j = 0; j < messages.length; j++){
            await bot.telegram.sendMessage(chatIds[i], messages[j], { parse_mode: 'MarkdownV2'});
            await new Promise(resolve => setTimeout(resolve, 50));
            };
        } catch (error: any) {
            console.error('There are some problems during mailing');
        }
    }
}