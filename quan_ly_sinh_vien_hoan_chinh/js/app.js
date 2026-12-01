import { loadData } from "./data-loader.js";
import { renderStudentList } from "./student-list.js";
import { setupStudentModal } from "./student-modal.js";
import { renderStatisticsView } from "./statistics-view.js";
import { renderCompareView } from "./compare-view.js";
import { setupScholarshipModal } from "./scholarship-modal.js";
import { sortStudentsByVietnameseName } from "./grade-calculator.js";

async function init() {
    const loadingMessage = document.getElementById("loadingMessage");
    const errorMessage = document.getElementById("errorMessage");
    const searchInput = document.getElementById("searchInput");
    const sortNameBtn = document.getElementById("sortNameBtn");
    const navTabs = document.querySelectorAll(".nav-tab");
    const views = document.querySelectorAll(".view-section");

    try {
        const { students, subjects, grades } = await loadData();
        let currentStudents = [...students];
        let sortAscending = true;

        function getFilteredAndSorted() {
            const keyword = searchInput.value.trim().toLowerCase();
            let list = currentStudents.filter(
                student =>
                    student.id.toLowerCase().includes(keyword) ||
                    student.name.toLowerCase().includes(keyword)
            );
            return list;
        }

        function refreshAll() {
            renderStudentList(getFilteredAndSorted(), subjects, grades);
            renderStatisticsView(students, subjects, grades);
            renderCompareView(students, subjects, grades);
        }

        refreshAll();
        setupStudentModal(students, subjects, grades, refreshAll);
        setupScholarshipModal(students, subjects, grades);

        searchInput.addEventListener("input", () => {
            renderStudentList(getFilteredAndSorted(), subjects, grades);
        });

        sortNameBtn.addEventListener("click", () => {
            currentStudents = sortStudentsByVietnameseName(currentStudents, sortAscending);
            sortNameBtn.textContent = sortAscending
                ? "Sắp xếp Tên (Z ← A)"
                : "Sắp xếp Tên (A → Z)";
            sortAscending = !sortAscending;
            renderStudentList(getFilteredAndSorted(), subjects, grades);
        });

        navTabs.forEach(tab => {
            tab.addEventListener("click", () => {
                const targetId = tab.dataset.view;
                navTabs.forEach(t => {
                    const active = t === tab;
                    t.classList.toggle("active", active);
                    t.setAttribute("aria-selected", String(active));
                });
                views.forEach(v => {
                    v.hidden = v.id !== targetId;
                });
                if (targetId === "statisticsView") {
                    renderStatisticsView(students, subjects, grades);
                } else if (targetId === "compareView") {
                    renderCompareView(students, subjects, grades);
                }
            });
        });

        loadingMessage.hidden = true;
    } catch (error) {
        loadingMessage.hidden = true;
        errorMessage.hidden = false;
        errorMessage.textContent = error.message;
        console.error(error);
    }
}

init();
