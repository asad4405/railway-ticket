import type { TrainClassOption, TrainItem } from "@/types/train";

export function getDynamicTrainClasses(train: TrainItem): TrainClassOption[] {
    return Array.isArray(train.classes) ? train.classes : [];
}
