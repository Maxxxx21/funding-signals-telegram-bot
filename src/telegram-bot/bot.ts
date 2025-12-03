import "dotenv/config";
import { Telegraf, Scenes, session, Markup } from "telegraf";
import { mainScene } from "./scenes/mainScene";
import { MyContext } from "./utils/types";
import { Repository } from "./repository/repository";
import { pool } from "./utils/db";
import cron from "node-cron";
import { sendMessage } from "./sendingMessageEveryXtime";

const repositoryD = new Repository(pool);

const token: string = process.env["BOT_TOKEN"] as string;

if(!token) {
    console.error("Some troubles wit BOT TOKEN.");
    process.exit(1);
};

const bot = new Telegraf<MyContext>(token);
console.log("Bot succesfully started!");

const stage = new Scenes.Stage<MyContext>([mainScene]);

bot.use(session());
bot.use((ctx, next) => {
    (ctx as MyContext).repository = repositoryD;
    return next();
})
bot.use(stage.middleware())


bot.launch();

bot.start(async (ctx) => {
    const message = `Приветствую тебя, ${ctx.from?.username}! Если ты видишь данный текст -  значит в крипте ты точно поднимаешься 😏.
    \nЖми уже кнопку - лутай фандинг и двигайся дальше.
    Stay Hard, MotherFucker!`;

    await ctx.repository.insertChatId(ctx.chat.id);

    await ctx.reply(message, Markup.keyboard(["💸FUNDING💸"]).oneTime().resize())
});

bot.hears("💸FUNDING💸", async (ctx) => {
    return ctx.scene.enter('mainScene');
}); 

cron.schedule('40 * * * *', () => { // 40 * * * *
    sendMessage(bot, repositoryD)
        .catch(error => {
            console.error('Schedule Problem.');
        });
}, {timezone: "Europe/Kiev"});

// cron.schedule('*/1 * * * *', () => { // 40 * * * *
//     setTimeout(() => {
//         sendMessage(bot, repositoryD)
//             .catch(error => {
//                 console.error('Schedule Problem.');
//             });
//     }, 30000);
// }, {timezone: "Europe/Kiev"});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
