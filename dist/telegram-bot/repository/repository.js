"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Repository = void 0;
class Repository {
    constructor(pool) {
        this.pool = pool;
    }
    async insertChatId(chatId) {
        const stringChatId = String(chatId);
        try {
            const queryText = `INSERT INTO users (chat_id) VALUES ($1)
            ON CONFLICT (chat_id) DO NOTHING
            `;
            const params = [stringChatId];
            const result = await this.pool.query(queryText, params);
            if (result.rowCount > 0) {
                console.log(`[DB] New Chat ID installed: ${stringChatId}.`);
                return true;
            }
            else {
                console.log(`[DB] Chat ID already exists: ${stringChatId}`);
                return false;
            }
        }
        catch (error) {
            console.error(`[DB ERROR] Unsuccesfull Chat ID insert. ${stringChatId}`, error);
            throw new Error(`DataBase insertion error.`);
        }
    }
    ;
    async getChatId() {
        try {
            const queryText = `SELECT chat_id FROM users`;
            const result = await this.pool.query(queryText, []);
            const chatIds = result.rows.map(chat => chat.chat_id);
            return chatIds;
        }
        catch (error) {
            console.error(`[DB ERROR] Unsuccesfull Chat ID getting.`);
            throw new Error(`DataBase getting error.`);
        }
    }
}
exports.Repository = Repository;
