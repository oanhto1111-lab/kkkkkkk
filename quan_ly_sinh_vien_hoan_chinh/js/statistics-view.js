import { calculateStudentResult } from "./grade-calculator.js";

export function renderStatisticsView(students, subjects, grades) {
    const container = document.getElementById("statisticsContent");
    const gradeMap = new Map(grades.map(g => [g.student_id, g]));

    const enriched = students
        .map(st => {
            const g = gradeMap.get(st.id);
            if (!g) return null;
            const res = calculateStudentResult(g, subjects);
            return { ...st, ...res };
        })
        .filter(Boolean);

    if (!enriched.length) {
        container.innerHTML = `<p>Chưa có dữ liệu điểm để thống kê.</p>`;
        return;
    }

    const maxAvg = Math.max(...enriched.map(item => item.average));
    const topStudents = enriched.filter(
        item => Math.abs(item.average - maxAvg) < 1e-9
    );

    const classificationCounts = {
        "Giỏi": 0,
        "Khá": 0,
        "Trung bình": 0,
        "Yếu": 0
    };
    for (const item of enriched) {
        classificationCounts[item.classification] =
            (classificationCounts[item.classification] || 0) + 1;
    }

    const lowScoreStudents = enriched.filter(item =>
        item.subjectResults.some(sub => sub.average < 5)
    );

    const subjectStats = subjects.map(sub => {
        const avgs = enriched
            .map(st => st.subjectResults.find(r => r.subjectId === sub.id)?.average)
            .filter(v => typeof v === "number");

        const avg = avgs.length
            ? avgs.reduce((a, b) => a + b, 0) / avgs.length
            : 0;
        const min = avgs.length ? Math.min(...avgs) : 0;
        const max = avgs.length ? Math.max(...avgs) : 0;

        return {
            subjectId: sub.id,
            subjectName: sub.name,
            avg,
            min,
            max
        };
    });

    container.innerHTML = `
        <div class="panel-heading">
            <div>
                <h2>Thống kê kết quả học tập lớp</h2>
                <p>Tổng hợp điểm cao nhất, phân bố xếp loại, môn dưới 5 và thống kê theo từng môn học.</p>
            </div>
        </div>

        <div class="stats-grid">
            <div class="stat-box">
                <h3>Sinh viên có điểm trung bình học kỳ cao nhất (${maxAvg.toFixed(2)})</h3>
                <ul>
                    ${topStudents.map(s => `<li><strong>${s.name}</strong> (${s.id}) — ĐTB: <strong>${s.average.toFixed(2)}</strong></li>`).join("")}
                </ul>
            </div>

            <div class="stat-box">
                <h3>Số lượng sinh viên theo xếp loại</h3>
                <ul>
                    <li>Giỏi (≥ 8.5): <strong>${classificationCounts["Giỏi"]}</strong> sinh viên</li>
                    <li>Khá (7.0 – &lt; 8.5): <strong>${classificationCounts["Khá"]}</strong> sinh viên</li>
                    <li>Trung bình (5.0 – &lt; 7.0): <strong>${classificationCounts["Trung bình"]}</strong> sinh viên</li>
                    <li>Yếu (&lt; 5.0): <strong>${classificationCounts["Yếu"]}</strong> sinh viên</li>
                </ul>
            </div>
        </div>

        <div class="stat-box" style="margin-top: 20px;">
            <h3>Sinh viên có ít nhất một môn dưới 5 (${lowScoreStudents.length} sinh viên)</h3>
            ${
                lowScoreStudents.length
                    ? `<ul>${lowScoreStudents.map(s => {
                        const lowSubs = s.subjectResults
                            .filter(sub => sub.average < 5)
                            .map(sub => `${sub.subjectName} (${sub.average.toFixed(2)})`)
                            .join(", ");
                        return `<li><strong>${s.name}</strong> (${s.id}) — Môn dưới 5: <span class="low-score">${lowSubs}</span></li>`;
                    }).join("")}</ul>`
                    : `<p>Không có sinh viên nào có môn dưới 5.</p>`
            }
        </div>

        <div class="stat-box" style="margin-top: 20px;">
            <h3>Thống kê lớp theo từng môn học</h3>
            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Mã môn</th>
                            <th>Tên môn học</th>
                            <th>Điểm trung bình</th>
                            <th>Điểm thấp nhất</th>
                            <th>Điểm cao nhất</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${subjectStats.map(st => `
                            <tr>
                                <td>${st.subjectId}</td>
                                <td class="student-name">${st.subjectName}</td>
                                <td class="average-score">${st.avg.toFixed(2)}</td>
                                <td>${st.min.toFixed(2)}</td>
                                <td>${st.max.toFixed(2)}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}
