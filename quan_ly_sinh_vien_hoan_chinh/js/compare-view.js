import { calculateStudentResult, formatCurrency } from "./grade-calculator.js";

export function renderCompareView(students, subjects, grades) {
    const container = document.getElementById("compareContent");
    if (students.length < 2) {
        container.innerHTML = `<p>Cần ít nhất 2 sinh viên để thực hiện so sánh.</p>`;
        return;
    }

    const prevA = document.getElementById("compareStudentA")?.value || students[0].id;
    const prevB = document.getElementById("compareStudentB")?.value || students[1].id;

    container.innerHTML = `
        <div class="panel-heading">
            <div>
                <h2>So sánh kết quả học tập giữa hai sinh viên</h2>
                <p>Chọn hai sinh viên để đối chiếu điểm 5 môn học và điểm trung bình học kỳ.</p>
            </div>
        </div>

        <div class="compare-controls">
            <div>
                <label for="compareStudentA">Sinh viên 1</label>
                <select id="compareStudentA">
                    ${students.map(s => `<option value="${s.id}" ${s.id === prevA ? "selected" : ""}>${s.id} - ${s.name}</option>`).join("")}
                </select>
            </div>
            <div>
                <label for="compareStudentB">Sinh viên 2</label>
                <select id="compareStudentB">
                    ${students.map(s => `<option value="${s.id}" ${s.id === prevB ? "selected" : ""}>${s.id} - ${s.name}</option>`).join("")}
                </select>
            </div>
        </div>

        <div id="compareResultBox"></div>
    `;

    const selA = document.getElementById("compareStudentA");
    const selB = document.getElementById("compareStudentB");
    const resultBox = document.getElementById("compareResultBox");
    const gradeMap = new Map(grades.map(g => [g.student_id, g]));

    function drawComparison() {
        const stA = students.find(s => s.id === selA.value) || students[0];
        const stB = students.find(s => s.id === selB.value) || students[1];
        const resA = calculateStudentResult(gradeMap.get(stA.id) || { scores: {} }, subjects);
        const resB = calculateStudentResult(gradeMap.get(stB.id) || { scores: {} }, subjects);

        const diffSem = resA.average - resB.average;

        resultBox.innerHTML = `
            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Môn học</th>
                            <th>${stA.name} (${stA.id})</th>
                            <th>${stB.name} (${stB.id})</th>
                            <th>Chênh lệch (SV1 - SV2)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${subjects.map(sub => {
                            const avgA = resA.subjectResults.find(r => r.subjectId === sub.id)?.average ?? 0;
                            const avgB = resB.subjectResults.find(r => r.subjectId === sub.id)?.average ?? 0;
                            const diff = avgA - avgB;
                            return `
                                <tr>
                                    <td class="student-name">${sub.name}</td>
                                    <td>${avgA.toFixed(2)}</td>
                                    <td>${avgB.toFixed(2)}</td>
                                    <td class="${diff > 0 ? "average-score" : diff < 0 ? "low-score" : ""}">${diff >= 0 ? "+" : ""}${diff.toFixed(2)}</td>
                                </tr>
                            `;
                        }).join("")}
                        <tr>
                            <td class="student-name"><strong>Điểm trung bình học kỳ</strong></td>
                            <td class="average-score">${resA.average.toFixed(2)}</td>
                            <td class="average-score">${resB.average.toFixed(2)}</td>
                            <td class="${diffSem > 0 ? "average-score" : diffSem < 0 ? "low-score" : ""}"><strong>${diffSem >= 0 ? "+" : ""}${diffSem.toFixed(2)}</strong></td>
                        </tr>
                        <tr>
                            <td class="student-name"><strong>Xếp loại</strong></td>
                            <td>${resA.classification}</td>
                            <td>${resB.classification}</td>
                            <td>—</td>
                        </tr>
                        <tr>
                            <td class="student-name"><strong>Học bổng chuẩn</strong></td>
                            <td>${formatCurrency(resA.scholarship)}</td>
                            <td>${formatCurrency(resB.scholarship)}</td>
                            <td>—</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;
    }

    selA.addEventListener("change", drawComparison);
    selB.addEventListener("change", drawComparison);
    drawComparison();
}
