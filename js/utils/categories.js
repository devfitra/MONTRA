export function updateCategoryOptions({
  selectElement,
  type,
  incomeCategories,
  expenseCategories,
  selectedCategory = "",
  documentRef,
}) {
  selectElement.innerHTML = "";
  const list = type === "income" ? incomeCategories : expenseCategories;
  list.forEach((cat) => {
    const opt = documentRef.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    if (selectedCategory && selectedCategory === cat) {
      opt.selected = true;
    }
    selectElement.appendChild(opt);
  });
}
