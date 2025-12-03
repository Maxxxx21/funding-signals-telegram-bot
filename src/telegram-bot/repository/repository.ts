
import { Pool } from "pg";

export interface IRepository {
    insertChatId(chatId: number | string): Promise<boolean>;
    getChatId(): Promise<string[]>

} 

export class Repository {
    constructor(private pool: Pool) {}

    async insertChatId(chatId: number | string): Promise<boolean> {
        const stringChatId = String(chatId);
        try {
            const queryText = `INSERT INTO users (chat_id) VALUES ($1)
            ON CONFLICT (chat_id) DO NOTHING
            `;

            const params = [stringChatId];

            const result = await this.pool.query(queryText, params);
            
            if(result.rowCount! > 0) {
                console.log(`[DB] New Chat ID installed: ${stringChatId}.`)
                return true;
            } else {
                console.log(`[DB] Chat ID already exists: ${stringChatId}`);
                return false; 
            }
        } catch (error) {
            console.error(`[DB ERROR] Unsuccesfull Chat ID insert. ${stringChatId}`, error);
            throw new Error(`DataBase insertion error.`);
        }
    }; 

    async getChatId(): Promise<string[]> {
        try {
        const queryText = `SELECT chat_id FROM users`;
        const result = await this.pool.query(queryText, []);

        const chatIds: string[] = result.rows.map(chat => chat.chat_id);
        return chatIds;
        } catch (error) { 
            console.error(`[DB ERROR] Unsuccesfull Chat ID getting.`);
            throw new Error(`DataBase getting error.`);
        }

    }
}