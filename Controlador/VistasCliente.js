const menuCliente = document.getElementById("menuCliente");

if (menuCliente) {

    menuCliente.innerHTML = `

        <div class="cliente-logo">

            <img src="../../Assets/img/logo-inkora.png"
                 alt="INKORA">

            <p>PAPELERÍA & CREATIVIDAD</p>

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

            <a href="Carrito.html">
                <i class="bi bi-cart3"></i>
                Mi carrito
            </a>

            <a href="Historial.html">
                <i class="bi bi-bag-check"></i>
                Mis compras
            </a>

            <a href="Ofertas.html">
                <i class="bi bi-lightning-charge"></i>
                Ofertas
            </a>

            <a href="Perfil.html">
                <i class="bi bi-person-circle"></i>
                Mi perfil
            </a>

            <a href="../Home/Privacidad.html">
                <i class="bi bi-shield-check"></i>
                Privacidad
            </a>
            <a href="#" class="cerrar-sesion">

    <i class="bi bi-box-arrow-right"></i>

    Cerrar sesión

</a>

        </nav>

        <div class="cliente-sidebar-footer">

            <p>CREA · IMPRIME · INSPIRA</p>

            <p>© 2026 INKORA</p>

        </div>
    `;

    menuCliente.querySelectorAll("a").forEach(enlace => {

        if (enlace.href === window.location.href) {

            enlace.classList.add("active");
        }
    });
}