import type { TrainClassOption, TrainCoachOption, TrainItem } from "@/types/train";

export function getDynamicTrainClasses(train: TrainItem): TrainClassOption[] {
    if (Array.isArray(train.classes) && train.classes.length > 0) {
        return train.classes.map((cls) => ({
            code: String(cls.code).trim().toUpperCase(),
            fareAmount: Number(cls.fareAmount ?? train.fare?.amountMinor ?? 0),
            availableSeats: Math.max(0, Number(cls.availableSeats ?? 0)),
            coaches:
                Array.isArray(cls.coaches) && cls.coaches.length > 0
                    ? cls.coaches
                    : buildDefaultCoachesForClass(
                        String(cls.code).trim().toUpperCase(),
                        Math.max(0, Number(cls.availableSeats ?? 0))
                    ),
        }));
    }

    const baseFare = Math.max(0, Number(train.fare?.amountMinor ?? 0));
    const capacity = Math.max(0, Number(train.capacity ?? 0));
    const confirmed = Math.max(0, Number(train.confirmedCount ?? 0));
    const totalAvailable = Math.max(0, capacity - confirmed);

    const defs = [
        { code: "S_CHAIR", rate: 1, share: 0.35 },
        { code: "SNIGDHA", rate: 1.85, share: 0.3 },
        { code: "F_SEAT", rate: 1.5, share: 0.2 },
        { code: "AC_S", rate: 2.2, share: 0.15 },
    ];

    let allocated = 0;

    return defs.map((def, idx) => {
        const isLast = idx === defs.length - 1;
        const seatsCount = isLast
            ? Math.max(0, totalAvailable - allocated)
            : Math.floor(totalAvailable * def.share);
        allocated += seatsCount;

        const fareAmount =
            idx === 0 ? baseFare : Math.round(baseFare * def.rate);

        return {
            code: def.code,
            fareAmount,
            availableSeats: seatsCount,
            coaches: buildDefaultCoachesForClass(def.code, seatsCount),
        };
    });
}

export function buildDefaultCoachesForClass(
    classCode: string,
    availableCount: number
): TrainCoachOption[] {
    const prefixMap: Record<string, string[]> = {
        S_CHAIR: ["KA", "KHA"],
        SNIGDHA: ["CHA", "JA"],
        F_SEAT: ["GA", "GHA"],
        AC_S: ["DA", "TA"],
    };

    const coachCodes = prefixMap[classCode] ?? [
        classCode.slice(0, 3) || "COACH",
    ];

    const totalSeatsInView = Math.max(20, availableCount + 6);
    const perCoach = Math.max(8, Math.ceil(totalSeatsInView / coachCodes.length));

    return coachCodes.map((code) => {
        const seats: string[] = [];
        for (let i = 1; i <= perCoach; i++) {
            seats.push(`${code}-${i}`);
        }
        return { code, seats };
    });
}