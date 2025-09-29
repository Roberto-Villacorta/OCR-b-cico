from flask import Flask, request, jsonify, send_from_directory
from ocr_module import OCRModel
import os

app = Flask(__name__, static_folder='.')

RUTA_ARCHIVO_MODELO = os.path.join(os.path.dirname(__file__), 'muestras.json')
modelo = OCRModel(RUTA_ARCHIVO_MODELO)

@app.route('/')
def inicio():
    return send_from_directory('.', 'ocr.html')

@app.route('/<path:nombre_archivo>')
def archivos_estaticos(nombre_archivo):
    return send_from_directory('.', nombre_archivo)

@app.route('/api', methods=['POST'])
def api():
    datos = request.get_json()
    if not datos:
        return jsonify({"error":"JSON inválido"}), 400

    # Manejar solicitud de limpieza
    if datos.get('limpiar'):
        modelo.muestras = []
        modelo.guardar()
        return jsonify({"estado":"ok", "mensaje": "Todas las muestras han sido eliminadas"}), 200

    # Entrenamiento por lote
    if datos.get('entrenar'):
        arreglo_entrenamiento = datos.get('arregloEntrenamiento', [])
        agregadas = 0
        for elemento in arreglo_entrenamiento:
            # Manejar tanto 'vector' (nuevo) como 'y0' (viejo) para compatibilidad
            vector = elemento.get('vector') or elemento.get('y0')
            etiqueta = elemento.get('etiqueta') or elemento.get('label')
            if isinstance(vector, list) and etiqueta is not None:
                try:
                    modelo.agregar_muestra(vector, int(etiqueta))
                    agregadas += 1
                except Exception as e:
                    print(f"Error agregando muestra: {e}")
        modelo.guardar()
        return jsonify({"estado":"ok","agregadas":agregadas}), 200

    # Elemento individual de entrenamiento (compatibilidad)
    vector = datos.get('vector') or datos.get('y0')
    etiqueta = datos.get('etiqueta') or datos.get('label')
    
    if vector is not None and etiqueta is not None:
        try:
            modelo.agregar_muestra(vector, int(etiqueta))
            modelo.guardar()
            return jsonify({"estado":"ok","agregadas":1}), 200
        except Exception as e:
            return jsonify({"error": f"Error agregando muestra: {str(e)}"}), 400

    # Predicción
    if datos.get('predecir') or datos.get('predict'):
        imagen = datos.get('imagen') or datos.get('image') or datos.get('vector') or datos.get('y0')
        if not isinstance(imagen, list):
            return jsonify({"error":"Datos de imagen inválidos"}), 400
        try:
            prediccion, distancia = modelo.predecir(imagen)
            return jsonify({"prediccion": prediccion, "distancia": distancia}), 200
        except Exception as e:
            return jsonify({"error": f"Error en predicción: {str(e)}"}), 400

    return jsonify({"error":"petición desconocida"}), 400

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)