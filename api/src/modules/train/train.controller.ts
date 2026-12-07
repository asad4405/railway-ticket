import { Request, Response } from "express";
import trainService from "./train.service";

const getAllTrains = async(req: Request, res: Response) => {
    const trains = await trainService.loadTrainDatas();
    res.send(trains);
}


export default {
    getAllTrains
}