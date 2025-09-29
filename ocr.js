var ocrDemo = {
    ANCHO_CANVAS: 200,
    ANCHO_TRADUCIDO: 20,
    ANCHO_PIXEL: 10,
    COLOR_AZUL: '#3a8cff',
    CONTADOR_PIXELES: 20,
    datos: null,           // array de 400 valores 0/1
    arregloEntrenamiento: [],
    TAMANIO_LOTE: 5,
    contadorPeticionesEntrenamiento: 0,

    funcionCarga: function() {
        var canvas = document.getElementById('canvas');
        canvas.dibujando = false;
        this.contexto = canvas.getContext('2d');
        this.reiniciarCanvas();
        // listeners
        canvas.addEventListener('mousemove', (e) => this.alMoverMouse(e, this.contexto, canvas));
        canvas.addEventListener('mousedown', (e) => this.alPresionarMouse(e, this.contexto, canvas));
        window.addEventListener('mouseup', (e) => this.alSoltarMouse(e));
        this.dibujarCuadricula(this.contexto);
        this.actualizarEstado("Listo");
    },

    reiniciarCanvas: function() {
        var canvas = document.getElementById('canvas');
        this.contexto = canvas.getContext('2d');
        // fondo negro
        this.contexto.fillStyle = '#000000';
        this.contexto.fillRect(0,0,this.ANCHO_CANVAS,this.ANCHO_CANVAS);
        // datos a cero
        this.datos = new Array(this.ANCHO_TRADUCIDO * this.ANCHO_TRADUCIDO).fill(0);
        this.dibujarCuadricula(this.contexto);
    },

    dibujarCuadricula: function(contexto) {
        contexto.strokeStyle = this.COLOR_AZUL;
        contexto.lineWidth = 0.5;
        for (var x = this.ANCHO_PIXEL; x < this.ANCHO_CANVAS; x += this.ANCHO_PIXEL) {
            contexto.beginPath();
            contexto.moveTo(x,0);
            contexto.lineTo(x,this.ANCHO_CANVAS);
            contexto.stroke();
        }
        for (var y = this.ANCHO_PIXEL; y < this.ANCHO_CANVAS; y += this.ANCHO_PIXEL) {
            contexto.beginPath();
            contexto.moveTo(0,y);
            contexto.lineTo(this.ANCHO_CANVAS,y);
            contexto.stroke();
        }
    },

    alMoverMouse: function(e, contexto, canvas) {
        if (!canvas.dibujando) return;
        this.rellenarCuadrado(contexto,
            e.clientX - canvas.getBoundingClientRect().left,
            e.clientY - canvas.getBoundingClientRect().top);
    },

    alPresionarMouse: function(e, contexto, canvas) {
        canvas.dibujando = true;
        this.rellenarCuadrado(contexto,
            e.clientX - canvas.getBoundingClientRect().left,
            e.clientY - canvas.getBoundingClientRect().top);
    },

    alSoltarMouse: function(e) {
        var canvas = document.getElementById('canvas');
        canvas.dibujando = false;
    },

    rellenarCuadrado: function(contexto, x, y) {
        var xPixel = Math.floor(x / this.ANCHO_PIXEL);
        var yPixel = Math.floor(y / this.ANCHO_PIXEL);
        if (xPixel < 0 || xPixel >= this.ANCHO_TRADUCIDO || yPixel < 0 || yPixel >= this.ANCHO_TRADUCIDO) return;
        var indice = xPixel * this.ANCHO_TRADUCIDO + yPixel;
        this.datos[indice] = 1;
        contexto.fillStyle = '#FFFFFF';
        contexto.fillRect(xPixel * this.ANCHO_PIXEL, yPixel * this.ANCHO_PIXEL, this.ANCHO_PIXEL, this.ANCHO_PIXEL);
        // redibujar líneas de cuadrícula para mantener orden
        this.dibujarCuadricula(contexto);
    },

    entrenar: function() {
        var valorDigito = document.getElementById("digito").value;
        if (valorDigito === "" || this.datos.indexOf(1) < 0) {
            alert("Por favor escribe un dígito (0-9) y dibuja antes de entrenar.");
            return;
        }
        valorDigito = parseInt(valorDigito);
        if (isNaN(valorDigito) || valorDigito < 0 || valorDigito > 9) {
            alert("Dígito inválido. Introduce 0-9.");
            return;
        }
        this.arregloEntrenamiento.push({"vector": this.datos.slice(), "etiqueta": valorDigito});
        this.contadorPeticionesEntrenamiento++;
        this.actualizarEstado("Muestras en cola: " + this.arregloEntrenamiento.length);
        if (this.contadorPeticionesEntrenamiento >= this.TAMANIO_LOTE) {
            this.enviarDatos({arregloEntrenamiento: this.arregloEntrenamiento, entrenar: true});
            this.contadorPeticionesEntrenamiento = 0;
            this.arregloEntrenamiento = [];
        } else {
            // también enviar individualmente para simplicidad
            this.enviarDatos({vector: this.datos, etiqueta: valorDigito});
        }
    },

    probar: function() {
        if (this.datos.indexOf(1) < 0) {
            alert("Dibuja un dígito antes de probar.");
            return;
        }
        this.enviarDatos({imagen: this.datos, predecir: true});
    },

    limpiarMuestras: async function() {
        if (!confirm("¿Borrar todas las muestras almacenadas?")) return;
        this.enviarDatos({limpiar: true});
    },

    enviarDatos: function(datosJSON) {
        this.actualizarEstado("Enviando al servidor...");
        fetch('/api', {
            method: 'POST',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify(datosJSON)
        }).then(resp => resp.json())
        .then(datos => {
            console.log("Respuesta servidor:", datos);
            if (datos.prediccion !== undefined) {
                this.actualizarEstado("Predicción: " + datos.prediccion + " (dist=" + (Math.round((datos.distancia||0)*100)/100) + ")");
            } else if (datos.estado) {
                this.actualizarEstado("OK. Añadidas: " + (datos.agregadas || 0));
            } else if (datos.error) {
                this.actualizarEstado("Error: " + datos.error);
            } else {
                this.actualizarEstado("Respuesta recibida.");
            }
        }).catch(err => {
            console.error(err);
            this.actualizarEstado("Error comunicando con el servidor.");
        });
    },

    actualizarEstado: function(mensaje) {
        document.getElementById('estado').innerText = mensaje;
    }
};