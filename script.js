document.addEventListener('DOMContentLoaded', function() {
    const form = document.querySelector('#price-request-form form');
    const tableBody = document.querySelector('#data-table-body');
    const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
    
    if (form && submitBtn) {
        submitBtn.id = 'btn3';
        
        form.addEventListener('submit', function(event) {
            event.preventDefault();

            submitBtn.setAttribute('class', 'submit process');
            submitBtn.innerHTML = 'Отправка';
            
            const formData = {
                fio: document.getElementById('fio').value,
                phone: document.getElementById('phone').value,
                email: document.getElementById('email').value
            };

            setTimeout(() => {
                fetch('http://127.0.0.1:5000/add_data', {  
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                })
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Ошибка сети: ' + response.statusText);
                    }
                    return response.json(); 
                })
                .then(data => {
                    if (data.status === 'success') {
                        submitBtn.setAttribute('class', 'submit submitted');
                        submitBtn.innerHTML = 'Отправлено';
                        
                        setTimeout(() => {
                            submitBtn.removeAttribute('class');
                            submitBtn.innerHTML = 'Отправить';
                            form.reset();
                        }, 7000);
                    } else {
                        throw new Error(data.message || 'Неизвестная ошибка');
                    }
                })
                .catch(error => {
                    console.error('Ошибка при отправке данных:', error);
                    submitBtn.setAttribute('class', 'submit error');
                    submitBtn.innerHTML = 'Ошибка';
        
                    setTimeout(() => {
                        submitBtn.removeAttribute('class');
                        submitBtn.innerHTML = 'Отправить';
                    }, 7000);
                });
            }, 5000);
        });
    }

    if (tableBody) {
        fetch('http://127.0.0.1:5000/get_data')  
            .then(response => {
                if (!response.ok) {
                    throw new Error('Ошибка сети: ' + response.statusText);
                }
                return response.json();  
            })
            .then(data => {
                tableBody.innerHTML = '';
                data.forEach(entry => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${entry.id}</td>
                        <td>${entry.fio}</td>
                        <td>${entry.phone}</td>
                        <td>${entry.email}</td>
                        <td>${entry.date}</td>
                    `;
                    tableBody.appendChild(row);
                });
            })
            .catch(error => {
                console.error('Ошибка при получении данных:', error);
                alert('Ошибка при получении данных: ' + error.message);
            });
    }
});