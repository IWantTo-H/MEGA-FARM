const form = document.querySelector('.block3 form');
const successMessage = document.getElementById('success-message');

if (form && successMessage) { 
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    console.log("Форма отправляется!");
    successMessage.classList.remove('hidden');
    successMessage.classList.add('show');
    console.log("Сообщение показано!");

    setTimeout(() => {
      successMessage.classList.remove('show');
      successMessage.classList.add('hidden');
      console.log("Сообщение скрыто!");
    }, 5000);
  });
} else {
  console.error("Ошибка: Не найдены элементы формы или сообщения.");
}

