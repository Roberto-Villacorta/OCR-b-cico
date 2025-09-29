OCR Demo (k-NN simple)
======================

Descripción
-----------
Esta pequeña aplicación implementa un sistema OCR sencillo basado en:
- Cliente web (ocr.html + ocr.js) donde puedes dibujar un dígito en un canvas 200x200 (mapa 20x20).
- Servidor Flask (server.py) que recibe peticiones de entrenamiento y predicción.
- Lógica de OCR en ocr_module.py usando k-NN (vecino más cercano) sobre vectores binarios.

Cómo ejecutar
-------------
1. Instala dependencias (recomendado en un virtualenv):
   pip install -r requirements.txt

2. Ejecuta el servidor:
   python server.py

3. Abre en tu navegador:
   http://localhost:5000/

Uso
---
- Dibuja un dígito en el recuadro negro.
- Escribe el dígito en el campo "Digit" y pulsa "Train" para añadirlo al conjunto de muestras.
- Repite para varias muestras por cada dígito (mejor resultados con variabilidad).
- Pulsa "Test" para predecir el dígito dibujado.

Notas
-----
- El modelo es muy simple; mejores resultados se obtienen con muchas muestras de entrenamiento.
- No requiere librerías de ML pesadas.