const menuVendedor = document.getElementById("menuVendedor");

if(menuVendedor){

    menuVendedor.innerHTML = `

        <div class="cliente-logo">

            <img src="../../Assets/img/logo-inkora.png"
                 alt="INKORA">

            <p>PUNTO DE VENTA</p>

        </div>

        <nav class="cliente-menu">

            <a href="Dashboard.html">
                <i class="bi bi-grid"></i>
                Inicio
            </a>

            <a href="Catalogo.html">
                <i class="bi bi-shop"></i>
                Catálogo
            </a>

            <a href="Stock.html">
                <i class="bi bi-boxes"></i>
                Stock
            </a>

            <a href="Carrito.html">
                <i class="bi bi-cart3"></i>
                Carrito de ventas
            </a>

            <a href="Facturacion.html">
                <i class="bi bi-receipt"></i>
                Facturación
            </a>

            <a href="Reportes.html">
                <i class="bi bi-bar-chart"></i>
                Reportes
            </a>

            <a href="../Account/Login.html">
                <i class="bi bi-box-arrow-right"></i>
                Volver al login
            </a>

        </nav>

        <div class="cliente-sidebar-footer">

            <p>CREA · IMPRIME · INSPIRA</p>

            <p>© 2026 INKORA</p>

        </div>
    `;

    menuVendedor.querySelectorAll("a").forEach(enlace => {

        if(enlace.href === window.location.href){

            enlace.classList.add("active");
        }

    });

}