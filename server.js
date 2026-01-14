const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('./database');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// CORS configurado para GitHub Pages
app.use(cors({
    origin: '*', // Acepta todas las URLs (cambiar después)
    methods: ['GET', 'POST'],
    credentials: true
}));

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ------------------------------
// REGISTRO
app.post('/registro', async (req, res) => {
    const { usuario, email, password } = req.body;

    if (!usuario || !email || !password) {
        return res.status(400).json({ 
            exito: false, 
            mensaje: 'todos los campos son obligatorios' 
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.run(
            `INSERT INTO usuarios (usuario, email, password) VALUES (?, ?, ?)`,
            [usuario, email, hashedPassword],
            function (err) {
                if (err) {
                    if (err.message.includes('UNIQUE')) {
                        return res.status(409).json({ 
                            exito: false, 
                            mensaje: 'usuario o email ya registrado' 
                        });
                    }
                    return res.status(500).json({ 
                        exito: false, 
                        mensaje: 'error al registrar usuario' 
                    });
                }
                res.json({ exito: true });
            }
        );
    } catch (error) {
        res.status(500).json({ 
            exito: false, 
            mensaje: 'error del servidor' 
        });
    }
});

// ------------------------------
// LOGIN
app.post('/login', (req, res) => {
    const { usuario, password } = req.body;

    if (!usuario || !password) {
        return res.status(400).json({ 
            exito: false, 
            mensaje: 'todos los campos son obligatorios' 
        });
    }

    db.get(
        `SELECT * FROM usuarios WHERE usuario = ?`, 
        [usuario], 
        async (err, row) => {
            if (err) {
                return res.status(500).json({ 
                    exito: false, 
                    mensaje: 'error del servidor' 
                });
            }
            
            if (!row) {
                return res.status(404).json({ 
                    exito: false, 
                    mensaje: 'usuario no encontrado' 
                });
            }

            const match = await bcrypt.compare(password, row.password);
            
            if (!match) {
                return res.status(401).json({ 
                    exito: false, 
                    mensaje: 'contraseña incorrecta' 
                });
            }

            res.json({ 
                exito: true, 
                mensaje: 'inicio de sesión correcto' 
            });
        }
    );
});

// ------------------------------
// Rutas para evitar errores de extensiones
app.post('/generate/tone', (req, res) => {
    res.status(501).json({ message: 'no implementado' });
});

app.get('/writing/get_template_list', (req, res) => {
    res.json({ templates: [] });
});

app.get('/site_integration/template_list', (req, res) => {
    res.json({ templates: [] });
});

// ------------------------------
// Página principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404
app.use((req, res) => {
    res.status(404).send('Página no encontrada');
});

// ------------------------------
app.listen(PORT, () => {
    console.log(`✅ Servidor corriendo en puerto ${PORT}`);
});