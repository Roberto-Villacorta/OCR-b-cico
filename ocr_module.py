import json, os, math
from typing import List, Tuple

class OCRModel:
    """
    Modelo simple basado en k-NN (k=1) para OCR de dígitos.
    Guarda muestras como vectores binarios (0/1) en muestras.json con su etiqueta.
    """
    def __init__(self, ruta_archivo: str):
        self.ruta_archivo = ruta_archivo
        self.muestras = []  # lista de dicts: {"vector": [...], "etiqueta": int}
        self.cargar_muestras()

    def cargar_muestras(self):
        """Cargar muestras desde archivo JSON."""
        if os.path.exists(self.ruta_archivo):
            try:
                with open(self.ruta_archivo, 'r') as archivo:
                    datos = json.load(archivo)
                    # Convertir formato antiguo a nuevo si es necesario
                    for muestra in datos:
                        if 'x' in muestra:
                            # Formato antiguo: convertir a nuevo
                            muestra['vector'] = muestra.pop('x')
                        if 'label' in muestra:
                            muestra['etiqueta'] = muestra.pop('label')
                    self.muestras = datos
            except Exception as e:
                print(f"Error cargando muestras: {e}")
                self.muestras = []

    def guardar(self):
        """Guardar las muestras en disco (JSON)."""
        with open(self.ruta_archivo, 'w') as archivo:
            json.dump(self.muestras, archivo)

    def agregar_muestra(self, vector: List[int], etiqueta: int):
        """Añadir una muestra. Convierte valores a ints (0/1) y verifica tamaño."""
        if not isinstance(vector, list):
            raise ValueError("El vector debe ser una lista")
        
        vector_binario = [1 if valor else 0 for valor in vector]
        
        # Si no hay muestras previas se acepta cualquier tamaño; en adelante se exige el mismo tamaño.
        if self.muestras and len(vector_binario) != len(self.muestras[0]['vector']):
            raise ValueError(f"Tamaño de vector inconsistente. Esperado: {len(self.muestras[0]['vector'])}, Obtenido: {len(vector_binario)}")
        
        self.muestras.append({"vector": vector_binario, "etiqueta": int(etiqueta)})
        return True

    def _calcular_distancia(self, vector_a: List[int], vector_b: List[int]) -> float:
        """Distancia euclídea entre vectores binarios."""
        return math.sqrt(sum((a - b)**2 for a, b in zip(vector_a, vector_b)))

    def predecir(self, vector_entrada: List[int]) -> Tuple[int, float]:
        """Predecir: devuelve (etiqueta, distancia) del vecino más cercano.
        Si no hay muestras devuelve (-1, inf).
        """
        if not self.muestras:
            return -1, float('inf')
        
        vector_binario = [1 if valor else 0 for valor in vector_entrada]
        
        if len(vector_binario) != len(self.muestras[0]['vector']):
            raise ValueError(f"Tamaño del vector de entrada no coincide. Esperado: {len(self.muestras[0]['vector'])}, Obtenido: {len(vector_binario)}")
        
        mejor_etiqueta = None
        mejor_distancia = float('inf')
        
        for muestra in self.muestras:
            distancia = self._calcular_distancia(vector_binario, muestra['vector'])
            if distancia < mejor_distancia:
                mejor_distancia = distancia
                mejor_etiqueta = muestra['etiqueta']
        
        return mejor_etiqueta, mejor_distancia