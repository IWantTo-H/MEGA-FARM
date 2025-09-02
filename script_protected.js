document.addEventListener('DOMContentLoaded', function() {
    var tableBody = document.getElementById('data-table-body');
    var productsTableBody = document.getElementById('products-table-body');
    var productForm = document.getElementById('productForm');
    var modal = document.getElementById('productModal');
    var modalTitle = document.getElementById('modalTitle');
    var editingProductId = null;

    function loadData() {
        fetch('http://127.0.0.1:5000/get_data')
            .then(function(response) {
                return response.json();
            })
            .then(function(data) {
                tableBody.innerHTML = '';
                data.forEach(function(entry) {
                    var row = document.createElement('tr');
                    row.innerHTML = '<td>' + entry.id + '</td>' +
                                    '<td>' + entry.fio + '</td>' +
                                    '<td>' + entry.phone + '</td>' +
                                    '<td>' + entry.email + '</td>' +
                                    '<td>' + entry.date + '</td>' +
                                    '<td class="status-' + (entry.status || 'pending') + '">' + (entry.status || 'Ожидание') + '</td>' +
                                    '<td>' +
                                    '<button class="btn1" onclick="updateStatus(' + entry.id + ', \'Отправлено\')">Одобрить</button>' +
                                    '<button onclick="updateStatus(' + entry.id + ', \'Запрос отклонен\')">Отклонить</button>' +
                                    '</td>';
                    tableBody.appendChild(row);
                });
            })
            .catch(function(error) {
                console.error('Ошибка при получении данных:', error);
            });
    }

    function loadProducts() {
        fetch('http://127.0.0.1:5000/get_BDProducts')
            .then(function(response) {
                if (!response.ok) {
                    throw new Error('Ошибка сети: ' + response.statusText);
                }
                return response.json();
            })
            .then(function(data) {
                productsTableBody.innerHTML = '';
                if (data.length === 0) {
                    productsTableBody.innerHTML = '<tr><td colspan="6">Нет данных о товарах</td></tr>';
                } else {
                    data.forEach(function(product) {
                        var row = document.createElement('tr');
                        row.innerHTML = '<td>' + product.id + '</td>' +
                                       '<td>' + product.name + '</td>' +
                                       '<td>' + product.description + '</td>' +
                                       '<td>' + product.price + '</td>' +
                                       '<td>' + product.quantity + '</td>' +
                                       '<td>' +
                                       '<button onclick="editProduct(' + product.id + ')">Изменить</button>' +
                                       '<button onclick="deleteProduct(' + product.id + ')">Удалить</button>' +
                                       '</td>';
                        productsTableBody.appendChild(row);
                    });
                }
            })
            .catch(function(error) {
                console.error('Ошибка при получении товаров:', error);
                productsTableBody.innerHTML = '<tr><td colspan="6">Ошибка при загрузке данных</td></tr>';
            });
    }

    window.openAddModal = function() {
        editingProductId = null;
        modalTitle.textContent = 'Добавить товар';
        productForm.reset();
        modal.style.display = 'block';
    };

    window.editProduct = function(id) {
        editingProductId = id;
        fetch('http://127.0.0.1:5000/get_BDProducts/' + id)
            .then(function(response) {
                if (!response.ok) {
                    throw new Error('Ошибка сети: ' + response.statusText);
                }
                return response.json();
            })
            .then(function(product) {
                modalTitle.textContent = 'Редактировать товар';
                document.getElementById('productId').value = product.id;
                document.getElementById('productName').value = product.name;
                document.getElementById('productDescription').value = product.description;
                document.getElementById('productPrice').value = product.price;
                document.getElementById('productQuantity').value = product.quantity;
                modal.style.display = 'block';
            })
            .catch(function(error) {
                console.error('Ошибка при получении товара:', error);
            });
    };

    window.closeModal = function() {
        modal.style.display = 'none';
    };

    productForm.addEventListener('submit', function(event) {
        event.preventDefault();

        var price = document.getElementById('productPrice').value;

        if (isNaN(parseFloat(price))) {
            alert('Цена должна быть числом (например, 10.99)');
            return;
        }

        var productData = {
            id: editingProductId,
            name: document.getElementById('productName').value,
            description: document.getElementById('productDescription').value,
            price: parseFloat(price),
            quantity: parseInt(document.getElementById('productQuantity').value)
        };

        var url = editingProductId 
            ? 'http://127.0.0.1:5000/update_BDProducts/' + editingProductId
            : 'http://127.0.0.1:5000/add_BDProducts';
        var method = editingProductId ? 'PUT' : 'POST';

        fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData)
        })
        .then(function(response) {
            if (!response.ok) {
                throw new Error('Ошибка сети: ' + response.statusText);
            }
            return response.json();
        })
        .then(function(data) {
            if (data.status === 'success') {
                closeModal();
                loadProducts();
            } else {
                alert('Ошибка: ' + data.message);
            }
        })
        .catch(function(error) {
            console.error('Ошибка при сохранении товара:', error);
        });
    });

    window.deleteProduct = function(id) {
        if (confirm('Вы уверены, что хотите удалить этот товар?')) {
            fetch('http://127.0.0.1:5000/delete_BDProduct/' + id, {
                method: 'DELETE'
            })
            .then(function(response) {
                if (!response.ok) {
                    throw new Error('Ошибка сети: ' + response.statusText);
                }
                return response.json();
            })
            .then(function(data) {
                if (data.status === 'success') {
                    loadProducts();
                } else {
                    alert('Ошибка: ' + data.message);
                }
            })
            .catch(function(error) {
                console.error('Ошибка при удалении товара:', error);
            });
        }
    };

    window.updateStatus = function(id, status) {
        fetch('http://127.0.0.1:5000/update_status', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: id, status: status })
        })
        .then(function(response) {
            if (!response.ok) {
                throw new Error('Ошибка сети: ' + response.statusText);
            }
            return response.json();
        })
        .then(function(data) {
            if (data.status === 'success') {
                loadData(); 
            } else {
                alert('Ошибка: ' + data.message);
            }
        })
        .catch(function(error) {
            console.error('Ошибка при обновлении статуса:', error);
            alert('Ошибка при обновлении статуса: ' + error.message);
        });
    };

    loadData();
    loadProducts();
});