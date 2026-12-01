import {
    calculateStudentResult,
    calculateScholarships,
    formatCurrency
} from "./grade-calculator.js";

export function setupScholarshipModal(students, subjects, grades) {
    const openBtn = document.getElementById("scholarshipModalBtn");
    const modal = document.getElementById("scholarshipModal");
    const closeBtn = document.getElementById("closeScholarshipModal");
    const detail = document.getElementById("scholarshipDetail");

    function openAndRender() {
        const gradeMap = new Map(grades.map(g => [g.student_id, g]));
        const enriched = students.map(st => {
            const g = gradeMap.get(st.id);
            const res = g
                ? calculateStudentResult(g, subjects)
                : { average: 0, classification: "Yếu" };
            return {
                id: st.id,
                name: st.name,
                className: st.class,
                average: res.average,
                classification: res.classification
            };
        });

        const allocations = calculateScholarships(enriched);
        const totalDistributed = allocations.reduce((sum, item) => sum + item.amount, 0);

        detail.innerHTML = `
            <p><strong>Tổng quỹ phân bổ:</strong> ${formatCurrency(totalDistributed)} (Mục tiêu: 100.000.000 VNĐ)</p>
            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Thứ hạng</th>
                            <th>Mã SV</th>
                            <th>Họ và tên</th>
                            <th>Điểm TB học kỳ</th>
                            <th>Xếp loại</th>
                            <th>Nhóm học bổng</th>
                            <th>Số tiền nhận</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${allocations.map(item => `
                            <tr>
                                <td><strong>#${item.rank}</strong></td>
                                <td>${item.id}</td>
                                <td class="student-name">${item.name}</td>
                                <td class="average-score">${item.average.toFixed(2)}</td>
                                <td>${item.classification}</td>
                                <td>${item.groupName}</td>
                                <td><strong>${formatCurrency(item.amount)}</strong></td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;

        modal.hidden = false;
    }

    openBtn.addEventListener("click", openAndRender);
    closeBtn.addEventListener("click", () => {
        modal.hidden = true;
    });
    modal.addEventListener("click", event => {
        if (event.target.hasAttribute("data-close-scholarship-modal")) {
            modal.hidden = true;
        }
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !modal.hidden) {
            modal.hidden = true;
        }
    });
}
