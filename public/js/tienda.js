const API = '/api/tiendas'

//Gestion del DOM
const formTienda = document.getElementById('formTienda')
const formBuscar = document.getElementById('formBuscar')
const cuerpoTabla = document.getElementById('cuerpoTabla')
const mensaje = document.getElementById('mensaje')
const tituloFormulario = document.getElementById('tituloFormulario')

//Cajas del formulario de registro
const campoID = document.getElementById('id')
const ciudad = document.getElementById('ciudad')
const direccion = document.getElementById('direccion')
const telefono = document.getElementById('telefono')
const responsable = document.getElementById('responsable')
const apertura = document.getElementById('apertura')
const cierre = document.getElementById('cierre')

//Caja de formulario de búsqueda y botones
const buscarId = document.getElementById('buscarId')
const mostrarTodos = document.getElementById('mostrarTodos')
const cancelar = document.getElementById('cancelar')

//Muestra un texto de error en la pagina (si no hay texto, limpia el mensaje)
function mostrarMensaje(texto) {
    mensaje.innerHTML = texto === '' ? '' : `<div class='alert alert-danger'>${texto}</div>`
}

//Renderiza los datos obtenidos API REST en el cuerpo de la tabla
function dibujarTabla(tiendas) {
    //Si no hay tiendas registradas en la BD...
    if (tiendas.length === 0) {
        cuerpoTabla.innerHTML = `<tr><td colspan='8' class='text-center'>No hay tiendas</td></tr>`
        return;
    }

    //Reiniciar cuerpo tabla
    cuerpoTabla.innerHTML = ''

    //la hora como 00:00:00
    tiendas.forEach(t => {
        cuerpoTabla.innerHTML += `
    <tr>
      <td>${t.id}</td>
      <td>${t.ciudad}</td>
      <td>${t.direccion}</td>
      <td>${t.telefono}</td>
      <td>${t.responsable}</td>
      <td>${t.apertura.slice(0, 5)}</td>
      <td>${t.cierre.slice(0, 5)}</td>
      <td>
        <button type='button' onclick='editarTienda(${t.id})' class='btn-sm btn-solid theme-primary'>Editar</button>
        <button type='button' onclick='eliminarTienda(${t.id})' class='btn-sm btn-outline theme-danger'>Eliminar</button>
      </td>
    </tr>
    `
    })
} //fin de dibujarTabla()

//Conectamos al BACKEND para buscar el ID y llenar el formulario
async function editarTienda(id) {
    try {
        const respuesta = await fetch(`${API}/${id}`)
        const resultado = await respuesta.json()

        if (!resultado.ok) {
            mostrarMensaje('El ID no corresponde a ninguna tienda')
            return;
        }

        //En caso exista
        const tienda = resultado.data

        //Campos formulario <- Atributos del objeto
        campoID.value = tienda.id
        ciudad.value = tienda.ciudad
        direccion.value = tienda.direccion
        telefono.value = tienda.telefono
        responsable.value = tienda.responsable
        apertura.value = tienda.apertura.slice(0, 5)
        cierre.value = tienda.cierre.slice(0, 5)

        tituloFormulario.innerText = 'Editar tienda'
        mostrarMensaje('')
    } catch (e) {
        console.error(e)
    }
}

async function eliminarTienda(id) {
    const rpta = confirm('¿Está seguro de eliminar?')
    if (!rpta) { return; }

    try {
        const respuesta = await fetch(`${API}/${id}`, { method: 'DELETE' })
        const resultado = await respuesta.json()

        if (!resultado.ok) {
            mostrarMensaje('No se pudo eliminar')
            return;
        }
        mostrarMensaje('')
        cargarTiendas()

    } catch (e) {
        console.error(e)
    }
}

//¿Cómo accedemos a los datos? -> BACKEND
async function cargarTiendas() {
    try {
        const respuesta = await fetch(API)
        const resultado = await respuesta.json()
        dibujarTabla(resultado.data)
    } catch (e) {
        console.error(e)
    }
}

//Funcion para registrar o actualizar una tienda -> BACKEND
async function guardarTienda() {
    //Crear objeto JS -> enviar datos
    const tienda = {
        ciudad: ciudad.value,
        direccion: direccion.value,
        telefono: telefono.value,
        responsable: responsable.value,
        apertura: apertura.value,
        cierre: cierre.value
    }

    try {
        //Debemos evaluar si registramos o actualizamos una tienda
        const editando = campoID.value !== ''

        //Construiremos una URL que varía en función de la acción
        const url = editando ? `${API}/${campoID.value}` : API

        //El método puede variar
        const metodo = editando ? 'PUT' : 'POST'

        const respuesta = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(tienda)
        })

        const resultado = await respuesta.json()

        //Si el backend encontró errores, los mostramos
        if (!resultado.ok) {
            const errores = resultado.errores ? resultado.errores.join('. ') : resultado.message
            mostrarMensaje(errores)
            return;
        }

        //Actualizamos la lista
        limpiarFormulario()
        cargarTiendas()

    } catch (e) {
        console.error(e)
    }
}

//Deja el formulario listo para registrar una nueva tienda
function limpiarFormulario() {
    campoID.value = ''
    formTienda.reset()
    tituloFormulario.innerText = 'Nueva tienda'
    mostrarMensaje('')
    ciudad.focus()
}

//Búsqueda es a través PK -> BACKEND
async function buscarTienda(id) {
    try {
        const respuesta = await fetch(`${API}/${id}`)
        const resultado = await respuesta.json()

        if (!respuesta.ok) {
            dibujarTabla([])
            return
        }

        //data es un objeto {} por lo que lo enviamos como arreglo [{}]
        dibujarTabla([resultado.data])
    } catch (e) {
        console.error(e)
    }
}

formBuscar.addEventListener('submit', function (e) {
    e.preventDefault()
    buscarTienda(buscarId.value)
})

//Controlar el evento SUBMIT (envio) del formulario
formTienda.addEventListener('submit', function (e) {
    e.preventDefault() //Stop

    const rpta = confirm('¿Está seguro de guardar la tienda?')
    if (!rpta) { return; }

    guardarTienda()  //Esta función gestiona el proceso
})

mostrarTodos.addEventListener('click', function () {
    buscarId.value = ''
    cargarTiendas()
})

cancelar.addEventListener('click', limpiarFormulario)

cargarTiendas()