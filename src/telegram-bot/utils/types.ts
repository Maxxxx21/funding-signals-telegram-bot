import { Context, Scenes} from "telegraf";
import { IRepository } from "../repository/repository";

export interface IMainLogicInTelegram {
    name: string,
    funding: string,
    exchangeOfFunding: string,
    exchangeOfSpot: string,
    dayValue: string | null,
    leverage: number | null,
}; 

interface MySceneSession extends Scenes.SceneSessionData{};

interface MySession extends Scenes.SceneSession<MySceneSession> {};

export interface MyContext extends Context{ 
    session: MySession;
    scene: Scenes.SceneContextScene<MyContext, MySceneSession>;
    repository: IRepository;
}
