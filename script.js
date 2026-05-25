let carrito = [];

document.addEventListener('DOMContentLoaded', () => {
    // 1. Control de los contadores (+ y -) integrados en las tarjetas
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        const btnMinus = card.querySelector('.btn-qty-minus');
        const btnPlus = card.querySelector('.btn-qty-plus');
        const qtyNumber = card.querySelector('.qty-number');
        const btnAdd = card.querySelector('.btn-add');

        // Incrementar el número visual
        btnPlus.addEventListener('click', () => {
            let currentQty = parseInt(qtyNumber.textContent);
            qtyNumber.textContent = currentQty + 1;
        });

        // Decrementar el número visual (mínimo 1)
        btnMinus.addEventListener('click', () => {
            let currentQty = parseInt(qtyNumber.textContent);
            if (currentQty > 1) {
                qtyNumber.textContent = currentQty - 1;
            }
        });

        // Evento para agregar al carrito la cantidad que marque el contador
        btnAdd.addEventListener('click', () => {
            const id = card.getAttribute('data-id');
            const nombre = card.getAttribute('data-name');
            const precio = parseFloat(card.getAttribute('data-price'));
            const cantidadAAgregar = parseInt(qtyNumber.textContent);

            const existe = carrito.find(item => item.id === id);

            if (existe) {
                existe.cantidad += cantidadAAgregar;
            } else {
                carrito.push({
                    id: id,
                    nombre: nombre,
                    precio: precio,
                    cantidad: cantidadAAgregar
                });
            }

            // Regresar el selector de la tarjeta a 1 para la siguiente compra
            qtyNumber.textContent = '1';
            actualizarCarrito();
        });
    });

    // 2. Control para enviar la orden por WhatsApp
    const botonWhatsApp = document.querySelector('.btn-whatsapp');
    if (botonWhatsApp) {
        botonWhatsApp.addEventListener('click', enviarPedidoWhatsApp);
    }
});

// 3. Función para redibuja y calcular el carrito en pantalla
function actualizarCarrito() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const totalAmountContainer = document.querySelector('.total-amount');
    
    cartItemsContainer.innerHTML = '';
    
    if (carrito.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">El carrito está vacío</p>';
        totalAmountContainer.textContent = 'S/ 0.00';
        return;
    }
    
    let total = 0;
    
    carrito.forEach(producto => {
        const subtotal = producto.precio * producto.cantidad;
        total += subtotal;
        
        const itemRow = document.createElement('div');
        itemRow.className = 'cart-item';
        itemRow.innerHTML = `
            <span class="cart-item-name">${producto.cantidad}x ${producto.nombre}</span>
            <div class="cart-item-right">
                <span class="cart-item-price">S/ ${subtotal.toFixed(2)}</span>
                <button class="btn-remove-one" data-id="${producto.id}">-1</button>
            </div>
        `;
        cartItemsContainer.appendChild(itemRow);
    });
    
    totalAmountContainer.textContent = `S/ ${total.toFixed(2)}`;
    
    // Activar los botones "-1" generados en el carrito
    const botonesRestar = document.querySelectorAll('.btn-remove-one');
    botonesRestar.forEach(boton => {
        boton.addEventListener('click', (e) => {
            const idRestar = e.target.getAttribute('data-id');
            restarUnoDelCarrito(idRestar);
        });
    });
}

// 4. Función para restar de uno en uno o borrar si llega a cero
function restarUnoDelCarrito(id) {
    const producto = carrito.find(item => item.id === id);
    
    if (producto) {
        producto.cantidad--;
        if (producto.cantidad <= 0) {
            carrito = carrito.filter(item => item.id !== id);
        }
    }
    
    actualizarCarrito();
}

// 5. Envío estructurado del mensaje a WhatsApp
function enviarPedidoWhatsApp() {
    if (carrito.length === 0) {
        alert('¡Tu carrito está vacío! Agrega algunos productos primero.');
        return;
    }

    let texto = '🛒 *Nuevo Pedido - 3A Hard Discount*\n\n';
    let total = 0;

    carrito.forEach(producto => {
        const subtotal = producto.precio * producto.cantidad;
        texto += `• ${producto.cantidad}x ${producto.nombre} - S/ ${subtotal.toFixed(2)}\n`;
        total += subtotal;
    });

    texto += `\n💰 *Total a Pagar: S/ ${total.toFixed(2)}*`;
    
    const numeroTelefono = '51952892383'; // <-- Cambia esto por tu celular real de ventas
    window.open(`https://api.whatsapp.com/send?phone=${numeroTelefono}&text=${encodeURIComponent(texto)}`, '_blank');
}