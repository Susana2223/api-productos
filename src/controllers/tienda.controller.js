//Este archivo contiene la logica del modulo TIENDAS
//5 procedimientos: listar, buscar, registrar, actualizar, eliminar

const { pool } = require('../config/database')

const validarCampos = ({ ciudad = '', direccion = '', telefono = '', responsable = '', apertura = '', cierre = '' } = {}) => {
    const errores = []
    if (String(ciudad).trim() === '') errores.push('La ciudad es obligatoria')
    if (String(direccion).trim() === '') errores.push('La direccion es obligatoria')
    if (!/^[0-9+ -]{7,15}$/.test(String(telefono).trim())) errores.push('Verifique el telefono')
    if (String(responsable).trim() === '') errores.push('El responsable es obligatorio')

    //Horas en formato HH:MM
    const formatoHora = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/
    if (!formatoHora.test(apertura)) errores.push('Verifique la hora de apertura')
    if (!formatoHora.test(cierre)) errores.push('Verifique la hora de cierre')
    if (formatoHora.test(apertura) && formatoHora.test(cierre)) {
        if (apertura.slice(0, 5) >= cierre.slice(0, 5)) errores.push('La apertura debe ser menor al cierre')
    }

    return errores
}

//API REST => http://miaplicacion.com/api/tiendas
const listarTiendas = async (req, res) => {
    try {
        const [tiendas] = await pool.query('SELECT * FROM tiendas ORDER BY id')
        res.status(200).json({
            ok: true,
            total: tiendas.length,
            data: tiendas
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}


const obtenerTienda = async (req, res) => {
    try {
        const id = Number(req.params.id)
        if (isNaN(id) || id <= 0) {
            return res.status(400).json({
                ok: false,
                message: 'El ID no es válido'
            })
        }

        const [registro] = await pool.execute('SELECT * FROM tiendas WHERE id = ?', [id])

        if (registro.length === 0) {
            return res.status(404).json({
                ok: false,
                message: 'No existe la tienda'
            })
        }

        res.status(200).json({
            ok: true,
            data: registro[0]
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}

const crearTienda = async (req, res) => {
    try {
        const errores = validarCampos(req.body)
        if (errores.length > 0) {
            return res.status(400).json({
                ok: false,
                message: 'Verifique los datos solicitados',
                errores
            })
        }

        const { ciudad, direccion, telefono, responsable, apertura, cierre } = req.body
        const consulta = 'INSERT INTO tiendas (ciudad, direccion, telefono, responsable, apertura, cierre) VALUES (?,?,?,?,?,?)'
        const [registro] = await pool.execute(consulta, [ciudad.trim(), direccion.trim(), telefono.trim(), responsable.trim(), apertura, cierre])

        res.status(201).json({
            ok: true,
            id: registro.insertId
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}

const actualizarTienda = async (req, res) => {
    try {
        const id = Number(req.params.id)
        if (isNaN(id) || id <= 0) {
            return res.status(400).json({
                ok: false,
                message: 'El ID no es válido'
            })
        }

        const errores = validarCampos(req.body)
        if (errores.length > 0) {
            return res.status(400).json({
                ok: false,
                message: 'Verifique los datos solicitados',
                errores
            })
        }

        //¿Y si el ID no existe?
        const [existe] = await pool.execute('SELECT id FROM tiendas WHERE id = ?', [id])
        if (existe.length === 0) {
            return res.status(404).json({
                ok: false,
                message: 'El ID no existe'
            })
        }


        const { ciudad, direccion, telefono, responsable, apertura, cierre } = req.body
        const consulta = 'UPDATE tiendas SET ciudad=?, direccion=?, telefono=?, responsable=?, apertura=?, cierre=?, update_at=NOW() WHERE id=?'
        const [resultado] = await pool.execute(consulta, [ciudad.trim(), direccion.trim(), telefono.trim(), responsable.trim(), apertura, cierre, id])

        res.status(200).json({
            ok: true,
            filasAfectadas: resultado.affectedRows
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}

const eliminarTienda = async (req, res) => {
    try {
        const id = Number(req.params.id)
        if (isNaN(id) || id <= 0) {
            return res.status(400).json({
                ok: false,
                message: 'El ID no es válido'
            })
        }

        const [existe] = await pool.execute('SELECT id FROM tiendas WHERE id = ?', [id])
        if (existe.length === 0) {
            return res.status(404).json({
                ok: false,
                message: 'El ID no existe'
            })
        }

        const [resultado] = await pool.execute('DELETE FROM tiendas WHERE id = ?', [id])

        res.status(200).json({
            ok: true,
            message: 'Tienda eliminada',
            filasAfectadas: resultado.affectedRows
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}

//Todos los métodos son EXPORTADOS (los utiliza "routes")
module.exports = {
    listarTiendas,
    obtenerTienda,
    crearTienda,
    actualizarTienda,
    eliminarTienda
}