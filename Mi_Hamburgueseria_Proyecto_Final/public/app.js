// Aplicación Vue: conecta la interfaz con las API creadas en server.js.
const { createApp } = Vue;

createApp({
  data() {
    return {
      productos: [],
      cargando: true,
      errorMenu: '',
      categoriaActiva: 'Todos',
      pedido: [],
      form: { nombre: '', correo: '', mensaje: '' },
      enviando: false,
      respuestaContacto: '',
      contactoError: false,
      musicaActiva: false,
      grafico: null
    };
  },
  computed: {
    // Vue recalcula los productos visibles cuando cambia la categoría.
    categorias() {
      return ['Todos', ...new Set(this.productos.map(p => p.categoria))];
    },
    productosFiltrados() {
      if (this.categoriaActiva === 'Todos') return this.productos;
      return this.productos.filter(p => p.categoria === this.categoriaActiva);
    },
    totalItems() {
      return this.pedido.reduce((total, item) => total + item.cantidad, 0);
    },
    totalPedido() {
      return this.pedido.reduce((total, item) => total + item.precio * item.cantidad, 0);
    }
  },
  methods: {
    async cargarMenu() {
      try {
        const respuesta = await fetch('/api/menu');
        if (!respuesta.ok) throw new Error('No se pudo consultar el menú.');
        this.productos = await respuesta.json();
        this.$nextTick(this.crearGrafico);
      } catch (error) {
        this.errorMenu = 'No se pudo cargar el menú. Comprueba que el servidor esté encendido.';
        console.error(error);
      } finally {
        this.cargando = false;
      }
    },
    imagenProducto(id) {
      const imagenes = {
        1: 'hamburguesa clasica.jpeg',
        2: 'doble carne.jpeg',
        3: 'hamburguesa de doble queso.jpeg',
        4: 'iinicio.jpeg'
      };
      return imagenes[id] || 'iinicio.jpeg';
    },
    agregarAlPedido(producto) {
      const existente = this.pedido.find(item => item.id === producto.id);
      if (existente) existente.cantidad += 1;
      else this.pedido.push({ ...producto, cantidad: 1 });
    },
    async enviarContacto() {
      this.enviando = true;
      this.respuestaContacto = '';
      this.contactoError = false;
      try {
        const respuesta = await fetch('/api/contacto', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.form)
        });
        const datos = await respuesta.json();
        if (!respuesta.ok) throw new Error(datos.error || 'No se pudo enviar el mensaje.');
        this.respuestaContacto = datos.texto;
        this.form = { nombre: '', correo: '', mensaje: '' };
      } catch (error) {
        this.contactoError = true;
        this.respuestaContacto = error.message;
      } finally {
        this.enviando = false;
      }
    },
    alternarMusica() {
      const audio = document.getElementById('musica');
      if (this.musicaActiva) {
        audio.pause();
        this.musicaActiva = false;
      } else {
        audio.play().then(() => { this.musicaActiva = true; })
          .catch(() => { this.respuestaContacto = 'No se pudo reproducir el audio en este navegador.'; });
      }
    },
    crearGrafico() {
      const canvas = document.getElementById('menuChart');
      if (!canvas || !window.Chart || !this.productos.length) return;
      if (this.grafico) this.grafico.destroy();
      this.grafico = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: this.productos.map(p => p.nombre),
          datasets: [{
            label: 'Precio en dólares',
            data: this.productos.map(p => Number(p.precio)),
            backgroundColor: ['#f5a623', '#292929', '#d98b12', '#777'],
            borderRadius: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { callback: value => '$' + value } } }
        }
      });
      canvas.parentElement.style.height = '330px';
    }
  },
  mounted() {
    this.cargarMenu();
  }
}).mount('#app');
