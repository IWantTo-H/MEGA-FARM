from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS 
import json
import os
from datetime import datetime
import time


app = Flask(__name__)
CORS(app) 


PRODUCTS_FILE = 'BDProducts.json'
CLIENTS_FILE = 'BDClients.json'


def load_data(filename):
    if not os.path.exists(filename):
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump([], f, ensure_ascii=False, indent=4)
        return []
    with open(filename, 'r', encoding='utf-8') as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return []

def save_data(filename, data):
    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=4)
        


@app.route('/get_BDProducts', methods=['GET'])
def get_products():
    try:
        data = load_data(PRODUCTS_FILE)
        return jsonify(data)
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/add_BDProducts', methods=['POST'])
def add_product():
    try:
        new_entry = request.json
        if not new_entry:
            return jsonify({"status": "error", "message": "Данные не переданы"}), 400

        required_fields = ['name', 'description', 'price', 'quantity']
        if not all(field in new_entry for field in required_fields):
            return jsonify({"status": "error", "message": "Не все обязательные поля переданы"}), 400

        data = load_data(PRODUCTS_FILE)
        new_entry['id'] = len(data) + 1  
        data.append(new_entry)
        save_data(PRODUCTS_FILE, data)

        return jsonify({"status": "success", "message": "Товар добавлен", "id": new_entry['id']}), 201
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/get_BDProducts/<int:id>', methods=['GET'])
def get_product(id):
    try:
        data = load_data(PRODUCTS_FILE)
        product = next((p for p in data if p['id'] == id), None)
        if product:
            return jsonify(product)
        else:
            return jsonify({"status": "error", "message": "Товар не найден"}), 404
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/update_BDProducts/<int:id>', methods=['PUT'])
def update_product(id):
    try:
        data = request.json
        if not data:
            return jsonify({"status": "error", "message": "Данные не переданы"}), 400

        products = load_data(PRODUCTS_FILE)
        product = next((p for p in products if p['id'] == id), None)

        if product:
            product.update(data)
            save_data(PRODUCTS_FILE, products)
            return jsonify({"status": "success", "message": "Товар обновлен"})
        else:
            return jsonify({"status": "error", "message": "Товар не найден"}), 404
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/delete_BDProduct/<int:id>', methods=['DELETE'])
def delete_product(id):
    try:
        products = load_data(PRODUCTS_FILE)
        initial_length = len(products)
        products = [p for p in products if p['id'] != id]

        if len(products) < initial_length:
            save_data(PRODUCTS_FILE, products)
            return jsonify({"status": "success", "message": "Товар удален"})
        else:
            return jsonify({"status": "error", "message": "Товар не найден"}), 404
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


@app.route('/get_data', methods=['GET'])
def get_data():
    data = load_data(CLIENTS_FILE)
    return jsonify(data)

@app.route('/add_data', methods=['POST'])
def add_data():
    try:
        new_entry = request.json
        if not new_entry:
            return jsonify({"status": "error", "message": "No data provided"}), 400

        required_fields = ['fio', 'phone', 'email']
        if not all(field in new_entry for field in required_fields):
            return jsonify({"status": "error", "message": "Missing required fields"}), 400

        data = load_data(CLIENTS_FILE)
        new_entry['id'] = len(data) + 1
        new_entry['date'] = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        new_entry['status'] = 'Ожидание' 
        data.append(new_entry)
        save_data(CLIENTS_FILE, data)

        return jsonify({"status": "success"})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/update_status', methods=['POST'])
def update_status():
    try:
        request_data = request.json
        print("Полученные данные:", request_data) 
        entry_id = request_data.get('id')
        new_status = request_data.get('status')

        if not entry_id or not new_status:
            return jsonify({"status": "error", "message": "Missing id or status"}), 400

        data = load_data(CLIENTS_FILE)
        for entry in data:
            if entry['id'] == entry_id:
                entry['status'] = new_status
                save_data(CLIENTS_FILE, data)
                return jsonify({"status": "success"})

        return jsonify({"status": "error", "message": "Entry not found"}), 404
    except Exception as e:
        print("Ошибка:", e)
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/<path:filename>')
def static_files(filename):
    return send_from_directory('.', filename)

if __name__ == '__main__':
    app.run(debug=True)
