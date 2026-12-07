import { trainCollection } from "./train.model"

const loadTrainDatas = async() => {
    return trainCollection.find().toArray();
}

export default {
    loadTrainDatas
}