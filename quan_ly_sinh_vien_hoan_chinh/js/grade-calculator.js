const WEIGHTS = {
    attendance: 0.1,
    midterm: 0.4,
    final: 0.5
};

export function calculateSubjectAverage(scores) {
    const [attendance, midterm, final] = scores;
    return (
        Number(attendance) * WEIGHTS.attendance +
        Number(midterm) * WEIGHTS.midterm +
        Number(final) * WEIGHTS.final
    );
}

export function classifyAverage(average) {
    if (average >= 8.5) {
        return "Giỏi";
    }
    if (average >= 7.0) {
        return "Khá";
    }
    if (average >= 5.0) {
        return "Trung bình";
    }
    return "Yếu";
}

export function calculateStudentResult(grade, subjects) {
    const subjectResults = subjects.map(subject => {
        const scores = grade.scores[subject.id] || [0, 0, 0];

        return {
            subjectId: subject.id,
            subjectName: subject.name,
            scores: scores.map(Number),
            average: calculateSubjectAverage(scores)
        };
    });

    const average = subjectResults.length
        ? subjectResults.reduce((sum, item) => sum + item.average, 0) /
          subjectResults.length
        : 0;

    const hasLowSubject = subjectResults.some(item => item.average < 5);
    const classification = classifyAverage(average);

    let scholarship = 0;
    if (average >= 8.5) {
        scholarship = 1500000;
    } else if (average >= 8.0) {
        scholarship = 1000000;
    }

    return {
        subjectResults,
        average,
        classification,
        hasLowSubject,
        scholarship
    };
}

/**
 * Phân bổ tổng quỹ học bổng 100.000.000 VNĐ:
 * - Sắp xếp theo điểm trung bình giảm dần, bằng điểm thì mã SV tăng dần.
 * - Top 10% (làm tròn lên): 40% quỹ (40.000.000 VNĐ)
 * - Nhóm tiếp theo đến hết top 30% (làm tròn lên): 40% quỹ (40.000.000 VNĐ)
 * - Nhóm tiếp theo đến hết top 50% (làm tròn lên): 20% quỹ (20.000.000 VNĐ)
 * - Ngoài top 50%: 0 VNĐ
 * - Chia đều trong nhóm, làm tròn đến bội số 1.000 VNĐ, phần dư chia theo thứ hạng,
 *   đảm bảo tổng chính xác 100.000.000 VNĐ.
 */
export function calculateScholarships(students) {
    const TOTAL_FUND = 100_000_000;

    const sorted = [...students].sort((a, b) => {
        const avgDiff = (b.average ?? 0) - (a.average ?? 0);
        if (Math.abs(avgDiff) > 1e-9) {
            return avgDiff;
        }
        return String(a.id).localeCompare(String(b.id), "vi");
    });

    const n = sorted.length;
    if (n === 0) {
        return [];
    }

    const top10Count = Math.min(n, Math.ceil(n * 0.1));
    const top30Count = Math.min(n, Math.ceil(n * 0.3));
    const top50Count = Math.min(n, Math.ceil(n * 0.5));

    const groups = [
        {
            name: "Top 10% (40% quỹ)",
            startIdx: 0,
            endIdx: top10Count,
            fund: Math.round(TOTAL_FUND * 0.4)
        },
        {
            name: "Top 11% - 30% (40% quỹ)",
            startIdx: top10Count,
            endIdx: top30Count,
            fund: Math.round(TOTAL_FUND * 0.4)
        },
        {
            name: "Top 31% - 50% (20% quỹ)",
            startIdx: top30Count,
            endIdx: top50Count,
            fund: Math.round(TOTAL_FUND * 0.2)
        }
    ];

    const allocations = sorted.map((st, idx) => ({
        ...st,
        rank: idx + 1,
        groupName: "Ngoài Top 50% (0% quỹ)",
        amount: 0
    }));

    let allocatedTotal = 0;

    for (const grp of groups) {
        const count = grp.endIdx - grp.startIdx;
        if (count <= 0) continue;

        const rawShare = grp.fund / count;
        const baseShare = Math.floor(rawShare / 1000) * 1000;
        let remainder = grp.fund - baseShare * count;

        for (let i = grp.startIdx; i < grp.endIdx; i++) {
            allocations[i].groupName = grp.name;
            let extra = 0;
            if (remainder >= 1000) {
                extra = 1000;
                remainder -= 1000;
            } else if (remainder > 0 && i === grp.endIdx - 1) {
                extra = remainder;
                remainder = 0;
            }
            const amount = baseShare + extra;
            allocations[i].amount = amount;
            allocatedTotal += amount;
        }
    }

    // Đảm bảo tổng tiền chính xác 100.000.000 VNĐ theo thứ hạng
    let diff = TOTAL_FUND - allocatedTotal;
    if (diff !== 0 && top50Count > 0) {
        const step = diff > 0 ? 1000 : -1000;
        let i = 0;
        while (Math.abs(diff) >= 1000 && i < top50Count) {
            allocations[i].amount += step;
            diff -= step;
            i = (i + 1) % top50Count;
        }
        if (diff !== 0) {
            allocations[0].amount += diff;
        }
    }

    return allocations;
}

export function sortStudentsByVietnameseName(students, ascending = true) {
    const dir = ascending ? 1 : -1;

    return [...students].sort((a, b) => {
        const partsA = String(a.name).trim().split(/\s+/);
        const partsB = String(b.name).trim().split(/\s+/);

        const givenA = partsA[partsA.length - 1] || "";
        const givenB = partsB[partsB.length - 1] || "";

        const givenCmp = givenA.localeCompare(givenB, "vi", { sensitivity: "base" });
        if (givenCmp !== 0) {
            return givenCmp * dir;
        }

        const surnameMiddleA = partsA.slice(0, -1).join(" ");
        const surnameMiddleB = partsB.slice(0, -1).join(" ");
        const fullCmp = surnameMiddleA.localeCompare(surnameMiddleB, "vi", {
            sensitivity: "base"
        });
        if (fullCmp !== 0) {
            return fullCmp * dir;
        }

        return String(a.id).localeCompare(String(b.id), "vi") * dir;
    });
}

export function formatCurrency(amount) {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0
    }).format(amount);
}
