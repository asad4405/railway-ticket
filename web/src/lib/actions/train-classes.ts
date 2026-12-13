import type { TrainClassOption, TrainItem } from "@/types/train";

export function getDynamicTrainClasses(train: TrainItem): TrainClassOption[] {
    return Array.isArray(train.classes) ? train.classes : [];
}

export function getTrainClassSegmentFare(
    train: TrainItem,
    trainClass: TrainClassOption,
    from: string,
    to: string
): number | null {
    const stations = [
        train.origin,
        ...(train.stops ?? []).map((stop) => stop.station),
        train.destination,
    ];
    const boardingIndex = stations.findIndex(
        (station) => station.trim().toLowerCase() === from.trim().toLowerCase()
    );
    const destinationIndex = stations.findIndex(
        (station) => station.trim().toLowerCase() === to.trim().toLowerCase()
    );
    if (boardingIndex < 0 || destinationIndex <= boardingIndex) return null;

    const cumulativeFare = (stationIndex: number): number | null => {
        if (stationIndex === 0) return 0;
        if (stationIndex === stations.length - 1) return trainClass.fareAmount;

        const stopFare = trainClass.stopFares?.find(
            (item) =>
                item.station.trim().toLowerCase() ===
                stations[stationIndex].trim().toLowerCase()
        );
        return stopFare && Number.isFinite(stopFare.fareAmount)
            ? stopFare.fareAmount
            : null;
    };

    const boardingFare = cumulativeFare(boardingIndex);
    const destinationFare = cumulativeFare(destinationIndex);
    if (
        boardingFare === null ||
        destinationFare === null ||
        destinationFare < boardingFare
    ) {
        return null;
    }

    return destinationFare - boardingFare;
}
