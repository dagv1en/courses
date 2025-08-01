const spendingsBlock = document.querySelector(".main__spendings__content__spendings");
const addButton = document.querySelector(".main__spendings__content__add");
const modal = document.querySelector(".modal");
const total = document.querySelector(".main__chart__content__total");
const canvas = document.querySelector("#chartCanvas");

let chart = null;

// ======================== API взаимодействие ========================
async function loadSpendings() {
  try {
    const response = await fetch('api.php');
    
    
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

   
    const data = await response.json();

    const processedData = data.map(item => ({
      ...item,
      value: parseFloat(item.value) 
    }));

    render(processedData);

  } catch (error) {
    console.error("Ошибка загрузки данных:", error);
    alert("Ошибка загрузки. Подробности в консоли.");
  }
}

async function addSpending(spendingData) {
  try {
    const response = await fetch('api.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: spendingData.spendingName,
        value: parseFloat(spendingData.spendingValue)
      })
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Неизвестная ошибка');

    await loadSpendings(); 
    return true;
  } catch (error) {
    console.error('Ошибка добавления:', error);
    alert(`Ошибка: ${error.message}`);
    return false;
  }
}

async function removeSpending(id) {
  try {
    const response = await fetch(`api.php?id=${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Ошибка удаления');
    await loadSpendings(); 
  } catch (error) {
    console.error('Ошибка удаления:', error);
    alert('Не удалось удалить расход');
  }
}

// ======================== Визуальная часть ========================
function createSpendingElement({ id, name, value }) {
  const spending = document.createElement("div");
  spending.className = "spending";
  spending.dataset.id = id;

  spending.innerHTML = `
    <div class="spending__data">
      <p>${name}</p>
      <p>${value.toFixed(2)}$</p>
    </div>
    <button class="spending__delete"></button>
  `;

  return spending;
}

function updateTotal(spendings) {
  const totalAmount = spendings.reduce((sum, item) => sum + parseFloat(item.value), 0);
  total.textContent = `${totalAmount.toFixed(2)}$`;
}

function updateChart(spendings) {
  const categories = spendings.reduce((acc, item) => {
    acc[item.name] = (acc[item.name] || 0) + parseFloat(item.value);
    return acc;
  }, {});

  const labels = Object.keys(categories);
  const data = Object.values(categories);

  if (chart) chart.destroy();

  chart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: labels.length ? labels : ['Нет данных'],
      datasets: [{
        data: labels.length ? data : [1],
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
        hoverOffset: 20
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  });
}

function render(spendings) {

  spendingsBlock.innerHTML = '';
  

  spendings.forEach(item => {
    spendingsBlock.appendChild(createSpendingElement(item));
  });

  updateTotal(spendings);
  updateChart(spendings);
}

// ======================== Модальное окно ========================
function createModal() {
  const modalContent = document.createElement('div');
  modalContent.className = 'modal__content';
  modalContent.addEventListener('click', e => e.stopPropagation());

  modalContent.innerHTML = `
    <form class="add__spending__form">
      <h2>Добавить расход</h2>
      <input 
        type="text" 
        name="spendingName" 
        placeholder="Название" 
        required
      >
      <input
        type="number"
        name="spendingValue"
        placeholder="Сумма"
        min="0.01"
        step="0.01"
        required
      >
      <button type="button" class="add__spending__confirm">Добавить</button>
    </form>
  `;


  const confirmButton = modalContent.querySelector('.add__spending__confirm');
  confirmButton.addEventListener('click', async () => {
    const formData = new FormData(modalContent.querySelector('form'));
    const spendingData = Object.fromEntries(formData.entries());

    if (!spendingData.spendingName || !spendingData.spendingValue) {
      alert('Заполните все поля!');
      return;
    }

    const success = await addSpending(spendingData);
    if (success) {
      modal.classList.add('hidden');
      modal.innerHTML = '';
    }
  });

  return modalContent;
}

// ======================== Инициализация ========================
document.addEventListener('DOMContentLoaded', () => {

  loadSpendings();


  addButton.addEventListener('click', () => {
    modal.classList.remove('hidden');
    modal.appendChild(createModal());
  });

  modal.addEventListener('click', () => {
    modal.classList.add('hidden');
    modal.innerHTML = '';
  });

 
  spendingsBlock.addEventListener('click', e => {
    if (e.target.classList.contains('spending__delete')) {
      const id = e.target.closest('.spending').dataset.id;
      if (confirm('Вы уверены что хотите удалить расход?')) {
        removeSpending(id);
      }
    }
  });
});

// ======================== Калькулятор ========================
document.querySelector('.calcButton').addEventListener('click', () => {
  const display = document.querySelector('.calcDisplay');
  try {
    const result = eval(display.value);
    display.value = Number.isFinite(result) ? result.toFixed(2) : 'Ошибка';
  } catch {
    display.value = 'Ошибка';
    setTimeout(() => display.value = '', 1500);
  }
});

document.querySelector('.calcDisplay').addEventListener('input', e => {
  if (!/^[\d\.\+\-\*\/]*$/.test(e.target.value)) {
    e.target.value = e.target.value.slice(0, -1);
  }
});

// const spendingsBlock = document.querySelector(
//   ".main__spendings__content__spendings"
// );
// const addButton = document.querySelector(".main__spendings__content__add");
// const modal = document.querySelector(".modal");
// const total = document.querySelector(".main__chart__content__total");
// const canvas = document.querySelector("#chartCanvas");

// let spendings = [];

// function createSpending({ id, name, value }) {
//   const spending = document.createElement("div");
//   spending.className = "spending";
//   spending.dataset.id = id;

//   const spendingData = document.createElement("div");
//   spendingData.className = "spending__data";

//   const spendingName = document.createElement("p");
//   spendingName.innerHTML = name;
//   spendingData.appendChild(spendingName);

//   const spendingValue = document.createElement("p");
//   spendingValue.innerHTML = `${value}$`;
//   spendingData.appendChild(spendingValue);

//   const deletingSpending = document.createElement("button");
//   deletingSpending.innerHTML = ``;
//   deletingSpending.className = "spending__delete";

//   spending.appendChild(spendingData);
//   spending.appendChild(deletingSpending);

//   return spending;
// }

// function render() {
//   spendingsBlock.innerHTML = "";
//   spendings.forEach((spending) => {
//     const spendingElement = createSpending(spending);
//     spendingsBlock.appendChild(spendingElement);
//   });

//   total.innerHTML = "";
//   total.innerHTML = `${String(
//     spendings.reduce((acc, cur) => acc + cur.value, 0)
//   )}$`;

//   const spendingsData = Object.groupBy(spendings, ({ name }) => name);
//   const labels = Object.keys(spendingsData);
//   const data = [];

//   labels.forEach((label) => {
//     data.push(spendingsData[label].reduce((acc, cur) => acc + cur.value, 0));
//   });

//   chart.destroy();
//   if (data.length) {
//     chart = new Chart(canvas, {
//       type: "doughnut",
//       data: {
//         labels,
//         datasets: [
//           {
//             data,
//             label: "$",
//           },
//         ],
//       },
//     });
//   } else {
//     chart = new Chart(canvas, {
//       type: "doughnut",
//       data: {
//         labels: ["Расходы"],
//         datasets: [
//           {
//             data: ["1"],
//           },
//         ],
//       },
//     });
//   }
// }

// function addSpending(spendingData) {
//   if (!spendingData.spendingName || !spendingData.spendingValue) return;
//   spendings.push({
//     id: Date.now(),
//     name: spendingData.spendingName,
//     value: +spendingData.spendingValue,
//   });
//   render();
// }

// function removeSpending(id) {
//   spendings.splice(spendings.map((spending) => spending.id).indexOf(id), 1);
//   render();
// }

// function createModalContent() {
//   const modalContent = document.createElement("div");
//   modalContent.className = "modal__content";
//   modalContent.addEventListener("click", (e) => {
//     e.stopPropagation();
//   });

//   const form = document.createElement("form");
//   form.className = "add__spending__form";

//   const formTitle = document.createElement("h2");
//   formTitle.innerHTML = "Создание расхода";
//   form.appendChild(formTitle);

//   const nameInput = document.createElement("input");
//   nameInput.type = "text";
//   nameInput.placeholder = "Название расхода";
//   nameInput.name = "spendingName";
//   form.appendChild(nameInput);

//   const valueInput = document.createElement("input");
//   valueInput.type = "numnber";
//   valueInput.placeholder = "Сумма";
//   valueInput.name = "spendingValue";
//   form.appendChild(valueInput);

//   const confirmAddSpending = document.createElement("button");
//   confirmAddSpending.type = "button";
//   confirmAddSpending.innerHTML = "Добавить";
//   confirmAddSpending.className = "add__spending__confirm";
//   confirmAddSpending.addEventListener("click", () => {
//     const spendingData = Object.fromEntries(new FormData(form));
//     addSpending(spendingData);
//   });
//   form.appendChild(confirmAddSpending);

//   modalContent.appendChild(form);
//   return modalContent;
// }

// var chart = new Chart(canvas, {
//   type: "doughnut",
//   data: {
//     labels: ["Расходы"],
//     datasets: [
//       {
//         data: ["1"],
//       },
//     ],
//   },
// });

// addButton.addEventListener("click", () => {
//   modal.classList.remove("hidden");
//   const modalContent = createModalContent();
//   modal.appendChild(modalContent);

//   modal.addEventListener("click", () => {
//     modal.classList.add("hidden");
//     modal.innerHTML = "";
//   });
// });

// spendingsBlock.addEventListener("click", (e) => {
//   if (e.target.classList.contains("spending__delete")) {
//     removeSpending(e.target.closest(".spending").dataset.id);
//   }
// });

// document.querySelector(".calcButton").addEventListener("click", () => {
//   const value = String(document.querySelector(".calcDisplay").value);

//   if (!value) return;

//   if (!value.match(/\d+[+-\/*]\d+/)) {
//     document.querySelector(".calcDisplay").value = "Недопустимые символы";
//     return;
//   }

//   document.querySelector(".calcDisplay").value = eval(value);
// });

// document.querySelector(".calcDisplay").addEventListener("click", (e) => {
//   if (!e.target.value.match(/\d+/)) e.target.value = "";
// });
