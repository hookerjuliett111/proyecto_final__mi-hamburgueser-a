const express = require('express');
const path = require('path');

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Productos del negocio
const productos = [
  {
    id: 1,
    nombre: 'Hamburguesa Clásica',
    descripcion: 'Carne jugosa, lechuga, tomate y salsa de la casa.',
    precio: 5.99,
    categoria: 'Hamburguesas'
  },
  {
    id: 2,
    nombre: 'Doble Carne',
    descripcion: 'Dos carnes, doble queso cheddar y tocino crujiente.',
    precio: 7.99,
    categoria: 'Hamburguesas'
  },
  {
    id: 3,
    nombre: 'Hamburguesa Doble Queso',
    descripcion: 'Queso derretido, carne premium y pan artesanal.',
    precio: 6.99,
    categoria: 'Hamburguesas'
  },
  {
    id: 4,
    nombre: 'Papas fritas',
    descripcion: 'Papas fritas crujientes como acompañamiento.',
    precio: 2.50,
    categoria: 'Acompañamientos'
  }
];

// Almacenamiento temporal de mensajes mientras el servidor está encendido
const mensajes = [];

app.get('/api/menu', (req, res) => {
  res.json(productos);
});

app.post('/api/contacto', (req, res) => {
  const { nombre, correo, mensaje } = req.body;

  if (!nombre || !correo || !correo.includes('@') || !mensaje) {
    return res.status(400).json({
      error: 'Completa todos los campos e introduce un correo válido.'
    });
  }

  const nuevoMensaje = {
    id: mensajes.length + 1,
    nombre,
    correo,
    mensaje
  };

  mensajes.push(nuevoMensaje);
  console.log('Mensaje recibido:', nuevoMensaje);

  res.status(201).json({
    texto: '¡Mensaje enviado correctamente! Gracias por contactarnos.'
  });
});

app.get('/api/mensajes', (req, res) => {
  res.json(mensajes);
});

app.listen(PUERTO, () => {
  console.log(`Servidor listo en http://localhost:${PUERTO}`);
});
