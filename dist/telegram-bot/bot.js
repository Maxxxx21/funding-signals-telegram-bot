"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const telegraf_1 = require("telegraf");
const mainScene_1 = require("./scenes/mainScene");
const repository_1 = require("./repository/repository");
const db_1 = require("./utils/db");
const node_cron_1 = __importDefault(require("node-cron"));
const sendingMessageEveryXtime_1 = require("./sendingMessageEveryXtime");
const repositoryD = new repository_1.Repository(db_1.pool);
const token = process.env["BOT_TOKEN"];
if (!token) {
    console.error("Some troubles wit BOT TOKEN.");
    process.exit(1);
}
;
const bot = new telegraf_1.Telegraf(token);
console.log("Bot succesfully started!");
const stage = new telegraf_1.Scenes.Stage([mainScene_1.mainScene]);
bot.use((0, telegraf_1.session)());
bot.use((ctx, next) => {
    ctx.repository = repositoryD;
    return next();
});
bot.use(stage.middleware());
bot.launch();
bot.start(async (ctx) => {
    const message = `Приветствую тебя, ${ctx.from?.username}! Если ты видишь данный текст -  значит в крипте ты точно поднимаешься 😏.
    \nЖми уже кнопку - лутай фандинг и двигайся дальше.
    Stay Hard, MotherFucker!`;
    await ctx.repository.insertChatId(ctx.chat.id);
    await ctx.reply(message, telegraf_1.Markup.keyboard(["💸FUNDING💸"]).oneTime().resize());
});
bot.hears("💸FUNDING💸", async (ctx) => {
    return ctx.scene.enter('mainScene');
});
node_cron_1.default.schedule('40 * * * *', () => {
    (0, sendingMessageEveryXtime_1.sendMessage)(bot, repositoryD)
        .catch(error => {
        console.error('Schedule Problem.');
    });
}, { timezone: "Europe/Kiev" });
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
