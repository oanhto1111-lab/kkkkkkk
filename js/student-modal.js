import {
    calculateStudentResult,
    formatCurrency
} from "./grade-calculator.js";

export function setupStudentModal(students, subjects, grades, onGradeUpdated) {
    const modal = document.getElementById("studentModal");
    const detail = document.getElementById("studentDetail");
    const tableBody = document.getElementById("studentTableBody");
    let currentStudentId = null;

    function closeModal() {
        modal.hidden = true;
        currentStudentId = null;
    }

    function renderModalContent(studentId) {
        currentStudentId = studentId;
        const student = students.find(item => item.id === studentId);
        const grade = grades.find(item => item.student_id === studentId);
        if (!student || !grade) return;

        const result = calculateStudentResult(grade, subjects);

        detail.innerHTML = `
            <div class="student-info">
                <p><strong>Mã sinh viên:</strong> ${student.id}</p>
                <p><strong>Họ và tên:</strong> ${student.name}</p>
                <p><strong>Lớp:</strong> ${student.class}</p>
                <p><strong>Email:</strong> ${student.email}</p>
            </div>

            <h3>Chi tiết &amp; chỉnh sửa điểm thành phần (0 - 10)</h3>

            <div class="table-wrapper">
                <table class="detail-table">
                    <thead>
                        <tr>
                            <th>Môn học</th>
                            <th>Chuyên cần (0.1)</th>
                            <th>Giữa kỳ (0.4)</th>
                            <th>Cuối kỳ (0.5)</th>
                            <th>Điểm TB môn</th>
                            <th>Cập nhật</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${result.subjectResults.map(item => `
                            <tr data-subject-id="${item.subjectId}">
                                <td>${item.subjectName}</td>
                                <td><input type="number" class="score-input" data-field="attendance" min="0" max="10" step="0.1" value="${item.scores[0]}"></td>
                                <td><input type="number" class="score-input" data-field="midterm" min="0" max="10" step="0.1" value="${item.scores[1]}"></td>
                                <td><input type="number" class="score-input" data-field="final" min="0" max="10" step="0.1" value="${item.scores[2]}"></td>
                                <td class="average-score">${item.average.toFixed(2)}</td>
                                <td><button type="button" class="save-row-btn" data-save-subject="${item.subjectId}">Lưu môn</button></td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>

            <div id="modalFeedback" class="feedback-banner" hidden></div>

            <div class="result-summary">
                <p><strong>Điểm trung bình học kỳ:</strong> ${result.average.toFixed(2)}</p>
                <p><strong>Xếp loại:</strong> ${result.classification}</p>
                <p><strong>Học bổng:</strong> ${formatCurrency(result.scholarship)}</p>
            </div>
        `;
    }

    tableBody.addEventListener("click", event => {
        const button = event.target.closest("[data-student-id]");
        if (!button) return;
        renderModalContent(button.dataset.studentId);
        modal.hidden = false;
    });

    detail.addEventListener("click", event => {
        const saveBtn = event.target.closest("[data-save-subject]");
        if (!saveBtn || !currentStudentId) return;

        const row = saveBtn.closest("tr");
        const subjectId = saveBtn.dataset.saveSubject;
        const attVal = parseFloat(row.querySelector('[data-field="attendance"]').value);
        const midVal = parseFloat(row.querySelector('[data-field="midterm"]').value);
        const finVal = parseFloat(row.querySelector('[data-field="final"]').value);

        if (
            [attVal, midVal, finVal].some(v => Number.isNaN(v) || v < 0 || v > 10)
        ) {
            alert("Vui lòng nhập điểm hợp lệ trong khoảng từ 0 đến 10.");
            return;
        }

        const grade = grades.find(g => g.student_id === currentStudentId);
        if (!grade) return;

        grade.scores[subjectId] = [attVal, midVal, finVal];
        renderModalContent(currentStudentId);

        const fb = document.getElementById("modalFeedback");
        if (fb) {
            fb.hidden = false;
            fb.textContent = "Đã lưu điểm và cập nhật lại điểm trung bình, xếp loại, học bổng!";
        }

        if (typeof onGradeUpdated === "function") {
            onGradeUpdated();
        }
    });

    document.getElementById("closeModal").addEventListener("click", closeModal);
    modal.addEventListener("click", event => {
        if (event.target.hasAttribute("data-close-modal")) {
            closeModal();
        }
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !modal.hidden) {
            closeModal();
        }
    });
}
